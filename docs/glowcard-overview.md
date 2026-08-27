# 发光卡片（ElectricBorder）集成说明

> 日期：2026-08-26 · 工程：`archive-site/`（Vite + React 19 + Tailwind v4 SPA）

## 做了什么
把 React Bits 的 `<ElectricBorder />`（JS + CSS 变体）移植进 `archive-site`，并按站点主题做了 3 处改造；新增 `<GlowCard>` 发光卡容器，并在 **Contact 联系方式区**接入一张发光高亮卡。

## 新增 / 改动文件
| 文件 | 作用 |
|------|------|
| `src/components/ui/ElectricBorder.jsx` | 改造后的发光描边组件（Canvas 2D 画电光环 + 三层辉光） |
| `src/components/ui/ElectricBorder.css` | 辉光层样式（oklch 渐进增强兜底） |
| `src/components/ui/GlowCard.jsx` | 发光卡容器：用 `<ElectricBorder>` 包 `bg-surface` 暗底内层面板 |
| `src/sections/ContactSection.jsx` | 联系方式列表包进 `<GlowCard>`（移除原 ul 外层 border-y，保留 divide-y 行分隔） |

## 三处关键改造（相对 React Bits 原版）
1. **`thickness` prop（原版没有）**：写入 `ctx.lineWidth`（原版写死 1），并用 CSS 变量 `--eb-glow-w` 联动 `.eb-glow-1/.eb-glow-2` 边框宽度；补进 `useEffect` 依赖。
2. **`oklch` 相对色彩兜底**：`--electric-light-color` 先声明为 base 色、再用 `oklch(from …)` 覆盖；旧浏览器丢弃第二句自动回退 base 色，避免整圈辉光失效。
3. **`prefers-reduced-motion` 降级**：检测减动效偏好，开启时只画一帧静态边框、不启动 `requestAnimationFrame` 循环（对齐站点其它动画的降级约定）。

## 默认参数（GlowCard）
`color="#10b99c" speed={2.6} chaos={0.01} thickness={2} borderRadius={16}`
- `chaos=0.01` → 极低扰动，电光呈一圈干净细环（非炸裂光晕），契合站点「克制」基调。
- `color=#10b99c` 为亮薄荷青，比站点 `pine #5C8C7C` 更亮，本质作点缀辉光色。

## 验证
- `npx vite build --outDir dist-verify --emptyOutDir false` 通过（2306 模块，无报错；仅历史已有的 chunk 体积提示）。
- dev server 已在 `http://liangjiarui.local:3000` 运行，HMR 即时生效。

## 注意事项
- **呼吸间距**：电光 canvas 向外预留 60px，外层 glow `scale(1.1)+blur(32px)`；Contact 区发光卡用 `mx-auto max-w-[920px]` 给辉光留空间，避免被视口/祖先 `overflow:hidden` 裁切。
- **颜色调性**：若觉得薄荷青偏「霓虹」，可把 GlowCard 默认 `color` 改为站点 `pine #5C8C7C` 更贴暗暖底。
- **复用**：其它区块想要发光卡，直接 `<GlowCard>…</GlowCard>` 即可，可覆盖任意 prop。
