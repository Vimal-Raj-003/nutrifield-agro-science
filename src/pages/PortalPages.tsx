import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FlaskConical,
  Globe2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { OrchardCoverflowStage, type CoverflowProduct } from '../components/OrchardCoverflowStage'
import { COPY, FAQS, FARMER_STORIES, NURSERY_PLANTS, PRODUCTS, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

export type PageKey = 'home' | 'products' | 'nursery' | 'soil-test' | 'about' | 'contact' | 'admin'

export interface BasketItemMeta {
  id: string
  name: string
  price: number
  unit: string
  image: string
}

export const BLUEBERRY_PACKS = [
  {
    id: 'bb-essence-250',
    name: 'Pure Blueberry Essence',
    category: 'Blueberry Essence',
    pack: '250 ml Glass Bottle',
    price: 680,
    image: '/images/photos/blueberry-essence-extract.jpg',
    summary: 'Cold-extracted orchard blueberry essence sealed in dark glass.',
  },
  {
    id: 'bb-concentrate-500',
    name: 'Blueberry Concentrate',
    category: 'Blueberry Essence',
    pack: '500 ml Dark Glass',
    price: 1250,
    image: '/images/photos/blueberry-pack-seal.jpg',
    summary: 'Pure antioxidant-rich berry concentrate with zero preservatives.',
  },
  {
    id: 'bb-dried-pack',
    name: 'Orchard Blueberry Pack',
    category: 'Blueberry Essence',
    pack: '200 g Matte Pouch',
    price: 490,
    image: '/images/photos/blueberry-orchard.jpg',
    summary: 'Fresh polyhouse blueberries sealed for nationwide dispatch.',
  },
]

export const PLANT_PRICES: Record<string, number> = {
  'apple-gala-m9': 240,
  'apple-jeromine-mm106': 220,
  'blueberry-southern-highbush': 320,
  'persimmon-fuyu': 290,
  'rootstock-m9-mm106': 140,
}

export const PRODUCT_PRICES: Record<string, number> = {
  'nf-apple-calbor': 850,
  'nf-berry-acid-fert': 920,
  'nf-micro-chelate-6': 640,
  'nf-humic-carbon': 780,
  'nf-soil-balance': 1450,
  'nf-orchard-sprayer': 4200,
}

export const ALL_BASKET_ITEMS: Record<string, BasketItemMeta> = {
  ...Object.fromEntries(
    BLUEBERRY_PACKS.map((b) => [
      b.id,
      { id: b.id, name: b.name, price: b.price, unit: 'pack', image: b.image },
    ]),
  ),
  ...Object.fromEntries(
    PRODUCTS.map((p) => [
      p.id,
      {
        id: p.id,
        name: p.name,
        price: PRODUCT_PRICES[p.id] || 750,
        unit: 'unit',
        image: '/images/photos/soil-testing-lab.jpg',
      },
    ]),
  ),
  ...Object.fromEntries(
    NURSERY_PLANTS.map((n) => [
      n.id,
      {
        id: n.id,
        name: n.name,
        price: PLANT_PRICES[n.id] || 240,
        unit: 'plant',
        image: n.image,
      },
    ]),
  ),
}

interface SharedProps {
  lang: Lang
  navigate: (page: PageKey) => void
  basket: Record<string, number>
  onPick: (id: string, delta: number, image?: string, triggerEl?: HTMLElement | null) => void
}

function rateMetric(val: number, low: number, high: number) {
  if (val < low) return { label: 'Low', color: 'bg-[#C0453A] text-white' }
  if (val > high) return { label: 'High', color: 'bg-[#B8862D] text-white' }
  return { label: 'Optimal', color: 'bg-[#1E7A43] text-white' }
}

// Clear, High-Contrast Mobile + Background-Merging Desktop Botanical Glass Card
const MERGE_CARD =
  'rounded-2xl bg-[#05140B]/68 sm:bg-[#05140B]/42 hover:bg-[#071D10]/75 sm:hover:bg-[#071D10]/55 backdrop-blur-md sm:backdrop-blur-sm border border-white/22 hover:border-[#A3D65C]/70 shadow-[0_12px_30px_rgba(0,0,0,0.38)] hover:shadow-[0_18px_42px_rgba(0,0,0,0.5)] transition-all duration-300'

// Refined Botanical Emerald Primary CTA (Calm, Natural, Never Harsh Yellow)
const PRIMARY_BTN =
  'bg-[#1E7A43] hover:bg-[#166235] border border-[#A3D65C]/50 text-white shadow-[0_8px_24px_rgba(0,0,0,0.32)] transition-all cursor-pointer'

const COVERFLOW_ITEMS: CoverflowProduct[] = [
  {
    id: 'bb-essence-250',
    category: 'BLUEBERRY ESSENCE',
    meta: '250 ML DARK GLASS',
    name: 'Pure Blueberry Essence',
    price: 680,
    step: 1,
    image: '/images/photos/blueberry-essence-extract.jpg',
    originTag: 'Shimla Polyhouse',
  },
  {
    id: 'apple-gala-m9',
    category: 'EUROPE IMPORTED HDP APPLE',
    meta: 'ITALY / EU CLONAL M9',
    name: 'Gala Schnico Red (M9)',
    price: 240,
    step: 10,
    image: '/images/photos/hero-apple-orchard.jpg',
    originTag: 'Imported from Europe',
  },
  {
    id: 'blueberry-southern-highbush',
    category: 'IMPORTED BERRY SAPLING',
    meta: 'EU TISSUE-CULTURE PLUG',
    name: 'Southern Highbush Blueberry',
    price: 320,
    step: 10,
    image: '/images/photos/blueberry-orchard.jpg',
    originTag: 'Europe Tissue Culture',
  },
  {
    id: 'bb-concentrate-500',
    category: 'COLD-PRESSED EXTRACT',
    meta: '500 ML SEALED BOTTLE',
    name: 'Blueberry Concentrate',
    price: 1250,
    step: 1,
    image: '/images/photos/blueberry-pack-seal.jpg',
    originTag: 'Cold-Pressed Pure',
  },
  {
    id: 'persimmon-fuyu',
    category: 'ELITE IMPORTED NURSERY',
    meta: 'NZ / EU MOTHER BLOCK',
    name: 'Fuyu Sweet Persimmon',
    price: 290,
    step: 10,
    image: '/images/photos/hdp-nursery.jpg',
    originTag: 'Europe & NZ Stock',
  },
]

/* ========================= 1. HOME PAGE ========================= */
export function HomeView({ lang, navigate, basket, onPick }: SharedProps) {
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const userMutedRef = useRef(false)
  const [muted, setMuted] = useState(false)
  const [isMobileView, setIsMobileView] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = () => setIsMobileView(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const videoSrc = isMobileView ? '/videos/hero-mobile.mp4' : '/videos/hero-desktop.mp4'

  useEffect(() => {
    const v = heroVideoRef.current
    if (!v) return

    const tryAutoSound = async () => {
      try {
        v.muted = userMutedRef.current
        await v.play()
        setMuted(v.muted)
      } catch {
        v.muted = true
        setMuted(true)
        v.play().catch(() => {})
      }
    }

    tryAutoSound()

    const unlockOnGesture = () => {
      if (userMutedRef.current || !heroVideoRef.current) return
      heroVideoRef.current.muted = false
      heroVideoRef.current.play().catch(() => {})
      setMuted(false)
    }

    window.addEventListener('pointerdown', unlockOnGesture, { once: true })
    window.addEventListener('keydown', unlockOnGesture, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture)
      window.removeEventListener('keydown', unlockOnGesture)
    }
  }, [videoSrc])

  const toggleHeroSound = () => {
    const v = heroVideoRef.current
    if (!v) return
    const nextMuted = !v.muted
    userMutedRef.current = nextMuted
    v.muted = nextMuted
    setMuted(nextMuted)
    if (!nextMuted) v.play().catch(() => {})
  }

  const portalCards = [
    {
      page: 'soil-test' as PageKey,
      image: '/images/photos/soil-testing-lab.jpg',
      tag: lang === 'hi' ? 'मिट्टी लैब' : 'Soil Lab',
      title: lang === 'hi' ? 'मिट्टी और पत्ती जांच' : 'Soil & Leaf Lab',
      desc: lang === 'hi' ? 'pH, कार्बन व पोषक तत्व जांच' : 'pH, Organic Carbon & trace analysis',
    },
    {
      page: 'nursery' as PageKey,
      image: '/images/photos/hdp-nursery.jpg',
      tag: lang === 'hi' ? 'यूरोप इम्पोर्ट नर्सरी' : 'Europe Imports',
      title: lang === 'hi' ? 'हाई-डेंसिटी नर्सरी' : 'European HDP Nursery',
      desc: lang === 'hi' ? 'यूरोप से आयातित सेब M9 व ब्लूबेरी' : 'Imported EU Apple M9 & Blueberry saplings',
    },
    {
      page: 'products' as PageKey,
      image: '/images/photos/blueberry-orchard.jpg',
      tag: lang === 'hi' ? 'उत्पाद' : 'Products',
      title: lang === 'hi' ? 'ब्लूबेरी एसेंस व पोषण' : 'Blueberry & Nutrition',
      desc: lang === 'hi' ? 'शुद्ध ब्लूबेरी पैक व विशेष पोषण' : 'Pure berry essence & orchard blends',
    },
    {
      page: 'about' as PageKey,
      image: '/images/photos/smart-farmer-orchard.jpg',
      tag: lang === 'hi' ? 'किसान' : 'Stories',
      title: lang === 'hi' ? 'किसान अनुभव' : 'Farmer Stories',
      desc: lang === 'hi' ? 'हिमाचल व हरियाणा के परिणाम' : 'Himachal & Haryana field results',
    },
  ]

  return (
    <div className="w-full">
      {/* 1. FULL-VIEW HERO VIDEO — Uncropped Mobile 9:16 & Desktop 16:9, Clean Watermark Mask & Readable Actions */}
      <section className="relative z-20 w-full pt-16 bg-[#030A06]">
        <div className="relative w-full h-[76svh] min-h-[480px] max-h-[660px] md:h-[calc(100svh-64px)] md:min-h-[540px] md:max-h-none bg-[#030A06] overflow-hidden">
          <video
            key={videoSrc}
            ref={heroVideoRef}
            src={videoSrc}
            autoPlay
            loop
            muted={muted}
            playsInline
            className={`w-full h-full ${
              isMobileView ? 'object-contain object-center' : 'object-cover object-top'
            }`}
          />

          {/* Smooth Dark Botanical Bottom Veil — Cleanly Hides www.nutrifield.com & Blends Seamlessly Downward */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 z-10"
            style={{
              background:
                'linear-gradient(180deg, rgba(3,10,6,0) 0%, rgba(3,10,6,0.78) 50%, rgba(3,10,6,0.98) 85%, #030A06 100%)',
            }}
          />

          {/* Hero CTA Buttons Docked Elegantly Over Bottom of Video (Clear of Corner Floating Pills) */}
          <div className="absolute inset-x-0 bottom-3 sm:bottom-6 z-20 px-4 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => navigate('products')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-4 sm:px-5 rounded-full font-bold text-[11px] sm:text-xs uppercase tracking-[0.12em] hover:-translate-y-0.5 ${PRIMARY_BTN}`}
            >
              <span>{lang === 'hi' ? 'उत्पाद देखें' : 'See Products'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('soil-test')}
              className="inline-flex items-center justify-center min-h-[38px] sm:min-h-[40px] px-4 sm:px-5 rounded-full bg-[#07190F]/85 hover:bg-[#10301E] backdrop-blur-md border border-white/25 text-white font-bold text-[11px] sm:text-xs uppercase tracking-[0.12em] cursor-pointer transition-colors"
            >
              {lang === 'hi' ? 'मिट्टी जांच' : 'Soil Lab'}
            </button>
            <button
              type="button"
              onClick={toggleHeroSound}
              aria-label={muted ? 'Unmute video sound' : 'Mute video sound'}
              className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-full bg-[#07190F]/85 hover:bg-[#10301E] backdrop-blur-md border border-white/25 text-[11px] sm:text-xs font-bold text-white cursor-pointer transition-colors"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#E5D3A1]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#A3D65C]" />
              )}
              <span>{muted ? 'Off' : 'Sound'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. NATURAL ORCHARD BACKGROUND STRICTLY BELOW VIDEO — ZERO HORIZONTAL SEAM LINE */}
      <section className="relative -mt-1 w-full overflow-hidden bg-[#030A06]">
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <img
            src="/images/photos/hero-apple-orchard.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          {/* Deep Feathered Top Dissolve — Melts Invisibly From #030A06 Into Lush Orchard With ZERO Line */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #030A06 0%, #030A06 6%, rgba(3,10,6,0.92) 14%, rgba(5,17,10,0.46) 32%, rgba(5,17,10,0.48) 84%, rgba(4,12,7,0.92) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-20">
          {/* Signature 3D Coverflow Stage (Blueberry Essence & European Imported HDP Saplings) */}
          <OrchardCoverflowStage
            items={COVERFLOW_ITEMS}
            basket={basket}
            onPick={onPick}
            onOpenAll={() => navigate('products')}
          />

          {/* 4 Background-Merging Portal Cards with Smooth Hover Effects */}
          <div className="space-y-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E5D3A1]">
                EXPLORE NUTRIFIELD
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-white">
                {lang === 'hi' ? 'हर बाग़ान के लिए संपूर्ण समाधान' : 'Everything Your Orchard Needs'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {portalCards.map((card, idx) => (
                <motion.button
                  key={card.page}
                  type="button"
                  onClick={() => navigate(card.page)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  whileHover={{ y: -7 }}
                  className={`group text-left overflow-hidden cursor-pointer flex flex-col ${MERGE_CARD}`}
                >
                  <div className="relative h-36 w-full overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-sm border border-white/20 text-[10px] font-bold uppercase tracking-[0.12em] text-[#E5D3A1]">
                      {card.tag}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <h3 className="font-heading text-base font-semibold text-white group-hover:text-[#E5D3A1] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-white/82 mt-1 leading-snug">{card.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A3D65C] group-hover:text-[#E5D3A1] pt-1 transition-colors">
                      Explore <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ========================= 2. PRODUCTS & BLUEBERRY PAGE ========================= */
export function ProductsView({ lang, basket, onPick }: SharedProps) {
  const [cat, setCat] = useState<string>('All')
  const categories = [
    'All',
    'Blueberry Essence',
    'Specialty Fertilizer',
    'Bio-Stimulant',
    'Micronutrient',
    'Foliar Nutrition',
    'Orchard Machinery',
  ]

  const showBlueberries = cat === 'All' || cat === 'Blueberry Essence'
  const filteredProducts =
    cat === 'All'
      ? PRODUCTS
      : cat === 'Blueberry Essence'
        ? []
        : PRODUCTS.filter((p) => p.category === cat)

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      <div className="space-y-1.5 max-w-xl">
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E5D3A1]">
          {lang === 'hi' ? 'ब्लूबेरी एसेंस और विशेष पोषण' : 'BLUEBERRY ESSENCE & NUTRITION'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi' ? 'हमारे प्रमाणित उत्पाद' : 'Orchard Essence & Nutrition'}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#1E7A43] border-[#A3D65C]/60 text-white shadow'
                : 'bg-[#05140B]/40 backdrop-blur-sm border-white/20 text-white/85 hover:border-[#A3D65C]/50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {showBlueberries && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BLUEBERRY_PACKS.map((pack, idx) => {
            const qty = basket[pack.id] || 0
            return (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`group overflow-hidden flex flex-col ${MERGE_CARD}`}
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={pack.image}
                    alt={pack.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/55 text-[10px] font-bold text-[#E5D3A1]">
                    {pack.pack}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#091C11]/85 border border-[#E5D3A1]/50 text-[#E5D3A1] text-xs font-extrabold">
                    ₹{pack.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-white">{pack.name}</h3>
                    <p className="text-xs text-white/80 mt-1">{pack.summary}</p>
                  </div>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => onPick(pack.id, 1, pack.image, e.currentTarget)}
                      className={`w-full min-h-[36px] rounded-full text-xs font-bold uppercase tracking-[0.12em] ${PRIMARY_BTN}`}
                    >
                      + Add to Bucket
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#14532D]/85 rounded-full p-1 border border-[#A3D65C]/45">
                      <button
                        type="button"
                        onClick={() => onPick(pack.id, -1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-full bg-black/30 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold">
                        {qty} · ₹{(qty * pack.price).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => onPick(pack.id, 1, pack.image, e.currentTarget)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-full bg-[#1E7A43] border border-[#A3D65C]/50 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredProducts.map((item) => {
            const price = PRODUCT_PRICES[item.id] || 750
            const qty = basket[item.id] || 0
            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -6 }}
                className={`p-4 flex flex-col justify-between gap-3 ${MERGE_CARD}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold uppercase tracking-[0.12em] text-[#A3D65C]">
                      {item.category}
                    </span>
                    <span className="font-extrabold text-[#E5D3A1] text-xs">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-semibold text-white">{item.name}</h3>
                  <p className="text-xs text-white/80 leading-relaxed">{item.summary}</p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) =>
                      onPick(item.id, 1, '/images/photos/soil-testing-lab.jpg', e.currentTarget)
                    }
                    className={`w-full min-h-[36px] rounded-full text-xs font-bold uppercase tracking-[0.12em] ${PRIMARY_BTN}`}
                  >
                    + Add to Bucket
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#14532D]/85 rounded-full p-1 border border-[#A3D65C]/45">
                    <button
                      type="button"
                      onClick={() => onPick(item.id, -1)}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-full bg-black/30 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold">
                      {qty} · ₹{(qty * price).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) =>
                        onPick(item.id, 1, '/images/photos/soil-testing-lab.jpg', e.currentTarget)
                      }
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-full bg-[#1E7A43] border border-[#A3D65C]/50 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ========================= 3. HDP NURSERY PAGE (WITH EUROPEAN PLANT IMPORTS) ========================= */
export function NurseryView({ lang, basket, onPick }: SharedProps) {
  const [cat, setCat] = useState<string>('All')
  const categories = ['All', 'Apple HDP', 'Blueberry', 'Persimmon', 'Rootstocks']
  const plants =
    cat === 'All' ? NURSERY_PLANTS : NURSERY_PLANTS.filter((p) => p.category === cat)

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#E5D3A1]">
          <Globe2 className="w-3.5 h-3.5 text-[#A3D65C]" />
          <span>
            {lang === 'hi'
              ? 'यूरोप व न्यूज़ीलैंड से आयातित प्रमाणित नर्सरी'
              : 'DIRECT EUROPEAN & NEW ZEALAND PLANT IMPORTS · HDP NURSERY'}
          </span>
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi'
            ? 'यूरोप से आयातित वायरस-मुक्त पौधे।'
            : 'Imported European Saplings, Grown for Indian Orchards.'}
        </h1>
        <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
          We import elite virus-indexed clonal mother plants and tissue-culture stock directly from Europe (Italy &amp; Netherlands) and New Zealand — quarantine-cleared and hardened in our bio-secure Himachal polyhouses.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#1E7A43] border-[#A3D65C]/60 text-white shadow'
                : 'bg-[#05140B]/40 backdrop-blur-sm border-white/20 text-white/85 hover:border-[#A3D65C]/50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {plants.map((plant, idx) => {
          const price = PLANT_PRICES[plant.id] || 240
          const qty = basket[plant.id] || 0
          return (
            <motion.div
              key={plant.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              whileHover={{ y: -6 }}
              className={`group overflow-hidden flex flex-col ${MERGE_CARD}`}
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={plant.image}
                  alt={plant.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-[10px] font-bold uppercase text-[#E5D3A1]">
                  {plant.origin}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#091C11]/85 border border-[#E5D3A1]/50 text-[#E5D3A1] text-xs font-extrabold">
                  ₹{price} / plant
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="font-heading text-base font-semibold text-white">{plant.name}</h3>
                  <p className="text-xs text-[#A3D65C]">{plant.rootstock}</p>
                  <p className="text-[11px] text-white/75">{plant.plantingTime}</p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) => onPick(plant.id, 10, plant.image, e.currentTarget)}
                    className={`w-full min-h-[36px] rounded-full text-xs font-bold uppercase tracking-[0.12em] ${PRIMARY_BTN}`}
                  >
                    + Pick 10 Saplings
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#14532D]/85 rounded-full p-1 border border-[#A3D65C]/45">
                    <button
                      type="button"
                      onClick={() => onPick(plant.id, -10)}
                      aria-label="Remove 10 saplings"
                      className="w-7 h-7 rounded-full bg-black/30 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold">
                      {qty} · ₹{(qty * price).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => onPick(plant.id, 10, plant.image, e.currentTarget)}
                      aria-label="Add 10 saplings"
                      className="w-7 h-7 rounded-full bg-[#1E7A43] border border-[#A3D65C]/50 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-2.5 text-xs text-white/88 pt-2">
        {[
          'Imported from Europe (Italy & Netherlands)',
          'ELISA / PCR Virus-Free Certified',
          'Quarantine-Cleared Bio-Secure Polyhouse',
          'Acclimatized for Himachal & Northern India',
        ].map((b) => (
          <span
            key={b}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#05140B]/40 backdrop-blur-sm border border-white/18"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#A3D65C]" /> {b}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ========================= 4. SOIL & LEAF LAB PAGE (CLEAR BACKGROUND-MERGING CARDS + HOVER EFFECTS + CALM EMERALD CTA) ========================= */
export function SoilLabView({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [ph, setPh] = useState(6.2)
  const [soc, setSoc] = useState(0.55)
  const [nitrogen, setNitrogen] = useState(240)
  const [boron, setBoron] = useState(0.45)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [village, setVillage] = useState('')
  const [crop, setCrop] = useState('High-Density Apple')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [refId, setRefId] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      const res = await apiJson<{ booking: { id: string } }>('/api/soil-tests', {
        method: 'POST',
        body: JSON.stringify({
          farmerName: name,
          phone,
          village,
          crop,
          consentPrivacy: consent,
        }),
      })
      setRefId(res.booking.id)
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to book soil test.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      <div className="space-y-1.5 max-w-xl">
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E5D3A1]">
          {lang === 'hi' ? 'मिट्टी और पत्ती प्रयोगशाला' : 'LAB-TO-SOIL DIAGNOSTICS'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)]">
          {lang === 'hi' ? 'अपनी मिट्टी की जांच कराएं।' : 'Test Your Soil & Leaf Health.'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <motion.div
          whileHover={{ y: -5 }}
          className={`lg:col-span-6 p-5 sm:p-6 space-y-4 ${MERGE_CARD}`}
        >
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#A3D65C]" />
            <h2 className="font-heading text-lg font-semibold">
              {lang === 'hi' ? 'मिट्टी रिपोर्ट कैलकुलेटर' : 'Soil Report Calculator'}
            </h2>
          </div>

          <div className="space-y-3.5">
            {[
              { label: 'Soil pH', val: ph, min: 4.0, max: 8.5, step: 0.1, set: setPh, unit: '', badge: rateMetric(ph, 5.5, 7.2) },
              { label: 'Organic Carbon (SOC)', val: soc, min: 0.1, max: 2.0, step: 0.05, set: setSoc, unit: '%', badge: rateMetric(soc, 0.5, 1.5) },
              { label: 'Nitrogen (N)', val: nitrogen, min: 100, max: 600, step: 10, set: setNitrogen, unit: ' kg/ha', badge: rateMetric(nitrogen, 280, 560) },
              { label: 'Boron (B)', val: boron, min: 0.1, max: 2.0, step: 0.05, set: setBoron, unit: ' ppm', badge: rateMetric(boron, 0.5, 1.5) },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white/95">
                    {row.label}: <strong className="text-[#E5D3A1]">{row.val}{row.unit}</strong>
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${row.badge.color}`}>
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
                  className="w-full accent-[#A3D65C]"
                />
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className={`lg:col-span-6 p-5 sm:p-6 space-y-4 ${MERGE_CARD}`}
        >
          <h2 className="font-heading text-lg font-semibold">
            {lang === 'hi' ? 'लैब टेस्ट बुक करें' : 'Book Soil & Leaf Test'}
          </h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#A3D65C]">
            <Lock className="w-3.5 h-3.5" />
            <span>{t.privacyBadge}</span>
          </p>

          {refId ? (
            <div className="p-5 rounded-xl bg-[#14532D]/90 border border-[#A3D65C]/40 text-center space-y-1">
              <CheckCircle2 className="w-7 h-7 text-[#A3D65C] mx-auto" />
              <p className="font-heading text-lg">Booking Confirmed</p>
              <p className="text-xs">
                Ref: <strong className="text-[#E5D3A1]">{refId}</strong>
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Farmer Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
                />
                <input
                  type="text"
                  required
                  placeholder="Primary Crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Village & District (e.g. Kotgarh, Shimla)"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
              />
              <label className="flex items-start gap-2 text-xs text-white/85 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5"
                />
                <span>I consent to Nutrifield contacting me for this soil test.</span>
              </label>
              {err && <p className="text-xs text-red-300">{err}</p>}
              <button
                type="submit"
                disabled={busy}
                className={`w-full min-h-[42px] rounded-full font-bold text-xs uppercase tracking-[0.14em] ${PRIMARY_BTN}`}
              >
                {busy ? 'Booking...' : 'Confirm Soil Test Booking'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  )
}

/* ========================= 5. ABOUT & FARMER STORIES PAGE ========================= */
export function AboutView({ lang }: { lang: Lang }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      <motion.div whileHover={{ y: -4 }} className={`p-6 space-y-2.5 ${MERGE_CARD}`}>
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E5D3A1]">
          {lang === 'hi' ? 'हमारे बारे में' : 'ABOUT NUTRIFIELD'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi'
            ? 'न्यूट्रीफील्ड एग्रो साइंस प्राइवेट लिमिटेड'
            : 'Science-Led Horticulture for Smart Farmers.'}
        </h1>
        <p className="text-sm text-white/85 max-w-3xl leading-relaxed">
          Operating across Shimla (Himachal Pradesh) and Sonipat (Haryana), Nutrifield Agro Science Private Limited imports virus-free European &amp; New Zealand High-Density planting material and delivers Lab-to-Soil diagnostics, pure blueberry essence, and specialty crop nutrition.
        </p>
      </motion.div>

      <div className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-white">
          {lang === 'hi' ? 'किसान अनुभव' : 'Farmer Stories'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FARMER_STORIES.map((story) => (
            <motion.div key={story.id} whileHover={{ y: -5 }} className={`p-5 space-y-2 ${MERGE_CARD}`}>
              <div>
                <h3 className="font-heading text-base font-semibold text-white">{story.farmer}</h3>
                <p className="text-xs text-[#A3D65C]">{story.place}</p>
                <p className="text-[11px] text-[#E5D3A1] mt-0.5">{story.crop}</p>
              </div>
              <p className="text-xs text-white/84 leading-relaxed">{story.change}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className={`p-5 sm:p-6 space-y-2 ${MERGE_CARD}`}>
        <h2 className="font-heading text-xl font-semibold text-white">
          {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-white/12">
          {FAQS.map((item, idx) => (
            <div key={item.qEn} className="py-2.5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-white cursor-pointer"
              >
                <span>{lang === 'hi' ? item.qHi : item.qEn}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#A3D65C] shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="text-xs text-white/82 mt-2 leading-relaxed">
                  {lang === 'hi' ? item.aHi : item.aEn}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ========================= 6. DEDICATED CONTACT US PAGE ========================= */
export function ContactView({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [refId, setRefId] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      const res = await apiJson<{ enquiry: { id: string } }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'Contact Enquiry',
          name,
          phone,
          subject: subject || 'General Orchard Enquiry',
          message,
          consentPrivacy: consent,
        }),
      })
      setRefId(res.enquiry.id)
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to send message.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-5xl mx-auto space-y-8">
      <div className="space-y-1.5 max-w-xl">
        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#E5D3A1]">
          {lang === 'hi' ? 'संपर्क करें' : 'CONTACT US'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi' ? 'हमारी टीम से जुड़ें।' : 'Speak With Our Orchard & Lab Team.'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <motion.div whileHover={{ y: -4 }} className={`lg:col-span-5 p-6 space-y-4 text-sm ${MERGE_CARD}`}>
          <h2 className="font-heading text-lg font-semibold">Offices &amp; Helpline</h2>
          <div className="space-y-2.5 text-xs sm:text-sm text-white/88">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#A3D65C] shrink-0 mt-0.5" />
              <span>Shimla, Himachal Pradesh &amp; Sonipat, Haryana</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#A3D65C] shrink-0" />
              <span>+91 98000 00000 (Mon–Sat, 9 AM – 6 PM)</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#A3D65C] shrink-0" />
              <span>care@nutrifieldagro.in</span>
            </p>
          </div>
          <a
            href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20to%20enquire."
            target="_blank"
            rel="noreferrer"
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[40px] rounded-full text-xs font-bold uppercase tracking-[0.14em] ${PRIMARY_BTN}`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message on WhatsApp</span>
          </a>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className={`lg:col-span-7 p-6 space-y-4 ${MERGE_CARD}`}>
          <h2 className="font-heading text-lg font-semibold">Send an Enquiry</h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#A3D65C]">
            <Lock className="w-3.5 h-3.5" />
            <span>{t.privacyBadge}</span>
          </p>

          {refId ? (
            <div className="p-5 rounded-xl bg-[#14532D]/90 border border-[#A3D65C]/40 text-center space-y-1">
              <CheckCircle2 className="w-7 h-7 text-[#A3D65C] mx-auto" />
              <p className="font-heading text-lg">Message Received</p>
              <p className="text-xs">
                Ref: <strong className="text-[#E5D3A1]">{refId}</strong>
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
                />
              </div>
              <input
                type="text"
                placeholder="Topic (Europe Nursery Imports, Blueberry Essence, Soil Lab)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[40px] px-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
              />
              <textarea
                rows={3}
                placeholder="How can we help your orchard?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-black/30 border border-white/22 text-sm text-white placeholder:text-white/65"
              />
              <label className="flex items-start gap-2 text-xs text-white/85 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5"
                />
                <span>I consent to Nutrifield contacting me about this enquiry.</span>
              </label>
              {err && <p className="text-xs text-red-300">{err}</p>}
              <button
                type="submit"
                disabled={busy}
                className={`w-full min-h-[42px] rounded-full font-bold text-xs uppercase tracking-[0.14em] ${PRIMARY_BTN}`}
              >
                {busy ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  )
}
