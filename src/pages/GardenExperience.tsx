import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  FlaskConical,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { COPY, NURSERY_PLANTS, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

interface Props {
  lang: Lang
  onSceneChange: (scene: string) => void
}

type PillarKey = 'hero' | 'blueberry' | 'nursery' | 'soil'

const BLUEBERRY_REEL = [
  {
    stage: 'Fresh Berry Harvest',
    note: 'Hand-picked plump blueberries grown in climate-controlled polyhouses.',
    image: '/images/photos/blueberry-orchard.jpg',
  },
  {
    stage: 'Cold Essence Extraction',
    note: 'Pure antioxidant-rich blueberry essence extracted gently in clean glass vessels.',
    image: '/images/photos/blueberry-essence-extract.jpg',
  },
  {
    stage: 'Hygienic Sealing & Packing',
    note: 'Sealed in dark amber glass bottles & eco-pouches for nationwide dispatch.',
    image: '/images/photos/blueberry-pack-seal.jpg',
  },
]

const NURSERY_REEL = [
  {
    stage: 'Bio-Secure Polyhouse',
    note: 'Climate-controlled micro-mist bays keep saplings 100% virus-free.',
    image: '/images/photos/hdp-nursery.jpg',
  },
  {
    stage: 'Grafting & Sapling Care',
    note: 'Expert daily inspection, sterile root media & phased outdoor hardening.',
    image: '/images/photos/nursery-sapling-care.jpg',
  },
  {
    stage: 'High-Density Orchards',
    note: 'Uniform trellis fruiting in Year 2–3 across Himachal & Northern India.',
    image: '/images/photos/hero-apple-orchard.jpg',
  },
]

const SOIL_REEL = [
  {
    stage: 'Orchard Root-Zone Sampling',
    note: 'Clean topsoil cores collected directly from active orchard feeder-root zones.',
    image: '/images/photos/soil-sample-collect.jpg',
  },
  {
    stage: 'Lab-to-Soil Diagnostics',
    note: 'Precision testing of pH, Soil Organic Carbon (SOC), NPK & leaf trace minerals.',
    image: '/images/photos/soil-testing-lab.jpg',
  },
]

const PLANT_PRICES: Record<string, number> = {
  'apple-gala-m9': 240,
  'apple-jeromine-mm106': 220,
  'blueberry-southern-highbush': 320,
  'persimmon-fuyu': 290,
  'rootstock-m9-mm106': 140,
}

const BLUEBERRY_PACKS = [
  { id: 'bb-essence-250', name: 'Pure Blueberry Botanical Essence', pack: '250 ml Glass Bottle', price: '₹680' },
  { id: 'bb-concentrate-500', name: 'Cold-Pressed Blueberry Concentrate', pack: '500 ml Dark Glass', price: '₹1,250' },
  { id: 'bb-dried-pack', name: 'Orchard-Sealed Blueberry Pack', pack: '200 g Matte Pouch', price: '₹490' },
]

function rateMetric(val: number, low: number, high: number) {
  if (val < low) return { label: 'Low', color: 'bg-[#C0453A] text-white' }
  if (val > high) return { label: 'High', color: 'bg-[#C9922E] text-white' }
  return { label: 'Optimal', color: 'bg-[#1E7A43] text-white' }
}

export function GardenExperience({ lang, onSceneChange }: Props) {
  const t = COPY[lang]
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoMuted, setVideoMuted] = useState(true)

  // Active pillar & automatic process-step indexes
  const [activePillar, setActivePillar] = useState<PillarKey>('hero')
  const [bbStep, setBbStep] = useState(0)
  const [nursStep, setNursStep] = useState(0)
  const [soilStep, setSoilStep] = useState(0)

  // Interactive Nursery Basket
  const [basket, setBasket] = useState<Record<string, number>>({})
  const [basketOpen, setBasketOpen] = useState(false)
  const [nName, setNName] = useState('')
  const [nPhone, setNPhone] = useState('')
  const [nVillage, setNVillage] = useState('')
  const [nConsent, setNConsent] = useState(false)
  const [nBusy, setNBusy] = useState(false)
  const [nRef, setNRef] = useState<string | null>(null)
  const [nErr, setNErr] = useState<string | null>(null)

  // Blueberry Pack Enquiry
  const [activePack, setActivePack] = useState<(typeof BLUEBERRY_PACKS)[number] | null>(null)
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

  // Preload all process sequence photos so crossfades play smoothly like video
  useEffect(() => {
    ;[...BLUEBERRY_REEL, ...NURSERY_REEL, ...SOIL_REEL].forEach((frame) => {
      const img = new Image()
      img.src = frame.image
    })
  }, [])

  // Track which of the 3 pillars is currently in view
  useEffect(() => {
    const sections: Array<{ id: string; pillar: PillarKey }> = [
      { id: 'hero', pillar: 'hero' },
      { id: 'blueberry', pillar: 'blueberry' },
      { id: 'nursery', pillar: 'nursery' },
      { id: 'soil-test', pillar: 'soil' },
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
        { threshold: 0.35 },
      )
      io.observe(el)
      observers.push(io)
    }
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  // Auto-play the active pillar's dedicated background process reel!
  useEffect(() => {
    if (activePillar === 'hero') return
    const id = window.setInterval(() => {
      if (activePillar === 'blueberry') {
        setBbStep((i) => (i + 1) % BLUEBERRY_REEL.length)
      } else if (activePillar === 'nursery') {
        setNursStep((i) => (i + 1) % NURSERY_REEL.length)
      } else if (activePillar === 'soil') {
        setSoilStep((i) => (i + 1) % SOIL_REEL.length)
      }
    }, 2600)
    return () => window.clearInterval(id)
  }, [activePillar])

  // Sync current background image to the single seamless LivingGardenBackdrop
  useEffect(() => {
    if (activePillar === 'blueberry') {
      onSceneChange(BLUEBERRY_REEL[bbStep].image)
    } else if (activePillar === 'nursery') {
      onSceneChange(NURSERY_REEL[nursStep].image)
    } else if (activePillar === 'soil') {
      onSceneChange(SOIL_REEL[soilStep].image)
    } else {
      onSceneChange('/images/photos/hero-apple-orchard.jpg')
    }
  }, [activePillar, bbStep, nursStep, soilStep, onSceneChange])

  const jumpToPillar = (pillar: PillarKey, id: string) => {
    setActivePillar(pillar)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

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

  const submitPackEnquiry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activePack) return
    setPBusy(true)
    try {
      const res = await apiJson<{ enquiry: { id: string } }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'Blueberry Essence Pack',
          name: pName,
          phone: pPhone,
          subject: `${activePack.name} (${activePack.pack})`,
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

  const curBb = BLUEBERRY_REEL[bbStep]
  const curNurs = NURSERY_REEL[nursStep]
  const curSoil = SOIL_REEL[soilStep]

  return (
    <div className="relative z-10 text-white">
      {/* 1. FULL-BLEED HERO VIDEO BACKGROUND — Hands + Red Apple + "The future is in our Hands" ONLY (Bottom Video Words Cleanly Masked) */}
      <section
        id="hero"
        className="relative h-[100svh] min-h-[620px] w-full flex flex-col justify-end overflow-hidden"
      >
        {/* Client's Uploaded Video Directly As Full-Bleed Zooming Hero Background */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
          }}
          aria-hidden="true"
        >
          <video
            ref={videoRef}
            src="/videos/nutrifield-hero.mp4"
            autoPlay
            loop
            muted={videoMuted}
            playsInline
            className="w-full h-full object-cover object-[50%_26%] scale-[1.06]"
          />
          {/* Clean bottom dark veil hides the lower icons/text inside the video & blends seamlessly downward */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,18,11,0.34) 0%, rgba(6,18,11,0.06) 34%, rgba(6,18,11,0.12) 60%, rgba(7,22,14,0.92) 86%, rgba(7,22,14,1) 100%)',
            }}
          />
        </div>

        {/* Minimal Clean Bottom Controls — ZERO Extra Clutter Words Below "The future is in our Hands." */}
        <div className="relative z-20 max-w-5xl mx-auto w-full px-5 pb-12 sm:pb-14 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => jumpToPillar('blueberry', 'blueberry')}
              className="min-h-[46px] px-5 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.15em] shadow-xl cursor-pointer transition-transform hover:-translate-y-0.5"
            >
              {lang === 'hi' ? 'ब्लूबेरी एसेंस' : 'Blueberry Essence'}
            </button>
            <button
              type="button"
              onClick={() => jumpToPillar('nursery', 'nursery')}
              className="min-h-[46px] px-5 rounded-full bg-black/45 hover:bg-[#1E7A43] backdrop-blur-md border border-white/30 text-white font-bold text-xs uppercase tracking-[0.15em] cursor-pointer transition-colors"
            >
              {lang === 'hi' ? 'नर्सरी गार्डन' : 'HDP Nursery'}
            </button>
            <button
              type="button"
              onClick={() => jumpToPillar('soil', 'soil-test')}
              className="min-h-[46px] px-5 rounded-full bg-black/45 hover:bg-[#1E7A43] backdrop-blur-md border border-white/30 text-white font-bold text-xs uppercase tracking-[0.15em] cursor-pointer transition-colors"
            >
              {lang === 'hi' ? 'मिट्टी लैब' : 'Soil Lab'}
            </button>
          </div>

          <button
            type="button"
            onClick={toggleVideoAudio}
            aria-label={videoMuted ? 'Unmute hero video' : 'Mute hero video'}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/25 text-xs font-bold text-white cursor-pointer"
          >
            {videoMuted ? (
              <VolumeX className="w-4 h-4 text-[#F2B705]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#A3D65C]" />
            )}
            <span>{videoMuted ? 'Tap for Sound' : 'Sound On'}</span>
          </button>
        </div>
      </section>

      {/* 2. PILLAR 1: BLUEBERRY ESSENCE & CLEAN PACKING (Auto-Playing Blueberry Harvest → Extraction → Packing Background) */}
      <section
        id="blueberry"
        onClick={() => setActivePillar('blueberry')}
        className="min-h-[100svh] py-24 px-5 sm:px-8 flex flex-col justify-center"
      >
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#93C5FD]">
                BLUEBERRY ESSENCE · {curBb.stage}
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.03] drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
                {lang === 'hi' ? 'ताज़ा ब्लूबेरी से शुद्ध एसेंस पैकिंग तक।' : 'From Fresh Blueberries to Pure Sealed Essence.'}
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                {curBb.note}
              </p>
            </div>

            {/* Interactive Stage Switcher Pills */}
            <div className="flex flex-wrap gap-2">
              {BLUEBERRY_REEL.map((item, idx) => (
                <button
                  key={item.stage}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setActivePillar('blueberry')
                    setBbStep(idx)
                  }}
                  className={`px-3.5 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] border transition-all cursor-pointer ${
                    bbStep === idx
                      ? 'bg-[#2F7BE8] border-[#93C5FD] text-white shadow-lg'
                      : 'bg-black/35 border-white/20 text-white/75 hover:text-white'
                  }`}
                >
                  {item.stage}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {BLUEBERRY_PACKS.map((pack) => (
              <motion.div
                key={pack.id}
                whileHover={{ y: -6 }}
                className="rounded-[24px] bg-[#091826]/65 backdrop-blur-xl border border-white/18 p-6 flex flex-col justify-between space-y-5 shadow-2xl"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#93C5FD]">
                      {pack.pack}
                    </span>
                    <span className="text-base font-extrabold text-[#F2B705]">{pack.price}</span>
                  </div>
                  <h3 className="font-heading text-2xl font-semibold text-white">{pack.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActivePack(pack)
                    setPRef(null)
                  }}
                  className="w-full min-h-[44px] rounded-full bg-white/14 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/25 text-white text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  Order / Enquire
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PILLAR 2: LIVING GARDEN & CERTIFIED HDP NURSERY (Auto-Playing Polyhouse → Sapling Care + Butterflies → Thriving Orchard) */}
      <section
        id="nursery"
        onClick={() => setActivePillar('nursery')}
        className="min-h-[100svh] py-24 px-5 sm:px-8 flex flex-col justify-center"
      >
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#A3D65C]">
                LIVING GARDEN NURSERY · {curNurs.stage}
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.03] drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
                {lang === 'hi' ? 'सुरक्षित नर्सरी में तैयार प्रमाणित पौधे।' : 'Protected Saplings Grown With Living Care.'}
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                {curNurs.note}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {NURSERY_REEL.map((item, idx) => (
                <button
                  key={item.stage}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setActivePillar('nursery')
                    setNursStep(idx)
                  }}
                  className={`px-3.5 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] border transition-all cursor-pointer ${
                    nursStep === idx
                      ? 'bg-[#1E7A43] border-[#A3D65C] text-white shadow-lg'
                      : 'bg-black/35 border-white/20 text-white/75 hover:text-white'
                  }`}
                >
                  {item.stage}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setNRef(null)
                  setBasketOpen(true)
                }}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] shadow-xl cursor-pointer"
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>Basket ({pickedCount})</span>
                {pickedTotal > 0 && <span>· ₹{pickedTotal.toLocaleString('en-IN')}</span>}
              </button>
            </div>
          </div>

          {/* Concise Protection Badges */}
          <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
            {[
              'ELISA / PCR Virus-Free',
              'Europe & NZ Elite Mother Trees',
              'Climate-Controlled Micro-Mist',
              'Hardened Before Field Dispatch',
            ].map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0B1F14]/70 backdrop-blur-md border border-[#A3D65C]/30 text-[#EEF5EA]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#A3D65C]" />
                <span>{b}</span>
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {NURSERY_PLANTS.map((plant) => {
              const price = PLANT_PRICES[plant.id] || 240
              const qty = basket[plant.id] || 0
              return (
                <motion.div
                  key={plant.id}
                  whileHover={{ y: -6 }}
                  className="rounded-[24px] bg-[#0B1F14]/65 backdrop-blur-xl border border-white/18 overflow-hidden shadow-2xl flex flex-col"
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
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. PILLAR 3: SOIL & LEAF TESTING LAB (Auto-Playing Orchard Sampling → Daylight Lab Analysis Background) */}
      <section
        id="soil-test"
        onClick={() => setActivePillar('soil')}
        className="min-h-[100svh] py-24 px-5 sm:px-8 flex flex-col justify-center"
      >
        <div className="max-w-7xl mx-auto w-full space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#F2B705]">
                SOIL &amp; LEAF LAB · {curSoil.stage}
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.03] drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
                {lang === 'hi' ? 'मिट्टी और पत्ती की वैज्ञानिक जांच।' : 'Measure Living Soil Before You Feed.'}
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                {curSoil.note}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SOIL_REEL.map((item, idx) => (
                <button
                  key={item.stage}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setActivePillar('soil')
                    setSoilStep(idx)
                  }}
                  className={`px-3.5 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] border transition-all cursor-pointer ${
                    soilStep === idx
                      ? 'bg-[#F2B705] border-[#F2B705] text-[#0E2A1D] shadow-lg'
                      : 'bg-black/35 border-white/20 text-white/75 hover:text-white'
                  }`}
                >
                  {item.stage}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Soil Report Calculator */}
            <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/70 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-5 shadow-2xl">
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
            <div className="lg:col-span-6 rounded-[26px] bg-[#0B1F14]/70 backdrop-blur-xl border border-white/18 p-6 sm:p-8 space-y-4 shadow-2xl">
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
                      <p className="text-white/70">Pick saplings from the Nursery cards or enter your details.</p>
                    ) : (
                      <>
                        <p className="font-bold text-[#A3D65C]">{pickedCount} Certified Plants</p>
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

      {/* Blueberry Pack Enquiry Modal */}
      <AnimatePresence>
        {activePack && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePack(null)}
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
                <h3 className="font-heading text-xl font-semibold">{activePack.name}</h3>
                <button
                  type="button"
                  onClick={() => setActivePack(null)}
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
                <form onSubmit={submitPackEnquiry} className="space-y-3">
                  <p className="text-xs text-[#F2B705] font-bold">
                    {activePack.pack} · {activePack.price}
                  </p>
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
                    <span>I consent to Nutrifield contacting me about this pack.</span>
                  </label>
                  <button
                    type="submit"
                    disabled={pBusy}
                    className="w-full min-h-[46px] rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    {pBusy ? 'Sending...' : 'Request Order'}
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
        className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 min-h-[46px] px-4 rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-white/30 text-white text-xs font-bold shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Hidden icon reference to keep Sprout used cleanly */}
      <span className="sr-only"><Sprout /></span>
    </div>
  )
}
