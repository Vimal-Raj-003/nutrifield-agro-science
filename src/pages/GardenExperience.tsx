import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  CheckCircle2,
  FlaskConical,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBasket,
  Sprout,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  COPY,
  FARMER_STORIES,
  FAQS,
  NURSERY_PLANTS,
  PRODUCTS,
  type Lang,
  type ProductItem,
} from '../data/content'
import { apiJson } from '../lib/api'

interface Props {
  lang: Lang
  onSceneChange: (scene: string) => void
}

const PLANT_PRICES: Record<string, number> = {
  'apple-gala-m9': 240,
  'apple-jeromine-mm106': 220,
  'blueberry-southern-highbush': 320,
  'persimmon-fuyu': 290,
  'rootstock-m9-mm106': 140,
}

const PRODUCT_PRICES: Record<string, string> = {
  'nf-apple-calbor': '₹480 / L',
  'nf-berry-acid-fert': '₹310 / kg',
  'nf-micro-chelate-6': '₹390 / 500g',
  'nf-humic-carbon': '₹360 / kg',
  'nf-soil-balance': '₹650 / Acre',
  'nf-orchard-sprayer': '₹4,850 / Unit',
}

function rateMetric(val: number, low: number, high: number) {
  if (val < low) return { label: 'Low', color: 'bg-[#C0453A] text-white' }
  if (val > high) return { label: 'High', color: 'bg-[#C9922E] text-white' }
  return { label: 'Optimal', color: 'bg-[#1E7A43] text-white' }
}

export function GardenExperience({ lang, onSceneChange }: Props) {
  const t = COPY[lang]
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoMuted, setVideoMuted] = useState(true)

  // Interactive Blueberry & Nursery Picking Basket
  const [basket, setBasket] = useState<Record<string, number>>({})
  const [basketOpen, setBasketOpen] = useState(false)
  const [nName, setNName] = useState('')
  const [nPhone, setNPhone] = useState('')
  const [nVillage, setNVillage] = useState('')
  const [nConsent, setNConsent] = useState(false)
  const [nBusy, setNBusy] = useState(false)
  const [nRef, setNRef] = useState<string | null>(null)
  const [nErr, setNErr] = useState<string | null>(null)

  // Products Filter & Enquiry Modal
  const [prodCat, setProdCat] = useState('All')
  const [activeProd, setActiveProd] = useState<ProductItem | null>(null)
  const [pName, setPName] = useState('')
  const [pPhone, setPPhone] = useState('')
  const [pConsent, setPConsent] = useState(false)
  const [pBusy, setPBusy] = useState(false)
  const [pRef, setPRef] = useState<string | null>(null)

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

  // Contact Form
  const [cName, setCName] = useState('')
  const [cPhone, setCPhone] = useState('')
  const [cMsg, setCMsg] = useState('')
  const [cConsent, setCConsent] = useState(false)
  const [cRef, setCRef] = useState<string | null>(null)

  // Seamless scroll-driven backdrop switching (ZERO visible cut lines!)
  useEffect(() => {
    const map: Array<{ id: string; scene: string }> = [
      { id: 'hero', scene: '/images/photos/hero-apple-orchard.jpg' },
      { id: 'nursery', scene: '/images/photos/blueberry-orchard.jpg' },
      { id: 'products', scene: '/images/photos/hdp-nursery.jpg' },
      { id: 'soil-test', scene: '/images/photos/soil-testing-lab.jpg' },
      { id: 'contact', scene: '/images/photos/smart-farmer-orchard.jpg' },
    ]
    const observers: IntersectionObserver[] = []
    for (const item of map) {
      const el = document.getElementById(item.id)
      if (!el) continue
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            onSceneChange(item.scene)
          }
        },
        { threshold: 0.32 },
      )
      io.observe(el)
      observers.push(io)
    }
    return () => observers.forEach((o) => o.disconnect())
  }, [onSceneChange])

  const toggleVideoAudio = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setVideoMuted(v.muted)
    if (!v.muted) v.play().catch(() => {})
  }

  const updatePick = (id: string, delta: number) => {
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
    (s, [id, q]) => s + (PLANT_PRICES[id] || 200) * q,
    0,
  )

  const submitBasket = async (e: React.FormEvent) => {
    e.preventDefault()
    setNErr(null)
    setNBusy(true)
    try {
      const summary = Object.entries(basket)
        .map(([id, q]) => {
          const p = NURSERY_PLANTS.find((x) => x.id === id)
          return `${p?.name || id} x ${q}`
        })
        .join(', ')
      const res = await apiJson<{ enquiry: { id: string } }>('/api/nursery-enquiries', {
        method: 'POST',
        body: JSON.stringify({
          farmerName: nName,
          phone: nPhone,
          village: nVillage,
          plantName: summary || 'HDP Nursery Saplings',
          quantity: pickedCount || 100,
          consentPrivacy: nConsent,
        }),
      })
      setNRef(res.enquiry.id)
      setBasket({})
    } catch (err) {
      setNErr(err instanceof Error ? err.message : 'Unable to reserve saplings.')
    } finally {
      setNBusy(false)
    }
  }

  const submitProdEnquiry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeProd) return
    setPBusy(true)
    try {
      const res = await apiJson<{ enquiry: { id: string } }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          kind: activeProd.category,
          name: pName,
          phone: pPhone,
          subject: activeProd.name,
          consentPrivacy: pConsent,
        }),
      })
      setPRef(res.enquiry.id)
    } finally {
      setPBusy(false)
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

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await apiJson<{ enquiry: { id: string } }>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        kind: 'Orchard Consultation',
        name: cName,
        phone: cPhone,
        message: cMsg,
        consentPrivacy: cConsent,
      }),
    })
    setCRef(res.enquiry.id)
  }

  const filteredProds = PRODUCTS.filter((p) => prodCat === 'All' || p.category === prodCat)

  return (
    <div className="relative z-10 text-white">
      {/* 1. HERO — Living Garden + Client's Real Brand Video Portal */}
      <section
        id="hero"
        className="min-h-[100svh] pt-24 pb-16 px-5 sm:px-8 flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/35 backdrop-blur-md border border-[#A3D65C]/40 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A3D65C]">
              <Sprout className="w-3.5 h-3.5" />
              <span>{t.hero.badge}</span>
            </span>

            <h1 className="font-heading text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.02] drop-shadow-[0_8px_32px_rgba(0,0,0,0.65)]">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-[#EEF5EA]/90 max-w-xl leading-relaxed drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]">
              {lang === 'hi'
                ? 'वायरस-मुक्त हाई-डेंसिटी सेब व ब्लूबेरी नर्सरी, मिट्टी व पत्ती लैब जांच, और विशेष बागवानी पोषण।'
                : 'Certified virus-free Apple & Blueberry nursery, Soil & Leaf Lab science, and precision orchard nutrition.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#nursery"
                className="min-h-[52px] px-7 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-sm inline-flex items-center gap-2 shadow-[0_14px_40px_rgba(242,183,5,0.35)] transition-transform hover:-translate-y-0.5"
              >
                <span>{lang === 'hi' ? 'नर्सरी देखें' : 'Enter Nursery'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#soil-test"
                className="min-h-[52px] px-6 rounded-full bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/30 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <FlaskConical className="w-4 h-4 text-[#A3D65C]" />
                <span>{lang === 'hi' ? 'मिट्टी जांच' : 'Soil & Leaf Lab'}</span>
              </a>
            </div>
          </motion.div>

          {/* Right: Client's Real Uploaded Brand Video (`nutrifield-hero.mp4`) in Floating 3D Glass Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-[290px] sm:w-[320px] aspect-[9/16] max-h-[74svh] rounded-[30px] overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.72)] border border-white/25 bg-black/50 group">
              <video
                ref={videoRef}
                src="/videos/nutrifield-hero.mp4"
                autoPlay
                loop
                muted={videoMuted}
                playsInline
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={toggleVideoAudio}
                aria-label={videoMuted ? 'Unmute garden video sound' : 'Mute garden video sound'}
                className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white cursor-pointer"
              >
                {videoMuted ? <VolumeX className="w-3.5 h-3.5 text-[#F2B705]" /> : <Volume2 className="w-3.5 h-3.5 text-[#A3D65C]" />}
                <span>{videoMuted ? 'Tap for Sound' : 'Sound On'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. INTERACTIVE BLUEBERRY & HDP NURSERY PICKER — Feel Like Stepping Into a Real Nursery */}
      <section id="nursery" className="min-h-[100svh] py-20 px-5 sm:px-8 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A3D65C]">
                BIO-SECURE HDP NURSERY · VIRUS-INDEXED
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-semibold drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
                {lang === 'hi' ? 'ब्लूबेरी व सेब के प्रमाणित पौधे चुनें' : 'Pick Certified Blueberries & Apple Saplings'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setNRef(null)
                setBasketOpen(true)
              }}
              className="self-start sm:self-auto inline-flex items-center gap-2.5 min-h-[48px] px-5 rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] shadow-xl cursor-pointer"
            >
              <ShoppingBasket className="w-4 h-4" />
              <span>Nursery Basket ({pickedCount})</span>
              {pickedTotal > 0 && <span>· ₹{pickedTotal.toLocaleString('en-IN')}</span>}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {NURSERY_PLANTS.map((plant) => {
              const price = PLANT_PRICES[plant.id] || 240
              const qty = basket[plant.id] || 0
              return (
                <motion.div
                  key={plant.id}
                  whileHover={{ y: -8, scale: 1.015 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  onMouseEnter={() => onSceneChange(plant.image)}
                  className="rounded-[24px] bg-[#0B1F14]/65 backdrop-blur-xl border border-white/18 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)] flex flex-col"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={plant.image}
                      alt={plant.name}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-[10px] font-bold uppercase tracking-[0.16em] text-[#A3D65C] border border-white/15">
                      {plant.category}
                    </span>
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-extrabold shadow-md">
                      ₹{price} / plant
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <h3 className="font-heading text-xl font-semibold text-white">{plant.name}</h3>
                      <p className="text-xs font-semibold text-[#A3D65C]">{plant.rootstock}</p>
                      <p className="text-xs text-white/75">{plant.plantingTime} · {plant.fruitingYear}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updatePick(plant.id, 10)}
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
                            onClick={() => updatePick(plant.id, 10)}
                            aria-label="Add 10"
                            className="w-9 h-9 rounded-full bg-[#F2B705] text-[#0E2A1D] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. SPECIALTY NUTRITION & ORCHARD MACHINERY — Clean Minimal 3D Cards */}
      <section id="products" className="min-h-[96svh] py-20 px-5 sm:px-8 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2B705]">
                SPECIALTY NUTRITION &amp; MACHINERY
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-semibold">
                {lang === 'hi' ? 'विशेष पोषण व बागवानी उपकरण' : 'Precision Orchard Inputs & Tools'}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Foliar Nutrition', 'Specialty Fertilizer', 'Bio-Stimulant', 'Orchard Machinery'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setProdCat(c)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    prodCat === c
                      ? 'bg-[#F2B705] text-[#0E2A1D] border-[#F2B705]'
                      : 'bg-black/30 text-white/85 border-white/20 hover:bg-white/15'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProds.map((p) => (
              <motion.div
                key={p.id}
                whileHover={{ y: -6 }}
                className="rounded-[24px] bg-[#0B1F14]/65 backdrop-blur-xl border border-white/18 p-6 flex flex-col justify-between space-y-5 shadow-xl"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3D65C]">
                      {p.category}
                    </span>
                    <span className="text-sm font-extrabold text-[#F2B705]">
                      {PRODUCT_PRICES[p.id] || p.pack}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-semibold text-white">{p.name}</h3>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">{p.summary}</p>
                  <p className="text-[11px] font-semibold text-[#A3D65C]">For: {p.crops}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveProd(p)
                    setPRef(null)
                  }}
                  className="w-full min-h-[44px] rounded-full bg-white/12 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/25 text-white text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  Enquire · {p.pack}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SOIL & LEAF LAB + INTERACTIVE REPORT CALCULATOR */}
      <section id="soil-test" className="min-h-[96svh] py-20 px-5 sm:px-8 flex items-center">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/70 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A3D65C]">
                LAB-TO-SOIL SCIENCE
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold">
                {lang === 'hi' ? 'मिट्टी रिपोर्ट कैलकुलेटर' : 'Interactive Soil Report Check'}
              </h2>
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

          {/* Book Soil & Leaf Lab Test */}
          <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/70 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-4 shadow-2xl">
            <h3 className="font-heading text-2xl sm:text-3xl font-semibold">
              {lang === 'hi' ? 'मिट्टी व पत्ती लैब टेस्ट बुक करें' : 'Book Soil & Leaf Lab Test'}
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
      </section>

      {/* 5. FARMER STORIES & AGRONOMY CONTACT */}
      <section id="contact" className="py-20 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto w-full space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FARMER_STORIES.map((st) => (
              <div
                key={st.id}
                className="rounded-[22px] bg-[#0B1F14]/65 backdrop-blur-xl border border-white/15 p-6 space-y-2.5"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3D65C]">
                  {st.place}
                </p>
                <h3 className="font-heading text-xl font-semibold">{st.farmer}</h3>
                <p className="text-xs text-white/80 leading-relaxed">{st.change}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2B705]">
                SHIMLA, HP · SONIPAT, HARYANA
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-semibold">
                {lang === 'hi' ? 'हमारे कृषि विशेषज्ञ से जुड़ें' : 'Grow Smarter Orchards With Us.'}
              </h2>
              <div className="space-y-2 pt-2">
                {FAQS.slice(0, 3).map((f) => (
                  <details
                    key={f.qEn}
                    className="rounded-2xl bg-[#0B1F14]/60 backdrop-blur-md border border-white/15 px-4 py-3 text-sm"
                  >
                    <summary className="font-semibold cursor-pointer">
                      {lang === 'hi' ? f.qHi : f.qEn}
                    </summary>
                    <p className="text-xs text-white/80 pt-2 leading-relaxed">
                      {lang === 'hi' ? f.aHi : f.aEn}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/70 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-4">
              <h3 className="font-heading text-2xl font-semibold">Direct Orchard &amp; Dealer Desk</h3>
              {cRef ? (
                <div className="p-5 rounded-2xl bg-[#14532D] text-center space-y-1">
                  <p className="font-heading text-xl">Request Sent</p>
                  <p className="text-xs">Reference: <strong className="text-[#F2B705]">{cRef}</strong></p>
                </div>
              ) : (
                <form onSubmit={submitContact} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="10-digit Mobile Number"
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                  />
                  <textarea
                    rows={3}
                    placeholder="Apple / Blueberry saplings, soil lab, or dealer enquiry..."
                    value={cMsg}
                    onChange={(e) => setCMsg(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55"
                  />
                  <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cConsent}
                      onChange={(e) => setCConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>I consent to Nutrifield contacting me (DPDP Act 2023 protected).</span>
                  </label>
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-[#A3D65C]/40 text-white font-bold text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Request Callback
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Nursery Basket Modal */}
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
                <h3 className="font-heading text-2xl font-semibold">Nursery Basket</h3>
                <button
                  type="button"
                  onClick={() => setBasketOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {nRef ? (
                <div className="p-5 rounded-2xl bg-[#14532D] text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#A3D65C] mx-auto" />
                  <p className="font-heading text-xl">Saplings Reserved</p>
                  <p className="text-xs">Ref: <strong className="text-[#F2B705]">{nRef}</strong></p>
                </div>
              ) : (
                <form onSubmit={submitBasket} className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-white/8 text-xs space-y-1">
                    {pickedCount === 0 ? (
                      <p className="text-white/70">Pick saplings from the Nursery cards or enter your details for custom advice.</p>
                    ) : (
                      <>
                        <p className="font-bold text-[#A3D65C]">{pickedCount} Certified Plants Selected</p>
                        <p className="text-sm font-extrabold text-[#F2B705]">
                          Estimated: ₹{pickedTotal.toLocaleString('en-IN')}
                        </p>
                      </>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Farmer / Orchard Name"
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
                    placeholder="Village / District"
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
                    <span>I consent to Nutrifield contacting me about sapling availability.</span>
                  </label>
                  {nErr && <p className="text-xs text-red-300">{nErr}</p>}
                  <button
                    type="submit"
                    disabled={nBusy}
                    className="w-full min-h-[46px] rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {nBusy ? 'Reserving...' : 'Confirm Sapling Request'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Enquiry Modal */}
      <AnimatePresence>
        {activeProd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProd(null)}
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
                <h3 className="font-heading text-xl font-semibold">{activeProd.name}</h3>
                <button
                  type="button"
                  onClick={() => setActiveProd(null)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {pRef ? (
                <div className="p-5 rounded-2xl bg-[#14532D] text-center space-y-1">
                  <p className="font-heading text-xl">Enquiry Sent</p>
                  <p className="text-xs">Ref: <strong className="text-[#F2B705]">{pRef}</strong></p>
                </div>
              ) : (
                <form onSubmit={submitProdEnquiry} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="10-digit Mobile Number"
                    value={pPhone}
                    onChange={(e) => setPPhone(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                  />
                  <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pConsent}
                      onChange={(e) => setPConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>I consent to Nutrifield contacting me about this product.</span>
                  </label>
                  <button
                    type="submit"
                    disabled={pBusy}
                    className="w-full min-h-[46px] rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {pBusy ? 'Sending...' : 'Request Pricing'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Bottom-Right WhatsApp Pill (Balanced Opposite Bottom-Left Ask AI) */}
      <a
        href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20nursery%20and%20soil%20testing%20details."
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 min-h-[46px] px-4 rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-white/30 text-white text-xs font-bold shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  )
}
