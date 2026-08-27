import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // 部署到 GitHub Pages（仓库名 youxinshi1217.github.io，根路径发布）
  base: '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 3000,
    strictPort: true,
    allowedHosts: ['liangjiarui.local', 'localhost', '127.0.0.1'],
  },
  preview: {
    host: true,
    port: 3000,
    strictPort: true,
    allowedHosts: ['liangjiarui.local', 'localhost', '127.0.0.1'],
  },
})
