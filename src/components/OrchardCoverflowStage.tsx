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

// 3D Fanned Coverflow Stage — Modeled Directly After the Signature NutriField Bio-Tonics Carousel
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
    <div className="space-y-6 select-none">
      {/* Top Label Bar */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E5D3A1]">
            BLUEBERRY ESSENCE &amp; EUROPEAN IMPORTED HDP SAPLINGS
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAll}
          className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E5D3A1] hover:text-white transition-colors cursor-pointer"
        >
          View Catalog →
        </button>
      </div>

      {/* 3D Fanned Coverflow Deck — Overflow-Hidden Prevents Any Mobile Horizontal Scroll Glitch */}
      <div className="relative h-[340px] sm:h-[390px] w-full flex items-center justify-center overflow-hidden">
        {/* Left / Right Subtle Navigation Arrows */}
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label="Previous item"
          className="absolute left-1 sm:left-4 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-[#1E7A43] border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Next item"
          className="absolute right-1 sm:right-4 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-[#1E7A43] border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {items.map((item, idx) => {
          // Circular shortest offset (-2, -1, 0, +1, +2)
          let offset = idx - activeIdx
          if (offset > items.length / 2) offset -= items.length
          if (offset < -items.length / 2) offset += items.length

          const abs = Math.abs(offset)
          const isCenter = offset === 0
          const translateX = offset * (isMobile ? 112 : 175)
          const scale = isCenter ? 1 : abs === 1 ? 0.84 : 0.68
          const opacity = isCenter ? 1 : abs === 1 ? 0.82 : 0.42
          const zIndex = 20 - abs * 5

          return (
            <motion.div
              key={item.id}
              animate={{
                x: translateX,
                scale,
                opacity,
                rotateY: offset * -10,
              }}
              transition={{ type: 'spring', stiffness: 200, damping: 26 }}
              style={{ zIndex, willChange: 'transform, opacity' }}
              onClick={() => {
                if (!isCenter) setActiveIdx(idx)
              }}
              className={`absolute w-[235px] sm:w-[275px] h-[310px] sm:h-[360px] rounded-[26px] overflow-hidden cursor-pointer transition-shadow duration-300 ${
                isCenter
                  ? 'border border-[#E5D3A1]/75 shadow-[0_26px_70px_rgba(0,0,0,0.7)]'
                  : 'border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.45)]'
              }`}
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25" />

              {/* Subtle Origin Badge */}
              <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/18 text-[10px] font-semibold tracking-wider text-[#E5D3A1]">
                {item.originTag}
              </span>

              {/* Docked Center Action Pill — Matches Signature NutriField Demo Pill */}
              {isCenter && (
                <div className="absolute inset-x-4 bottom-4 flex justify-center">
                  <button
                    type="button"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                    onClick={(e) => {
                      e.stopPropagation()
                      onPick(item.id, item.step, item.image, e.currentTarget)
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#091810]/85 hover:bg-[#1E7A43] backdrop-blur-md border border-[#E5D3A1]/55 text-white text-[11px] font-bold uppercase tracking-[0.14em] shadow-xl transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#E5D3A1]" />
                    <span>
                      {qty > 0
                        ? `In Bucket (${qty}) · +${item.step}`
                        : item.step > 1
                          ? `Pick ${item.step} · ₹${item.price}`
                          : `Add to Bucket · ₹${item.price}`}
                    </span>
                  </button>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Centered Editorial Caption Below Active Card */}
      <div className="text-center space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E5D3A1]">
          {active.category} · {active.meta} · ₹{active.price.toLocaleString('en-IN')}
        </p>
        <h3 className="font-heading text-3xl sm:text-4xl font-semibold text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
          {active.name}
        </h3>
        {/* Subtle Indicator Dots */}
        <div className="flex items-center justify-center gap-2 pt-2">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Show ${item.name}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIdx ? 'w-7 bg-[#E5D3A1]' : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
