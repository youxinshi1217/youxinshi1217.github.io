# 项目长期记忆（个人网站 workspace）

## 项目结构（唯一真站）
- `archive-site/`：Vite + React 19 + Tailwind v4 个人档案站，**这是唯一真正的个人网站（本地预览与后续所有改动都只看它）**。内含 8 个内容区块 + 全站侧向射线背景 + Hero 右侧个人资料卡。
- `个人资料卡/` `侧向射线/` `轮播动画/` `模糊显现/`：独立实验/设计来源项目（Next.js / React Bits 模板），**不是线上网站**，仅作组件来源与调参参考。其中 `个人资料卡/components/ProfileCard.*` 已迁移进 archive-site；`侧向射线/components/SideRays.*` 已迁移进 archive-site。

## 侧向射线背景（SideRays / React Bits，已在 archive-site 内）
- 集成位置：`archive-site/src/components/SideRays.jsx`(+`SideRays.css`)、`archive-site/src/components/AmbientBackground.jsx`（全站固定背景层）。
- 当前调参（AmbientBackground）：speed=2.8 intensity=3.5 spread=1.9 origin=top-right rayColor1=#FFD23F rayColor2=#7FD4FF saturation=1.8 blend=0.75 falloff=1.2 opacity=1.0。
- 跨框架移植坑：Vite 工程不需要 `'use client'`；射线在浅底上 alpha 由亮度驱动会不可见，必须暗底。

## 个人资料卡（ProfileCard，已在 archive-site/Hero 内）
- 集成位置：`archive-site/src/components/ProfileCard.jsx`(+`ProfileCard.css`)，由 `archive-site/src/sections/HeroSection.jsx` 在右侧渲染（替换原纯头像 img）。
- 风格已适配站点克制暖色：长青绿 #5C8C7C、陶土 #C99E6B、浅米白 #EDE9E0、像素金 #C2AE6A；蓝紫辉光改为暖金/绿微光。
- 头像素材：`archive-site/public/hero.png`（用户提供的"已去背景"透明头像，灰度修复已生效=原图原色）。原 `avatar.jpg`（带背景）已弃用、无引用。

## 模糊显现 / blur-reveal（滚动景深，已在 archive-site 内）
- 实现：`archive-site/src/components/blur-reveal/`（`useDepthBlur.js` 核心曲线 + `DepthBlur.jsx` 复用包装）。各内容 section 内**逐块**包 `<DepthBlur>`（标题+每块），Hero 整体不糊（首屏清晰）；非整段包裹（旧「时有时无」bug 根因）。
- 最终曲线参数（勿改除非用户要求）：`max=9, focus=0.25, floor=1` → 中央 50% 行程≈1px 可读，边缘 smoothstep 缓动到 9px，单调、reduced-motion 强制 0、越界夹取 [1,9]。
- **关键坑**：`DepthBlur.jsx` 自带默认 `{max,floor}` 并透传给 `useDepthBlur`，**改曲线必须同时改两个文件**，否则 `.jsx` 默认会覆盖 `.js` 默认。
- 验证脚本：`docs/verify/new_curve_check.mjs`（独立重算曲线）；生产构建用 `vite build --outDir dist-verify --emptyOutDir false` 绕开 safe-delete shim。

## 个人网站固定本地网址（最重要约定，勿改）
- **唯一真站 = `archive-site/`**，后续所有对话只针对此文件夹。
- **唯一域名：`liangjiarui.local`，固定端口 `3000` → 访问 http://liangjiarui.local:3000。不要再换域名/端口。**
- 系统 `hosts`（`C:\Windows\System32\drivers\etc\hosts`）需含 `127.0.0.1 liangjiarui.local`；该文件为 Windows 受保护文件，自动化工具无法提权写入，需用户在管理员 PowerShell 执行：`Add-Content -Path C:\Windows\System32\drivers\etc\hosts -Value '127.0.0.1 liangjiarui.local' -Encoding ASCII`。
- dev 端口锁定：`archive-site/vite.config.js` 设 `server.port=3000, strictPort=true, host=true, allowedHosts=['liangjiarui.local','localhost','127.0.0.1']`。改 vite.config 后必须重启 dev server 才生效。
- 备选（仅当 hosts 未配置时）：http://localhost:3000 端口已固定立即可用；但这只是兜底，唯一正式域名仍是 liangjiarui.local:3000。
- 切勿在 3000 上再启动 `个人资料卡/` 的 Next.js 等其它站点，以免抢占唯一域名对应的端口引发混乱。

## 部署目标：GitHub Pages（2026-08-27 起规划）
- 决策：部署到 GitHub Pages。用户 GitHub 用户名 `youxinshi1217`，仓库名 `youxinshi1217.github.io`（特殊用户/组织站点 → 根路径 `/` 发布）。
- 线上网址：`https://youxinshi1217.github.io/`（注意 `liangjiarui.local` 仅本机预览，互联网不可用）。
- `archive-site/vite.config.js` 已加 `base: '/'`（匹配根发布仓库；若改用普通仓库名则需 `base: '/仓库名/'`）。
- 自动发布：`.github/workflows/deploy.yml`（GitHub Actions，push `main` 即云端构建+发布；ubuntu-latest, node 22, 上传 dist）。
- 本地已 `git init -b main` + 提交源码（80 文件，已排除 node_modules/dist/dist_old_*/dist-verify/.bc）+ `git remote add origin https://github.com/youxinshi1217/youxinshi1217.github.io.git`。
- 部署状态（2026-08-27 晚）：✅ **已上线**，网址 **https://youxinshi1217.github.io/**。① 空仓库已建 ② 用户本机终端 `git push -u origin main` 成功（GCM 弹窗登录）③ `actions/deploy-pages` 首次部署时**自动开启 Pages**（Source=GitHub Actions），通常无需手动第 3 步；若偶尔看不到站点，去 Settings→Pages 确认 Source=GitHub Actions 并在 Actions 页重跑任务。
- 推送认证坑：本工具沙箱 Bash 无法弹浏览器登录（GCM GUI 受限），在此环境 `git push` 会卡死/失败；必须由用户在自己终端跑一次 `git push -u origin main`（弹 GitHub 登录），凭据缓存在 Windows 凭据管理器后，后续我再 push 可能可直接用。
- 环境坑：本地 `npm run build` 会被 WorkBuddy safe-delete 拦截器在清空 dist 时报错；验证编译用 `npm run build -- --outDir /tmp/xxx`（临时目录不触发 emptyDir）。真正上线构建在 GitHub 云端，无此问题。

## 文案事实口径（重要，勿写回旧表述）
- **坦克游戏**：用户实际只做了**双人对战**坦克小游戏，**游戏内没有 AI 系统**（无 AI 敌人 / AI 行为 / 智能角色）。站点文案（2026-08-31 已改）一律：项目名 `双人坦克对战`、状态 `双人对战游戏开发`；可保留"AI 辅助编程/开发"但**只能指用 AI 工具写代码的过程**，绝不暗示游戏内含 AI。
- 改动集中源：`archive-site/src/data/site.js`。切勿再写"AI 行为""角色具备智能行为""AI Tank Battle"等旧表述。

## 可复用诊断方法
- 系统 Edge 无头截图（`--headless=new --use-gl=swiftshader --virtual-time-budget=6000 --user-data-dir=独立目录`）+ Python(Pillow，venv 在 `~/.workbuddy/binaries/python/envs/default`) 像素分析，可确凿验证 WebGL 渲染/暗色/射线可见度。Edge 偶发截图失败，需循环重试 + 独立 user-data-dir 避免单例锁。
