import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react'

export interface CoverflowProduct {
  id: string
  category: string
  meta: string
  name: string
  price: number
  step: number
  image: string
  originTag: string
}

interface Props {
  items: CoverflowProduct[]
  basket: Record<string, number>
  onPick: (id: string, delta: number, image?: string, triggerEl?: HTMLElement | null) => void
  onOpenAll: () => void
}

// 3D Fanned Coverflow Stage — Optimized for Both Mobile (390px) & Desktop (1440px)
export function OrchardCoverflowStage({ items, basket, onPick, onOpenAll }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = () => setIsMobile(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length)
    }, 2400)
    return () => window.clearInterval(timer)
  }, [items.length, paused])

  const stepBy = (dir: number) => {
    setActiveIdx((prev) => (prev + dir + items.length) % items.length)
  }

  const active = items[activeIdx]
  const qty = basket[active.id] || 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5 select-none"
    >
      {/* Top Label Bar — High-Contrast Readable on Mobile & Desktop */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.26em] text-[#E5D3A1] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          BLUEBERRY ESSENCE &amp; EU HDP SAPLINGS
        </p>
        <button
          type="button"
          onClick={onOpenAll}
          className="text-[11px] font-bold uppercase tracking-[0.16em] text-white bg-black/45 hover:bg-[#1E7A43] px-3 py-1 rounded-full border border-white/20 transition-colors cursor-pointer"
        >
          View All →
        </button>
      </div>

      {/* 3D Fanned Coverflow Deck — Zero Overflow, Crisp Arrows, Smooth GPU Spring */}
      <div className="relative h-[300px] sm:h-[380px] w-full flex items-center justify-center overflow-hidden">
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label="Previous item"
          className="absolute left-1 sm:left-4 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 hover:bg-[#1E7A43] border border-white/25 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Next item"
          className="absolute right-1 sm:right-4 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 hover:bg-[#1E7A43] border border-white/25 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {items.map((item, idx) => {
          let offset = idx - activeIdx
          if (offset > items.length / 2) offset -= items.length
          if (offset < -items.length / 2) offset += items.length

          const abs = Math.abs(offset)
          const isCenter = offset === 0
          const translateX = offset * (isMobile ? 96 : 175)
          const scale = isCenter ? 1 : abs === 1 ? 0.82 : 0.65
          const opacity = isCenter ? 1 : abs === 1 ? 0.78 : isMobile ? 0 : 0.4
          const zIndex = 20 - abs * 5

          return (
            <motion.div
              key={item.id}
              animate={{
                x: translateX,
                scale,
                opacity,
                rotateY: offset * (isMobile ? -6 : -10),
              }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              style={{ zIndex, willChange: 'transform, opacity' }}
              onClick={() => {
                if (!isCenter) setActiveIdx(idx)
              }}
              className={`absolute w-[215px] sm:w-[275px] h-[280px] sm:h-[355px] rounded-[24px] overflow-hidden cursor-pointer ${
                isCenter
                  ? 'border border-[#E5D3A1]/80 shadow-[0_20px_56px_rgba(0,0,0,0.75)]'
                  : 'border border-white/15 shadow-[0_12px_28px_rgba(0,0,0,0.45)]'
              }`}
            >
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30" />

              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-[10px] font-bold tracking-wider text-[#E5D3A1]">
                {item.originTag}
              </span>

              {isCenter && (
                <div className="absolute inset-x-3 bottom-3.5 flex justify-center">
                  <button
                    type="button"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                    onClick={(e) => {
                      e.stopPropagation()
                      onPick(item.id, item.step, item.image, e.currentTarget)
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#091810]/90 hover:bg-[#1E7A43] backdrop-blur-md border border-[#E5D3A1]/65 text-white text-[11px] font-bold uppercase tracking-[0.12em] shadow-xl transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#E5D3A1]" />
                    <span>
                      {qty > 0
                        ? `In Bucket (${qty}) · +${item.step}`
                        : item.step > 1
                          ? `Pick ${item.step} · ₹${item.price}`
                          : `Add · ₹${item.price}`}
                    </span>
                  </button>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Razor-Sharp Readable Caption Pill for Mobile & Desktop */}
      <div className="mx-auto max-w-md text-center rounded-2xl bg-[#05140B]/70 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border border-white/15 sm:border-0 px-4 py-3 sm:p-0 space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E5D3A1]">
          {active.category} · ₹{active.price.toLocaleString('en-IN')}
        </p>
        <h3 className="font-heading text-2xl sm:text-4xl font-semibold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
          {active.name}
        </h3>
        <div className="flex items-center justify-center gap-2 pt-1.5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Show ${item.name}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIdx ? 'w-7 bg-[#E5D3A1]' : 'w-2 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
