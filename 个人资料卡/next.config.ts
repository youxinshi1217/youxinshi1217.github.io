import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // 允许本地固定域名访问个人网站（否则 dev server 会因 Host 头校验返回 403）
  allowedHosts: ['liangjiarui.local', 'localhost', '127.0.0.1'],
}

export default nextConfig
