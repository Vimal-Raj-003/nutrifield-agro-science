import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown,
  CheckCircle2,
  FlaskConical,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  X,
} from 'lucide-react'
import { COPY, NURSERY_PLANTS, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

interface Props {
  lang: Lang
  onSceneChange: (scene: string) => void
}

type PillarKey = 'hero' | 'blueberry' | 'nursery' | 'soil' | 'about'

interface FlyingItem {
  id: number
  image: string
  fromX: number
  fromY: number
  toX: number
  toY: number
}

const BLUEBERRY_BACKDROPS = [
  '/images/photos/blueberry-orchard.jpg',
  '/images/photos/blueberry-essence-extract.jpg',
  '/images/photos/blueberry-pack-seal.jpg',
]

const NURSERY_BACKDROPS = [
  '/images/photos/hdp-nursery.jpg',
  '/images/photos/nursery-sapling-care.jpg',
  '/images/photos/hero-apple-orchard.jpg',
]

const SOIL_BACKDROPS = [
  '/images/photos/soil-sample-collect.jpg',
  '/images/photos/soil-testing-lab.jpg',
]

const PLANT_PRICES: Record<string, number> = {
  'apple-gala-m9': 240,
  'apple-jeromine-mm106': 220,
  'blueberry-southern-highbush': 320,
  'persimmon-fuyu': 290,
  'rootstock-m9-mm106': 140,
}

const BLUEBERRY_PACKS = [
  {
    id: 'bb-essence-250',
    name: 'Pure Blueberry Botanical Essence',
    pack: '250 ml Glass Bottle',
    price: 680,
    image: '/images/photos/blueberry-essence-extract.jpg',
  },
  {
    id: 'bb-concentrate-500',
    name: 'Cold-Pressed Blueberry Concentrate',
    pack: '500 ml Dark Glass',
    price: 1250,
    image: '/images/photos/blueberry-pack-seal.jpg',
  },
  {
    id: 'bb-dried-pack',
    name: 'Orchard-Sealed Blueberry Pack',
    pack: '200 g Matte Pouch',
    price: 490,
    image: '/images/photos/blueberry-orchard.jpg',
  },
]

const ITEM_META: Record<string, { name: string; price: number }> = {
  ...Object.fromEntries(
    NURSERY_PLANTS.map((p) => [p.id, { name: p.name, price: PLANT_PRICES[p.id] || 240 }]),
  ),
  ...Object.fromEntries(BLUEBERRY_PACKS.map((b) => [b.id, { name: b.name, price: b.price }])),
}

function rateMetric(val: number, low: number, high: number) {
  if (val < low) return { label: 'Low', color: 'bg-[#C0453A] text-white' }
  if (val > high) return { label: 'High', color: 'bg-[#C9922E] text-white' }
  return { label: 'Optimal', color: 'bg-[#1E7A43] text-white' }
}

export function GardenExperience({ lang, onSceneChange }: Props) {
  const t = COPY[lang]
  const basketBtnRef = useRef<HTMLButtonElement>(null)

  // Calm section-aware background state
  const [activePillar, setActivePillar] = useState<PillarKey>('hero')
  const [bbStep, setBbStep] = useState(0)
  const [nursStep, setNursStep] = useState(0)
  const [soilStep, setSoilStep] = useState(0)

  // Unified Basket (Blueberry Packs + Nursery Saplings) with Fly-Into-Basket animation
  const [basket, setBasket] = useState<Record<string, number>>({})
  const [basketOpen, setBasketOpen] = useState(false)
  const [basketPulse, setBasketPulse] = useState(false)
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([])

  const [nName, setNName] = useState('')
  const [nPhone, setNPhone] = useState('')
  const [nVillage, setNVillage] = useState('')
  const [nConsent, setNConsent] = useState(false)
  const [nBusy, setNBusy] = useState(false)
  const [nRef, setNRef] = useState<string | null>(null)
  const [nErr, setNErr] = useState<string | null>(null)

  // Soil Lab Calculator & Booking
  const [ph, setPh] = useState(6.2)
  const [soc, setSoc] = useState(0.55)
  const [nitrogen, setNitrogen] = useState(240)
  const [boron, setBoron] = useState(0.45)
  const [sName, setSName] = useState('')
  const [sPhone, setSPhone] = useState('')
  const [sVillage, setSVillage] = useState('')
  const [sConsent, setSConsent] = useState(false)
  const [sBusy, setSBusy] = useState(false)
  const [sRef, setSRef] = useState<string | null>(null)
  const [sErr, setSErr] = useState<string | null>(null)

  // Preload all scene photos so crossfades remain silky smooth
  useEffect(() => {
    ;[
      '/images/photos/hero-apple-orchard.jpg',
      '/images/photos/smart-farmer-orchard.jpg',
      ...BLUEBERRY_BACKDROPS,
      ...NURSERY_BACKDROPS,
      ...SOIL_BACKDROPS,
    ].forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Calm section observer (higher threshold prevents abrupt background jumps)
  useEffect(() => {
    const sections: Array<{ id: string; pillar: PillarKey }> = [
      { id: 'hero', pillar: 'hero' },
      { id: 'blueberry', pillar: 'blueberry' },
      { id: 'nursery', pillar: 'nursery' },
      { id: 'soil-test', pillar: 'soil' },
      { id: 'about', pillar: 'about' },
      { id: 'contact', pillar: 'about' },
    ]
    const observers: IntersectionObserver[] = []
    for (const s of sections) {
      const el = document.getElementById(s.id)
      if (!el) continue
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActivePillar(s.pillar)
          }
        },
        { threshold: 0.45 },
      )
      io.observe(el)
      observers.push(io)
    }
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  // Silent natural background cycle (no visible stage boxes or labels)
  useEffect(() => {
    if (activePillar === 'hero' || activePillar === 'about') return
    const id = window.setInterval(() => {
      if (activePillar === 'blueberry') {
        setBbStep((i) => (i + 1) % BLUEBERRY_BACKDROPS.length)
      } else if (activePillar === 'nursery') {
        setNursStep((i) => (i + 1) % NURSERY_BACKDROPS.length)
      } else if (activePillar === 'soil') {
        setSoilStep((i) => (i + 1) % SOIL_BACKDROPS.length)
      }
    }, 4500)
    return () => window.clearInterval(id)
  }, [activePillar])

  // Sync current scene photo to LivingGardenBackdrop
  useEffect(() => {
    if (activePillar === 'blueberry') {
      onSceneChange(BLUEBERRY_BACKDROPS[bbStep])
    } else if (activePillar === 'nursery') {
      onSceneChange(NURSERY_BACKDROPS[nursStep])
    } else if (activePillar === 'soil') {
      onSceneChange(SOIL_BACKDROPS[soilStep])
    } else if (activePillar === 'about') {
      onSceneChange('/images/photos/smart-farmer-orchard.jpg')
    } else {
      onSceneChange('/images/photos/hero-apple-orchard.jpg')
    }
  }, [activePillar, bbStep, nursStep, soilStep, onSceneChange])

  // Fly thumbnail smoothly from clicked card straight into the floating Basket button
  const launchFlyToBasket = (image: string, triggerEl: HTMLElement | null) => {
    const basketEl = basketBtnRef.current
    if (!triggerEl || !basketEl) return
    const fromRect = triggerEl.getBoundingClientRect()
    const toRect = basketEl.getBoundingClientRect()
    const flyId = Date.now() + Math.random()

    setFlyingItems((prev) => [
      ...prev,
      {
        id: flyId,
        image,
        fromX: fromRect.left + fromRect.width / 2,
        fromY: fromRect.top + fromRect.height / 2,
        toX: toRect.left + toRect.width / 2,
        toY: toRect.top + toRect.height / 2,
      },
    ])

    window.setTimeout(() => {
      setBasketPulse(true)
      window.setTimeout(() => setBasketPulse(false), 380)
    }, 520)

    window.setTimeout(() => {
      setFlyingItems((prev) => prev.filter((item) => item.id !== flyId))
    }, 760)
  }

  const updatePick = (
    id: string,
    delta: number,
    image?: string,
    triggerEl?: HTMLElement | null,
  ) => {
    if (delta > 0 && image && triggerEl) {
      launchFlyToBasket(image, triggerEl)
    }
    setBasket((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta)
      const copy = { ...prev }
      if (next === 0) delete copy[id]
      else copy[id] = next
      return copy
    })
  }

  const pickedCount = Object.values(basket).reduce((s, q) => s + q, 0)
  const pickedTotal = Object.entries(basket).reduce(
    (s, [id, q]) => s + (ITEM_META[id]?.price || 240) * q,
    0,
  )

  const submitBasket = async (e: React.FormEvent) => {
    e.preventDefault()
    setNErr(null)
    setNBusy(true)
    try {
      const summary = Object.entries(basket)
        .map(([id, q]) => `${ITEM_META[id]?.name || id} x ${q}`)
        .join(', ')
      const res = await apiJson<{ enquiry: { id: string } }>('/api/nursery-enquiries', {
        method: 'POST',
        body: JSON.stringify({
          farmerName: nName,
          phone: nPhone,
          village: nVillage,
          plantName: summary || 'Nutrifield Order Request',
          quantity: pickedCount || 1,
          consentPrivacy: nConsent,
        }),
      })
      setNRef(res.enquiry.id)
      setBasket({})
    } catch (err) {
      setNErr(err instanceof Error ? err.message : 'Unable to place request.')
    } finally {
      setNBusy(false)
    }
  }

  const submitSoilBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setSErr(null)
    setSBusy(true)
    try {
      const res = await apiJson<{ booking: { id: string } }>('/api/soil-tests', {
        method: 'POST',
        body: JSON.stringify({
          farmerName: sName,
          phone: sPhone,
          village: sVillage,
          crop: 'High-Density Apple & Blueberry',
          consentPrivacy: sConsent,
        }),
      })
      setSRef(res.booking.id)
    } catch (err) {
      setSErr(err instanceof Error ? err.message : 'Unable to book soil test.')
    } finally {
      setSBusy(false)
    }
  }

  return (
    <div className="relative z-10 text-white">
      {/* Flying Item Thumbnails Layer — Arcs Smoothly Into Basket */}
      <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
        <AnimatePresence>
          {flyingItems.map((item) => (
            <motion.img
              key={item.id}
              src={item.image}
              alt=""
              initial={{
                x: item.fromX - 24,
                y: item.fromY - 24,
                scale: 1,
                opacity: 0.95,
              }}
              animate={{
                x: [item.fromX - 24, (item.fromX + item.toX) / 2, item.toX - 16],
                y: [item.fromY - 24, Math.min(item.fromY, item.toY) - 110, item.toY - 16],
                scale: [1, 1.15, 0.35],
                opacity: [0.95, 1, 0.2],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 w-12 h-12 rounded-full object-cover border-2 border-[#F2B705] shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Persistent Sleek Floating Basket Target (Top-Right Below Header) */}
      <motion.button
        ref={basketBtnRef}
        type="button"
        animate={basketPulse ? { scale: [1, 1.18, 0.96, 1] } : { scale: 1 }}
        transition={{ duration: 0.36 }}
        onClick={() => {
          setNRef(null)
          setBasketOpen(true)
        }}
        aria-label="Open Basket"
        className="fixed right-4 top-20 z-40 inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] shadow-[0_12px_32px_rgba(0,0,0,0.45)] cursor-pointer transition-colors"
      >
        <ShoppingBasket className="w-4 h-4" />
        <span>{lang === 'hi' ? 'बास्केट' : 'Basket'}</span>
        <span className="px-2 py-0.5 rounded-full bg-[#0E2A1D] text-[#F2B705] text-[11px] font-extrabold">
          {pickedCount}
        </span>
        {pickedTotal > 0 && (
          <span className="hidden sm:inline font-extrabold">
            · ₹{pickedTotal.toLocaleString('en-IN')}
          </span>
        )}
      </motion.button>

      {/* 1. CRISP NATURAL HERO — Full-Clarity Himalayan Apple Orchard + Butterflies */}
      <section
        id="hero"
        className="relative min-h-[100svh] w-full flex flex-col justify-center px-5 sm:px-8 pt-24 pb-16"
      >
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8 space-y-6"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#A3D65C] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
              {lang === 'hi'
                ? 'शिमला, हिमाचल प्रदेश · सोनीपत, हरियाणा'
                : 'SHIMLA, HIMACHAL PRADESH · SONIPAT, HARYANA'}
            </p>

            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.03] tracking-tight text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.65)]">
              {lang === 'hi'
                ? 'बेहतर फसलें, विज्ञान के साथ।'
                : 'Better crops, backed by science.'}
            </h1>

            <p className="text-base sm:text-lg text-white/90 max-w-xl leading-relaxed drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)]">
              {lang === 'hi'
                ? 'शुद्ध ब्लूबेरी एसेंस, प्रमाणित हाई-डेंसिटी नर्सरी पौधे और आधुनिक मिट्टी-पत्ती जांच लैब।'
                : 'Pure orchard blueberry essence, certified high-density nursery saplings, and precision soil & leaf diagnostics.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#blueberry"
                className="inline-flex items-center gap-2 min-h-[50px] px-7 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.16em] shadow-[0_14px_34px_rgba(0,0,0,0.4)] transition-transform hover:-translate-y-0.5"
              >
                <span>{lang === 'hi' ? 'बाग़ान देखें' : 'Explore Orchards'}</span>
                <ArrowDown className="w-4 h-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center min-h-[50px] px-6 rounded-full bg-[#0B1F14]/55 hover:bg-[#0B1F14]/80 backdrop-blur-md border border-white/30 text-white font-bold text-xs uppercase tracking-[0.16em] transition-colors"
              >
                {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. BLUEBERRY ESSENCE & PACKS (Clean Foreground Cards, Silent Background Transitions) */}
      <section id="blueberry" className="min-h-[100svh] py-24 px-5 sm:px-8 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.7)]">
              {lang === 'hi' ? 'शुद्ध ब्लूबेरी एसेंस और पैक।' : 'Pure Blueberry Essence & Orchard Packs.'}
            </h2>
            <p className="text-sm sm:text-base text-white/85 max-w-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
              {lang === 'hi'
                ? 'हिमालयी पॉलीहाउस से ताज़ा चुनी हुई ब्लूबेरी, स्वच्छ कांच की बोतलों में सीलबंद।'
                : 'Hand-picked from climate-controlled polyhouses and sealed fresh in dark glass & matte pouches.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLUEBERRY_PACKS.map((pack) => {
              const qty = basket[pack.id] || 0
              return (
                <motion.div
                  key={pack.id}
                  whileHover={{ y: -6 }}
                  className="rounded-[24px] bg-[#081924]/68 backdrop-blur-xl border border-white/18 overflow-hidden shadow-2xl flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={pack.image}
                      alt={pack.name}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase text-[#93C5FD]">
                      {pack.pack}
                    </span>
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold">
                      ₹{pack.price.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <h3 className="font-heading text-2xl font-semibold text-white">{pack.name}</h3>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={(e) => updatePick(pack.id, 1, pack.image, e.currentTarget)}
                        className="w-full min-h-[44px] rounded-full bg-white/14 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/25 text-white text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                      >
                        + Add to Basket
                      </button>
                    ) : (
                      <div className="w-full flex items-center justify-between bg-[#14532D] rounded-full p-1 border border-[#A3D65C]/40">
                        <button
                          type="button"
                          onClick={() => updatePick(pack.id, -1)}
                          aria-label="Remove one"
                          className="w-9 h-9 rounded-full bg-black/30 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-bold">
                          {qty} in basket · ₹{(qty * pack.price).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => updatePick(pack.id, 1, pack.image, e.currentTarget)}
                          aria-label="Add one"
                          className="w-9 h-9 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. CERTIFIED HDP NURSERY (Clean Cards + Fly-Into-Basket, Zero Stage Pills) */}
      <section id="nursery" className="min-h-[100svh] py-24 px-5 sm:px-8 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.7)]">
              {lang === 'hi' ? 'प्रमाणित हाई-डेंसिटी नर्सरी पौधे।' : 'Certified High-Density Nursery Saplings.'}
            </h2>
            <p className="text-sm sm:text-base text-white/85 max-w-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
              {lang === 'hi'
                ? 'वायरस-मुक्त मदर ब्लॉक से तैयार, खेत में रोपाई के लिए पूरी तरह तैयार पौधे।'
                : 'ELISA/PCR virus-free saplings propagated from elite European & NZ mother blocks.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {NURSERY_PLANTS.map((plant) => {
              const price = PLANT_PRICES[plant.id] || 240
              const qty = basket[plant.id] || 0
              return (
                <motion.div
                  key={plant.id}
                  whileHover={{ y: -6 }}
                  className="rounded-[24px] bg-[#0B1F14]/68 backdrop-blur-xl border border-white/18 overflow-hidden shadow-2xl flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={plant.image}
                      alt={plant.name}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase text-[#A3D65C]">
                      {plant.category}
                    </span>
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold">
                      ₹{price} / plant
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <h3 className="font-heading text-xl font-semibold text-white">{plant.name}</h3>
                      <p className="text-xs font-semibold text-[#A3D65C]">{plant.rootstock}</p>
                      <p className="text-xs text-white/75">{plant.plantingTime}</p>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={(e) => updatePick(plant.id, 10, plant.image, e.currentTarget)}
                        className="w-full min-h-[44px] rounded-full bg-white/14 hover:bg-[#1E7A43] border border-white/25 text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                      >
                        + Pick 10 Saplings
                      </button>
                    ) : (
                      <div className="w-full flex items-center justify-between bg-[#14532D] rounded-full p-1 border border-[#A3D65C]/40">
                        <button
                          type="button"
                          onClick={() => updatePick(plant.id, -10)}
                          aria-label="Remove 10"
                          className="w-9 h-9 rounded-full bg-black/30 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-bold">
                          {qty} picked · ₹{(qty * price).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => updatePick(plant.id, 10, plant.image, e.currentTarget)}
                          aria-label="Add 10"
                          className="w-9 h-9 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. SOIL & LEAF DIAGNOSTICS LAB (Zero Stage Pills) */}
      <section id="soil-test" className="min-h-[100svh] py-24 px-5 sm:px-8 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.7)]">
              {lang === 'hi' ? 'मिट्टी और पत्ती की वैज्ञानिक जांच।' : 'Measure Living Soil Before You Feed.'}
            </h2>
            <p className="text-sm sm:text-base text-white/85 max-w-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
              {lang === 'hi'
                ? 'pH, ऑर्गेनिक कार्बन, NPK और सूक्ष्म पोषक तत्वों की सटीक रिपोर्ट।'
                : 'Precision analysis of soil pH, Organic Carbon, NPK, and orchard leaf micronutrients.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Soil Report Calculator */}
            <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/72 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-5 shadow-2xl">
              <div className="flex items-center gap-2.5">
                <FlaskConical className="w-6 h-6 text-[#A3D65C]" />
                <h3 className="font-heading text-2xl sm:text-3xl font-semibold">
                  {lang === 'hi' ? 'मिट्टी रिपोर्ट कैलकुलेटर' : 'Soil Report Calculator'}
                </h3>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Soil pH', val: ph, min: 4.0, max: 8.5, step: 0.1, set: setPh, unit: '', badge: rateMetric(ph, 5.5, 7.2) },
                  { label: 'Organic Carbon (SOC)', val: soc, min: 0.1, max: 2.0, step: 0.05, set: setSoc, unit: '%', badge: rateMetric(soc, 0.5, 1.5) },
                  { label: 'Nitrogen (N)', val: nitrogen, min: 100, max: 600, step: 10, set: setNitrogen, unit: ' kg/ha', badge: rateMetric(nitrogen, 280, 560) },
                  { label: 'Boron (B)', val: boron, min: 0.1, max: 2.0, step: 0.05, set: setBoron, unit: ' ppm', badge: rateMetric(boron, 0.5, 1.5) },
                ].map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-white/90">
                        {row.label}: <strong className="text-[#F2B705]">{row.val}{row.unit}</strong>
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${row.badge.color}`}>
                        {row.badge.label}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={row.min}
                      max={row.max}
                      step={row.step}
                      value={row.val}
                      onChange={(e) => row.set(Number(e.target.value))}
                      className="w-full accent-[#F2B705]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Book Soil & Leaf Test */}
            <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/72 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-4 shadow-2xl">
              <h3 className="font-heading text-2xl sm:text-3xl font-semibold">
                {lang === 'hi' ? 'लैब टेस्ट बुक करें' : 'Book Soil & Leaf Test'}
              </h3>
              <p className="inline-flex items-center gap-2 text-xs text-[#A3D65C]">
                <Lock className="w-3.5 h-3.5" />
                <span>{t.privacyBadge}</span>
              </p>

              {sRef ? (
                <div className="p-6 rounded-2xl bg-[#14532D]/90 border border-[#A3D65C]/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#A3D65C] mx-auto" />
                  <p className="font-heading text-2xl">Lab Test Booked</p>
                  <p className="text-sm">Ref: <strong className="text-[#F2B705]">{sRef}</strong></p>
                </div>
              ) : (
                <form onSubmit={submitSoilBooking} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Farmer Name"
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="10-digit Mobile Number"
                    value={sPhone}
                    onChange={(e) => setSPhone(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Village & District (e.g. Kotgarh, Shimla)"
                    value={sVillage}
                    onChange={(e) => setSVillage(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                  />
                  <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sConsent}
                      onChange={(e) => setSConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>I consent to Nutrifield contacting me for this soil test.</span>
                  </label>
                  {sErr && <p className="text-xs text-red-300">{sErr}</p>}
                  <button
                    type="submit"
                    disabled={sBusy}
                    className="w-full min-h-[48px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {sBusy ? 'Booking...' : 'Book Soil & Leaf Test'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. ABOUT & CONTACT US (Matches Clean Standard Header Navigation) */}
      <section id="about" className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 rounded-[28px] bg-[#0B1F14]/75 backdrop-blur-xl border border-white/18 p-7 sm:p-10 space-y-5 shadow-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A3D65C]">
              {lang === 'hi' ? 'हमारे बारे में' : 'About Nutrifield'}
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-semibold leading-tight">
              {lang === 'hi'
                ? 'न्यूट्रीफील्ड एग्रो साइंस प्राइवेट लिमिटेड'
                : 'Nutrifield Agro Science Private Limited'}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {lang === 'hi'
                ? 'हिमाचल प्रदेश और उत्तरी भारत के स्मार्ट किसानों के लिए वैज्ञानिक बागवानी, प्रमाणित हाई-डेंसिटी नर्सरी और शुद्ध ब्लूबेरी उत्पादों का भरोसेमंद केंद्र।'
                : 'Empowering smart farmers across Himachal Pradesh and Northern India with virus-free high-density nurseries, orchard soil-leaf science, and pure blueberry harvests.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-[#EEF5EA]">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15">
                <ShieldCheck className="w-3.5 h-3.5 text-[#A3D65C]" />
                ELISA / PCR Virus-Free
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15">
                <ShieldCheck className="w-3.5 h-3.5 text-[#A3D65C]" />
                DPDP Act 2023 Compliant
              </span>
            </div>
          </div>

          <div
            id="contact"
            className="lg:col-span-5 rounded-[28px] bg-[#0B1F14]/78 backdrop-blur-xl border border-white/18 p-7 sm:p-9 space-y-5 shadow-2xl"
          >
            <div className="flex items-center gap-4">
              <img
                src="/images/brand/nutrifield-badge.jpg"
                alt="Nutrifield Smart Farmers"
                className="w-16 h-16 rounded-full object-cover border border-white/20 shrink-0"
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2B705]">
                  {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
                </p>
                <h3 className="font-heading text-2xl font-semibold">Grower Support Desk</h3>
              </div>
            </div>

            <div className="space-y-3 text-sm text-white/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#A3D65C] shrink-0 mt-0.5" />
                <span>Shimla, Himachal Pradesh &amp; Sonipat, Haryana, India</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A3D65C] shrink-0" />
                <span>+91 98000 00000 (Mon–Sat, 9 AM – 6 PM)</span>
              </p>
            </div>

            <a
              href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20to%20connect%20with%20your%20orchard%20team."
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-[#A3D65C]/40 text-white text-xs font-bold uppercase tracking-[0.16em] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Unified Basket Modal */}
      <AnimatePresence>
        {basketOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBasketOpen(false)}
            className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[26px] bg-[#0B1F14] border border-white/20 p-6 text-white space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-2xl font-semibold">Orchard Basket</h3>
                <button
                  type="button"
                  onClick={() => setBasketOpen(false)}
                  aria-label="Close basket"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {nRef ? (
                <div className="p-5 rounded-2xl bg-[#14532D] text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#A3D65C] mx-auto" />
                  <p className="font-heading text-xl">Request Confirmed</p>
                  <p className="text-xs">Ref: <strong className="text-[#F2B705]">{nRef}</strong></p>
                </div>
              ) : (
                <form onSubmit={submitBasket} className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-white/8 text-xs space-y-1.5 max-h-36 overflow-y-auto">
                    {pickedCount === 0 ? (
                      <p className="text-white/70">Add blueberry packs or nursery saplings to your basket.</p>
                    ) : (
                      <>
                        {Object.entries(basket).map(([id, q]) => (
                          <div key={id} className="flex items-center justify-between gap-2 text-white/90">
                            <span className="truncate">{ITEM_META[id]?.name || id} × {q}</span>
                            <span className="font-bold text-[#A3D65C] shrink-0">
                              ₹{((ITEM_META[id]?.price || 240) * q).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                        <p className="text-sm font-extrabold text-[#F2B705] pt-1 border-t border-white/10">
                          Total: ₹{pickedTotal.toLocaleString('en-IN')}
                        </p>
                      </>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Farmer / Buyer Name"
                    value={nName}
                    onChange={(e) => setNName(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="10-digit Mobile Number"
                    value={nPhone}
                    onChange={(e) => setNPhone(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Village / City & District"
                    value={nVillage}
                    onChange={(e) => setNVillage(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                  />
                  <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nConsent}
                      onChange={(e) => setNConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>I consent to Nutrifield contacting me about this order.</span>
                  </label>
                  {nErr && <p className="text-xs text-red-300">{nErr}</p>}
                  <button
                    type="submit"
                    disabled={nBusy}
                    className="w-full min-h-[46px] rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {nBusy ? 'Submitting...' : 'Confirm Order Request'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Bottom-Right WhatsApp Pill */}
      <a
        href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20details%20on%20Blueberry%20Essence%2C%20Nursery%20%26%20Soil%20Lab."
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-white/30 text-white text-xs font-bold shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  )
}
