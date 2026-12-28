# Phase 1 开发计划 — AI × IoT 成长档案网站

> **文档定位：施工计划（Plan），不是状态记录（PSA）。**
> 开工前/开工中写规划；完工后由 PSA 记录状态。

- 项目：梁家睿 · AI × IoT 成长档案
- 版本：Phase1-Development-Plan V1.0
- 计划日期：2026-08-21
- 执行依据：`site-spec.json`(V2.0) 为施工图，`PSA` 为状态锚点，本文件为施工步骤

---

## 一、工程定位

| 维度 | 方案 |
|------|------|
| 框架 | React 18（Vite 构建，JavaScript） |
| 构建工具 | Vite |
| 样式 | Tailwind CSS v4（CSS-first，`@theme` 注入设计 token） |
| 动画 | Framer Motion |
| 图标 | Lucide React |
| 入口目录 | `archive-site/`（与根目录设计文档隔离） |
| 语言 | 中文（zh-CN） |

初始化命令：`npm create vite@latest archive-site -- --template react`

---

## 二、目录结构规划

```
archive-site/
├─ index.html                 # 语言、字体、SEO、标题
├─ vite.config.js             # 挂载 @tailwindcss/vite 插件
├─ public/
│  └─ favicon.svg             # 克制档案风小图标
└─ src/
   ├─ main.jsx                # React 挂载入口
   ├─ App.jsx                 # 根组件 → 渲染 Layout
   ├─ index.css               # Tailwind 入口 + 设计 token
   ├─ components/             # 可复用基础组件
   │  └─ Layout.jsx           # 页面骨架布局
   ├─ sections/               # 页面主要区域组件（按需求逐个开发）
   ├─ data/
   │  └─ site.js              # 静态内容数据源（映射 site-spec）
   └─ assets/
      ├─ images/              # 图片素材
      └─ pixel/               # 低饱和像素角标/分隔符
```

### index.css 已注入的设计 token（映射 site-spec.json）

| CSS 变量 | 值 | 用途 |
|----------|-----|------|
| `--color-canvas` | `#F4F1E9` | 页面背景（暖纸底） |
| `--color-surface` | `#FFFFFF` | 卡片表面 |
| `--color-ink` | `#2B2B28` | 主文字（墨色） |
| `--color-ink-soft` | `#6E6A61` | 次要文字 |
| `--color-hairline` | `#E7E2D6` | 分隔线/描边 |
| `--color-pine` | `#3E6B5E` | 主轴点缀（长青绿） |
| `--color-clay` | `#B48A5A` | 辅助点缀（陶土） |
| `--color-pixel` | `#9A8A4F` | 像素彩蛋（低饱和） |
| `--color-ai` | `#7C8B6F` | AI 交互点缀 |
| `--font-serif-cn | `Noto Serif SC` | 封面/标题衬线体 |
| `--content-max` | `1040px` | 内容最大宽度 |
| `--section-pad-top` | `88px` | 区块顶部留白 |

> Tailwind 类名映射：`bg-canvas`、`bg-surface`、`text-ink`、`text-ink-soft`、
> `border-hairline`、`bg-pine`、`border-clay`、`max-w-(--content-max)`、`pt-(--section-pad-top)` 等。

---

## 三、组件规划（对应 site-spec sections）

| 顺序 | 组件 | section id | 布局类型 |
|------|------|-----------|----------|
| 0 | `Layout` | — | 页面骨架（已完成占位） |
| 1 | `ArchiveNavbar` | archive-navbar | top-bar plain，sticky-on-scroll |
| 2 | `HeroSection` | hero | 左文右头像 |
| 3 | `StorySection` | story | journal-text |
| 4 | `JourneyTimeline` | journey | 垂直时间线，viewpoint 逐节点点亮 |
| 5 | `CapabilityMap` | capability | 学习路径式（探索→实践→应用） |
| 6 | `WorksSection` | works | project-cards（证据中心） |
| 7 | `CertificateWall` | certification | compact-grid |
| 8 | `AIDesk` | ai-desk | 档案卡片 + 预设问题（非聊天） |
| 9 | `FutureVision` | future-vision | centered-text |
| 10 | `ContactSection` | contact | simple-links |
| 11 | `Footer` | — | 页脚 |

---

## 四、数据文件规划（`src/data/`）

- `site.js` — 站点身份、导航、Hero 文案（已建）
- 后续按模块拆分：`story.js`、`journey.js`、`capability.js`、`works.js`、`certificates.js`、`ai-desk.js`、`contact.js`
- 原则：**内容与视图分离**，文案集中在 data 层，遵循 site-spec 的 copy rules

---

## 五、开发顺序（模块化，一次一个）

| 步骤 | 模块 | 产出（完成后） | 状态 |
|------|------|---------------|------|
| 1 | 工程初始化 | Vite 项目 + 依赖 + token | ✅ 已完成（首个可运行版本跑通） |
| 2 | 基础页面框架 | Layout 骨架 + 占位 | ✅ 已完成 |
| 3 | Hero 模块 | HeroSection | ⏳ 下一步 |
| 4 | 导航模块 | ArchiveNavbar | ⬜ |
| 5 | 项目展示模块 | WorksSection | ⬜ |
| 6 | 成长轨迹模块 | JourneyTimeline | ⬜ |
| 7 | 能力路径模块 | CapabilityMap | ⬜ |
| 8 | AI 探索台模块 | AIDesk | ⬜ |
| 9 | 认证/兴趣/未来/联系 | 其余 sections | ⬜ |
| 10 | 动效与收尾 | 动画、响应式、资源替换 | ⬜ |

> 每个模块完成后，按 PSA 约定在 `DEV-PSA` 记录状态并推进下一步，
> 不重构已完成模块（minimal diff）。

---

## 六、设计纪律（不可破坏）

遵循 site-spec.json 的约束：

- **杜绝**：泛蓝、玻璃拟态、霓虹/发光光晕、打字机效果、鼠标跟随粒子、3D模型、大量粒子背景、自动播放音乐、复杂 loading、机器人脸、代码雨、AI 模板感
- **禁词**：精通、多年经验、资深、专家（只能用：探索、熟悉、正在学习、逐步构建）
- **动效原则**：轻量、辅助阅读、动环境不动脸
- **AI 探索台**：预设问答的档案式展示，非聊天机器人，不设自由输入框
- **内容权重**：学习 30% / 实践 40% / 未来与 AI 30%

---

## 七、本阶段验收（首个可运行版本）

- [x] `npm run dev` 可启动，`localhost:5173` 正常渲染
- [x] Tailwind v4 设计 token 生效（暖纸底 #F4F1E9、墨色 #2B2B28、衬线标题）
- [x] 目录结构（components/sections/data/assets）建立
- [x] 模板默认资源清理，favicon 替换为克制风格
- [x] 施工计划文档落盘（本文件）

下一步：开始 **Hero 模块（HeroSection）** 开发。