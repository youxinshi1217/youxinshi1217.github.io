// 独立复算"修正方案"曲线：blur = floor + (max-floor)*smoothstep(t)
// t = clamp((d - 2*focus)/(1 - 2*focus), 0, 1), d = |p-0.5|/0.5
const max = 9
const focus = 0.25
const floor = 1
const denom = Math.max(1e-6, 1 - 2 * focus)

function blurAt(p) {
  const d = Math.abs(p - 0.5) / 0.5
  const t = Math.min(1, Math.max(0, (d - 2 * focus) / denom))
  const eased = t * t * (3 - 2 * t) // smoothstep
  return floor + (max - floor) * eased
}

let prevD = 0
let monoOk = true
let minV = Infinity
let maxV = -Infinity
console.log('p\tblur\t区域')
for (let i = 0; i <= 20; i++) {
  const p = i / 20
  const b = blurAt(p)
  const d = Math.abs(p - 0.5) / 0.5
  const inCore = d <= 2 * focus + 1e-9
  minV = Math.min(minV, b)
  maxV = Math.max(maxV, b)
  if (i > 0) {
    // 离中心越远，blur 不应下降（单调性）
    const dPrev = Math.abs((i - 1) / 20 - 0.5) / 0.5
    if (d > dPrev && b + 1e-9 < prevD) monoOk = false
  }
  prevD = b
  let zone = inCore ? '清晰核心(≈floor)' : '边缘缓动区'
  console.log(p.toFixed(2) + '\t' + b.toFixed(2) + '\t' + zone)
}
console.log('---')
console.log('中央50%(p 0.25~0.75) 是否≈floor(1)? 采样:')
console.log('  p=0.30 →', blurAt(0.30).toFixed(2), ' p=0.50 →', blurAt(0.50).toFixed(2), ' p=0.70 →', blurAt(0.70).toFixed(2))
console.log('边缘 p=0 →', blurAt(0).toFixed(2), ' p=1 →', blurAt(1).toFixed(2), '(应=max=9)')
console.log('min =', minV.toFixed(3), '(应=floor=1)  max =', maxV.toFixed(3), '(应=max=9)')
console.log('断言: min>=floor?', minV >= floor - 1e-9, '| max<=max?', maxV <= max + 1e-9, '| 离中心单调不减?', monoOk)
