import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'framer-motion'
import {
  CheckCircle2,
  FlaskConical,
  Home,
  Lock,
  Menu,
  MessageCircle,
  Moon,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Sun,
  X,
} from 'lucide-react'
import { AskAiWidget } from './components/AskAiWidget'
import { NutrifieldLogo, SmartFarmersEmblem } from './components/BrandMark'
import type { Lang } from './data/content'
import { apiJson } from './lib/api'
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
import { FarmerHubView, SmartFarmView } from './pages/SmartAndHubPages'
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

function parseRoute(pathname: string): PageKey {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/products') return 'products'
  if (clean === '/nursery') return 'nursery'
  if (clean === '/soil-test') return 'soil-test'
  if (clean === '/smart-farm') return 'smart-farm'
  if (clean === '/knowledge') return 'knowledge'
  if (clean === '/about') return 'about'
  if (clean === '/contact') return 'contact'
  if (clean === '/admin') return 'admin'
  return 'home'
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [page, setPage] = useState<PageKey>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : 'home',
  )
  const [mobileMenu, setMobileMenu] = useState(false)
  const [tapBursts, setTapBursts] = useState<Array<{ id: number; x: number; y: number }>>([])
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 })

  // Global Tactile Botanical Click/Tap Burst on Every Button & Action Link
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target || !target.closest('button, a[href]')) return
      const id = Date.now() + Math.random()
      const x = e.clientX
      const y = e.clientY
      setTapBursts((prev) => [...prev.slice(-6), { id, x, y }])
      window.setTimeout(() => {
        setTapBursts((prev) => prev.filter((b) => b.id !== id))
      }, 560)
    }
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  // Unified Basket + Jump-Into-Basket Animation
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
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const onPop = () => setPage(parseRoute(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = (next: PageKey) => {
    setPage(next)
    setMobileMenu(false)
    const path = next === 'home' ? '/' : `/${next}`
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
        window.setTimeout(() => setBasketBounce(false), 420)
        window.setTimeout(() => setLastAddedPop(null), 850)
      }, 540)
      window.setTimeout(() => {
        setFlyingItems((prev) => prev.filter((item) => item.id !== flyId))
      }, 800)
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
    { key: 'soil-test', label: lang === 'hi' ? 'मिट्टी जांच' : 'Soil Test' },
    { key: 'smart-farm', label: lang === 'hi' ? 'स्मार्ट फार्म' : 'Smart Farm' },
    { key: 'knowledge', label: lang === 'hi' ? 'किसान हब' : 'Farmer Hub' },
    { key: 'about', label: lang === 'hi' ? 'हमारे बारे में' : 'About' },
    { key: 'contact', label: lang === 'hi' ? 'संपर्क' : 'Contact' },
    { key: 'admin', label: 'Admin' },
  ]

  if (page === 'admin') {
    return (
      <div className="min-h-screen bg-[#FBFCF8] text-[#0E2A1D]">
        <header className="sticky top-0 z-40 bg-[#0E2A1D] text-white px-5 py-3 flex items-center justify-between">
          <button type="button" onClick={() => navigate('home')} className="cursor-pointer">
            <NutrifieldLogo onDark />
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full flex flex-col bg-[#FBFCF8] text-[#0E2A1D] selection:bg-[#F2B705] selection:text-[#0E2A1D]">
        {/* Tactile Botanical Click/Tap Burst Layer */}
        <div className="pointer-events-none fixed inset-0 z-[120]" aria-hidden="true">
          {tapBursts.map((b) => (
            <div key={b.id}>
              <span className="nf-ripple-core" style={{ left: b.x, top: b.y }} />
              <span className="nf-ripple-ring" style={{ left: b.x, top: b.y }} />
            </div>
          ))}
        </div>

        {/* Fly-Into-Basket Arcing Thumbnail Layer */}
        <div className="pointer-events-none fixed inset-0 z-[95]" aria-hidden="true">
          <AnimatePresence>
            {flyingItems.map((item) => {
              const peakY = Math.max(20, Math.min(item.fromY, item.toY) - 125)
              const midX = (item.fromX + item.toX) / 2
              return (
                <motion.div
                  key={item.id}
                  initial={{ x: item.fromX - 22, y: item.fromY - 22, scale: 0.9, opacity: 1 }}
                  animate={{
                    x: [item.fromX - 22, midX - 18, item.toX - 12],
                    y: [item.fromY - 22, peakY, item.toY - 12],
                    scale: [0.95, 1.25, 0.25],
                    opacity: [1, 1, 0.15],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed top-0 left-0 w-11 h-11 rounded-full overflow-hidden border-2 border-[#14532D] shadow-lg"
                >
                  <img src={item.image} alt="" className="w-full h-full object-cover" />
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* CLEAN STICKY LIGHT HEADER (Client Palette #FBFCF8 + Live Gradient Scroll Progress Bar) */}
        <header className="sticky top-0 z-50 bg-[#FBFCF8]/95 backdrop-blur-md border-b border-[#14532D]/12">
          <motion.div
            style={{ scaleX }}
            className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-[#14532D] via-[#1E7A43] to-[#F2B705] z-[60]"
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="shrink-0 cursor-pointer"
              aria-label="Nutrifield Home"
            >
              <NutrifieldLogo />
            </button>

            <nav className="hidden lg:flex items-center gap-5 text-[14px] font-semibold">
              {navLinks.map((item) => {
                const active = page === item.key
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigate(item.key)}
                    className={`relative py-2 transition-colors cursor-pointer ${
                      active ? 'text-[#14532D] font-bold' : 'text-[#0E2A1D]/78 hover:text-[#14532D]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="desktopNavUnderline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#F2B705]"
                      />
                    )}
                  </button>
                )
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <motion.button
                  ref={basketBtnRef}
                  type="button"
                  animate={
                    basketBounce
                      ? { scale: [1, 1.2, 0.94, 1], rotate: [0, -8, 8, 0] }
                      : { scale: 1, rotate: 0 }
                  }
                  transition={{ duration: 0.38 }}
                  onClick={() => {
                    setBRef(null)
                    setBasketOpen(true)
                  }}
                  aria-label="Open Basket"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <ShoppingBasket className="w-4 h-4 text-[#F2B705]" />
                  <span>{pickedCount}</span>
                  {pickedTotal > 0 && (
                    <span className="hidden sm:inline text-[#A3D65C]">· ₹{pickedTotal.toLocaleString('en-IN')}</span>
                  )}
                </motion.button>
                <AnimatePresence>
                  {lastAddedPop && (
                    <motion.span
                      initial={{ opacity: 0, y: 4, scale: 0.7 }}
                      animate={{ opacity: 1, y: -20, scale: 1 }}
                      exit={{ opacity: 0, y: -28 }}
                      className="pointer-events-none absolute -top-1 right-2 px-2 py-0.5 rounded-full bg-[#F2B705] text-[#0E2A1D] text-[10px] font-extrabold shadow"
                    >
                      {lastAddedPop}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#EEF5EA] hover:bg-[#14532D] hover:text-white border border-[#14532D]/15 text-[#14532D] transition-colors cursor-pointer"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#F2B705]" />}
              </button>

              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
                className="min-h-[40px] px-3 rounded-full bg-[#EEF5EA] hover:bg-[#14532D] hover:text-white border border-[#14532D]/15 text-[#14532D] text-xs font-bold transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'हिन्दी' : 'EN'}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenu((v) => !v)}
                aria-label="Toggle menu"
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#EEF5EA] border border-[#14532D]/15 text-[#14532D] cursor-pointer"
              >
                {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* ALWAYS-VISIBLE MOBILE & TABLET TOP QUICK-NAV STRIP (Clear, Tap-Friendly, Scrollable) */}
          <nav
            aria-label="Mobile sections"
            className="lg:hidden border-t border-[#14532D]/10 bg-[#FBFCF8]/95 px-3 py-2 overflow-x-auto no-scrollbar"
          >
            <div className="flex items-center gap-2 min-w-max">
              {navLinks.map((item) => {
                const active = page === item.key
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigate(item.key)}
                    className={`relative inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full text-[13px] font-bold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'text-white shadow-[0_4px_14px_rgba(20,83,45,0.28)]'
                        : 'bg-[#EEF5EA] text-[#14532D] border border-[#14532D]/15 hover:bg-[#14532D]/10'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobileTopNavPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#14532D] to-[#1E7A43]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </nav>

          {mobileMenu && (
            <div className="lg:hidden bg-[#FBFCF8] border-t border-[#14532D]/12 px-4 py-3 flex flex-col gap-1 shadow-md">
              {navLinks.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.key)}
                  className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                    page === item.key
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#0E2A1D] hover:bg-[#EEF5EA]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* ACTIVE PAGE CONTENT WITH SMOOTH PAGE TRANSITION */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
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
              {page === 'smart-farm' && (
                <SmartFarmView lang={lang} onOpenSoil={() => navigate('soil-test')} />
              )}
              {page === 'knowledge' && <FarmerHubView lang={lang} />}
              {page === 'about' && <AboutView lang={lang} />}
              {page === 'contact' && <ContactView lang={lang} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* CLIENT-ONLY FOREST FOOTER (#0E2A1D) — ZERO Third-Party / Wims Branding */}
        <footer className="bg-[#0E2A1D] text-white/85 px-4 sm:px-6 pt-8 pb-24 lg:pb-10">
          <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-white/12 text-xs">
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <SmartFarmersEmblem size="sm" />
                <div>
                  <p className="font-bold text-white text-sm">Nutrifield Agro Science</p>
                  <p className="text-[11px] text-[#A3D65C]">Private Limited · Smart Farmers</p>
                </div>
              </div>
              <p className="text-white/65 leading-relaxed">
                Better crops, backed by science. Certified HDP nurseries, Lab-to-Soil testing, and precision nutrition.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-bold uppercase tracking-[0.14em] text-white mb-2">Quick Links</p>
              <div className="grid grid-cols-2 gap-y-1.5 text-white/75">
                {navLinks.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigate(item.key)}
                    className="text-left hover:text-[#F2B705] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-white/75">
              <p className="font-bold uppercase tracking-[0.14em] text-white mb-2">Contact Details</p>
              <p>Sonipat, Haryana · Shimla, Himachal Pradesh</p>
              <p>Phone: +91 98000 00000</p>
              <p>Email: care@nutrifieldagro.in</p>
              <p className="text-white/55">Mon – Sat · 9:00 AM – 6:00 PM</p>
            </div>

            <div className="space-y-1.5 text-white/75">
              <p className="font-bold uppercase tracking-[0.14em] text-white mb-2">Trust &amp; Legal</p>
              <p className="inline-flex items-center gap-1.5 text-[#A3D65C]">
                <ShieldCheck className="w-3.5 h-3.5" /> DPDP Act 2023 Protected
              </p>
              <p className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Weather data by Open-Meteo
              </p>
              <p>Grievance Officer: grievance@nutrifieldagro.in</p>
              <p className="text-white/55">Privacy Policy · Terms of Use</p>
            </div>
          </div>

          <div className="max-w-6xl mx-auto pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/55">
            <p>© {new Date().getFullYear()} Nutrifield Agro Science Private Limited. All rights reserved.</p>
            <p>Sonipat, Haryana · Shimla, Himachal Pradesh</p>
          </div>
        </footer>

        {/* MOBILE BOTTOM NAVIGATION BAR (48px Tap Targets — Direct From Client Prompt) */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#FBFCF8] border-t border-[#14532D]/15 px-2 py-1 grid grid-cols-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
        >
          {[
            { key: 'home' as PageKey, label: 'Home', icon: Home },
            { key: 'products' as PageKey, label: 'Products', icon: Package },
            { key: 'soil-test' as PageKey, label: 'Soil Test', icon: FlaskConical },
            { key: 'nursery' as PageKey, label: 'Nursery', icon: Sprout },
            { key: 'contact' as PageKey, label: 'Contact', icon: Phone },
          ].map((tab) => {
            const Icon = tab.icon
            const active = page === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => navigate(tab.key)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
                  active ? 'text-[#14532D]' : 'text-[#0E2A1D]/55'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#1E7A43]' : ''}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Basket Checkout Modal */}
        <AnimatePresence>
          {basketOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBasketOpen(false)}
              className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-[14px] bg-white border border-[#14532D]/15 p-6 text-[#0E2A1D] space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-xl font-semibold">Your Basket</h3>
                  <button
                    type="button"
                    onClick={() => setBasketOpen(false)}
                    aria-label="Close basket"
                    className="w-8 h-8 rounded-full bg-[#EEF5EA] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {bRef ? (
                  <div className="p-5 rounded-[14px] bg-[#EEF5EA] text-center space-y-1">
                    <CheckCircle2 className="w-7 h-7 text-[#1E7A43] mx-auto" />
                    <p className="font-heading text-lg">Order Placed</p>
                    <p className="text-xs">
                      Reference ID: <strong className="text-[#14532D]">{bRef}</strong>
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submitBasket} className="space-y-3">
                    <div className="p-3 rounded-[12px] bg-[#EEF5EA] text-xs space-y-1.5 max-h-36 overflow-y-auto">
                      {pickedCount === 0 ? (
                        <p className="text-[#0E2A1D]/70">Add products or saplings to your basket.</p>
                      ) : (
                        <>
                          {Object.entries(basket).map(([id, q]) => (
                            <div key={id} className="flex items-center justify-between gap-2">
                              <span className="truncate font-medium">
                                {ALL_BASKET_ITEMS[id]?.name || id} × {q}
                              </span>
                              <span className="font-bold text-[#14532D] shrink-0">
                                ₹{((ALL_BASKET_ITEMS[id]?.price || 240) * q).toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))}
                          <p className="text-sm font-extrabold text-[#14532D] pt-1 border-t border-[#14532D]/15">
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
                      className="w-full min-h-[42px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm"
                    />
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      placeholder="10-digit Mobile Number"
                      value={bPhone}
                      onChange={(e) => setBPhone(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Village / City & District"
                      value={bVillage}
                      onChange={(e) => setBVillage(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-[12px] bg-[#FBFCF8] border border-[#14532D]/20 text-sm"
                    />
                    <label className="flex items-start gap-2 text-xs text-[#0E2A1D]/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bConsent}
                        onChange={(e) => setBConsent(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>I consent to Nutrifield contacting me about this order.</span>
                    </label>
                    {bErr && <p className="text-xs font-semibold text-[#C0453A]">{bErr}</p>}
                    <button
                      type="submit"
                      disabled={bBusy}
                      className="w-full min-h-[46px] rounded-full bg-[#F2B705] hover:bg-[#e0a804] text-[#0E2A1D] font-bold text-sm cursor-pointer"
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

        {/* Bottom-Right Floating WhatsApp Pill (Cleared Above Mobile Bottom Bar) */}
        <a
          href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20would%20like%20details%20on%20your%20orchard%20products%2C%20nursery%20%26%20soil%20lab."
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed right-3 sm:right-4 bottom-20 lg:bottom-4 z-50 inline-flex items-center gap-2 min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 rounded-full bg-[#1E7A43] hover:bg-[#14532D] text-white text-xs font-bold shadow-lg"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </MotionConfig>
  )
}
