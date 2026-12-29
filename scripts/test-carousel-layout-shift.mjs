import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const url = process.argv[2] || 'http://localhost:3000/'
const port = 9334
const edge = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find(existsSync)
if (!edge) { console.error('FAIL: Edge not found'); process.exit(1) }
const profile = mkdtempSync(join(tmpdir(), 'edge-cdp-'))
const proc = spawn(edge, ['--headless=new', '--disable-gpu', '--disable-http-cache',
  '--no-first-run', '--no-default-browser-check', '--window-size=1440,1200',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      const page = list.find((t) => t.type === 'page')
      if (page?.webSocketDebuggerUrl) return page
    } catch {}
    await sleep(250)
  }
  throw new Error('CDP not ready')
}
let id = 0
const pending = new Map()
let ws
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const msgId = ++id
  pending.set(msgId, { resolve, reject })
  ws.send(JSON.stringify({ id: msgId, method, params }))
})
async function main() {
  const t = await target()
  ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j) })
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id)
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result)
    }
  })
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  await send('Page.navigate', { url })
  await sleep(3500)
  const expr = `(async () => {
    const lazy = document.querySelector('[data-lazy-id="works"]');
    if (lazy) {
      window.scrollTo({ top: Math.max(0, lazy.offsetTop - 80), behavior: 'instant' });
      for (let i = 0; i < 60 && document.querySelectorAll('.ailab-carousel').length < 2; i++) {
        await new Promise(r => setTimeout(r, 100));
      }
    }
    const cs = [...document.querySelectorAll('.ailab-carousel')];
    const c = cs[cs.length - 1];
    if (!c) return 'no-carousel';
    window.scrollTo({ top: Math.max(0, c.getBoundingClientRect().top + window.scrollY - 120), behavior: 'instant' });
    await new Promise(r => setTimeout(r, 2500));
    const next = document.querySelector('#learning-records');
    const content = document.querySelector('#smooth-content');
    const samples = [];
    const sample = () => samples.push({
      h: c.getBoundingClientRect().height,
      top: next ? next.offsetTop : 0,
      sh: content ? content.scrollHeight : 0,
      count: c.querySelector('.ailab-carousel__count')?.textContent?.trim() || '',
    });
    sample();
    const timer = setInterval(sample, 50);
    const btn = c.querySelector('.ailab-carousel__arrow--right');
    if (btn) btn.click();
    await new Promise(r => setTimeout(r, 5000));
    clearInterval(timer);
    return JSON.stringify(samples);
  })()`
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
  if (process.argv[3]) {
    const shot = await send('Page.captureScreenshot', { format: 'png' })
    const { writeFileSync } = await import('node:fs')
    writeFileSync(process.argv[3], Buffer.from(shot.data, 'base64'))
  }
  const samples = JSON.parse(res.result.value)
  const range = (k) => Math.max(...samples.map((s) => s[k])) - Math.min(...samples.map((s) => s[k]))
  const deltas = { carouselHeight: range('h'), nextSectionTop: range('top'), contentScrollHeight: range('sh') }
  const pass = Math.max(...Object.values(deltas)) < 2
  console.log(JSON.stringify({ url, pass, deltas, counts: [...new Set(samples.map((s) => s.count))] }, null, 2))
  if (!pass) { console.error('FAIL: carousel switch shifts page layout'); process.exitCode = 1 }
  else console.log('PASS: carousel switch keeps layout stable')
}
try { await main() } catch (e) { console.error('FAIL:', e.message); process.exitCode = 1 }
finally {
  try { ws?.close() } catch {}
  try { proc.kill() } catch {}
  await sleep(300)
  try { rmSync(profile, { recursive: true, force: true }) } catch {}
}
