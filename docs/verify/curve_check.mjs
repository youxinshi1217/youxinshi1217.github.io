// 复刻 framer useTransform 的线性插值（越界默认夹取到端点）
function transform(p, inR = [0, 0.5, 1], outR = [14, 2.5, 14]) {
  const [i0, i1, i2] = inR
  const [o0, o1, o2] = outR
  if (p <= i0) return o0
  if (p >= i2) return o2
  if (p <= i1) return o0 + (o1 - o0) * (p - i0) / (i1 - i0)
  return o1 + (o2 - o1) * (p - i1) / (i2 - i1)
}

const max = 14
const floor = 2.5
let prev = null
let maxJump = 0
let minV = Infinity
let maxV = -Infinity
let minAt = 0

console.log('p\tblur\t备注')
for (let i = 0; i <= 20; i++) {
  const p = i / 20
  const b = transform(p, [0, 0.5, 1], [max, floor, max])
  minV = Math.min(minV, b)
  maxV = Math.max(maxV, b)
  if (b === minV) minAt = p
  if (prev !== null) maxJump = Math.max(maxJump, Math.abs(b - prev))
  let note = ''
  if (Math.abs(p - 0.5) < 1e-9) note = '<- 中心(谷底=floor)'
  else if (p === 0 || p === 1) note = '<- 边缘(端点=max)'
  console.log(p.toFixed(2) + '\t' + b.toFixed(2) + '\t' + note)
  prev = b
}
console.log('---')
console.log('min blur =', minV, '位于 p =', minAt, '(应=0.5, 值应=floor=2.5)')
console.log('max blur =', maxV, '(应=max=14)')
console.log('相邻采样最大跳变 =', maxJump.toFixed(3), 'px (连续性代理指标, 越小越平滑)')
console.log(
  '断言: minV>=floor ?', minV >= floor - 1e-9,
  '| minAt≈0.5 ?', Math.abs(minAt - 0.5) < 1e-9,
  '| maxV<=max ?', maxV <= max + 1e-9
)
