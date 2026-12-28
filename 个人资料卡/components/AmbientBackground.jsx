'use client';

// AmbientBackground —— 全站背景氛围层
// 用法严格对齐 React Bits 官方示例：外层固定铺底容器提供尺寸与 relative 定位，
// <SideRays /> 作为其子节点渲染（官方组件自身是 100%x100% relative 的 canvas 容器）。

import SideRays from './SideRays'

export default function AmbientBackground() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        // 黑底兜底：即便 WebGL 失效也保持深底，避免内容浮在白底上
        background:
          'radial-gradient(120% 90% at 50% 0%, #14110d 0%, #0d0b08 55%, #0a0806 100%)',
      }}
    >
      <SideRays
        speed={2.8}
        rayColor1="#FFD23F"
        rayColor2="#7FD4FF"
        intensity={3.5}
        spread={1.9}
        origin="top-right"
        tilt={0}
        saturation={1.8}
        blend={0.75}
        falloff={1.2}
        opacity={1.0}
      />
    </div>
  )
}
