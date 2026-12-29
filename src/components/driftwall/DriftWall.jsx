import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './DriftWall.css'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const columnFactor = (index, variance) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1
  return 1 + variance * pseudo
}

const DriftWall = ({
  items = [],
  columns = 5,
  tileWidth = 180,
  tileHeight = 120,
  gap = 14,
  radius = 10,
  tilt = 14,
  turn = -12,
  roll = 0,
  perspective = 1200,
  depth = 100,
  speed = 38,
  direction = 'up',
  variance = 0.4,
  parallax = 0.5,
  pauseOnHover = false,
  lift = 48,
  fade = 0.55,
  dim = 0.5,
  grayscale = false,
  overlayColor = '#0f0e0c',
  className = '',
  style,
}) => {
  const containerRef = useRef(null)
  const planeRef = useRef(null)
  const trackRefs = useRef([])
  const rafRef = useRef(null)

  const offsetsRef = useRef([])
  const velocitiesRef = useRef([])
  const hoveredColRef = useRef(-1)
  const wallHoveredRef = useRef(false)
  const pointerRef = useRef({ x: 0, y: 0 })
  const pointerDampedRef = useRef({ x: 0, y: 0 })
  const lastTsRef = useRef(null)

  const [containerHeight, setContainerHeight] = useState(520)
  const [activeId, setActiveId] = useState(null)
  const activeIdRef = useRef(null)
  const [reduced, setReduced] = useState(false)
  const [lightbox, setLightbox] = useState(null) // { image, alt } | null
  const lightboxRef = useRef(false)
  const tooltipRef = useRef(null)

  useEffect(() => {
    setReduced(prefersReducedMotion())
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // ESC 关闭 Lightbox
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && lightboxRef.current) setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 禁止页面滚动（打开 Lightbox 时）
  useEffect(() => {
    if (lightbox) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [lightbox])

  const columnItems = useMemo(() => {
    const cols = Array.from({ length: columns }, () => [])
    items.forEach((item, i) => cols[i % columns].push(item))
    return cols.map((col) => (col.length ? col : items.slice(0, 1)))
  }, [items, columns])

  const columnMeta = useMemo(() => {
    const unit = tileHeight + gap
    return columnItems.map((col) => {
      const copyHeight = Math.max(unit, col.length * unit)
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1)
      return { copyHeight, copies }
    })
  }, [columnItems, tileHeight, gap, containerHeight])

  useLayoutEffect(() => {
    if (!containerRef.current) return
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height || 520)
    })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  const baseVelocities = useMemo(() => {
    const dirSign = direction === 'up' ? 1 : -1
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1
      return speed * columnFactor(c, variance) * dirSign * altSign
    })
  }, [columnItems, speed, direction, variance])

  useEffect(() => {
    offsetsRef.current = columnMeta.map((meta, c) =>
      meta.copyHeight * ((c * 0.37) % 1),
    )
    velocitiesRef.current = columnItems.map(() => 0)
  }, [columnMeta, columnItems])

  const applyPlaneTransform = useCallback(
    (px, py) => {
      const plane = planeRef.current
      if (!plane) return
      plane.style.transform =
        `translate(-50%, -50%) scale(1.15) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`
    },
    [tilt, turn, roll, depth],
  )

  // 静态单帧（reduced / 离屏预热 / 停止态）：让平面与瓦片落在正确位置。
  // 注意：.drift-wall__plane 的 CSS 无默认 transform，必须显式 applyPlaneTransform 落地平面。
  // 提到组件作用域，供「空闲预热」effect 复用（避免重复定义）。
  const renderStatic = useCallback(() => {
    applyPlaneTransform(0, 0)
    for (let c = 0; c < trackRefs.current.length; c++) {
      const el = trackRefs.current[c]
      const meta = columnMeta[c]
      if (el && meta) el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`
    }
  }, [applyPlaneTransform, columnMeta])

  useEffect(() => {
    const animate = (ts) => {
      if (lastTsRef.current === null) lastTsRef.current = ts
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000)
      lastTsRef.current = ts

      const maxTilt = parallax * 8
      const targetX = pointerRef.current.x * maxTilt
      const targetY = -pointerRef.current.y * maxTilt
      const damp = 1 - Math.exp(-dt / 0.12)
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y)

      if (!reduced) {
        for (let c = 0; c < trackRefs.current.length; c++) {
          const meta = columnMeta[c]
          if (!meta) continue
          const paused = wallHoveredRef.current && pauseOnHover
          const factor = paused || hoveredColRef.current === c ? 0 : 1
          const target = baseVelocities[c] * factor

          const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28))
          velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease
          let next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt
          next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight
          offsetsRef.current[c] = next

          const el = trackRefs.current[c]
          if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`
        }
      } else {
        for (let c = 0; c < trackRefs.current.length; c++) {
          const el = trackRefs.current[c]
          const meta = columnMeta[c]
          if (el && meta) el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`
        }
      }

      // 注：悬浮提示已移至 handlePointerMove 用指针坐标定位（见下），
      // 避免动画循环每帧对瓦片调 getBoundingClientRect 强制同步重排（hover 卡顿主因）。

      rafRef.current = requestAnimationFrame(animate)
    }

    const start = () => {
      if (rafRef.current) return
      // 归零时间戳：恢复时首帧 dt=0，从暂停处平滑继续，不跳变
      lastTsRef.current = null
      if (reduced) {
        renderStatic()
      } else {
        rafRef.current = requestAnimationFrame(animate)
      }
    }
    const stop = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTsRef.current = null
    }

    // 减动效：不跑循环，只画一次静态帧
    if (reduced) {
      start()
      return () => { stop() }
    }

    // 性能优化（进视口调度）：滚动到（含底部 150px 预热）才运行，离开即暂停。
    // 与 ElectricBorder 同一套参数，消除「滚到证书墙那一瞬卡一下」。
    let visible = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !visible) {
          visible = true
          start()
        } else if (!entry.isIntersecting && visible) {
          visible = false
          stop()
        }
      },
      { threshold: 0, rootMargin: '0px 0px 150px 0px' },
    )
    if (containerRef.current) io.observe(containerRef.current)

    return () => {
      io.disconnect()
      stop()
    }
  }, [baseVelocities, columnMeta, pauseOnHover, parallax, reduced, applyPlaneTransform, renderStatic])

  // 说明：原「空闲预热」effect 已移除——它把 30 张原图（176MP）常驻解码位图（≈700MB RAM），
  // 却帮不上真正的「GPU 纹理按原生分辨率上传」卡顿；缩图到显示尺寸后解码本就极快，留着徒增内存。

  const activate = useCallback((id, index) => {
    activeIdRef.current = id
    hoveredColRef.current = index
    setActiveId(id)
  }, [])
  const release = useCallback(() => {
    activeIdRef.current = null
    hoveredColRef.current = -1
    setActiveId(null)
  }, [])

  const handlePointerMove = useCallback(
    (e) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      if (parallax > 0 && !reduced) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5,
        }
      }
      // 性能优化：用事件自身 e.target 命中瓦片，避免 document.elementFromPoint
      // 每次 pointermove 强制浏览器全页同步 hit-test（reflow），是 hover 卡顿主因。
      const tip = tooltipRef.current
      const tile = e.target && e.target.closest ? e.target.closest('[data-tile-id]') : null
      if (!tile) {
        // 指针落在瓦片间隙：隐藏提示气泡（零重排）
        if (tip) tip.style.opacity = '0'
        return
      }
      const id = tile.dataset.tileId
      activeIdRef.current = id
      hoveredColRef.current = Number(tile.dataset.col)
      setActiveId(id)
      // 悬浮提示直接用指针视口坐标定位（tooltip 为 position:fixed），
      // 不走 getBoundingClientRect，避免每帧强制重排。
      if (tip) {
        tip.textContent = tile.dataset.label || ''
        tip.style.left = `${e.clientX}px`
        tip.style.top = `${e.clientY - 12}px`
        tip.style.opacity = '1'
      }
    },
    [parallax, reduced],
  )

  const handlePointerLeaveWall = useCallback(() => {
    wallHoveredRef.current = false
    pointerRef.current = { x: 0, y: 0 }
    if (tooltipRef.current) tooltipRef.current.style.opacity = '0'
    release()
  }, [release])

  // 点击证书 → 打开 Lightbox
  const handleTileClick = useCallback(
    (e, item) => {
      if (lightbox) return // 已打开则不重复触发
      setLightbox({ image: item.image || item.thumb, alt: item.alt })
    },
    [lightbox],
  )

  const cssVars = useMemo(
    () => ({
      '--dw-tile-w': `${tileWidth}px`,
      '--dw-tile-h': `${tileHeight}px`,
      '--dw-gap': `${gap}px`,
      '--dw-radius': `${radius}px`,
      '--dw-perspective': `${perspective}px`,
      '--dw-lift': `${lift}px`,
      '--dw-dim': dim,
      '--dw-gray': grayscale ? 1 : 0,
      '--dw-overlay': overlayColor,
      '--dw-edge': `${Math.max(0, (1 - fade) * 100)}%`,
      ...style,
    }),
    [tileWidth, tileHeight, gap, radius, perspective, lift, dim, grayscale, overlayColor, fade, style],
  )

  const renderTile = (item, id, colIndex) => {
    const inner = (
      <span className="drift-wall__inner">
        <img
          src={item.thumb || item.image}
          alt={item.alt ?? ''}
          width={340}
          height={227}
          loading="eager"
          decoding="async"
          fetchPriority="low"
          draggable={false}
          onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
        />
        <span className="drift-wall__overlay" aria-hidden="true" />
      </span>
    )
    const commonProps = {
      className: `drift-wall__tile${activeId === id ? ' is-active' : ''}`,
      'data-tile-id': id,
      'data-col': colIndex,
      'data-label': item.alt ?? '',
      onFocus: () => activate(id, colIndex),
      onBlur: release,
    }
    if (item.href) {
      return (
        <a
          key={id}
          href={item.href}
          target="_blank"
          rel="noreferrer noopener"
          {...commonProps}
          onClick={(e) => {
            // 有 href 时由链接处理；没有 href 时点击触发 Lightbox
          }}
        >
          {inner}
        </a>
      )
    }
    return (
      <div
        key={id}
        tabIndex={0}
        role="button"
        aria-label={item.alt ?? 'tile'}
        {...commonProps}
        onClick={() => handleTileClick(null, item)}
      >
        {inner}
      </div>
    )
  }

  const rootClass = ['drift-wall', reduced ? 'drift-wall--reduced' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <div
        ref={containerRef}
        className={rootClass}
        style={cssVars}
        onPointerMove={handlePointerMove}
        onPointerEnter={() => {
          wallHoveredRef.current = true
        }}
        onPointerLeave={handlePointerLeaveWall}
        role="group"
        aria-label="证书轮播"
      >
        <div ref={planeRef} className="drift-wall__plane">
          {columnItems.map((col, c) => {
            const meta = columnMeta[c]
            const copies = Array.from({ length: meta.copies })
            return (
              <div className="drift-wall__col" key={`col-${c}`}>
                <div
                  className="drift-wall__track"
                  ref={(el) => (trackRefs.current[c] = el)}
                >
                  {copies.map((_, copyIndex) =>
                    col.map((item, itemIndex) =>
                      renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c),
                    ),
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Lightbox：点击证书后全屏放大。
          用 createPortal 渲染到 document.body，避免被 #smooth-content 的 transform
          新建的包含块困住（否则 fixed 全屏层会错位/随滚动移动）。 */}
      {lightbox &&
        createPortal(
          <div
            className="cert-lightbox"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`查看证书：${lightbox.alt}`}
          >
            <div className="cert-lightbox__backdrop" aria-hidden="true" />
            <button
              className="cert-lightbox__close"
              onClick={() => setLightbox(null)}
              aria-label="关闭"
            >
              ✕
            </button>
            <img
              src={lightbox.image}
              alt={lightbox.alt}
              className="cert-lightbox__img"
              decoding="async"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="cert-lightbox__caption">{lightbox.alt}</p>
          </div>,
          document.body,
        )}
      {createPortal(<div ref={tooltipRef} className="cert-tooltip" aria-hidden="true" />, document.body)}
    </>
  )
}

export default DriftWall
