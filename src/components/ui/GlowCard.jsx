import ElectricBorder from './ElectricBorder'

// GlowCard —— 发光高亮卡容器（Phase 2 新增）
// 用 <ElectricBorder> 包裹一个暗色内层面板（bg-surface），形成「电光描边 + 暗底内容」的发光卡。
// 内层面板不自带 hairline 描边（电光即边框），borderRadius 与电光环一致，避免双线/错位。
// 默认参数即用户指定：color=#10b99c  speed=2.6  chaos=0.01  thickness=2  borderRadius=16
//   - chaos=0.01：极低扰动 → 电光呈一圈干净的细环，而非炸裂光晕（贴合站点「克制」基调）
//   - color=#10b99c：亮薄荷青，比站点 pine 更亮，本质是个点缀辉光色

const GlowCard = ({
  children,
  className,
  innerClassName,
  color = '#10b99c',
  speed = 2.6,
  chaos = 0.01,
  thickness = 2,
  borderRadius = 16
}) => {
  return (
    <ElectricBorder
      color={color}
      speed={speed}
      chaos={chaos}
      thickness={thickness}
      borderRadius={borderRadius}
      className={className}
    >
      <div
        className={`w-full bg-surface ${innerClassName ?? ''}`}
        style={{ borderRadius }}
      >
        {children}
      </div>
    </ElectricBorder>
  )
}

export default GlowCard
