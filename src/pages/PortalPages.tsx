import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FlaskConical,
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
    name: 'Pure Blueberry Botanical Essence',
    category: 'Blueberry Essence',
    pack: '250 ml Glass Bottle',
    crops: 'Direct Orchard Harvest · Cold-Extracted',
    price: 680,
    image: '/images/photos/blueberry-essence-extract.jpg',
    summary: 'Antioxidant-rich pure blueberry essence sealed fresh in dark glass.',
  },
  {
    id: 'bb-concentrate-500',
    name: 'Cold-Pressed Blueberry Concentrate',
    category: 'Blueberry Essence',
    pack: '500 ml Dark Glass',
    crops: 'Polyhouse Grade-A Berries',
    price: 1250,
    image: '/images/photos/blueberry-pack-seal.jpg',
    summary: 'Zero-preservative cold-pressed berry concentrate for direct sale.',
  },
  {
    id: 'bb-dried-pack',
    name: 'Orchard-Sealed Blueberry Pack',
    category: 'Blueberry Essence',
    pack: '200 g Matte Pouch',
    crops: 'Himachal Polyhouse Selection',
    price: 490,
    image: '/images/photos/blueberry-orchard.jpg',
    summary: 'Moisture-locked orchard blueberries packed fresh for nationwide dispatch.',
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
  if (val > high) return { label: 'High', color: 'bg-[#C9922E] text-white' }
  return { label: 'Optimal', color: 'bg-[#1E7A43] text-white' }
}

const revealProps = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
}

/* ========================= 1. HOME PAGE ========================= */
export function HomeView({ lang, navigate, basket, onPick }: SharedProps) {
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  const toggleHeroSound = () => {
    const v = heroVideoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted) v.play().catch(() => {})
  }

  const portalCards = [
    {
      page: 'soil-test' as PageKey,
      image: '/images/photos/soil-testing-lab.jpg',
      tag: lang === 'hi' ? 'मिट्टी प्रयोगशाला' : 'Soil & Leaf Lab',
      title: lang === 'hi' ? 'मिट्टी और पत्ती जांच' : 'Lab-to-Soil Diagnostics',
      desc: lang === 'hi' ? 'pH, कार्बन व पोषक तत्व रिपोर्ट' : 'Check pH, Organic Carbon & trace minerals',
    },
    {
      page: 'nursery' as PageKey,
      image: '/images/photos/hdp-nursery.jpg',
      tag: lang === 'hi' ? 'हाई-डेंसिटी नर्सरी' : 'HDP Nursery',
      title: lang === 'hi' ? 'प्रमाणित नर्सरी पौधे' : 'Virus-Free Saplings',
      desc: lang === 'hi' ? 'सेब M9, ब्लूबेरी व जापानी फल' : 'Apple M9, Southern Highbush Blueberry & Persimmon',
    },
    {
      page: 'products' as PageKey,
      image: '/images/photos/blueberry-orchard.jpg',
      tag: lang === 'hi' ? 'ब्लूबेरी व उत्पाद' : 'Products & Berry',
      title: lang === 'hi' ? 'ब्लूबेरी एसेंस व पोषण' : 'Blueberry Essence & Nutrition',
      desc: lang === 'hi' ? 'शुद्ध ब्लूबेरी पैक व विशेष उर्वरक' : 'Cold-extracted berry essence & chelated nutrition',
    },
    {
      page: 'about' as PageKey,
      image: '/images/photos/smart-farmer-orchard.jpg',
      tag: lang === 'hi' ? 'किसान अनुभव' : 'Farmer Stories',
      title: lang === 'hi' ? 'हिमाचल व हरियाणा परिणाम' : 'Verified Orchard Results',
      desc: lang === 'hi' ? 'सफल बागवानी कहानियां व प्रश्न' : 'Real grower stories from Shimla, Solan & Sonipat',
    },
  ]

  const featuredItems = [
    {
      id: 'bb-essence-250',
      name: 'Pure Blueberry Botanical Essence',
      meta: '250 ml Glass Bottle',
      price: 680,
      step: 1,
      image: '/images/photos/blueberry-essence-extract.jpg',
    },
    {
      id: 'apple-gala-m9',
      name: 'Gala Schnico Red (HDP Apple)',
      meta: 'Clonal M9 · Virus-Free',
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
      image: '/images/photos/blueberry-orchard.jpg',
    },
  ]

  return (
    <div className="w-full">
      {/* 16:9 HD WIDESCREEN HERO VIDEO — Full-Bleed on Desktop, Uncropped Apt 16:9 on Mobile */}
      <section className="relative w-full pt-16 bg-[#040C07] overflow-hidden">
        {/* Desktop Full-Bleed 16:9 Stage | Mobile Apt 16:9 Uncropped Frame */}
        <div className="relative w-full aspect-video md:aspect-auto md:h-[calc(100svh-64px)] md:min-h-[540px] md:max-h-[860px] bg-black overflow-hidden">
          <video
            ref={heroVideoRef}
            src="/videos/hero-main.mp4"
            autoPlay
            loop
            muted={muted}
            playsInline
            className="w-full h-full object-contain md:object-cover object-center"
          />
          {/* Subtle bottom gradient only at the very bottom edge for crisp action bar legibility */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040C07] via-[#040C07]/45 to-transparent hidden md:block" />

          {/* Desktop Floating Action Bar cleanly docked at bottom */}
          <div className="hidden md:flex absolute inset-x-0 bottom-6 z-10 items-center justify-center gap-3 px-4">
            <button
              type="button"
              onClick={() => navigate('products')}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] shadow-[0_12px_32px_rgba(0,0,0,0.5)] cursor-pointer transition-transform hover:-translate-y-0.5"
            >
              <span>{lang === 'hi' ? 'उत्पाद देखें' : 'See Products'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('soil-test')}
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[#071A10]/75 hover:bg-[#0D2B1B] backdrop-blur-md border border-white/30 text-white font-bold text-xs uppercase tracking-[0.14em] shadow-lg cursor-pointer transition-colors"
            >
              {lang === 'hi' ? 'मिट्टी जांच बुक करें' : 'Book Soil Test'}
            </button>
            <button
              type="button"
              onClick={toggleHeroSound}
              aria-label={muted ? 'Unmute hero video' : 'Mute hero video'}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[#071A10]/75 hover:bg-[#0D2B1B] backdrop-blur-md border border-white/30 text-xs font-bold text-white shadow-lg cursor-pointer transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4 text-[#F2B705]" /> : <Volume2 className="w-4 h-4 text-[#A3D65C]" />}
              <span>{muted ? 'Video Sound' : 'Sound On'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Apt Action Bar cleanly below the uncropped 16:9 video */}
        <div className="flex md:hidden flex-wrap items-center justify-center gap-2.5 px-4 py-4 bg-[#040C07] border-b border-white/10">
          <button
            type="button"
            onClick={() => navigate('products')}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-[11px] uppercase tracking-[0.12em] shadow cursor-pointer"
          >
            <span>{lang === 'hi' ? 'उत्पाद देखें' : 'See Products'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('soil-test')}
            className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-[#0D2A1A] border border-[#A3D65C]/35 text-white font-bold text-[11px] uppercase tracking-[0.12em] cursor-pointer"
          >
            {lang === 'hi' ? 'मिट्टी जांच' : 'Soil Test'}
          </button>
          <button
            type="button"
            onClick={toggleHeroSound}
            aria-label={muted ? 'Unmute hero video' : 'Mute hero video'}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#0D2A1A] border border-white/20 text-[11px] font-bold text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-[#F2B705]" /> : <Volume2 className="w-3.5 h-3.5 text-[#A3D65C]" />}
            <span>{muted ? 'Sound' : 'On'}</span>
          </button>
        </div>
      </section>

      {/* SCULPTED, HIGH-CONTRAST 2026 CARDS WITH STAGGERED SCROLL & HOVER TRANSITIONS */}
      <div
        className="w-full"
        style={{
          background:
            'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(20, 83, 45, 0.36) 0%, rgba(4, 12, 7, 0.98) 72%)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-20">
          {/* 4 Visual Photo Portal Cards — Distinct Elevated Card Surfaces + Smooth Transitions */}
          <section className="space-y-7">
            <motion.div {...revealProps} className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A3D65C]">
                  EXPLORE NUTRIFIELD
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
                  {lang === 'hi' ? 'हर बाग़ान के लिए संपूर्ण समाधान' : 'Everything Your Orchard Needs'}
                </h2>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {portalCards.map((card, idx) => (
                <motion.button
                  key={card.page}
                  type="button"
                  onClick={() => navigate(card.page)}
                  initial={{ opacity: 0, y: 28, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -8, scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className="group relative text-left rounded-[22px] overflow-hidden bg-gradient-to-b from-[#113320] to-[#081A10] border border-[#A3D65C]/30 hover:border-[#F2B705] shadow-[0_18px_44px_rgba(0,0,0,0.55)] hover:shadow-[0_24px_56px_rgba(242,183,5,0.2)] transition-colors duration-300 cursor-pointer flex flex-col"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#113320] via-transparent to-black/25" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#06150D]/80 backdrop-blur-md border border-[#A3D65C]/40 text-[10px] font-bold uppercase tracking-[0.14em] text-[#A3D65C]">
                      {card.tag}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-lg font-semibold text-white group-hover:text-[#F2B705] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-white/80 mt-1.5 leading-relaxed">{card.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F2B705] pt-2 border-t border-white/10">
                      Open Page <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>

          {/* Featured Orchard Picks (Direct Jump-Into-Bucket From Home!) */}
          <section className="space-y-7">
            <motion.div {...revealProps} className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B705]">
                  DIRECT FROM SHIMLA &amp; SONIPAT
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
                  {lang === 'hi' ? 'लोकप्रिय ब्लूबेरी व नर्सरी चयन' : 'Popular Berry Essence & HDP Saplings'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('products')}
                className="self-start sm:self-auto text-xs font-bold uppercase tracking-[0.16em] text-[#A3D65C] hover:text-[#F2B705] inline-flex items-center gap-1.5 cursor-pointer"
              >
                View All Products <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredItems.map((item, idx) => {
                const qty = basket[item.id] || 0
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 28, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -7 }}
                    className="group rounded-[22px] overflow-hidden bg-gradient-to-b from-[#113320] to-[#081A10] border border-[#A3D65C]/30 hover:border-[#F2B705] shadow-[0_18px_44px_rgba(0,0,0,0.55)] transition-colors duration-300 flex flex-col"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#113320]/90 via-transparent to-transparent" />
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold shadow-md">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-white">{item.name}</h3>
                        <p className="text-xs text-[#A3D65C] mt-1">{item.meta}</p>
                      </div>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={(e) => onPick(item.id, item.step, item.image, e.currentTarget)}
                          className="w-full min-h-[40px] rounded-full bg-[#1E7A43] hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-[#A3D65C]/40 text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                        >
                          {item.step > 1 ? `+ Pick ${item.step} Saplings` : '+ Add to Bucket'}
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-[#14532D] rounded-full p-1 border border-[#A3D65C]/50">
                          <button
                            type="button"
                            onClick={() => onPick(item.id, -item.step)}
                            aria-label="Remove"
                            className="w-8 h-8 rounded-full bg-black/35 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold">
                            {qty} · ₹{(qty * item.price).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => onPick(item.id, item.step, item.image, e.currentTarget)}
                            aria-label="Add"
                            className="w-8 h-8 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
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
          </section>

          {/* Sculpted 3-Step "Test · Match · Harvest" Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: '01 · TEST',
                accent: 'text-[#F2B705]',
                title: 'Measure Living Soil',
                body: 'Periodic Lab-to-Soil profiling uncovers exact pH, Organic Carbon, and micronutrient gaps before you spend on inputs.',
              },
              {
                num: '02 · MATCH',
                accent: 'text-[#A3D65C]',
                title: 'Certified Genetics & Blends',
                body: 'Pair ELISA/PCR virus-free clonal saplings with residue-free chelated blends tailored to your orchard stage.',
              },
              {
                num: '03 · HARVEST',
                accent: 'text-[#93C5FD]',
                title: 'Higher Packout Quality',
                body: 'Uniform trellis fruiting by Year 2–3, firmer fruit finish, and richer soil biology season after season.',
              },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                className="rounded-[20px] bg-gradient-to-b from-[#0E2B1B] to-[#07170E] border border-white/15 hover:border-[#A3D65C]/45 p-6 space-y-2 shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-colors"
              >
                <p className={`text-[11px] font-bold uppercase tracking-[0.22em] ${step.accent}`}>
                  {step.num}
                </p>
                <h3 className="font-heading text-2xl font-semibold text-white">{step.title}</h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">{step.body}</p>
              </motion.div>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}

/* ========================= 2. PRODUCTS & BLUEBERRY PAGE (Scrolls Berry -> Essence -> Sealed Pack!) ========================= */
export function ProductsView({ lang, basket, onPick }: SharedProps) {
  const [cat, setCat] = useState<string>('All')
  const categories = [
    'All',
    'Blueberry Essence',
    'Specialty Fertilizer',
    'Bio-Stimulant',
    'Micronutrient',
    'Soil Health',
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
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-10">
      <motion.div {...revealProps} className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#93C5FD]">
          {lang === 'hi' ? 'ब्लूबेरी एसेंस और विशेष पोषण' : 'BLUEBERRY ESSENCE & SPECIALTY NUTRITION'}
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
          {lang === 'hi' ? 'ताज़ा ब्लूबेरी से शुद्ध एसेंस तक।' : 'From Fresh Blueberries to Pure Essence.'}
        </h1>
        <p className="text-sm text-white/85">
          Scroll down to follow our orchard blueberry harvest through cold extraction &amp; clean glass sealing, alongside lab-matched specialty nutrition.
        </p>
      </motion.div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#F2B705] border-[#F2B705] text-[#0E2A1D]'
                : 'bg-[#07170E]/45 backdrop-blur-md border-white/22 text-white/85 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {showBlueberries && (
        <motion.div {...revealProps} className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BLUEBERRY_PACKS.map((pack) => {
            const qty = basket[pack.id] || 0
            return (
              <div
                key={pack.id}
                className="group rounded-2xl bg-[#071622]/45 backdrop-blur-md border border-white/22 hover:border-[#F2B705]/65 overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={pack.image}
                    alt={pack.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-[10px] font-bold text-[#93C5FD]">
                    {pack.pack}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold">
                    ₹{pack.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-white">{pack.name}</h3>
                    <p className="text-xs text-white/80 mt-1 leading-relaxed">{pack.summary}</p>
                  </div>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => onPick(pack.id, 1, pack.image, e.currentTarget)}
                      className="w-full min-h-[38px] rounded-full bg-white/14 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/25 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                    >
                      + Add to Bucket
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#14532D]/90 rounded-full p-1 border border-[#A3D65C]/45">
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
                        className="w-7 h-7 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </motion.div>
      )}

      {filteredProducts.length > 0 && (
        <motion.div {...revealProps} className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
          {filteredProducts.map((item) => {
            const price = PRODUCT_PRICES[item.id] || 750
            const qty = basket[item.id] || 0
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#07170E]/45 backdrop-blur-md border border-white/22 hover:border-[#A3D65C]/60 p-4 shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A3D65C]">
                      {item.category}
                    </span>
                    <span className="text-xs font-extrabold text-[#F2B705]">
                      ₹{price.toLocaleString('en-IN')} · {item.pack}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-white">{item.name}</h3>
                  <p className="text-xs text-white/80 leading-relaxed">{item.summary}</p>
                  <p className="text-[11px] text-[#A3D65C]">Crops: {item.crops}</p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) =>
                      onPick(item.id, 1, '/images/photos/soil-testing-lab.jpg', e.currentTarget)
                    }
                    className="w-full min-h-[38px] rounded-full bg-white/14 hover:bg-[#1E7A43] border border-white/25 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    + Add to Bucket
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#14532D]/90 rounded-full p-1 border border-[#A3D65C]/45">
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
                      className="w-7 h-7 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}

/* ========================= 3. HDP NURSERY PAGE ========================= */
export function NurseryView({ lang, basket, onPick }: SharedProps) {
  const [cat, setCat] = useState<string>('All')
  const categories = ['All', 'Apple HDP', 'Blueberry', 'Persimmon', 'Rootstocks']
  const plants =
    cat === 'All' ? NURSERY_PLANTS : NURSERY_PLANTS.filter((p) => p.category === cat)

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <motion.div {...revealProps} className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A3D65C]">
          {lang === 'hi' ? 'प्रमाणित हाई-डेंसिटी नर्सरी' : 'CERTIFIED HDP PLANTING MATERIAL'}
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
          {lang === 'hi'
            ? 'स्वस्थ पौधों से जीवंत मिट्टी तक।'
            : 'From Healthy Saplings to Living Soil.'}
        </h1>
        <p className="text-sm text-white/85">
          Propagated from genuine elite mother trees inside bio-secure polyhouses — ELISA/PCR virus-indexed for uniform fruiting by Years 2–3.
        </p>
      </motion.div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#F2B705] border-[#F2B705] text-[#0E2A1D]'
                : 'bg-[#07170E]/45 backdrop-blur-md border-white/22 text-white/85 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <motion.div {...revealProps} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {plants.map((plant) => {
          const price = PLANT_PRICES[plant.id] || 240
          const qty = basket[plant.id] || 0
          return (
            <div
              key={plant.id}
              className="group rounded-2xl bg-[#07170E]/45 backdrop-blur-md border border-white/22 hover:border-[#A3D65C]/65 overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={plant.image}
                  alt={plant.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-[10px] font-bold uppercase text-[#A3D65C]">
                  {plant.category}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold">
                  ₹{price} / plant
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-semibold text-white">{plant.name}</h3>
                  <p className="text-xs font-medium text-[#A3D65C]">{plant.rootstock}</p>
                  <p className="text-[11px] text-white/80">
                    {plant.plantingTime} · {plant.fruitingYear}
                  </p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) => onPick(plant.id, 10, plant.image, e.currentTarget)}
                    className="w-full min-h-[38px] rounded-full bg-white/14 hover:bg-[#1E7A43] border border-white/25 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    + Pick 10 Saplings
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#14532D]/90 rounded-full p-1 border border-[#A3D65C]/45">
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
                      className="w-7 h-7 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-4">
        {[
          'Elite Mother Tree Blocks',
          'ELISA / PCR Virus-Free',
          'Bio-Secure Polyhouse',
          'Phased Field Hardening',
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#07170E]/45 backdrop-blur-md border border-[#A3D65C]/30 text-white/90 font-medium"
          >
            <ShieldCheck className="w-4 h-4 text-[#A3D65C] shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ========================= 4. SOIL & LEAF LAB PAGE ========================= */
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
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <motion.div {...revealProps} className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B705]">
          {lang === 'hi' ? 'मिट्टी और पत्ती प्रयोगशाला' : 'LAB-TO-SOIL DIAGNOSTICS'}
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
          {lang === 'hi' ? 'अपनी मिट्टी की जांच कराएं।' : 'Test Your Soil & Leaf Health.'}
        </h1>
        <p className="text-sm text-white/85">
          Book online → Collect root-zone sample → Precision lab testing (pH, SOC, NPK &amp; micronutrients) → Receive your clear report.
        </p>
      </motion.div>

      <motion.div {...revealProps} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-2xl bg-[#07170E]/50 backdrop-blur-md border border-white/22 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#A3D65C]" />
            <h2 className="font-heading text-xl font-semibold">
              {lang === 'hi' ? 'मिट्टी रिपोर्ट कैलकुलेटर' : 'Understand Your Soil Report'}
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
                  <span className="font-medium text-white/90">
                    {row.label}: <strong className="text-[#F2B705]">{row.val}{row.unit}</strong>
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
                  className="w-full accent-[#F2B705]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[#07170E]/50 backdrop-blur-md border border-white/22 p-5 sm:p-6 space-y-4">
          <h2 className="font-heading text-xl font-semibold">
            {lang === 'hi' ? 'लैब टेस्ट बुक करें' : 'Book Soil & Leaf Test'}
          </h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#A3D65C]">
            <Lock className="w-3.5 h-3.5" />
            <span>{t.privacyBadge}</span>
          </p>

          {refId ? (
            <div className="p-5 rounded-xl bg-[#14532D] border border-[#A3D65C]/40 text-center space-y-1.5">
              <CheckCircle2 className="w-7 h-7 text-[#A3D65C] mx-auto" />
              <p className="font-heading text-xl">Booking Confirmed</p>
              <p className="text-xs">
                Reference ID: <strong className="text-[#F2B705]">{refId}</strong>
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
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
                />
                <input
                  type="text"
                  required
                  placeholder="Primary Crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Village & District (e.g. Kotgarh, Shimla)"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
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
                className="w-full min-h-[44px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] cursor-pointer"
              >
                {busy ? 'Booking...' : 'Confirm Soil Test Booking'}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}

/* ========================= 5. ABOUT & FARMER STORIES PAGE ========================= */
export function AboutView({ lang }: { lang: Lang }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <motion.div
        {...revealProps}
        className="rounded-2xl bg-[#07170E]/48 backdrop-blur-md border border-white/22 p-6 sm:p-8 space-y-3"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A3D65C]">
          {lang === 'hi' ? 'हमारे बारे में' : 'ABOUT NUTRIFIELD AGRO SCIENCE'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi'
            ? 'न्यूट्रीफील्ड एग्रो साइंस प्राइवेट लिमिटेड'
            : 'Science-Led Horticulture for Smart Farmers.'}
        </h1>
        <p className="text-sm text-white/85 max-w-3xl leading-relaxed">
          Operating across Shimla (Himachal Pradesh) and Sonipat (Haryana), Nutrifield Agro Science Private Limited delivers ELISA/PCR virus-free High-Density planting material, Lab-to-Soil diagnostics, pure blueberry essence, and soil-microbe friendly specialty nutrition.
        </p>
      </motion.div>

      <motion.div {...revealProps} className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-white">
          {lang === 'hi' ? 'किसान अनुभव' : 'Farmer Stories'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FARMER_STORIES.map((story) => (
            <div
              key={story.id}
              className="rounded-2xl bg-[#07170E]/48 backdrop-blur-md border border-white/22 p-5 space-y-2.5"
            >
              <div>
                <h3 className="font-heading text-lg font-semibold text-white">{story.farmer}</h3>
                <p className="text-xs text-[#A3D65C] font-medium">{story.place}</p>
                <p className="text-[11px] text-[#F2B705] mt-0.5">{story.crop}</p>
              </div>
              <p className="text-xs text-white/82 leading-relaxed">{story.change}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        {...revealProps}
        className="rounded-2xl bg-[#07170E]/48 backdrop-blur-md border border-white/22 p-5 sm:p-6 space-y-3"
      >
        <h2 className="font-heading text-2xl font-semibold text-white">
          {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-white/12">
          {FAQS.map((item, idx) => (
            <div key={item.qEn} className="py-3">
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
                <p className="text-xs text-white/80 mt-2 leading-relaxed">
                  {lang === 'hi' ? item.aHi : item.aEn}
                </p>
              )}
            </div>
          ))}
        </div>
      </motion.div>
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
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <motion.div {...revealProps} className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B705]">
          {lang === 'hi' ? 'संपर्क करें' : 'CONTACT US'}
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-white">
          {lang === 'hi' ? 'हमारी टीम से जुड़ें।' : 'Speak With Our Orchard & Lab Team.'}
        </h1>
      </motion.div>

      <motion.div {...revealProps} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-2xl bg-[#07170E]/50 backdrop-blur-md border border-white/22 p-6 space-y-4 text-sm">
          <h2 className="font-heading text-xl font-semibold">Offices &amp; Helpline</h2>
          <div className="space-y-3 text-xs sm:text-sm text-white/85">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#A3D65C] shrink-0 mt-0.5" />
              <span>Shimla, Himachal Pradesh &amp; Sonipat, Haryana, India</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#A3D65C] shrink-0" />
              <span>+91 98000 00000 (Mon – Sat, 9 AM – 6 PM)</span>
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
            className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-[#A3D65C]/40 text-xs font-bold uppercase tracking-[0.14em]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message on WhatsApp</span>
          </a>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[#07170E]/50 backdrop-blur-md border border-white/22 p-6 space-y-4">
          <h2 className="font-heading text-xl font-semibold">Send an Enquiry</h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#A3D65C]">
            <Lock className="w-3.5 h-3.5" />
            <span>{t.privacyBadge}</span>
          </p>

          {refId ? (
            <div className="p-5 rounded-xl bg-[#14532D] border border-[#A3D65C]/40 text-center space-y-1.5">
              <CheckCircle2 className="w-7 h-7 text-[#A3D65C] mx-auto" />
              <p className="font-heading text-xl">Message Received</p>
              <p className="text-xs">
                Reference ID: <strong className="text-[#F2B705]">{refId}</strong>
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
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
                />
              </div>
              <input
                type="text"
                placeholder="Topic (Nursery, Blueberry Essence, Soil Lab, Dealership)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
              />
              <textarea
                rows={3}
                placeholder="How can we help your orchard?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-white/10 border border-white/22 text-sm text-white placeholder:text-white/60"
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
                className="w-full min-h-[44px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] cursor-pointer"
              >
                {busy ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}
