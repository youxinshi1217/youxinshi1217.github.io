# archive-site 项目约定

## 图片优化
- 透明 PNG（如 `hero.png`）转 WebP 必须保留 RGBA 透明通道，禁止 `convert("RGB")`，否则透明区域会变成黑底。
- 修改图片或加载属性后必须运行 `python scripts/test-image-alpha.py`，确认透明通道未被破坏。
- 图片文件名不变时注意浏览器缓存：Netlify 图片缓存 30 天，更新图片后应改文件名或加版本参数（如 `?v=2`）。

## 交互回归
- 改动 DriftWall、ImageCarousel 或图片加载方式后，必须运行 `node scripts/test-driftwall-animation.mjs http://localhost:3000/`（先 `npm run preview`），验证证书墙动画 transform 变化且 90/90 缩略图加载完成。
- 无头 Edge 默认 `prefers-reduced-motion: reduce`，测试必须通过 CDP `Emulation.setEmulatedMedia` 强制 `no-preference`；真实浏览器若证书墙不动，先检查系统/浏览器“减少动态效果”设置。
- 不能只用构建成功或首屏静态截图作为完成证据，必须覆盖滚动后的证书墙和轮播交互。
- 轮播主图必须绝对定位在固定尺寸/比例容器内（`absolute inset-0`），禁止让图片参与文档流高度，否则切换时新图未加载会导致容器高度塌缩、整页抖动。
- 改动 ImageCarousel/ProjectCard 后必须运行 `node scripts/test-carousel-layout-shift.mjs http://localhost:3000/`，断言切换期间 carousel 高度、下方 section 的 `offsetTop`、`#smooth-content` 高度变化均小于 2px。

## 部署与脚本
- GitHub Pages 由 Actions 构建仓库根目录的 `dist`；Netlify 部署时拖 `archive-site` 文件夹，不拖整个“个人网站”。
- `scripts/optimize-images.py` 是一次性迁移脚本，原图备份在 `_originals/`（已 gitignore），重跑前先确认源文件位置。

## 首屏性能预算
- 首屏入口 JS gzip ≤ 150KB、首屏实际加载字体 ≤ 200KB、4x CPU 下 TBT < 300ms；改动首屏后必须运行 `node scripts/test-first-load-budget.mjs http://localhost:3000/`（先 `npm run preview`）。
- 首屏禁止静态引入 framer-motion、gsap、ogl 和非首屏 sections；使用动态 `import()` + `requestIdleCallback` 延迟初始化。
- 非首屏 sections 用 IntersectionObserver 懒加载（rootMargin 0），加载完成后调用 `getSmoother()?.refresh?.()`，避免 ScrollSmoother 高度失准。
- 字体按首屏字符/剩余字符拆成 `public/fonts/first` 与 `public/fonts/rest`，由 `src/fonts.css` 的 unicode-range 按需加载；新增文案后运行 `py -3.10 scripts/build-fonts.py` 重新生成（需要 `_originals/fonts-src` 和 brotli）。
- 首屏预算测试固定手机视口 412×823；桌面大视口会让下方 section 进入视口，不能代表手机首屏。
- 导航菜单回归运行 `node scripts/test-navbar-menu.mjs http://localhost:3000/`。

## ProfileCard 方案 A 约定
- 主头像使用 `hero-blur-480/960.webp`（由 `scripts/build-avatar-blur.py` 生成，底部模糊渐隐到透明）；小头像继续使用清晰原图 `hero-480/960.webp`。
- 卡片桌面高度 700px、移动 500px；头像上移 45px（桌面）/15px（移动）；信息栏上缘约在头像 83% 高度，以下人物区域擦除融入深色背景。
- 修改头像/卡片几何后必须运行 `test-image-alpha.py`、首屏预算测试，并截图确认信息栏四周无人物边缘穿帮。
