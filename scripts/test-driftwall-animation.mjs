import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const url = process.argv[2] || 'http://localhost:3000/'
const port = 9333
const edge = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find(existsSync)

if (!edge) {
  console.error('FAIL: Edge not found')
  process.exit(1)
}

const profile = mkdtempSync(join(tmpdir(), 'edge-cdp-'))
const proc = spawn(
  edge,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1440,1200',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`)
      const list = await res.json()
      const page = list.find((t) => t.type === 'page')
      if (page?.webSocketDebuggerUrl) return page
    } catch {}
    await sleep(250)
  }
  throw new Error('CDP target not ready')
}

let id = 0
const pending = new Map()
const errors = []
let ws

function send(method, params = {}) {
  const msgId = ++id
  ws.send(JSON.stringify({ id: msgId, method, params }))
  return new Promise((resolve, reject) => {
    pending.set(msgId, { resolve, reject })
  })
}

async function main() {
  const target = await getTarget()
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve)
    ws.addEventListener('error', reject)
  })
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(JSON.stringify(msg.error)))
      else resolve(msg.result)
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails?.text || 'exception')
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(msg.params.args?.map((a) => a.value ?? a.description).join(' '))
    }
  })

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  })
  await send('Page.navigate', { url })
  await sleep(3500)

  const expression = `(async () => {
    const section = document.querySelector('#learning-records');
    if (!section) return JSON.stringify({ error: 'no #learning-records' });
    window.scrollTo({ top: Math.max(0, section.offsetTop - 80), behavior: 'instant' });
    for (let i = 0; i < 60 && !document.querySelector('#learning-records .drift-wall'); i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    const loaded = document.querySelector('#learning-records');
    window.scrollTo({ top: Math.max(0, loaded.offsetTop - 80), behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 2500));
    const imgs = [...document.querySelectorAll('.drift-wall__tile img')].slice(0, 6);
    await Promise.race([
      Promise.all(imgs.map((i) => i.complete ? Promise.resolve() : new Promise((r) => { i.onload = r; i.onerror = r; }))),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
    await new Promise((r) => setTimeout(r, 3000));
    const tracks = [...document.querySelectorAll('.drift-wall__track')];
    const t1 = tracks.map((e) => e.style.transform);
    await new Promise((r) => setTimeout(r, 1200));
    const t2 = tracks.map((e) => e.style.transform);
    const imgState = imgs.map((i) => ({
      src: i.currentSrc || i.src,
      complete: i.complete,
      nw: i.naturalWidth,
      cls: i.className,
    }));
    const allImgs = [...document.querySelectorAll('.drift-wall__tile img')];
    return JSON.stringify({
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      tracks: tracks.length,
      t1,
      t2,
      imgs: imgState,
      allImgs: {
        total: allImgs.length,
        complete: allImgs.filter((i) => i.complete).length,
        loaded: allImgs.filter((i) => i.classList.contains('is-loaded')).length,
        failed: allImgs.filter((i) => i.complete && i.naturalWidth === 0).length,
      },
      scrollY: window.scrollY,
    });
  })()`

  const evalRes = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  const data = JSON.parse(evalRes.result.value)

  const shot = await send('Page.captureScreenshot', { format: 'png' })
  const shotPath = process.argv[3]
  if (shotPath) {
    const { writeFileSync } = await import('node:fs')
    writeFileSync(shotPath, Buffer.from(shot.data, 'base64'))
  }

  const moved = data.t1?.some((v, i) => v !== data.t2[i])
  const imagesOk =
    data.allImgs?.total > 0 &&
    data.allImgs.complete === data.allImgs.total &&
    data.allImgs.loaded === data.allImgs.total &&
    data.allImgs.failed === 0
  const pass = !data.error && data.tracks > 0 && moved && imagesOk && errors.length === 0

  console.log(JSON.stringify({ url, pass, moved, imagesOk, errors, data }, null, 2))
  if (!pass) {
    console.error('FAIL: drift wall animation or thumbnails broken')
    process.exitCode = 1
  } else {
    console.log('PASS: drift wall animates and thumbnails load')
  }
}

try {
  await main()
} catch (e) {
  console.error('FAIL:', e.message)
  process.exitCode = 1
} finally {
  try { ws?.close() } catch {}
  try { proc.kill() } catch {}
  await sleep(300)
  try { rmSync(profile, { recursive: true, force: true }) } catch {}
}
