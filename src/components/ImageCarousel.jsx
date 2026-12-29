import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import './ImageCarousel.css'

// ImageCarousel —— AI Learning Lab 探索记录轮播（Phase 专题）
// 行为：自动播放 3s/张；悬停暂停、离开续播；点击放大灯箱（全屏、ESC/点遮罩/←→ 关闭切换）；圆点+箭头导航
// 灯箱用 createPortal 渲染到 document.body，避免被 #smooth-content 的 transform 包含块困住（fixed 全屏层被裁切/错位），与证书墙 DriftWall 同款
// 降级：prefers-reduced-motion 下关闭自动播放与切换动画；非当前帧懒加载，避免 35 张拖慢首屏
export default function ImageCarousel({ images, alt = '' }) {
  const reduceMotion = useReducedMotion()
  const [current, setCurrent] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [paused, setPaused] = useState(false)
  const count = images.length
  const currentItem = (() => {
    const item = images[current]
    return typeof item === 'string' ? { src: item } : item
  })()

  const go = useCallback(
    (dir) => setCurrent((c) => (c + dir + count) % count),
    [count],
  )

  // 自动播放：3s/张；reduced-motion、悬停、灯箱开启 任一成立时暂停
  useEffect(() => {
    if (reduceMotion || paused || lightbox || count <= 1) return
    const id = setInterval(() => setCurrent((c) => (c + 1) % count), 3000)
    return () => clearInterval(id)
  }, [reduceMotion, paused, lightbox, count])

  // 预取下一张，避免自动播放切换时出现空白
  useEffect(() => {
    if (count <= 1) return
    const next = images[(current + 1) % count]
    const url = typeof next === 'string' ? next : lightbox ? next.full || next.src : next.thumb || next.src
    const img = new Image()
    img.src = url
  }, [current, images, count, lightbox])

  // 灯箱内键盘：ESC 关闭、←→ 切换
  useEffect(() => {
    if (!lightbox) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(false)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, go])

  // 打开灯箱时锁定背景滚动，避免放大时底层页面滚动（与证书墙一致）
  useEffect(() => {
    if (!lightbox) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [lightbox])

  return (
    <div
      className="ailab-carousel relative h-full min-h-[260px] w-full bg-canvas"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* 主图区：点击放大 */}
      <button
        type="button"
        className="relative block h-full w-full cursor-zoom-in focus:outline-none"
        onClick={() => setLightbox(true)}
        aria-label={`放大查看第 ${current + 1} / ${count} 张`}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.img
            key={current}
            src={currentItem.thumb || currentItem.src}
            srcSet={currentItem.srcSet}
            sizes={currentItem.sizes}
            alt={`${alt}（第 ${current + 1} 张）`}
            loading="lazy"
            decoding="async"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.35 }}
            className="absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />
        </AnimatePresence>
      </button>

      {/* 左右箭头 */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="上一张"
            className="ailab-carousel__arrow ailab-carousel__arrow--left"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="下一张"
            className="ailab-carousel__arrow ailab-carousel__arrow--right"
          >
            ›
          </button>
        </>
      )}

      {/* 圆点导航 */}
      {count > 1 && (
        <div className="ailab-carousel__dots">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`跳到第 ${i + 1} 张`}
              className={`ailab-carousel__dot ${i === current ? 'is-active' : ''}`}
            />
          ))}
        </div>
      )}

      {/* 计数 */}
      <div className="ailab-carousel__count">
        {current + 1} / {count}
      </div>

      {/* 灯箱：createPortal 到 document.body，跳出 ScrollSmoother 的 transform 包含块（与证书墙 DriftWall 同款） */}
      {createPortal(
        <AnimatePresence>
          {lightbox && (
          <motion.div
            className="ailab-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setLightbox(false)}
          >
            <button
              type="button"
              className="ailab-lightbox__close"
              aria-label="关闭"
              onClick={(e) => {
                e.stopPropagation()
                setLightbox(false)
              }}
            >
              ×
            </button>
            <img
              src={currentItem.full || currentItem.src}
              alt={`${alt}（第 ${current + 1} 张，放大查看）`}
              className="ailab-lightbox__img"
              decoding="async"
              draggable={false}
              onClick={(e) => e.stopPropagation()}
            />
            {count > 1 && (
              <>
                <button
                  type="button"
                  className="ailab-lightbox__arrow ailab-lightbox__arrow--left"
                  aria-label="上一张"
                  onClick={(e) => {
                    e.stopPropagation()
                    go(-1)
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="ailab-lightbox__arrow ailab-lightbox__arrow--right"
                  aria-label="下一张"
                  onClick={(e) => {
                    e.stopPropagation()
                    go(1)
                  }}
                >
                  ›
                </button>
              </>
            )}
            <div className="ailab-lightbox__count">
              {current + 1} / {count}
            </div>
          </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
