import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import {
  Bird,
  CheckCircle2,
  Lock,
  Menu,
  MessageCircle,
  ShieldCheck,
  ShoppingBasket,
  VolumeX,
  X,
} from 'lucide-react'
import { AskAiWidget } from './components/AskAiWidget'
import { NutrifieldLogo, SmartFarmersEmblem } from './components/BrandMark'
import { LivingGardenBackdrop } from './components/LivingGardenBackdrop'
import type { Lang } from './data/content'
import { apiJson } from './lib/api'
import { useNatureAudio } from './lib/useNatureAudio'
import {
  ALL_BASKET_ITEMS,
  AboutView,
  ContactView,
  HomeView,
  NurseryView,
  ProductsView,
  SoilLabView,
  type PageKey,
} from './pages/PortalPages'
import { SuperAdminPage } from './pages/SuperAdminPage'

interface FlyingItem {
  id: number
  image: string
  fromX: number
  fromY: number
  toX: number
  toY: number
  qty: number
}

// Scroll-driven visual sequences for every page (Berry -> Essence -> Sealed Pack, Polyhouse -> Care -> Orchard, etc.)
const PAGE_SCROLL_SEQUENCES: Record<PageKey, string[]> = {
  home: [
    '/images/photos/hero-apple-orchard.jpg',
    '/images/photos/blueberry-orchard.jpg',
    '/images/photos/hdp-nursery.jpg',
    '/images/photos/soil-testing-lab.jpg',
  ],
  products: [
    '/images/photos/blueberry-orchard.jpg',
    '/images/photos/blueberry-essence-extract.jpg',
    '/images/photos/blueberry-pack-seal.jpg',
  ],
  nursery: [
    '/images/photos/hdp-nursery.jpg',
    '/images/photos/nursery-sapling-care.jpg',
    '/images/photos/hero-apple-orchard.jpg',
  ],
  'soil-test': [
    '/images/photos/soil-sample-collect.jpg',
    '/images/photos/soil-testing-lab.jpg',
  ],
  about: [
    '/images/photos/smart-farmer-orchard.jpg',
    '/images/photos/hero-apple-orchard.jpg',
  ],
  contact: ['/images/photos/hero-apple-orchard.jpg'],
  admin: ['/images/photos/hero-apple-orchard.jpg'],
}

function parseRoute(pathname: string): PageKey {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/products') return 'products'
  if (clean === '/nursery') return 'nursery'
  if (clean === '/soil-test') return 'soil-test'
  if (clean === '/about') return 'about'
  if (clean === '/contact') return 'contact'
  if (clean === '/admin') return 'admin'
  return 'home'
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [page, setPage] = useState<PageKey>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : 'home',
  )
  const [scrollStage, setScrollStage] = useState(0)
  const [mobileMenu, setMobileMenu] = useState(false)
  const natureAudio = useNatureAudio()

  // Unified Orchard Bucket + Dramatic Jump-Into-Bucket Animation
  const basketBtnRef = useRef<HTMLButtonElement>(null)
  const [basket, setBasket] = useState<Record<string, number>>({})
  const [basketOpen, setBasketOpen] = useState(false)
  const [basketBounce, setBasketBounce] = useState(false)
  const [lastAddedPop, setLastAddedPop] = useState<string | null>(null)
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([])

  const [bName, setBName] = useState('')
  const [bPhone, setBPhone] = useState('')
  const [bVillage, setBVillage] = useState('')
  const [bConsent, setBConsent] = useState(false)
  const [bBusy, setBBusy] = useState(false)
  const [bRef, setBRef] = useState<string | null>(null)
  const [bErr, setBErr] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.dataset.lang = lang
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en'
  }, [lang])

  useEffect(() => {
    const onPop = () => setPage(parseRoute(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Preload all scroll sequence scenes so scroll crossfades are instant & silky
  useEffect(() => {
    const unique = new Set(Object.values(PAGE_SCROLL_SEQUENCES).flat())
    unique.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Real Scroll-Driven Background Transition Listener
  useEffect(() => {
    setScrollStage(0)
    const seq = PAGE_SCROLL_SEQUENCES[page] || PAGE_SCROLL_SEQUENCES.home
    if (seq.length <= 1) return

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const idx = Math.min(seq.length - 1, Math.floor(progress * seq.length))
      setScrollStage(idx)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [page])

  const navigate = (next: PageKey) => {
    setPage(next)
    setMobileMenu(false)
    const path = next === 'home' ? '/' : `/${next}`
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Dramatic "Jump High & Fall Straight Into Bucket" Animation
  const handlePick = (
    id: string,
    delta: number,
    image?: string,
    triggerEl?: HTMLElement | null,
  ) => {
    if (delta > 0 && image && triggerEl && basketBtnRef.current) {
      const fromRect = triggerEl.getBoundingClientRect()
      const toRect = basketBtnRef.current.getBoundingClientRect()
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
          qty: delta,
        },
      ])
      window.setTimeout(() => {
        setBasketBounce(true)
        setLastAddedPop(`+${delta}`)
        window.setTimeout(() => setBasketBounce(false), 450)
        window.setTimeout(() => setLastAddedPop(null), 900)
      }, 600)
      window.setTimeout(() => {
        setFlyingItems((prev) => prev.filter((item) => item.id !== flyId))
      }, 860)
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
    (s, [id, q]) => s + (ALL_BASKET_ITEMS[id]?.price || 240) * q,
    0,
  )

  // Checkout directly to /api/orders so Super Admin Revenue, Profit & Stock update live!
  const submitBasket = async (e: React.FormEvent) => {
    e.preventDefault()
    setBErr(null)
    setBBusy(true)
    try {
      const items = Object.entries(basket).map(([id, quantity]) => ({
        id,
        name: ALL_BASKET_ITEMS[id]?.name || id,
        unitPrice: ALL_BASKET_ITEMS[id]?.price || 240,
        quantity,
      }))
      const res = await apiJson<{ order: { id: string } }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: bName,
          phone: bPhone,
          location: bVillage,
          items,
          consentPrivacy: bConsent,
        }),
      })
      setBRef(res.order.id)
      setBasket({})
    } catch (err) {
      setBErr(err instanceof Error ? err.message : 'Unable to submit order.')
    } finally {
      setBBusy(false)
    }
  }

  const navLinks: Array<{ key: PageKey; label: string }> = [
    { key: 'home', label: lang === 'hi' ? 'होम' : 'Home' },
    { key: 'products', label: lang === 'hi' ? 'उत्पाद' : 'Products' },
    { key: 'nursery', label: lang === 'hi' ? 'नर्सरी' : 'Nursery' },
    { key: 'soil-test', label: lang === 'hi' ? 'मिट्टी लैब' : 'Soil Lab' },
    { key: 'about', label: lang === 'hi' ? 'हमारे बारे में' : 'About' },
    { key: 'contact', label: lang === 'hi' ? 'संपर्क' : 'Contact' },
  ]

  if (page === 'admin') {
    return (
      <div className="min-h-screen bg-[#F4F7F2] text-[#0E2A1D]">
        <header className="sticky top-0 z-40 bg-[#0B1F14] text-white px-5 py-3.5 flex items-center justify-between">
          <button type="button" onClick={() => navigate('home')} className="cursor-pointer">
            <NutrifieldLogo />
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            ← Back to Website
          </button>
        </header>
        <SuperAdminPage />
      </div>
    )
  }

  const activeSequence = PAGE_SCROLL_SEQUENCES[page] || PAGE_SCROLL_SEQUENCES.home
  const activeScene = activeSequence[Math.min(scrollStage, activeSequence.length - 1)]

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full flex flex-col text-white selection:bg-[#F2B705] selection:text-[#0E2A1D]">
        {/* Scroll-Driven Living Garden Backdrop + Butterflies */}
        <LivingGardenBackdrop activeScene={activeScene} />

        {/* Dramatic Jump-Into-Bucket Flying Thumbnail Layer */}
        <div className="pointer-events-none fixed inset-0 z-[95]" aria-hidden="true">
          <AnimatePresence>
            {flyingItems.map((item) => {
              const peakY = Math.max(24, Math.min(item.fromY, item.toY) - 145)
              const midX = (item.fromX + item.toX) / 2
              return (
                <motion.div
                  key={item.id}
                  initial={{
                    x: item.fromX - 26,
                    y: item.fromY - 26,
                    scale: 0.9,
                    rotate: 0,
                    opacity: 1,
                  }}
                  animate={{
                    x: [item.fromX - 26, midX - 20, item.toX - 14],
                    y: [item.fromY - 26, peakY, item.toY - 14],
                    scale: [0.95, 1.3, 0.25],
                    rotate: [0, 16, -12],
                    opacity: [1, 1, 0.15],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed top-0 left-0 w-13 h-13 rounded-full overflow-hidden border-2 border-[#F2B705] shadow-[0_14px_34px_rgba(242,183,5,0.55)]"
                >
                  <img src={item.image} alt="" className="w-full h-full object-cover" />
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* PROPER STICKY HEADER */}
        <header className="fixed top-0 inset-x-0 z-50 bg-[#06150D]/72 backdrop-blur-xl border-b border-white/12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="shrink-0 cursor-pointer"
              aria-label="Nutrifield Home"
            >
              <NutrifieldLogo />
            </button>

            <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold uppercase tracking-[0.12em]">
              {navLinks.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.key)}
                  className={`py-1 transition-colors cursor-pointer ${
                    page === item.key
                      ? 'text-[#F2B705] border-b-2 border-[#F2B705]'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              {/* Header Bucket Button (Bounces & Shakes When Product Drops In!) */}
              <div className="relative">
                <motion.button
                  ref={basketBtnRef}
                  type="button"
                  animate={
                    basketBounce
                      ? { scale: [1, 1.24, 0.92, 1.06, 1], rotate: [0, -10, 10, -4, 0] }
                      : { scale: 1, rotate: 0 }
                  }
                  transition={{ duration: 0.42 }}
                  onClick={() => {
                    setBRef(null)
                    setBasketOpen(true)
                  }}
                  aria-label="Open Orchard Bucket"
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] text-xs font-extrabold cursor-pointer shadow-lg transition-colors"
                >
                  <ShoppingBasket className="w-4 h-4" />
                  <span>{pickedCount}</span>
                  {pickedTotal > 0 && (
                    <span className="hidden sm:inline">· ₹{pickedTotal.toLocaleString('en-IN')}</span>
                  )}
                </motion.button>
                <AnimatePresence>
                  {lastAddedPop && (
                    <motion.span
                      initial={{ opacity: 0, y: 6, scale: 0.7 }}
                      animate={{ opacity: 1, y: -22, scale: 1 }}
                      exit={{ opacity: 0, y: -32 }}
                      className="pointer-events-none absolute -top-1 right-2 px-2 py-0.5 rounded-full bg-[#A3D65C] text-[#0E2A1D] text-[10px] font-extrabold shadow"
                    >
                      {lastAddedPop}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={natureAudio.toggle}
                aria-label={natureAudio.playing ? 'Mute garden sound' : 'Play garden sound'}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors cursor-pointer ${
                  natureAudio.playing
                    ? 'bg-[#1E7A43] border-[#A3D65C] text-white'
                    : 'bg-white/10 border-white/20 text-white/80 hover:bg-white/20'
                }`}
              >
                {natureAudio.playing ? (
                  <Bird className="w-4 h-4 text-[#F2B705]" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
                className="min-h-[36px] px-3 rounded-full bg-white/10 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/20 text-xs font-bold transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'हिन्दी' : 'EN'}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenu((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 border border-white/20 text-white cursor-pointer"
              >
                {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mobileMenu && (
            <div className="lg:hidden bg-[#06150D]/95 backdrop-blur-2xl border-t border-white/12 px-5 py-4 flex flex-col gap-2">
              {navLinks.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.key)}
                  className={`text-left px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-[0.14em] cursor-pointer ${
                    page === item.key
                      ? 'bg-[#1E7A43] text-white'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* ACTIVE PAGE CONTENT */}
        <main className="relative z-10 flex-1">
          {page === 'home' && (
            <HomeView lang={lang} navigate={navigate} basket={basket} onPick={handlePick} />
          )}
          {page === 'products' && (
            <ProductsView lang={lang} navigate={navigate} basket={basket} onPick={handlePick} />
          )}
          {page === 'nursery' && (
            <NurseryView lang={lang} navigate={navigate} basket={basket} onPick={handlePick} />
          )}
          {page === 'soil-test' && <SoilLabView lang={lang} />}
          {page === 'about' && <AboutView lang={lang} />}
          {page === 'contact' && <ContactView lang={lang} />}
        </main>

        {/* COMPACT, SLEEK FOOTER (Smart Farmers Emblem + Clean Inline Links, Clear Above Floating Pills) */}
        <footer className="relative z-10 border-t border-white/14 bg-[#06150D]/88 backdrop-blur-xl px-4 sm:px-6 pt-5 pb-20 text-white/80">
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <SmartFarmersEmblem size="sm" />
              <div className="leading-tight">
                <p className="font-bold text-white">Nutrifield Agro Science Pvt. Ltd.</p>
                <p className="text-[11px] text-white/60">Shimla, HP · Sonipat, Haryana</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/75">
              {navLinks.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.key)}
                  className="hover:text-[#F2B705] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-white/65">
              <span className="inline-flex items-center gap-1 text-[#A3D65C]">
                <ShieldCheck className="w-3.5 h-3.5" /> DPDP 2023
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Open-Meteo
              </span>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="underline hover:text-[#F2B705] cursor-pointer"
              >
                Super Admin
              </button>
            </div>
          </div>
        </footer>

        {/* Unified Bucket Checkout Modal */}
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
                className="w-full max-w-md rounded-2xl bg-[#081C11] border border-white/20 p-6 text-white space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-xl font-semibold">Orchard Bucket</h3>
                  <button
                    type="button"
                    onClick={() => setBasketOpen(false)}
                    aria-label="Close bucket"
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {bRef ? (
                  <div className="p-5 rounded-xl bg-[#14532D] text-center space-y-1.5">
                    <CheckCircle2 className="w-7 h-7 text-[#A3D65C] mx-auto" />
                    <p className="font-heading text-lg">Order Placed</p>
                    <p className="text-xs">
                      Order Ref: <strong className="text-[#F2B705]">{bRef}</strong>
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submitBasket} className="space-y-3">
                    <div className="p-3 rounded-xl bg-white/8 text-xs space-y-1.5 max-h-36 overflow-y-auto">
                      {pickedCount === 0 ? (
                        <p className="text-white/70">
                          Add blueberry packs, nutrition, or nursery saplings to your bucket.
                        </p>
                      ) : (
                        <>
                          {Object.entries(basket).map(([id, q]) => (
                            <div key={id} className="flex items-center justify-between gap-2">
                              <span className="truncate">
                                {ALL_BASKET_ITEMS[id]?.name || id} × {q}
                              </span>
                              <span className="font-bold text-[#A3D65C] shrink-0">
                                ₹{((ALL_BASKET_ITEMS[id]?.price || 240) * q).toLocaleString('en-IN')}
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
                      value={bName}
                      onChange={(e) => setBName(e.target.value)}
                      className="w-full min-h-[40px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                    />
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      placeholder="10-digit Mobile Number"
                      value={bPhone}
                      onChange={(e) => setBPhone(e.target.value)}
                      className="w-full min-h-[40px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Village / City & District"
                      value={bVillage}
                      onChange={(e) => setBVillage(e.target.value)}
                      className="w-full min-h-[40px] px-3.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white"
                    />
                    <label className="flex items-start gap-2 text-xs text-white/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bConsent}
                        onChange={(e) => setBConsent(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>I consent to Nutrifield contacting me about this order.</span>
                    </label>
                    {bErr && <p className="text-xs text-red-300">{bErr}</p>}
                    <button
                      type="submit"
                      disabled={bBusy}
                      className="w-full min-h-[42px] rounded-full bg-[#F2B705] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.14em] cursor-pointer"
                    >
                      {bBusy ? 'Submitting...' : 'Confirm Order'}
                    </button>
                  </form>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-Left Botanical Leaf "Ask" Widget */}
        <AskAiWidget lang={lang} />

        {/* Bottom-Right Compact WhatsApp Pill */}
        <a
          href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20details%20on%20your%20orchard%20products%2C%20nursery%20%26%20soil%20lab."
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[#1E7A43] hover:bg-[#14532D] border border-white/25 text-white text-xs font-bold shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </MotionConfig>
  )
}
