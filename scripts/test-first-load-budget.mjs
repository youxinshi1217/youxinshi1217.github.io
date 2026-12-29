import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const url = process.argv[2] || 'http://localhost:3000/'
const port = 9335
const edge = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find(existsSync)
if (!edge) { console.error('FAIL: Edge not found'); process.exit(1) }

const dist = join(process.cwd(), 'dist')
const html = readFileSync(join(dist, 'index.html'), 'utf8')
const entryJs = (html.match(/assets\/index-[A-Za-z0-9_-]+\.js/) || [])[0]
const entrySize = entryJs ? gzipSync(readFileSync(join(dist, entryJs))).length : 0
const profile = mkdtempSync(join(tmpdir(), 'edge-cdp-'))
const proc = spawn(edge, ['--headless=new', '--disable-gpu', '--no-first-run',
  '--no-default-browser-check', '--window-size=412,823',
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
  await send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `window.__longTasks = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__longTasks.push(e.duration);
      }).observe({ entryTypes: ['longtask'] });`,
  })
  await send('Page.navigate', { url })
  await sleep(6000)
  const res = await send('Runtime.evaluate', {
    expression: `JSON.stringify({
      tasks: window.__longTasks || [],
      fonts: performance.getEntriesByType('resource')
        .filter((r) => r.name.includes('.woff2'))
        .map((r) => ({ name: r.name.split('/').pop(), size: r.transferSize || r.encodedBodySize || 0 })),
      uncovered: (() => {
        const face = [...document.fonts].find((f) => f.family.includes('Noto Sans SC') && f.unicodeRange.startsWith('U+21-7E'));
        if (!face) return 'no-first-face';
        const ranges = face.unicodeRange.split(',').map((s) => s.trim().replace(/^U\\+/, '')).map((s) => {
          if (s.includes('-')) { const [a, b] = s.split('-'); return [parseInt(a, 16), parseInt(b, 16)]; }
          const v = parseInt(s, 16); return [v, v];
        });
        const covered = (c) => { const cp = c.codePointAt(0); return ranges.some(([a, b]) => cp >= a && cp <= b); };
        const attrText = [...document.querySelectorAll('[aria-label],[title],[alt]')].flatMap((el) => [el.getAttribute('aria-label'), el.getAttribute('title'), el.getAttribute('alt')]).filter(Boolean).join(' ');
        const all = document.body.innerText + ' ' + attrText;
        return [...new Set([...all].filter((c) => c.trim() && !covered(c)))].join('');
      })(),
    })`,
    returnByValue: true,
  })
  const payload = JSON.parse(res.result.value)
  const tasks = payload.tasks
  const fontBytes = payload.fonts.reduce((sum, f) => sum + f.size, 0)
  const longTaskTotal = tasks.reduce((a, b) => a + b, 0)
  const longTaskMax = tasks.length ? Math.max(...tasks) : 0
  const tbt = tasks.reduce((a, d) => a + Math.max(0, d - 50), 0)
  const pass = tbt < 300 && longTaskMax < 200 && entrySize <= 150 * 1024 && fontBytes <= 200 * 1024
  console.log(JSON.stringify({
    url, pass,
    longTaskTotal: Math.round(longTaskTotal),
    tbt: Math.round(tbt),
    longTaskMax: Math.round(longTaskMax),
    longTaskCount: tasks.length,
    entryJsGzipKB: Math.round(entrySize / 1024),
    fontKB: Math.round(fontBytes / 1024),
    fontsLoaded: payload.fonts.map((f) => `${f.name}:${Math.round(f.size / 1024)}KB`),
    uncovered: payload.uncovered,
    budgets: { tbt: 300, longTaskMax: 200, entryJsGzipKB: 150, fontKB: 200 },
  }, null, 2))
  if (!pass) { console.error('FAIL: first-load budget exceeded'); process.exitCode = 1 }
  else console.log('PASS: first-load budget within limits')
}
try { await main() } catch (e) { console.error('FAIL:', e.message); process.exitCode = 1 }
finally {
  try { ws?.close() } catch {}
  try { proc.kill() } catch {}
  await sleep(300)
  try { rmSync(profile, { recursive: true, force: true }) } catch {}
}
