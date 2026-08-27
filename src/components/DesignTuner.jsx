import { useState } from 'react'

// DesignTuner —— 开发期可视化调参面板（P0 试用）
// 仅 import.meta.env.DEV 渲染；用滑块实时改写 :root 上的 CSS 变量，
// 背景层 / 卡片 hover 直接读这些变量，因此拖动即所见即所得。
// 调满意后，把最终值冻结回 src/index.css 的 :root 默认值即可移除本面板。

const SLIDERS = [
  { key: '--amb-glow-1', label: '暖雾·青绿', min: 0, max: 0.25, step: 0.01, neg: false },
  { key: '--amb-glow-2', label: '暖雾·陶土', min: 0, max: 0.25, step: 0.01, neg: false },
  { key: '--amb-glow-3', label: '暖雾·AI', min: 0, max: 0.25, step: 0.01, neg: false },
  { key: '--amb-grid-opacity', label: '发丝网格', min: 0, max: 1, step: 0.05, neg: false },
  { key: '--amb-noise-opacity', label: '纸纹颗粒', min: 0, max: 0.12, step: 0.01, neg: false },
  { key: '--card-lift', label: '卡片抬升', min: 0, max: 8, step: 0.5, neg: true },
  { key: '--card-shadow-alpha', label: '卡片阴影', min: 0, max: 0.5, step: 0.02, neg: false },
]

const DEFAULTS = {
  '--amb-glow-1': 0.1,
  '--amb-glow-2': 0.1,
  '--amb-glow-3': 0.08,
  '--amb-grid-opacity': 0.5,
  '--amb-noise-opacity': 0.04,
  '--card-lift': -2,
  '--card-shadow-alpha': 0.2,
}

const setVar = (k, v) => document.documentElement.style.setProperty(k, v)

function readVar(k) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(k)
  const n = parseFloat(raw)
  return Number.isNaN(n) ? DEFAULTS[k] : n
}

export default function DesignTuner() {
  const [open, setOpen] = useState(false)
  const [drift, setDrift] = useState(true)

  const onInput = (key, raw, neg) => {
    const v = parseFloat(raw)
    setVar(key, neg ? `${-v}px` : v)
  }

  const reset = () => {
    Object.entries(DEFAULTS).forEach(([k, v]) =>
      setVar(k, k === '--card-lift' ? `${v}px` : v)
    )
    setDrift(true)
    setVar('--amb-drift-play', 'running')
  }

  const toggleDrift = () => {
    const next = !drift
    setDrift(next)
    setVar('--amb-drift-play', next ? 'running' : 'paused')
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 font-sans text-ink">
      {open ? (
        <div className="w-64 rounded-xl border border-hairline bg-surface/95 p-4 shadow-[0_12px_32px_-12px_rgba(43,43,40,0.35)] backdrop-blur">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium">视觉调参面板</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded px-2 py-0.5 text-xs text-ink-soft hover:bg-canvas"
            >
              收起
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {SLIDERS.map((s) => {
              const cur = readVar(s.key)
              const display = s.neg ? Math.abs(cur) : cur
              return (
                <label key={s.key} className="block">
                  <div className="mb-1 flex justify-between text-xs text-ink-soft">
                    <span>{s.label}</span>
                    <span>{s.neg ? `${Math.abs(cur)}px` : cur.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={display}
                    onChange={(e) => onInput(s.key, e.target.value, s.neg)}
                    className="w-full accent-[var(--color-pine)]"
                  />
                </label>
              )
            })}

            <label className="flex items-center justify-between text-xs text-ink-soft">
              <span>背景漂移（呼吸）</span>
              <input
                type="checkbox"
                checked={drift}
                onChange={toggleDrift}
                className="accent-[var(--color-pine)]"
              />
            </label>

            <button
              type="button"
              onClick={reset}
              className="mt-1 rounded-md border border-hairline py-1.5 text-xs text-ink hover:border-pine/60"
            >
              复位默认值
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border border-hairline bg-surface/95 px-4 py-2 text-xs text-ink shadow-[0_12px_32px_-12px_rgba(43,43,40,0.35)] backdrop-blur hover:border-pine/60"
        >
          调参面板
        </button>
      )}
    </div>
  )
}
