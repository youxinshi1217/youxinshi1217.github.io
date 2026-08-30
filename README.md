# archive-site — AI × IoT 成长档案网站：https://youxinshi1217.github.io/ 

梁家睿 · AI × IoT 成长档案个人网站前端工程（考核用 AI 个人简历选拔）。

- 框架：React 18 + Vite
- 样式：Tailwind CSS v4（设计 token 见 `src/index.css` 的 `@theme`）
- 动画：Framer Motion · 图标：Lucide React

## 开始开发

```bash
cd archive-site
npm install
npm run dev      # 开发服务器 http://localhost:5173
npm run build    # 生产构建
```

> Windows 本机 PowerShell 执行策略限制了 `.ps1`，如 `npm` 失效可用 `npm.cmd`。

## 目录说明

```
src/
├─ components/   # 可复用基础组件（Layout 等）
├─ sections/     # 页面主要区域组件（逐模块开发）
├─ data/         # 静态内容数据源（映射 site-spec.json）
└─ assets/       # images / pixel 素材占位
```

## 项目定位

- **施工图**：`site-spec.json`（根目录）— 具体页面实现规格
- **施工计划**：`../docs/Phase1-Development-Plan.md` — 本阶段开发步骤
- **状态锚点**：`../DEV-PSA-*.md` — 完工后记录开发状态
- 开发遵循 site-spec 设计纪律（克制档案/期刊风，禁蓝/玻璃/霓虹）。

## 开发纪律

- 一次开发一个模块，完成后记录 PSA 状态，不重构已完成模块。
- 内容与视图分离，文案集中在 `src/data/`。
- 图片先占位后替换（位置定好，最后放真实素材）。
