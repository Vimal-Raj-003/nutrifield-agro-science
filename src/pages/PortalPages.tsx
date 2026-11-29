import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FlaskConical,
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
    summary: 'Antioxidant-rich pure blueberry essence sealed in dark glass.',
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

/* ========================= 1. HOME PAGE ========================= */
export function HomeView({ lang, navigate }: SharedProps) {
  const tiles = [
    {
      page: 'soil-test' as PageKey,
      icon: FlaskConical,
      title: lang === 'hi' ? 'मिट्टी और पत्ती जांच' : 'Soil & Leaf Lab',
      desc: lang === 'hi' ? 'pH, कार्बन व पोषक तत्व रिपोर्ट' : 'Lab-to-soil pH, carbon & trace report',
    },
    {
      page: 'nursery' as PageKey,
      icon: Sprout,
      title: lang === 'hi' ? 'हाई-डेंसिटी नर्सरी' : 'HDP Nursery',
      desc: lang === 'hi' ? 'वायरस-मुक्त सेब M9 व ब्लूबेरी' : 'Virus-free Apple M9, Blueberry & Persimmon',
    },
    {
      page: 'products' as PageKey,
      icon: Package,
      title: lang === 'hi' ? 'उत्पाद व ब्लूबेरी एसेंस' : 'Products & Berry Essence',
      desc: lang === 'hi' ? 'शुद्ध ब्लूबेरी पैक व विशेष पोषण' : 'Pure blueberry packs & lab-matched nutrition',
    },
    {
      page: 'about' as PageKey,
      icon: BookOpen,
      title: lang === 'hi' ? 'किसान अनुभव' : 'Farmer Stories',
      desc: lang === 'hi' ? 'हिमाचल व हरियाणा बाग़ान परिणाम' : 'Verified Himachal & Haryana field results',
    },
  ]

  return (
    <div className="pt-20 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
      {/* Crisp Editorial Hero — Unmerged High-Clarity Apple Orchard Backdrop */}
      <section className="min-h-[68svh] flex flex-col justify-center py-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl space-y-5"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A3D65C] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {lang === 'hi'
              ? 'न्यूट्रीफील्ड एग्रो साइंस · शिमला एवं सोनीपत'
              : 'NUTRIFIELD AGRO SCIENCE · SHIMLA & SONIPAT'}
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.06] tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]">
            {lang === 'hi' ? 'विज्ञान से बेहतर फसलें।' : 'Better crops, backed by science.'}
          </h1>
          <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            {lang === 'hi'
              ? 'वायरस-मुक्त हाई-डेंसिटी सेब व ब्लूबेरी नर्सरी, शुद्ध ब्लूबेरी एसेंस, लैब-टू-सॉइल जांच और विशेष बागवानी पोषण।'
              : 'Certified virus-free High-Density Apple & Blueberry nursery, pure orchard blueberry essence, Lab-to-Soil diagnostics, and precision crop nutrition.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('products')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] shadow-lg cursor-pointer transition-transform hover:-translate-y-0.5"
            >
              <span>{lang === 'hi' ? 'उत्पाद देखें' : 'See Products'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('soil-test')}
              className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full bg-[#091D12]/65 hover:bg-[#091D12]/85 backdrop-blur-md border border-white/25 text-white font-bold text-xs uppercase tracking-[0.14em] cursor-pointer transition-colors"
            >
              {lang === 'hi' ? 'मिट्टी जांच बुक करें' : 'Book Soil Test'}
            </button>
          </div>
        </motion.div>
      </section>

      {/* 4 Compact Quick-Action Tiles (Client Prompt Structure, Refined Proportions) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((tile) => {
          const Icon = tile.icon
          return (
            <button
              key={tile.page}
              type="button"
              onClick={() => navigate(tile.page)}
              className="group text-left rounded-2xl bg-[#081C11]/72 hover:bg-[#0B2617]/85 backdrop-blur-xl border border-white/15 hover:border-[#A3D65C]/45 p-4 transition-all cursor-pointer shadow-lg flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[#1E7A43]/35 border border-[#A3D65C]/30 flex items-center justify-center text-[#A3D65C]">
                  <Icon className="w-4 h-4" />
                </span>
                <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-[#F2B705] group-hover:translate-x-0.5 transition-all" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-semibold text-white">{tile.title}</h2>
                <p className="text-xs text-white/75 mt-0.5 leading-snug">{tile.desc}</p>
              </div>
            </button>
          )
        })}
      </section>

      {/* Compact "Test. Match. Nourish." Bar (Directly from Client Prompt) */}
      <section className="rounded-2xl bg-[#081C11]/74 backdrop-blur-xl border border-white/15 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F2B705]">
              HOW IT WORKS
            </p>
            <h2 className="font-heading text-2xl font-semibold text-white">
              Test. Match. Nourish.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('nursery')}
            className="self-start md:self-auto px-4 py-2 rounded-full bg-white/10 hover:bg-[#1E7A43] border border-white/20 text-xs font-bold cursor-pointer transition-colors"
          >
            Explore Certified Nursery →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <p className="font-bold text-[#A3D65C]">01 · Test Your Soil</p>
            <p className="text-white/75 leading-relaxed">
              Identify exact carbon, pH, and micronutrient gaps through periodic Lab-to-Soil analysis.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-bold text-[#A3D65C]">02 · Get Matched</p>
            <p className="text-white/75 leading-relaxed">
              Receive specialty nutrition &amp; rootstock guidance matched to your crop stage and plot history.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-bold text-[#A3D65C]">03 · Grow Regeneratively</p>
            <p className="text-white/75 leading-relaxed">
              Build healthier harvests, higher packout quality, and richer living soil every season.
            </p>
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
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#93C5FD]">
          {lang === 'hi' ? 'ब्लूबेरी एसेंस और विशेष पोषण' : 'BLUEBERRY ESSENCE & SPECIALTY NUTRITION'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi' ? 'हमारे प्रमाणित उत्पाद' : 'Orchard Packs & Lab-Matched Nutrition'}
        </h1>
        <p className="text-sm text-white/80">
          Formulated to correct exact soil &amp; leaf deficiencies with zero runoff waste, alongside fresh orchard-sealed blueberry essence.
        </p>
      </div>

      {/* Compact Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#F2B705] border-[#F2B705] text-[#0E2A1D]'
                : 'bg-[#081C11]/70 border-white/18 text-white/80 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Blueberry Essence Cards (Compact Proportions) */}
      {showBlueberries && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BLUEBERRY_PACKS.map((pack) => {
            const qty = basket[pack.id] || 0
            return (
              <div
                key={pack.id}
                className="rounded-2xl bg-[#081924]/78 backdrop-blur-xl border border-white/16 overflow-hidden shadow-lg flex flex-col"
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={pack.image}
                    alt={pack.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/65 text-[10px] font-bold text-[#93C5FD]">
                    {pack.pack}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold">
                    ₹{pack.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-white">{pack.name}</h3>
                    <p className="text-xs text-white/70 mt-1 leading-relaxed">{pack.summary}</p>
                  </div>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => onPick(pack.id, 1, pack.image, e.currentTarget)}
                      className="w-full min-h-[38px] rounded-full bg-white/12 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/20 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                    >
                      + Add to Basket
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#14532D] rounded-full p-1 border border-[#A3D65C]/40">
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
        </div>
      )}

      {/* Specialty Nutrition & Machinery Cards (Compact Proportions) */}
      {filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredProducts.map((item) => {
            const price = PRODUCT_PRICES[item.id] || 750
            const qty = basket[item.id] || 0
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#081C11]/78 backdrop-blur-xl border border-white/16 p-4 shadow-lg flex flex-col justify-between gap-3"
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
                  <p className="text-xs text-white/75 leading-relaxed">{item.summary}</p>
                  <p className="text-[11px] text-[#A3D65C]/90">Crops: {item.crops}</p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) =>
                      onPick(item.id, 1, '/images/photos/soil-testing-lab.jpg', e.currentTarget)
                    }
                    className="w-full min-h-[38px] rounded-full bg-white/12 hover:bg-[#1E7A43] border border-white/20 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    + Add to Basket
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#14532D] rounded-full p-1 border border-[#A3D65C]/40">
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
        </div>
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
      <div className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A3D65C]">
          {lang === 'hi' ? 'प्रमाणित हाई-डेंसिटी नर्सरी' : 'CERTIFIED HDP PLANTING MATERIAL'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi'
            ? 'स्वस्थ पौधों से जीवंत मिट्टी तक।'
            : 'From Healthy Saplings to Living Soil.'}
        </h1>
        <p className="text-sm text-white/80">
          Propagated from genuine, elite mother trees inside bio-secure, climate-controlled polyhouses — ELISA/PCR virus-indexed for uniform fruiting in Years 2–3.
        </p>
      </div>

      {/* Compact Core Nursery Pillars Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {[
          'Elite Mother Tree Blocks',
          'ELISA / PCR Virus-Free',
          'Bio-Secure Polyhouse',
          'Phased Field Hardening',
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#081C11]/75 backdrop-blur-md border border-[#A3D65C]/25 text-white/90 font-medium"
          >
            <ShieldCheck className="w-4 h-4 text-[#A3D65C] shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#F2B705] border-[#F2B705] text-[#0E2A1D]'
                : 'bg-[#081C11]/70 border-white/18 text-white/80 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Compact Nursery Sapling Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {plants.map((plant) => {
          const price = PLANT_PRICES[plant.id] || 240
          const qty = basket[plant.id] || 0
          return (
            <div
              key={plant.id}
              className="rounded-2xl bg-[#081C11]/78 backdrop-blur-xl border border-white/16 overflow-hidden shadow-lg flex flex-col"
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={plant.image}
                  alt={plant.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/65 text-[10px] font-bold uppercase text-[#A3D65C]">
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
                  <p className="text-[11px] text-white/70">
                    {plant.plantingTime} · {plant.fruitingYear}
                  </p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={(e) => onPick(plant.id, 10, plant.image, e.currentTarget)}
                    className="w-full min-h-[38px] rounded-full bg-white/12 hover:bg-[#1E7A43] border border-white/20 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    + Pick 10 Saplings
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-[#14532D] rounded-full p-1 border border-[#A3D65C]/40">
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
      <div className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B705]">
          {lang === 'hi' ? 'मिट्टी और पत्ती प्रयोगशाला' : 'LAB-TO-SOIL DIAGNOSTICS'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi' ? 'अपनी मिट्टी की जांच कराएं।' : 'Test Your Soil & Leaf Health.'}
        </h1>
        <p className="text-sm text-white/80">
          Four simple steps: Book online → Collect root-zone sample → Lab analysis (pH, SOC, NPK &amp; micronutrients) → Receive your clear report.
        </p>
      </div>

      {/* 4 Compact Steps */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {['1. Book Test', '2. Collect Sample', '3. Lab Analysis', '4. Clear Report'].map((s) => (
          <div
            key={s}
            className="px-3.5 py-2.5 rounded-xl bg-[#081C11]/75 backdrop-blur-md border border-white/15 font-semibold text-white/90"
          >
            {s}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Compact Soil Report Calculator */}
        <div className="lg:col-span-6 rounded-2xl bg-[#081C11]/80 backdrop-blur-xl border border-white/16 p-5 sm:p-6 space-y-4">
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

        {/* Compact Booking Form */}
        <div className="lg:col-span-6 rounded-2xl bg-[#081C11]/80 backdrop-blur-xl border border-white/16 p-5 sm:p-6 space-y-4">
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
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                />
                <input
                  type="text"
                  required
                  placeholder="Primary Crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Village & District (e.g. Kotgarh, Shimla)"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
              />
              <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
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
      </div>
    </div>
  )
}

/* ========================= 5. ABOUT & FARMER STORIES PAGE ========================= */
export function AboutView({ lang }: { lang: Lang }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <div className="rounded-2xl bg-[#081C11]/80 backdrop-blur-xl border border-white/16 p-6 sm:p-8 space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A3D65C]">
          {lang === 'hi' ? 'हमारे बारे में' : 'ABOUT NUTRIFIELD AGRO SCIENCE'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi'
            ? 'न्यूट्रीफील्ड एग्रो साइंस प्राइवेट लिमिटेड'
            : 'Science-Led Horticulture for Smart Farmers.'}
        </h1>
        <p className="text-sm text-white/82 max-w-3xl leading-relaxed">
          Operating across Shimla (Himachal Pradesh) and Sonipat (Haryana), Nutrifield Agro Science Private Limited partners with orchardists and progressive farmers to deliver ELISA/PCR virus-free High-Density planting material, Lab-to-Soil diagnostics, pure blueberry harvests, and soil-microbe friendly specialty nutrition.
        </p>
      </div>

      {/* Farmer Stories */}
      <div className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-white">
          {lang === 'hi' ? 'किसान अनुभव' : 'Farmer Stories'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FARMER_STORIES.map((story) => (
            <div
              key={story.id}
              className="rounded-2xl bg-[#081C11]/78 backdrop-blur-xl border border-white/16 p-5 space-y-2.5"
            >
              <div>
                <h3 className="font-heading text-lg font-semibold text-white">{story.farmer}</h3>
                <p className="text-xs text-[#A3D65C] font-medium">{story.place}</p>
                <p className="text-[11px] text-[#F2B705] mt-0.5">{story.crop}</p>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">{story.change}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="rounded-2xl bg-[#081C11]/80 backdrop-blur-xl border border-white/16 p-5 sm:p-6 space-y-3">
        <h2 className="font-heading text-2xl font-semibold text-white">
          {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-white/10">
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
                <p className="text-xs text-white/75 mt-2 leading-relaxed">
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
    <div className="pt-24 pb-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2B705]">
          {lang === 'hi' ? 'संपर्क करें' : 'CONTACT US'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white">
          {lang === 'hi' ? 'हमारी टीम से जुड़ें।' : 'Speak With Our Orchard & Lab Team.'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-2xl bg-[#081C11]/80 backdrop-blur-xl border border-white/16 p-6 space-y-4 text-sm">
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

        <div className="lg:col-span-7 rounded-2xl bg-[#081C11]/80 backdrop-blur-xl border border-white/16 p-6 space-y-4">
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
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                />
              </div>
              <input
                type="text"
                placeholder="Topic (Nursery, Blueberry Essence, Soil Lab, Dealership)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
              />
              <textarea
                rows={3}
                placeholder="How can we help your orchard?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
              />
              <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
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
      </div>
    </div>
  )
}
