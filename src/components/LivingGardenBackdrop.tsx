import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

interface Butterfly {
  x: number
  y: number
  vx: number
  vy: number
  wingPhase: number
  wingSpeed: number
  size: number
  hue: string
  accent: string
  turnTimer: number
}

interface Petal {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
}

export function LivingGardenBackdrop({ activeScene }: { activeScene: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Graceful fluttering butterflies & sunlit orchard pollen motes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = 0
    const butterflies: Butterfly[] = []
    const petals: Petal[] = []

    const init = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      if (butterflies.length === 0) {
        const palettes = [
          { hue: '#F2B705', accent: '#FFF6D6' },
          { hue: '#A3D65C', accent: '#E8FAD0' },
          { hue: '#60C5FF', accent: '#E0F4FF' },
          { hue: '#FDBA74', accent: '#FFF1E0' },
        ]
        const count = window.innerWidth < 640 ? 4 : 6
        for (let i = 0; i < count; i++) {
          const pal = palettes[i % palettes.length]
          butterflies.push({
            x: Math.random() * canvas.width,
            y: 90 + Math.random() * (canvas.height * 0.72),
            vx: (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.55),
            vy: (Math.random() - 0.5) * 0.35,
            wingPhase: Math.random() * Math.PI * 2,
            wingSpeed: 0.14 + Math.random() * 0.06,
            size: 6.5 + Math.random() * 4.5,
            hue: pal.hue,
            accent: pal.accent,
            turnTimer: 80 + Math.random() * 140,
          })
        }
      }
      if (petals.length === 0) {
        for (let i = 0; i < 24; i++) {
          petals.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: 0.18 + Math.random() * 0.3,
            vy: -0.12 + Math.random() * 0.25,
            size: 1.5 + Math.random() * 2.2,
            alpha: 0.2 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2,
          })
        }
      }
    }

    init()
    window.addEventListener('resize', init, { passive: true })

    const draw = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      // Soft sunlit floating garden pollen motes
      for (const p of petals) {
        p.phase += 0.015
        p.x += p.vx + Math.sin(p.phase) * 0.22
        p.y += p.vy + Math.cos(p.phase) * 0.14
        if (p.x > w + 10) p.x = -10
        if (p.y > h + 10) p.y = -10
        if (p.y < -10) p.y = h + 10

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = '#F7F3D7'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // Delicate organically fluttering garden butterflies
      for (const b of butterflies) {
        b.wingPhase += b.wingSpeed
        b.turnTimer -= 1
        if (b.turnTimer <= 0) {
          b.vy = (Math.random() - 0.5) * 0.55
          if (Math.random() < 0.25) b.vx *= -1
          b.turnTimer = 90 + Math.random() * 150
        }
        b.x += b.vx
        b.y += b.vy + Math.sin(b.wingPhase * 0.45) * 0.45

        if (b.x < -30) b.x = w + 25
        if (b.x > w + 30) b.x = -25
        if (b.y < 60) b.vy = Math.abs(b.vy) + 0.15
        if (b.y > h - 90) b.vy = -Math.abs(b.vy) - 0.15

        const flap = 0.28 + Math.abs(Math.sin(b.wingPhase)) * 0.72
        const heading = Math.atan2(b.vy, b.vx)

        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(heading * 0.25)
        ctx.globalAlpha = 0.78

        // Left & right upper/lower wings with soft luminescence
        ctx.fillStyle = b.hue
        ctx.beginPath()
        ctx.ellipse(-b.size * 0.48 * flap, -b.size * 0.28, b.size * 0.78 * flap, b.size * 0.56, -0.35, 0, Math.PI * 2)
        ctx.ellipse(b.size * 0.48 * flap, -b.size * 0.28, b.size * 0.78 * flap, b.size * 0.56, 0.35, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = b.accent
        ctx.beginPath()
        ctx.ellipse(-b.size * 0.38 * flap, b.size * 0.36, b.size * 0.52 * flap, b.size * 0.42, 0.3, 0, Math.PI * 2)
        ctx.ellipse(b.size * 0.38 * flap, b.size * 0.36, b.size * 0.52 * flap, b.size * 0.42, -0.3, 0, Math.PI * 2)
        ctx.fill()

        // Delicate body
        ctx.fillStyle = '#0E2A1D'
        ctx.beginPath()
        ctx.ellipse(0, 0, b.size * 0.12, b.size * 0.52, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', init)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#07160E]"
      aria-hidden="true"
    >
      {/* Single Seamless Unbroken Crossfading Garden & Nursery Backdrop — Hidden cleanly when activeScene is empty */}
      {activeScene && (
        <AnimatePresence mode="sync">
          <motion.img
            key={activeScene}
            src={activeScene}
            alt=""
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.25, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 5.5, ease: 'easeOut' },
            }}
            className="absolute inset-0 w-full h-full object-cover object-center will-change-[opacity,transform]"
          />
        </AnimatePresence>
      )}

      {/* Soft Natural Botanical Contrast Wash — Preserves Crisp Daylight Clarity */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,18,11,0.42) 0%, rgba(6,18,11,0.24) 45%, rgba(6,18,11,0.68) 100%)',
        }}
      />

      {/* Living Butterflies & Floating Sunlit Pollen Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-10" />
    </div>
  )
}
