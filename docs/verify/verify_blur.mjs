// 模糊显现·逐块对焦 —— 数值验证探针
// 用无头 Edge (CDP) 加载构建产物，在多个 scroll Y 位置读取每个 DepthBlur 块的
// 内联 filter:blur() 半径，验证「时有时无」问题是否已根治：
//   1) 整页任意位置至少存在一个块 blur>0.5（页面永不整体清晰）→ 无死清晰页
//   2) 视口内连续「全清晰」滚动跨度 < 阈值（无长段效果消失）
// 通过内联 style.filter 识别 DepthBlur 块（framer-motion 写入），排除环境常量模糊。

import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const PAGE_URL = 'http://127.0.0.1:4173/'
const CDP_PORT = 9222
const USER_DATA = 'C:/Users/32857/Desktop/个人网站/docs/verify/edge-profile'
const SHOTS_DIR = 'C:/Users/32857/Desktop/个人网站/docs/verify/shots'
const REPORT_PATH = 'C:/Users/32857/Desktop/个人网站/docs/verify/report.json'
const STEP = 100
const DEAD_SPAN_THRESHOLD = 400 // px：视口内连续全清晰跨度上限
mkdirSync(SHOTS_DIR, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// 1) 启动无头 Edge（CDP 远程调试）
const edge = spawn(
  EDGE,
  [
    '--headless=new',
    '--no-sandbox',
    '--use-gl=swiftshader',
    '--enable-unsafe-swiftshader',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${USER_DATA}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
)
const edgePid = edge.pid
const killEdge = () => {
  try {
    edge.kill('SIGKILL')
  } catch {}
}
process.on('exit', killEdge)

// 2) 等待 CDP 就绪
async function waitDebug() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)
      if (r.ok) return await r.json()
    } catch {}
    await sleep(200)
  }
  throw new Error('CDP 调试端口未就绪')
}

const wsBase = await waitDebug()
// 3) 列出目标，连接到已加载目标页的 page target
const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json()
const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
if (!pageTarget) throw new Error('未找到 page target: ' + JSON.stringify(targets))
const wsUrl = pageTarget.webSocketDebuggerUrl

// 4) 连接 CDP WebSocket（Node 22+ 内置）
const WS = globalThis.WebSocket
const ws = new WS(wsUrl)
await new Promise((res, rej) => {
  ws.onopen = res
  ws.onerror = rej
})

let msgId = 0
const pending = new Map()
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id)
    pending.delete(m.id)
    if (m.error) p.reject(new Error(m.error.message))
    else p.resolve(m.result)
  }
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
}

await send('Page.enable')
await send('Runtime.enable')
// 强制 prefers-reduced-motion: reduce 返回 false，确保模糊逻辑真正生效（隔离降级分支）
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    (function(){
      const orig = window.matchMedia ? window.matchMedia.bind(window) : null;
      window.matchMedia = function(q){
        if (q && q.indexOf('prefers-reduced-motion')!==-1){
          return { matches:false, media:q, onchange:null,
            addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){},
            dispatchEvent(){return false;} };
        }
        return orig ? orig(q) : { matches:false, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} };
      };
    })();
  `,
})

// 先设置降级隔离脚本，再导航，确保覆盖页面文档
await send('Page.navigate', { url: PAGE_URL })
// 等待页面加载 + 布局稳定
await sleep(1800)

// 读取滚动指标
const metrics = await send('Runtime.evaluate', {
  expression: `JSON.stringify({ sh: document.documentElement.scrollHeight, ih: window.innerHeight })`,
  returnByValue: true,
})
const { sh, ih } = JSON.parse(metrics.result.value)
const maxScroll = Math.max(0, sh - ih)

// 仅统计 DepthBlur 块：framer-motion 会把 filter MotionValue 写入元素内联 style.filter
const READ_EXPR = `
(() => {
  const arr = [];
  const ih = window.innerHeight;
  const all = document.querySelectorAll('*');
  for (const el of all) {
    const f = el.style.filter;
    if (!f || f.indexOf('blur(') === -1) continue;
    const m = f.match(/blur\\(([0-9.]+)px\\)/);
    if (!m) continue;
    const b = parseFloat(m[1]);
    const r = el.getBoundingClientRect();
    const inView = r.bottom > 0 && r.top < ih;
    arr.push({ blur: +b.toFixed(2), top: Math.round(r.top), bottom: Math.round(r.bottom), inView });
  }
  return JSON.stringify(arr);
})()
`

// 块总数（DOM 中 DepthBlur 数量，恒定）
const firstRead = await send('Runtime.evaluate', { expression: READ_EXPR, returnByValue: true })
const blockCount = JSON.parse(firstRead.result.value).length

const results = []
let shotIdx = 0
for (let y = 0; y <= maxScroll; y += STEP) {
  await send('Runtime.evaluate', { expression: `window.scrollTo(0, ${y})`, returnByValue: true })
  await sleep(200)
  const ev = await send('Runtime.evaluate', { expression: READ_EXPR, returnByValue: true })
  const blocks = JSON.parse(ev.result.value)
  const globalMax = blocks.reduce((m, b) => Math.max(m, b.blur), 0)
  const inViewBlocks = blocks.filter((b) => b.inView)
  const inViewMax = inViewBlocks.reduce((m, b) => Math.max(m, b.blur), 0)
  const blurredVisible = inViewBlocks.filter((b) => b.blur > 0.5).length
  results.push({
    y,
    blockCount: blocks.length,
    globalMaxBlur: +globalMax.toFixed(2),
    inViewCount: inViewBlocks.length,
    inViewMaxBlur: +inViewMax.toFixed(2),
    blurredVisibleCount: blurredVisible,
  })
  // 每 800px 截一张图供人工核对
  if (y % 800 === 0) {
    shotIdx++
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    writeFileSync(`${SHOTS_DIR}/shot_${String(y).padStart(5, '0')}.png`, Buffer.from(shot.data, 'base64'))
  }
}

// 判定
const pageNeverFullyClear = results.every((r) => r.globalMaxBlur > 0.5)
let maxDeadSpan = 0
let cur = 0
let prevY = 0
for (const r of results) {
  if (r.inViewMaxBlur <= 0.5) {
    if (cur === 0) prevY = r.y
    cur = r.y - prevY
    maxDeadSpan = Math.max(maxDeadSpan, cur)
    prevY = r.y
  } else {
    cur = 0
  }
}
const noLongDeadStretch = maxDeadSpan < DEAD_SPAN_THRESHOLD

const report = {
  generatedAt: new Date().toISOString(),
  pageUrl: PAGE_URL,
  scrollHeight: sh,
  viewportHeight: ih,
  maxScroll,
  depthBlurBlockCount: blockCount,
  criteria: {
    pageNeverFullyClear, // 整页任意位置至少一块模糊
    noLongDeadStretch, // 视口内连续全清晰跨度 < 阈值
    maxDeadSpanPx: maxDeadSpan,
    deadSpanThresholdPx: DEAD_SPAN_THRESHOLD,
  },
  pass: pageNeverFullyClear && noLongDeadStretch,
  positions: results,
}

writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2))
console.log(
  JSON.stringify(
    {
      depthBlurBlockCount: blockCount,
      pageNeverFullyClear,
      noLongDeadStretch,
      maxDeadSpanPx: maxDeadSpan,
      pass: report.pass,
      reportPath: REPORT_PATH,
    },
    null,
    2
  )
)

killEdge()
process.exit(0)
