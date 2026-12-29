import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const url = process.argv[2] || 'http://localhost:3000/'
const shotPath = process.argv[3]
const port = 9336
const edge = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find(existsSync)
if (!edge) { console.error('FAIL: Edge not found'); process.exit(1) }
const profile = mkdtempSync(join(tmpdir(), 'edge-cdp-'))
const proc = spawn(edge, ['--headless=new', '--disable-gpu', '--no-first-run',
  '--no-default-browser-check', '--window-size=1440,900',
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
async function evalJs(expression) {
  const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  return res.result.value
}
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

  const open = await evalJs(`(async () => {
    const btn = document.querySelector('button[aria-label="展开菜单"]');
    if (!btn) return JSON.stringify({ error: 'no menu button' });
    btn.click();
    await new Promise(r => setTimeout(r, 900));
    const panel = document.querySelector('.card-nav-panel');
    const card = document.querySelector('.nav-card');
    return JSON.stringify({
      panelHeight: panel?.getBoundingClientRect().height || 0,
      cardOpacity: card ? getComputedStyle(card).opacity : null,
      cardCount: document.querySelectorAll('.nav-card').length,
      panelClass: panel?.className,
    });
  })()`)
  const openData = JSON.parse(open)
  if (shotPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png' })
    const { writeFileSync } = await import('node:fs')
    writeFileSync(shotPath, Buffer.from(shot.data, 'base64'))
  }
  const close = await evalJs(`(async () => {
    const btn = document.querySelector('button[aria-label="关闭菜单"]');
    if (!btn) return JSON.stringify({ error: 'no close button' });
    btn.click();
    await new Promise(r => setTimeout(r, 700));
    const panel = document.querySelector('.card-nav-panel');
    return JSON.stringify({
      panelHeight: panel?.getBoundingClientRect().height || 0,
      cardsLeft: document.querySelectorAll('.nav-card').length,
    });
  })()`)
  const closeData = JSON.parse(close)
  const pass = openData.panelHeight > 100 && Number(openData.cardOpacity) > 0.9 && openData.cardCount === 7 &&
    closeData.panelHeight < 2 && closeData.cardsLeft === 0
  console.log(JSON.stringify({ url, pass, open: openData, close: closeData }, null, 2))
  if (!pass) { console.error('FAIL: navbar menu broken'); process.exitCode = 1 }
  else console.log('PASS: navbar menu opens and closes')
}
try { await main() } catch (e) { console.error('FAIL:', e.message); process.exitCode = 1 }
finally {
  try { ws?.close() } catch {}
  try { proc.kill() } catch {}
  await sleep(300)
  try { rmSync(profile, { recursive: true, force: true }) } catch {}
}
