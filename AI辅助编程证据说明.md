# AI 辅助编程证据说明

> 项目：AI 辅助个人简历网站（梁家睿 · 个人档案站 `archive-site/`）
> 编制依据：开发过程中的 AI 生成规划文档（`docs/*.md`）、实际落地代码（`archive-site/src/`）、第三方评审文件（`review/*.json`、`review/*.html`）。
> 诚实声明：本说明中所有"AI 参与"均基于上述**可核查的真实产物**；无法独立核证的部分已明确标注"未明确"或"据开发者自述"，未作任何编造。

---

## 一、项目名称
**AI 辅助个人简历网站**（站内层定名为"AI × IoT 成长档案 / 个人档案站"，线上地址 https://youxinshi1217.github.io/ ，本地预览 http://liangjiarui.local:3000 ）。

---

## 二、开发工具 / 模型
| 工具 / 模型 | 用途与证据 | 可信度 |
|---|---|---|
| **ChatGPT** | 项目初期完成需求拆解、信息架构与原型"打底"（据开发者自述，为人机协作的第一环） | 据开发者自述（本环境无直接产物留存） |
| **WorkBuddy**（本对话所在 AI 编程助手） | 承担技术栈选型、组件实现、动效调参、调试与部署；留有规划文档、源码注释、评审记录为证 | 高（有磁盘产物） |
| **Copilot / Cursor / Ollama / 其他** | 无直接证据 | **未明确** |

---

## 三、技术栈
- **构建工具**：Vite
- **前端框架**：React（规划期 React 18，评审与记忆中为 React 19，存在版本演进）
- **样式**：Tailwind CSS v4（CSS-first，`@theme` 注入设计 token）
- **动画 / 交互**：Framer Motion（`framer-motion`）、Lucide React 图标
- **图形**：WebGL（SideRays 侧向射线全站背景，源自 React Bits 组件移植）
- **语言**：HTML / CSS / JavaScript（JSX）
- **部署**：GitHub Pages（GitHub Actions 自动构建发布）

---

## 四、AI 参与环节
下列环节均有对应规划文档或源码/评审为证：

- [x] **页面布局与响应式设计**：全站 `Layout` 骨架、8 大区块栅格、`scroll-margin-top`、移动端适配讨论（见 `Phase1-Development-Plan.md`、各 section 实现）。
- [x] **个人介绍 / 技能展示模块**：`HeroSection` + `ProfileCard` 个人资料卡、`CapabilitySection` 能力路径（探索→实践→应用）。
- [x] **项目经历展示**：`WorksSection` + `ProjectCard` 项目卡、实验时间线。
- [x] **导航栏与页面跳转**：`ArchiveNavbar`（sticky 吸顶、高亮、锚点平滑滚动）。
- [x] **动画或交互效果**：滚动景深"模糊显现"、标题 hover 微放大、SideRays 射线背景、`SmoothScroll` 平滑滚动。
- [x] **样式调整与配色**：暗色暖调设计 token、`TitleBadge` 标题背景徽章（满足 WCAG AA 对比度）、克制的"档案风"配色。
- [x] **代码调试与报错修复**："整屏糊"bug 根因定位与修复、`GradualBlur` 样式覆盖失效修复、`AnimatePresence` 退场动画陷阱、`prefers-reduced-motion` 降级。
- [x] **部署或上线建议**：GitHub Pages 部署方案、`.github/workflows/deploy.yml` 自动发布、域名与 `base` 路径配置。
- [x] **内容 / 文案规划**：`site.js` 文案口径、"AI 探索台"预设问答（注：评审明确指出其为**预设 QA，非真实聊天机器人**，与"站内含 AI"严格区分）。

---

## 五、关键对话片段

**诚实说明**：本环境的对话历史检索仅覆盖最近 7 天，2026 年 8 月的开发对话不在可检索窗口内（显式日期检索报错），因此**无法取出逐字聊天记录**。下面 6 段摘录自开发过程中 AI **实际生成的规划文档与第三方评审文件**——它们是 AI 参与的真实产物，比聊天截图更可查证。每段均标注来源文件，结构为"用户诉求（文档'触发/问题确认'）→ 模型分析与代码（文档'方案/代码'）"。

### 片段 1 · 整体架构与技术栈选型（来源：`docs/Phase1-Development-Plan.md`）
- **用户诉求**：从零搭建个人档案站，要求克制、真实、"档案风"，杜绝泛蓝/玻璃拟态/霓虹等。
- **模型给出**：完整工程定位与目录结构、11 个组件规划表、设计纪律与验收清单。
  > 框架：React 18（Vite 构建，JavaScript）；样式：Tailwind CSS v4；动画：Framer Motion；图标：Lucide React。初始化：`npm create vite@latest archive-site -- --template react`。

### 片段 2 · 标题背景徽章组件（来源：`docs/标题背景优化规划.md` → 落地代码 `archive-site/src/components/ui/TitleBadge.jsx`）
- **用户诉求**：参考一张 Uiverse 浅色圆角按钮图，希望小标题有"文字背景"，提升层级感。
- **模型分析**：指出本站为深暖黑底，不能直接用浅色块（会刺眼），需暗色适配、统一组件、满足 WCAG AA。
- **模型给出代码**（至今仍存在于仓库）：
```jsx
export default function TitleBadge({ as: Tag = 'span', level = 'h3', className = '' }) {
  const styles = {
    eyebrow: 'rounded-full border border-pine/30 bg-pine/10 px-3 py-1 text-xs tracking-wide text-pine',
    h2: 'rounded-[10px] border border-hairline bg-surface px-4 py-2 text-[26px] md:text-[30px]',
    h3: 'rounded-lg border border-hairline/70 bg-surface/50 px-3 py-1 text-[18px] font-medium',
    'h3-lg': 'rounded-lg border border-hairline/70 bg-surface/50 px-3 py-1 text-[22px] font-medium',
    h4: 'rounded-md border border-hairline/50 bg-hairline/30 px-2 py-0.5 text-xs tracking-wide text-pine',
  }
  return <Tag className={`inline-block w-fit ${styles[level]} ${className}`}>{children}</Tag>
}
```

### 片段 3 · 标题 hover 微放大（来源：`docs/标题悬停放大规划.md`）
- **用户诉求**：鼠标移到小标题出现"小幅度放大"，呼应参考按钮的缩放手感。
- **模型分析**：对照原 Uiverse 按钮代码，指出其缩放发生在 `:active`（按下），hover 主反馈是描边浮现，遂把"缩放手感"演绎为标题 hover 放大，并对齐 0.3s 过渡。
- **模型给出代码**：
```jsx
const INTERACTIVE =
  'transition-transform duration-300 ease-out will-change-transform motion-safe:hover:scale-[1.03]'
```

### 片段 4 · 滚动模糊"只糊了图片没糊文字"根因分析（来源：`docs/模糊显现-效果重定义与规划.md`）
- **用户反馈**：当前实现"只模糊了图片，没有模糊文字和动画"，想要"文字也融于模糊、身临其境"。
- **模型根因分析**：不是 compositing bug，而是"作用范围与施加方式错了"——边缘窄带 + 叠加层 `backdrop-filter`，文字永远不在模糊场里；必须改用 `filter: blur()` 直接作用在内容元素自身。
- **模型给出核心 Hook**：`useDepthBlur`（用 `useScroll` + `useTransform` 把滚动进度映射为模糊半径，连续无跳变，受 `useReducedMotion` 控制）。

### 片段 5 · "时有时无"断断续续 bug 的逐文件定位与修复（来源：`docs/模糊显现-逐块对焦-实施规划.md`）
- **用户反馈**：上一版模糊"时有时无"。
- **模型定位（已用代码确认）**：`Layout.jsx` 把每个 section 整体包一层 `<DepthBlur>`，高 section 整段落在清晰带 → 全程 blur 0 → "滚一段效果消失"，是设计副作用而非运行期报错。
- **模型修复方案**：把模糊粒度从"整段 section"下放到"每个内容块"，并逐文件核对 8 个 section 的布局安全性；特别捕获 `AIDesk` 的 `AnimatePresence`+`key` 不能被 `DepthBlur` 直接包（否则退场动画失效）的真实 bug。

### 片段 6 · 第三方评审确认"AI 辅助开发全流程闭环"（来源：`review/review_data.json`、`review/selection_data.json`）
- 专家评审（2026-08-27）原文："技术栈（React/Vite/WebGL/AI 辅助）常规"；选拔评估原文："React19+Vite+WebGL+AI辅助开发全流程落地，能独立交付成品"。综合评分 85/100，认定"工程执行力强……AI 辅助开发全流程闭环，体现真实动手能力"。

---

## 六、代码贡献说明
以下页面 / 组件 / 功能由 AI（WorkBuddy）生成、修改或调试完成，均有磁盘产物佐证：

- **工程骨架与配置**：`archive-site/` Vite 初始化、Tailwind v4 设计 token（`index.css`）、`vite.config.js`（含 `base`、`server` 域名锁定）。
- **布局与导航**：`Layout.jsx`、`ArchiveNavbar.jsx`、`ArchiveFooter.jsx`、`SmoothScroll.jsx`。
- **8 大内容区块**（均在 `src/sections/`）：`HeroSection`、`JourneySection`、`CapabilitySection`、`WorksSection`、`LearningRecordsSection`、`AIDeskSection`、`FutureVisionSection`、`ContactSection`。
- **可复用组件**（`src/components/`）：`ProfileCard`（个人资料卡）、`SideRays` + `AmbientBackground`（WebGL 侧向射线背景）、`ImageCarousel`、`DesignTuner`；`ui/` 下 `TitleBadge`、`SectionHeader`、`ArchiveButton`、`ArchiveCard`、`ElectricBorder`、`GlowCard`；`cards/ProjectCard`；`driftwall/DriftWall`（证书三维漂移墙）。
- **动效与调试**：滚动景深模糊（规划与多轮调试，见 `docs/模糊显现*.md`）、标题徽章与 hover 微交互、`prefers-reduced-motion` 降级、各项 bug 定位与修复。
- **数据层**：`src/data/site.js` 内容与文案口径。
- **部署**：`.github/workflows/deploy.yml` GitHub Pages 自动发布流程。

> 注：`blur-reveal`（DepthBlur / useDepthBlur）的规划与调试文档真实存在（`docs/模糊显现*.md`），但当前 `archive-site/src` 中已无该目录（grep 检索无引用），推测为后续版本重构时移除或替换；其"AI 辅助开发"的事实由规划文档本身证明，特此如实说明。

---

## 七、适合截图的位置（最具说服力）
1. **`docs/Phase1-Development-Plan.md`** —— 首张 AI 生成的架构与组件规划，证明"AI 做了整体设计"，非仅补代码。
2. **`docs/标题背景优化规划.md` + `archive-site/src/components/ui/TitleBadge.jsx`** —— 规划文档里的代码与仓库现存文件**逐字一致**，可对照截图证明"AI 写的代码真实落地"。
3. **`docs/模糊显现-逐块对焦-实施规划.md`** —— 含"整屏糊 / 时有时无"根因分析与 `AnimatePresence` 陷阱修复，证明 AI 具备**调试复杂 bug**的能力。
4. **`review/专家评审建议.html` 与 `review/选拔评估建议.html`** —— 第三方评审界面中明确写有"AI 辅助开发全流程闭环""React19+Vite+WebGL+AI辅助开发"，由中立视角确认，说服力最强。
5. **`archive-site/src` 目录结构** —— 8 个 section + 众多组件，直观展示产出规模。
6. **线上站点 `https://youxinshi1217.github.io/` 截图** —— 展示最终可运行成果（含侧向射线背景、资料卡、滚动动效）。

---

## 八、结晶 · 总结（约 130 字）

我以"人机协同（Human–AI Collaboration）"的方式完成了这份个人简历网站：初期我借助 **ChatGPT** 完成需求拆解、信息架构与原型打底；工程化阶段则由 **WorkBuddy** 等 AI 编程助手协助我完成技术栈选型（Vite + React 19 + Tailwind v4）、组件实现、滚动景深动效调参与 GitHub Pages 持续部署。全站八大内容区块、WebGL 侧向射线背景与个人资料卡，都是在 AI 辅助下由我生成、调试与优化的——这是一次以我的创意为驱动、以大模型为执行杠杆的协同创作。
