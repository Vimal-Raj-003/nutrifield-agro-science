import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  Globe2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Sprout,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { COPY, FAQS, FARMER_STORIES, NURSERY_PLANTS, PRODUCTS, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

export type PageKey =
  | 'home'
  | 'products'
  | 'nursery'
  | 'soil-test'
  | 'smart-farm'
  | 'knowledge'
  | 'about'
  | 'contact'
  | 'admin'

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

const PRODUCT_IMAGES: Record<string, string> = {
  'nf-apple-calbor': '/images/photos/foliar-calbor-spray.jpg',
  'nf-berry-acid-fert': '/images/photos/blueberry-orchard.jpg',
  'nf-micro-chelate-6': '/images/photos/chelated-micro-nutrition.jpg',
  'nf-humic-carbon': '/images/photos/humic-living-soil.jpg',
  'nf-soil-balance': '/images/photos/soil-sample-collect.jpg',
  'nf-orchard-sprayer': '/images/photos/orchard-mist-sprayer.jpg',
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
        image: PRODUCT_IMAGES[p.id] || '/images/photos/soil-testing-lab.jpg',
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
  if (val > high) return { label: 'High', color: 'bg-[#C9922E] text-white' }
  return { label: 'Optimal', color: 'bg-[#1E7A43] text-white' }
}

// Elevated 2026 Light-Theme Card with Animated Top Gradient Sweep, Crisp Border & Deep Emerald Glow
const CARD =
  'group relative rounded-[18px] bg-white border border-[#14532D]/14 shadow-[0_8px_26px_rgba(20,83,45,0.07)] hover:shadow-[0_22px_48px_rgba(20,83,45,0.18)] hover:border-[#1E7A43]/55 transition-all duration-300 overflow-hidden before:content-[""] before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-gradient-to-r before:from-[#14532D] before:via-[#A3D65C] before:to-[#F2B705] before:scale-x-0 hover:before:scale-x-100 before:origin-left before:transition-transform before:duration-300 before:z-20'

// 3D-Shaded Botanical Icon Orb (Elevated Gradient + Inner Ring)
const ICON_3D =
  'w-11 h-11 rounded-2xl bg-gradient-to-br from-[#238E4E] via-[#1E7A43] to-[#114526] text-white shadow-[0_8px_20px_rgba(20,83,45,0.32)] ring-2 ring-white flex items-center justify-center shrink-0'

const scrollReveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] as const },
}

/* ========================= 1. HOME PAGE (CLIENT LIGHT THEME + 2026 VISUAL RICHNESS) ========================= */
export function HomeView({ lang, navigate, basket, onPick }: SharedProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  const toggleSound = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted) v.play().catch(() => {})
  }

  const quickTiles = [
    {
      page: 'soil-test' as PageKey,
      icon: FlaskConical,
      image: '/images/photos/soil-testing-lab.jpg',
      badge: 'LAB SCIENCE',
      title: lang === 'hi' ? 'मिट्टी की जांच कराएं' : 'Test your soil',
      desc: lang === 'hi' ? 'pH, कार्बन व पत्ती रिपोर्ट' : 'Lab-to-soil pH, SOC & nutrients',
    },
    {
      page: 'nursery' as PageKey,
      icon: Sprout,
      image: '/images/photos/hdp-nursery.jpg',
      badge: 'EUROPE IMPORTS',
      title: lang === 'hi' ? 'नर्सरी और पौधे' : 'Nursery & plants',
      desc: lang === 'hi' ? 'यूरोप आयातित सेब व ब्लूबेरी' : 'EU virus-free Apple M9 & Blueberry',
    },
    {
      page: 'products' as PageKey,
      icon: Package,
      image: '/images/photos/blueberry-orchard.jpg',
      badge: 'PURE ESSENCE',
      title: lang === 'hi' ? 'उत्पाद व ब्लूबेरी' : 'Products & essence',
      desc: lang === 'hi' ? 'विशेष पोषण व ब्लूबेरी पैक' : 'Specialty nutrition & berry packs',
    },
    {
      page: 'knowledge' as PageKey,
      icon: BookOpen,
      image: '/images/photos/farmer-hub-fields.jpg',
      badge: 'GROWER TOOLS',
      title: lang === 'hi' ? 'किसान ज्ञान केंद्र' : 'Farmer Hub',
      desc: lang === 'hi' ? 'कैलेंडर, योजनाएं व मंडी भाव' : 'Crop calendar, schemes & mandi rates',
    },
  ]

  const featured = [
    {
      id: 'bb-essence-250',
      name: 'Pure Blueberry Essence',
      meta: '250 ml Glass Bottle · Cold-Extracted',
      price: 680,
      step: 1,
      image: '/images/photos/blueberry-essence-extract.jpg',
    },
    {
      id: 'apple-gala-m9',
      name: 'Gala Schnico Red (HDP Apple)',
      meta: 'Imported EU Clonal M9 · Virus-Free',
      price: 240,
      step: 10,
      image: '/images/photos/hero-apple-orchard.jpg',
    },
    {
      id: 'blueberry-southern-highbush',
      name: 'Southern Highbush Blueberry',
      meta: 'Certified Tissue-Culture Plug',
      price: 320,
      step: 10,
      image: '/images/photos/blueberry-pack-seal.jpg',
    },
    {
      id: 'persimmon-fuyu',
      name: 'Fuyu Sweet Persimmon',
      meta: 'NZ / EU Certified Mother Block',
      price: 290,
      step: 10,
      image: '/images/photos/persimmon-orchard.jpg',
    },
    {
      id: 'nf-apple-calbor',
      name: 'NutriField CalBor Orchard Pro',
      meta: 'Glycine-Chelated Calcium + Boron',
      price: 850,
      step: 1,
      image: '/images/photos/foliar-calbor-spray.jpg',
    },
  ]

  // ONE Signature Automated Sliding Showcase (Every 2.8s, Responsive 1-up Mobile / 3-up Desktop)
  const [slideIdx, setSlideIdx] = useState(0)
  const [slidePaused, setSlidePaused] = useState(false)

  useEffect(() => {
    if (slidePaused) return
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % featured.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [featured.length, slidePaused])

  const visibleFeatured = [0, 1, 2].map((offset) => featured[(slideIdx + offset) % featured.length])

  return (
    <div className="w-full">
      {/* 1. COMPACT SUNLIT BOTANICAL HERO — Highlighted Locations + Crisp Media + Pro Alignment */}
      <section
        className="hero-sunlit-bg w-full relative overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 85% 10%, rgba(163, 214, 92, 0.24) 0%, rgba(238, 245, 234, 0.6) 45%, rgba(251, 252, 248, 1) 100%)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              {/* Highlighted 3D-Style Regional Trust Badge (Sonipat, Haryana & Shimla, HP) */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-[#14532D] to-[#1E7A43] text-white shadow-[0_8px_22px_rgba(20,83,45,0.22)]">
                <span className="w-6 h-6 rounded-full bg-[#A3D65C] text-[#0E2A1D] flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-bold tracking-[0.08em] uppercase">
                  {lang === 'hi'
                    ? 'सोनीपत, हरियाणा · शिमला, हिमाचल प्रदेश'
                    : 'Sonipat, Haryana · Shimla, Himachal Pradesh'}
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl font-semibold leading-[1.07] text-[#0E2A1D]">
                {lang === 'hi' ? 'विज्ञान से बेहतर फसलें।' : 'Better crops, backed by science.'}
              </h1>

              <p className="text-sm sm:text-base text-[#0E2A1D]/78 leading-relaxed max-w-lg">
                {lang === 'hi'
                  ? 'यूरोप से आयातित वायरस-मुक्त सेब व ब्लूबेरी नर्सरी, मिट्टी-पत्ती प्रयोगशाला जांच, शुद्ध ब्लूबेरी एसेंस और विशेष फसल पोषण।'
                  : 'Certified European virus-free HDP Apple & Blueberry saplings, Lab-to-Soil testing, pure blueberry essence, and precision crop nutrition.'}
              </p>

              {/* Balanced Equal-Height CTA Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md pt-1">
                <button
                  type="button"
                  onClick={() => navigate('soil-test')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] font-bold text-sm shadow-[0_10px_24px_rgba(242,183,5,0.32)] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer transition-all"
                >
                  <span>{lang === 'hi' ? 'मिट्टी जांच बुक करें' : 'Get free advice'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-full bg-white hover:bg-[#EEF5EA] border-2 border-[#14532D]/25 hover:border-[#14532D] text-[#14532D] font-bold text-sm hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer transition-all"
                >
                  {lang === 'hi' ? 'उत्पाद देखें' : 'See products'}
                </button>
              </div>

              <p className="inline-flex items-center gap-2 text-xs text-[#14532D]/80 font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#1E7A43] shrink-0" />
                <span>Lab-tested inputs · ELISA/PCR virus-free nursery · DPDP Act 2023 protected</span>
              </p>
            </motion.div>

            {/* Crisp 16:9 Rounded Media Showcase with Subtle Floating Glow Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div className="relative p-1.5 rounded-[20px] bg-gradient-to-br from-[#A3D65C]/60 via-[#1E7A43]/25 to-[#F2B705]/45 shadow-[0_22px_54px_rgba(20,83,45,0.2)]">
                <div className="relative rounded-[15px] overflow-hidden bg-[#0E2A1D] aspect-video">
                  <video
                    ref={videoRef}
                    src="/videos/hero-desktop.mp4"
                    autoPlay
                    loop
                    muted={muted}
                    playsInline
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E2A1D]/90 to-transparent" />
                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-label={muted ? 'Unmute video' : 'Mute video'}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E2A1D]/85 hover:bg-[#14532D] text-white text-xs font-semibold border border-white/25 cursor-pointer transition-colors"
                  >
                    {muted ? (
                      <VolumeX className="w-3.5 h-3.5 text-[#F2B705]" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-[#A3D65C]" />
                    )}
                    <span>{muted ? 'Sound' : 'On'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 2. FOUR CLEAN VISUAL PHOTO QUICK-ACTION CARDS — Zero Floating Icons, Smooth Hover Lift & Sweep */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10 items-stretch">
            {quickTiles.map((tile, idx) => (
              <motion.button
                key={tile.page}
                type="button"
                onClick={() => navigate(tile.page)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -7, scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className={`h-full text-left cursor-pointer flex flex-col ${CARD}`}
              >
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={tile.image}
                    alt={tile.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E2A1D]/60 via-transparent to-black/15" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#14532D] text-[10px] font-extrabold tracking-wider shadow-xs">
                    {tile.badge}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-base font-semibold text-[#0E2A1D] group-hover:text-[#14532D] transition-colors">
                      {tile.title}
                    </h2>
                    <p className="text-xs text-[#0E2A1D]/70 mt-1 leading-snug">{tile.desc}</p>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E7A43] group-hover:text-[#14532D] pt-2 border-t border-[#14532D]/8">
                    Explore <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PALE GREEN (#EEF5EA) BAND: TEST · MATCH · NOURISH + ONE AUTOMATED SLIDING SHOWCASE */}
      <section className="popular-band-bg w-full bg-gradient-to-b from-[#EEF5EA] via-[#F4F9F1] to-[#EEF5EA] border-y border-[#14532D]/10 py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          {/* 3 Equal-Height Step Cards with Cute Small Circular Photos (Zero 1/2/3 Numbers!) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {[
              {
                img: '/images/photos/soil-sample-collect.jpg',
                step: 'Test Your Soil',
                desc: 'Measure pH, Soil Organic Carbon & trace nutrients with periodic Lab-to-Soil testing.',
              },
              {
                img: '/images/photos/chelated-micro-nutrition.jpg',
                step: 'Match Nutrition & Genetics',
                desc: 'Pair EU virus-free clonal saplings with lab-matched chelated nutrition.',
              },
              {
                img: '/images/photos/humic-living-soil.jpg',
                step: 'Grow Regeneratively',
                desc: 'Achieve early Year 2–3 fruiting, better packout quality, and richer topsoil.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6, scale: 1.01 }}
                className={`h-full p-5 flex items-center gap-4 ${CARD}`}
              >
                <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-[#A3D65C] shadow-md shrink-0">
                  <img
                    src={item.img}
                    alt={item.step}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-115"
                  />
                </div>
                <div className="space-y-1">
                  <p className="font-heading text-base font-semibold text-[#0E2A1D] group-hover:text-[#14532D] transition-colors">
                    {item.step}
                  </p>
                  <p className="text-xs text-[#0E2A1D]/72 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* ONE Signature Automated Sliding Showcase (Smooth Auto-Glide Every 2.8s) */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
                  FEATURED AUTO-SHOWCASE
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0E2A1D]">
                  {lang === 'hi' ? 'ब्लूबेरी एसेंस और यूरोपीय नर्सरी पौधे' : 'Blueberry Essence & Imported HDP Saplings'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p - 1 + featured.length) % featured.length)}
                  aria-label="Previous product"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#14532D] text-[#14532D] hover:text-white border border-[#14532D]/20 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p + 1) % featured.length)}
                  aria-label="Next product"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#14532D] text-[#14532D] hover:text-white border border-[#14532D]/20 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('products')}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white hover:bg-[#14532D] text-[#14532D] hover:text-white border border-[#14532D]/20 text-xs font-bold cursor-pointer transition-colors shrink-0"
                >
                  See all <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {visibleFeatured.map((item, pos) => {
                const qty = basket[item.id] || 0
                return (
                  <motion.div
                    key={`${item.id}-${slideIdx}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: pos * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -6 }}
                    className={`h-full flex flex-col ${pos > 0 ? 'hidden md:flex' : 'flex'} ${CARD}`}
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#14532D] text-white text-xs font-extrabold shadow">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-[#0E2A1D]">{item.name}</h3>
                        <p className="text-xs font-medium text-[#1E7A43] mt-1">{item.meta}</p>
                      </div>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onMouseEnter={() => setSlidePaused(true)}
                          onMouseLeave={() => setSlidePaused(false)}
                          onClick={(e) => onPick(item.id, item.step, item.image, e.currentTarget)}
                          className="w-full min-h-[44px] rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] text-xs font-extrabold uppercase tracking-[0.08em] shadow-xs cursor-pointer transition-all"
                        >
                          {item.step > 1 ? `+ Pick ${item.step} Saplings` : '+ Add to Basket'}
                        </button>
                      ) : (
                        <div
                          onMouseEnter={() => setSlidePaused(true)}
                          onMouseLeave={() => setSlidePaused(false)}
                          className="flex items-center justify-between bg-[#EEF5EA] rounded-full p-1 border border-[#14532D]/20"
                        >
                          <button
                            type="button"
                            onClick={() => onPick(item.id, -item.step)}
                            aria-label="Remove"
                            className="w-8 h-8 rounded-full bg-white text-[#14532D] flex items-center justify-center cursor-pointer border border-[#14532D]/15"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-[#0E2A1D]">
                            {qty} · ₹{(qty * item.price).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => onPick(item.id, item.step, item.image, e.currentTarget)}
                            aria-label="Add"
                            className="w-8 h-8 rounded-full bg-[#14532D] text-white flex items-center justify-center cursor-pointer"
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

            {/* Subtle Auto-Slide Indicator Dots */}
            <div className="flex items-center justify-center gap-2 pt-1">
              {featured.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Show ${f.name}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-7 bg-[#14532D]' : 'w-2 bg-[#14532D]/25 hover:bg-[#1E7A43]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. SMART FARM TEASER BANNER + EQUAL-HEIGHT FARMER STORIES */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <motion.div
          {...scrollReveal}
          className="relative rounded-[18px] overflow-hidden bg-gradient-to-r from-[#0E2A1D] via-[#14532D] to-[#1E7A43] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_18px_42px_rgba(20,83,45,0.22)]"
        >
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-[#A3D65C] text-[11px] font-bold uppercase tracking-[0.16em]">
              SMART FARM · LIVE OPEN-METEO WEATHER
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold">
              {lang === 'hi'
                ? 'लाइव मौसम, 7-दिन का पूर्वानुमान और फसल मार्गदर्शन।'
                : 'Check Live Orchard Weather & 5-Step Safe Crop Guidance.'}
            </h2>
            <p className="text-xs sm:text-sm text-white/85">
              Works smoothly on weak rural networks · Strictly indicative advice, zero pesticide dosages.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('smart-farm')}
            className="min-h-[48px] px-7 rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] text-xs font-extrabold uppercase tracking-[0.12em] shrink-0 cursor-pointer shadow-md transition-transform hover:-translate-y-0.5"
          >
            Open Smart Farm →
          </button>
        </motion.div>

        <div className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
                FIELD RESULTS
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0E2A1D]">
                {lang === 'hi' ? 'किसान अनुभव' : 'Trusted by Growers in Himachal & Haryana'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="text-xs font-bold text-[#14532D] hover:underline cursor-pointer shrink-0"
            >
              Read FAQs →
            </button>
          </div>

          {/* Architectural Arched Doorway Pattern Cards — Clean Typography Only (No Photos) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch pt-2">
            {FARMER_STORIES.map((s, idx) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8, scale: 1.015 }}
                className="arch-grower-card group relative h-full rounded-t-[130px] rounded-b-[20px] bg-gradient-to-b from-white via-[#FBFCF8] to-[#EEF5EA]/75 border-2 border-[#14532D]/18 hover:border-[#1E7A43] shadow-[0_14px_36px_rgba(20,83,45,0.09)] hover:shadow-[0_24px_52px_rgba(20,83,45,0.2)] transition-all duration-300 overflow-hidden flex flex-col p-3"
              >
                {/* Clean Botanical Gradient Arched Header Cap (Letters Only) */}
                <div className="rounded-t-[118px] rounded-b-[12px] bg-gradient-to-b from-[#14532D] via-[#1B6639] to-[#0E2A1D] px-5 pt-10 pb-6 text-center text-white space-y-1.5">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#F2B705] text-[#0E2A1D] text-[10px] font-extrabold uppercase tracking-wider">
                    {s.place}
                  </span>
                  <h3 className="font-heading text-xl font-semibold leading-tight pt-1">{s.farmer}</h3>
                  <p className="text-[11px] font-medium text-[#A3D65C]">{s.crop}</p>
                </div>

                {/* Arched Doorway Quote Body */}
                <div className="p-5 flex-1 flex flex-col justify-center text-center">
                  <p className="text-xs sm:text-sm text-[#0E2A1D]/82 leading-relaxed">
                    “{s.change}”
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

/* ========================= 2. PRODUCTS PAGE (EVERY CARD HAS PHOTO + EQUAL HEIGHT) ========================= */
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
          {lang === 'hi' ? 'उत्पाद और ब्लूबेरी एसेंस' : 'PRODUCTS & BLUEBERRY ESSENCE'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'प्रमाणित फसल पोषण व ब्लूबेरी पैक' : 'Lab-Matched Nutrition & Berry Packs'}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[40px] px-4 rounded-full text-xs font-bold border cursor-pointer transition-all ${
              cat === c
                ? 'bg-[#14532D] border-[#14532D] text-white shadow-xs'
                : 'bg-white border-[#14532D]/20 text-[#0E2A1D] hover:bg-[#EEF5EA]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {showBlueberries && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {BLUEBERRY_PACKS.map((pack, idx) => {
            const qty = basket[pack.id] || 0
            return (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`h-full flex flex-col ${CARD}`}
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={pack.image}
                    alt={pack.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#14532D] text-[10px] font-bold">
                    {pack.pack}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-xs font-bold">
                    ₹{pack.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{pack.name}</h3>
                    <p className="text-xs text-[#0E2A1D]/72 mt-1 leading-relaxed">{pack.summary}</p>
                  </div>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => onPick(pack.id, 1, pack.image, e.currentTarget)}
                      className="w-full min-h-[44px] rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] text-xs font-extrabold uppercase tracking-[0.08em] cursor-pointer"
                    >
                      + Add to Basket
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#EEF5EA] rounded-full p-1 border border-[#14532D]/20">
                      <button
                        type="button"
                        onClick={() => onPick(pack.id, -1)}
                        aria-label="Decrease"
                        className="w-8 h-8 rounded-full bg-white text-[#14532D] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-[#0E2A1D]">
                        {qty} · ₹{(qty * pack.price).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => onPick(pack.id, 1, pack.image, e.currentTarget)}
                        aria-label="Increase"
                        className="w-8 h-8 rounded-full bg-[#14532D] text-white flex items-center justify-center cursor-pointer"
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {filteredProducts.map((item, idx) => {
            const price = PRODUCT_PRICES[item.id] || 750
            const img = PRODUCT_IMAGES[item.id] || '/images/photos/soil-testing-lab.jpg'
            const qty = basket[item.id] || 0
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`h-full flex flex-col ${CARD}`}
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={img}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#14532D] text-[10px] font-bold">
                    {item.category}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-xs font-bold">
                    ₹{price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{item.name}</h3>
                    <p className="text-xs text-[#0E2A1D]/72 leading-relaxed">{item.summary}</p>
                    <p className="text-[11px] text-[#1E7A43] font-semibold">Crops: {item.crops}</p>
                  </div>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => onPick(item.id, 1, img, e.currentTarget)}
                      className="w-full min-h-[44px] rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white text-xs font-bold uppercase tracking-[0.08em] cursor-pointer transition-colors"
                    >
                      + Add to Basket
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#EEF5EA] rounded-full p-1 border border-[#14532D]/20">
                      <button
                        type="button"
                        onClick={() => onPick(item.id, -1)}
                        aria-label="Decrease"
                        className="w-8 h-8 rounded-full bg-white text-[#14532D] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-[#0E2A1D]">
                        {qty} · ₹{(qty * price).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => onPick(item.id, 1, img, e.currentTarget)}
                        aria-label="Increase"
                        className="w-8 h-8 rounded-full bg-[#14532D] text-white flex items-center justify-center cursor-pointer"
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
    </div>
  )
}

/* ========================= 3. HDP NURSERY PAGE (EU IMPORTS + PILLARS + ROOTSTOCK TABLE) ========================= */
export function NurseryView({ lang, basket, onPick }: SharedProps) {
  const [cat, setCat] = useState<string>('All')
  const categories = ['All', 'Apple HDP', 'Blueberry', 'Persimmon', 'Rootstocks']
  const plants =
    cat === 'All' ? NURSERY_PLANTS : NURSERY_PLANTS.filter((p) => p.category === cat)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="space-y-1.5 max-w-2xl">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
          <Globe2 className="w-4 h-4" />
          <span>EUROPEAN &amp; NEW ZEALAND CERTIFIED PLANT IMPORTS</span>
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
          {lang === 'hi'
            ? 'स्वस्थ पौधों से जीवंत मिट्टी तक।'
            : 'From Healthy Saplings to Living Soil.'}
        </h1>
        <p className="text-sm text-[#0E2A1D]/75">
          Imported elite mother trees from Italy, Netherlands &amp; New Zealand — ELISA/PCR virus-indexed and hardened inside our bio-secure polyhouses.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[40px] px-4 rounded-full text-xs font-bold border cursor-pointer transition-all ${
              cat === c
                ? 'bg-[#14532D] border-[#14532D] text-white shadow-xs'
                : 'bg-white border-[#14532D]/20 text-[#0E2A1D] hover:bg-[#EEF5EA]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {plants.map((plant, idx) => {
          const price = PLANT_PRICES[plant.id] || 240
          const qty = basket[plant.id] || 0
          return (
            <motion.div
              key={plant.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -6 }}
              className={`h-full flex flex-col ${CARD}`}
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={plant.image}
                  alt={plant.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#14532D] text-[10px] font-bold">
                  {plant.origin}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#14532D] text-white text-xs font-bold">
                  ₹{price} / plant
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{plant.name}</h3>
                  <p className="text-xs font-semibold text-[#1E7A43]">{plant.rootstock}</p>
                  <p className="text-xs text-[#0E2A1D]/65">{plant.plantingTime} · {plant.fruitingYear}</p>
                </div>
                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) => onPick(plant.id, 10, plant.image, e.currentTarget)}
                    className="w-full min-h-[44px] rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] text-xs font-extrabold uppercase tracking-[0.08em] cursor-pointer"
                  >
                    + Pick 10 Saplings
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#EEF5EA] rounded-full p-1 border border-[#14532D]/20">
                    <button
                      type="button"
                      onClick={() => onPick(plant.id, -10)}
                      aria-label="Remove 10"
                      className="w-8 h-8 rounded-full bg-white text-[#14532D] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold text-[#0E2A1D]">
                      {qty} · ₹{(qty * price).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => onPick(plant.id, 10, plant.image, e.currentTarget)}
                      aria-label="Add 10"
                      className="w-8 h-8 rounded-full bg-[#14532D] text-white flex items-center justify-center cursor-pointer"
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

      {/* 4 Equal-Height Nursery Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch pt-2">
        {[
          { title: 'Elite EU / NZ Mother Blocks', desc: 'Authenticated national & international germplasm for 100% varietal purity.' },
          { title: 'ELISA / PCR Virus-Free', desc: 'Every mother tree & rootstock batch screened for fungi, bacteria & latent viruses.' },
          { title: 'Bio-Secure Polyhouse', desc: 'Insect-proof bays, sterile media & automated micro-mist fertigation.' },
          { title: 'Phased Field Hardening', desc: 'Outdoor acclimatization before dispatch for zero transplant shock.' },
        ].map((p) => (
          <motion.div
            key={p.title}
            whileHover={{ y: -4 }}
            className="h-full rounded-[16px] bg-gradient-to-br from-[#EEF5EA] to-white border border-[#14532D]/14 p-4 space-y-1.5 shadow-xs"
          >
            <p className="text-xs font-bold text-[#14532D] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1E7A43] shrink-0" />
              <span>{p.title}</span>
            </p>
            <p className="text-xs text-[#0E2A1D]/72 leading-relaxed">{p.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Rootstock Selection Guide Table */}
      <div className={`overflow-x-auto ${CARD}`}>
        <div className="px-4 py-3 bg-[#EEF5EA] border-b border-[#14532D]/10 text-xs font-bold text-[#14532D]">
          Himachal Pradesh &amp; Northern India — Rootstock Selection Guide
        </div>
        <table className="w-full text-left text-xs min-w-[580px]">
          <thead className="bg-[#FBFCF8] text-[#14532D] border-b border-[#14532D]/10">
            <tr>
              <th className="p-3">Rootstock / Stock</th>
              <th className="p-3">Best For</th>
              <th className="p-3">Density / Spacing</th>
              <th className="p-3">First Commercial Harvest</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#14532D]/10">
            <tr>
              <td className="p-3 font-bold text-[#14532D]">Clonal M9 (T337)</td>
              <td className="p-3">High-Density Apple (Gala, Jeromine)</td>
              <td className="p-3">1,000 – 1,250 trees/acre (Trellis)</td>
              <td className="p-3 font-semibold text-[#1E7A43]">Year 2 – 3</td>
            </tr>
            <tr>
              <td className="p-3 font-bold text-[#14532D]">Clonal MM106</td>
              <td className="p-3">Semi-Dwarf Apple (Mid/High Hills)</td>
              <td className="p-3">400 – 600 trees/acre</td>
              <td className="p-3 font-semibold text-[#1E7A43]">Year 3 – 4</td>
            </tr>
            <tr>
              <td className="p-3 font-bold text-[#14532D]">Sterile Coco-Peat Plug</td>
              <td className="p-3">Southern Highbush Blueberry</td>
              <td className="p-3">Polyhouse / Acidic Beds (pH 4.5–5.2)</td>
              <td className="p-3 font-semibold text-[#1E7A43]">Year 2</td>
            </tr>
            <tr>
              <td className="p-3 font-bold text-[#14532D]">Diospyros Lotus</td>
              <td className="p-3">Fuyu Non-Astringent Persimmon</td>
              <td className="p-3">Mid-Hill Orchards (Shimla, Kullu)</td>
              <td className="p-3 font-semibold text-[#1E7A43]">Year 3 – 4</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ========================= 4. SOIL & LEAF LAB PAGE (EQUAL-HEIGHT VISUAL 2-COL GRID) ========================= */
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="space-y-1.5 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
          {lang === 'hi' ? 'मिट्टी और पत्ती प्रयोगशाला' : 'LAB-TO-SOIL DIAGNOSTICS'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'अपनी मिट्टी की जांच कराएं।' : 'Test Your Soil & Leaf Health.'}
        </h1>
      </div>

      {/* 4 Compact Steps */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs font-bold text-[#14532D]">
        {['01 · Book Test', '02 · Collect Sample', '03 · Lab Analysis', '04 · Get Report'].map((s) => (
          <div
            key={s}
            className="rounded-[14px] bg-gradient-to-br from-[#EEF5EA] to-white border border-[#14532D]/14 px-4 py-3.5 shadow-xs"
          >
            {s}
          </div>
        ))}
      </div>

      {/* 100% Equal-Height Two-Column Grid with Visual Soil Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <motion.div
          whileHover={{ y: -4 }}
          className={`lg:col-span-6 h-full flex flex-col justify-between ${CARD}`}
        >
          <div>
            <div className="relative h-36 w-full overflow-hidden">
              <img
                src="/images/photos/soil-sample-collect.jpg"
                alt="Root-zone soil sampling"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E2A1D]/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2 text-white">
                <FlaskConical className="w-5 h-5 text-[#A3D65C]" />
                <h2 className="font-heading text-lg font-semibold">
                  {lang === 'hi' ? 'मिट्टी रिपोर्ट कैलकुलेटर' : 'Understand Your Soil Report'}
                </h2>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {[
                { label: 'Soil pH', val: ph, min: 4.0, max: 8.5, step: 0.1, set: setPh, unit: '', badge: rateMetric(ph, 5.5, 7.2) },
                { label: 'Organic Carbon (SOC)', val: soc, min: 0.1, max: 2.0, step: 0.05, set: setSoc, unit: '%', badge: rateMetric(soc, 0.5, 1.5) },
                { label: 'Nitrogen (N)', val: nitrogen, min: 100, max: 600, step: 10, set: setNitrogen, unit: ' kg/ha', badge: rateMetric(nitrogen, 280, 560) },
                { label: 'Boron (B)', val: boron, min: 0.1, max: 2.0, step: 0.05, set: setBoron, unit: ' ppm', badge: rateMetric(boron, 0.5, 1.5) },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0E2A1D]">
                      {row.label}: <strong className="text-[#14532D]">{row.val}{row.unit}</strong>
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
                    className="w-full accent-[#14532D]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="px-5 pb-5">
            <p className="rounded-[12px] bg-[#EEF5EA] px-3.5 py-2.5 text-[11px] text-[#14532D] font-medium">
              Slide any parameter above to preview colour-coded Low / Optimal / High orchard ranges.
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className={`lg:col-span-6 h-full p-5 sm:p-6 flex flex-col justify-between gap-4 ${CARD}`}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className={ICON_3D}>
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">
                  {lang === 'hi' ? 'लैब टेस्ट बुक करें' : 'Book Soil & Leaf Test'}
                </h2>
                <p className="inline-flex items-center gap-1 text-xs text-[#1E7A43] font-medium">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{t.privacyBadge}</span>
                </p>
              </div>
            </div>

            {refId ? (
              <div className="p-6 rounded-[14px] bg-[#EEF5EA] border border-[#1E7A43]/30 text-center space-y-1.5 my-6">
                <CheckCircle2 className="w-8 h-8 text-[#1E7A43] mx-auto" />
                <p className="font-heading text-xl text-[#0E2A1D]">Booking Confirmed</p>
                <p className="text-xs text-[#0E2A1D]/80">
                  Reference ID: <strong className="text-[#14532D]">{refId}</strong>
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-3.5 pt-2">
                <input
                  type="text"
                  required
                  placeholder="Farmer Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="10-digit Mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Primary Crop"
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Village & District (e.g. Kotgarh, Shimla)"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                />
                <label className="flex items-start gap-2 text-xs text-[#0E2A1D]/80 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>I consent to Nutrifield contacting me for this soil test.</span>
                </label>
                {err && <p className="text-xs font-semibold text-[#C0453A]">{err}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] font-extrabold text-sm shadow-xs cursor-pointer transition-all"
                >
                  {busy ? 'Booking...' : 'Book soil test'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

/* ========================= 5. ABOUT & FARMER STORIES PAGE ========================= */
export function AboutView({ lang }: { lang: Lang }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className={`grid grid-cols-1 lg:grid-cols-12 items-stretch ${CARD}`}>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
            {lang === 'hi' ? 'हमारे बारे में' : 'ABOUT NUTRIFIELD AGRO SCIENCE'}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
            {lang === 'hi'
              ? 'न्यूट्रीफील्ड एग्रो साइंस प्राइवेट लिमिटेड'
              : 'Science-Led Horticulture for Smart Farmers.'}
          </h1>
          <p className="text-sm text-[#0E2A1D]/78 leading-relaxed">
            Operating across Sonipat (Haryana) and Shimla (Himachal Pradesh), Nutrifield Agro Science Private Limited imports virus-free European &amp; New Zealand High-Density planting material and delivers Lab-to-Soil diagnostics, pure blueberry essence, and specialty crop nutrition.
          </p>
        </div>
        <div className="lg:col-span-5 relative min-h-[220px] overflow-hidden">
          <img
            src="/images/photos/about-agronomy-rd.jpg"
            alt="Nutrifield Horticulture R&D Facility"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {FARMER_STORIES.map((story) => (
          <motion.div
            key={story.id}
            whileHover={{ y: -5 }}
            className={`h-full p-5 flex flex-col justify-between gap-2 ${CARD}`}
          >
            <div className="space-y-1.5">
              <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{story.farmer}</h3>
              <p className="text-xs text-[#1E7A43] font-semibold">{story.place}</p>
              <p className="text-xs text-[#0E2A1D]/75 leading-relaxed">{story.change}</p>
            </div>
            <p className="text-[11px] font-bold text-[#14532D]/70 pt-2 border-t border-[#14532D]/10">
              {story.crop}
            </p>
          </motion.div>
        ))}
      </div>

      <div className={`p-5 sm:p-6 space-y-2 ${CARD}`}>
        <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-[#14532D]/10">
          {FAQS.map((item, idx) => (
            <div key={item.qEn} className="py-3">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#0E2A1D] cursor-pointer"
              >
                <span>{lang === 'hi' ? item.qHi : item.qEn}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#1E7A43] shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="text-xs text-[#0E2A1D]/75 mt-2 leading-relaxed">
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

/* ========================= 6. DEDICATED CONTACT US PAGE (100% EQUAL-HEIGHT TWO COLUMNS!) ========================= */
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
          {lang === 'hi' ? 'संपर्क करें' : 'CONTACT US'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'हमारी टीम से जुड़ें।' : 'Speak With Our Orchard & Lab Team.'}
        </h1>
      </div>

      {/* Perfectly Balanced Equal-Height 2-Column Layout (items-stretch + Visual Photo Header) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <motion.div
          whileHover={{ y: -4 }}
          className={`lg:col-span-5 h-full flex flex-col justify-between ${CARD}`}
        >
          <div>
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src="/images/photos/farmer-hub-fields.jpg"
                alt="Nutrifield Shimla & Sonipat Offices"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E2A1D]/85 via-[#0E2A1D]/20 to-transparent" />
              <div className="absolute bottom-3 left-4 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3D65C]">
                  GROWER SUPPORT DESK
                </p>
                <h2 className="font-heading text-xl font-semibold">Offices &amp; Helpline</h2>
              </div>
            </div>

            <div className="p-5 space-y-3.5 text-sm text-[#0E2A1D]/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1E7A43] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#14532D]">Sonipat, Haryana</strong> &amp;{' '}
                  <strong className="text-[#14532D]">Shimla, Himachal Pradesh</strong>
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#1E7A43] shrink-0" />
                <span>+91 98000 00000</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#1E7A43] shrink-0" />
                <span>care@nutrifieldagro.in</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#1E7A43] shrink-0" />
                <span>Mon – Sat · 9:00 AM – 6:00 PM</span>
              </p>
            </div>
          </div>

          <div className="p-5 pt-0">
            <a
              href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20to%20enquire."
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-[#14532D] to-[#1E7A43] hover:from-[#0E2A1D] hover:to-[#14532D] text-white text-xs font-extrabold uppercase tracking-[0.12em] shadow-xs transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </a>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className={`lg:col-span-7 h-full p-5 sm:p-6 flex flex-col justify-between gap-4 ${CARD}`}
        >
          <div className="space-y-3">
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">Send an Enquiry</h2>
              <p className="inline-flex items-center gap-1.5 text-xs text-[#1E7A43] font-medium mt-1">
                <Lock className="w-3.5 h-3.5" />
                <span>{t.privacyBadge}</span>
              </p>
            </div>

            {refId ? (
              <div className="p-6 rounded-[14px] bg-[#EEF5EA] border border-[#1E7A43]/30 text-center space-y-1.5 my-8">
                <CheckCircle2 className="w-8 h-8 text-[#1E7A43] mx-auto" />
                <p className="font-heading text-xl text-[#0E2A1D]">Message Received</p>
                <p className="text-xs text-[#0E2A1D]/80">
                  Reference ID: <strong className="text-[#14532D]">{refId}</strong>
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-3.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="10-digit Mobile Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Topic (Europe Nursery, Blueberry Essence, Soil Lab, Dealership)"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                />
                <textarea
                  rows={4}
                  placeholder="How can we help your orchard?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm text-[#0E2A1D]"
                />
                <label className="flex items-start gap-2 text-xs text-[#0E2A1D]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>I consent to Nutrifield contacting me about this enquiry.</span>
                </label>
                {err && <p className="text-xs font-semibold text-[#C0453A]">{err}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] hover:from-[#e0a804] hover:to-[#ebb81e] text-[#0E2A1D] font-extrabold text-sm shadow-xs cursor-pointer transition-all"
                >
                  {busy ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
