import { useEffect, useState, type ReactNode } from 'react'
import {
  Bot,
  ChevronDown,
  FlaskConical,
  Home,
  Lock,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sprout,
  User,
  WifiOff,
  X,
} from 'lucide-react'
import { COPY, type Lang, type RouteKey } from '../data/content'
import { NutrifieldLogo } from './BrandMark'

interface LayoutProps {
  lang: Lang
  onToggleLang: () => void
  route: RouteKey
  onNavigate: (r: RouteKey) => void
  farmerUser: { name: string; phoneMasked: string } | null
  children: ReactNode
}

export function Layout({
  lang,
  onToggleLang,
  route,
  onNavigate,
  farmerUser,
  children,
}: LayoutProps) {
  const t = COPY[lang]
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )
  const [cookieChoice, setCookieChoice] = useState<string | null>(() => {
    try {
      return localStorage.getItem('nf-cookie-consent')
    } catch {
      return null
    }
  })
  const [cookieCustomize, setCookieCustomize] = useState(false)
  const [analyticsOpt, setAnalyticsOpt] = useState(false)
  const [marketingOpt, setMarketingOpt] = useState(false)

  useEffect(() => {
    const onOff = () => setOffline(true)
    const onOn = () => setOffline(false)
    window.addEventListener('offline', onOff)
    window.addEventListener('online', onOn)
    return () => {
      window.removeEventListener('offline', onOff)
      window.removeEventListener('online', onOn)
    }
  }, [])

  const saveConsent = (val: string) => {
    setCookieChoice(val)
    try {
      localStorage.setItem('nf-cookie-consent', val)
    } catch {
      // ignore storage errors
    }
  }

  const go = (r: RouteKey) => {
    setMenuOpen(false)
    setMoreOpen(false)
    onNavigate(r)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const primaryLinks: Array<{ key: RouteKey; label: string }> = [
    { key: 'home', label: t.nav.home },
    { key: 'products', label: t.nav.products },
    { key: 'nursery', label: t.nav.nursery },
    { key: 'soil-test', label: t.nav.soilTest },
    { key: 'ask-ai', label: t.nav.askAi },
    { key: 'smart-farm', label: t.nav.smartFarm },
    { key: 'contact', label: t.nav.contact },
  ]

  const moreLinks: Array<{ key: RouteKey; label: string }> = [
    { key: 'knowledge', label: t.nav.knowledge },
    { key: 'about', label: t.nav.about },
    { key: 'privacy', label: lang === 'hi' ? 'गोपनीयता नीति (DPDP)' : 'Privacy & DPDP Policy' },
    { key: 'admin', label: lang === 'hi' ? 'एडमिन कंसोल' : 'Admin Console' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFCF8] text-[#0E2A1D] pb-20 lg:pb-0">
      {/* Offline Banner */}
      {offline && (
        <div
          role="alert"
          className="bg-[#C9922E] text-white text-xs sm:text-sm font-medium px-4 py-2.5 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FBFCF8]/95 backdrop-blur-md border-b border-[#14532D]/12 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go('home')}
            className="text-left cursor-pointer focus:outline-none rounded-lg"
            aria-label="Nutrifield Agro Science Home"
          >
            <NutrifieldLogo />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {primaryLinks.map((item) => {
              const active = route === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => go(item.key)}
                  className={`px-3 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF5EA] text-[#14532D]'
                      : 'text-[#0E2A1D]/80 hover:bg-[#EEF5EA]/70 hover:text-[#14532D]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-sm font-semibold text-[#0E2A1D]/80 hover:bg-[#EEF5EA]/70 hover:text-[#14532D] cursor-pointer"
              >
                <span>{lang === 'hi' ? 'अधिक' : 'More'}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-[14px] bg-white border border-[#14532D]/15 shadow-xl py-2 z-50">
                  {moreLinks.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => go(m.key)}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-[#0E2A1D] hover:bg-[#EEF5EA] cursor-pointer"
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right Controls: EN / हिन्दी Toggle + Login/Account + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Switch language between English and Hindi"
              className="min-h-[44px] px-3 sm:px-3.5 rounded-full border border-[#14532D]/25 bg-[#EEF5EA] text-[#14532D] text-xs sm:text-sm font-bold hover:bg-[#14532D] hover:text-white transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'हिन्दी' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => go('account')}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[#14532D] text-white text-sm font-semibold hover:bg-[#1E7A43] transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>{farmerUser ? farmerUser.phoneMasked : t.nav.login}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden min-w-[44px] min-h-[44px] rounded-full border border-[#14532D]/20 flex items-center justify-center text-[#14532D] cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Menu */}
        {menuOpen && (
          <div className="lg:hidden bg-[#FBFCF8] border-t border-[#14532D]/12 px-4 py-4 space-y-2 shadow-lg">
            <div className="grid grid-cols-2 gap-2">
              {[...primaryLinks, ...moreLinks].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => go(item.key)}
                  className={`min-h-[48px] px-3.5 rounded-[14px] text-left text-sm font-semibold border cursor-pointer ${
                    route === item.key
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-white text-[#0E2A1D] border-[#14532D]/15'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => go('account')}
              className="w-full min-h-[48px] rounded-full bg-[#F2B705] text-[#0E2A1D] text-sm font-bold cursor-pointer"
            >
              {farmerUser ? `${farmerUser.name} (${farmerUser.phoneMasked})` : t.nav.login}
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Forest Footer (#0E2A1D) */}
      <footer className="bg-[#0E2A1D] text-[#EEF5EA] pt-14 pb-24 lg:pb-12 px-4 sm:px-6 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/12">
          <div className="space-y-3">
            <NutrifieldLogo dark />
            <p className="text-sm text-[#EEF5EA]/80 leading-relaxed">
              {t.brandTag} — {t.locations}. High-density horticulture nursery, Soil &amp; Leaf Testing Lab, specialty nutrition &amp; Smart Farm AI.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#A3D65C] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>DPDP Act 2023 Compliant · Lab Tested</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-heading text-base font-semibold text-white">Farmer Services</h3>
            <ul className="space-y-2 text-sm text-[#EEF5EA]/80">
              <li>
                <button type="button" onClick={() => go('soil-test')} className="hover:text-[#F2B705] cursor-pointer">
                  Soil &amp; Leaf Testing Lab
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('nursery')} className="hover:text-[#F2B705] cursor-pointer">
                  Certified HDP Nursery (Apple &amp; Blueberry)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('products')} className="hover:text-[#F2B705] cursor-pointer">
                  Specialty Nutrition &amp; Orchard Machinery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('ask-ai')} className="hover:text-[#F2B705] cursor-pointer">
                  Ask AI &amp; Live Farm Weather
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('knowledge')} className="hover:text-[#F2B705] cursor-pointer">
                  Crop Calendar, Schemes &amp; Mandi Prices
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-heading text-base font-semibold text-white">Company &amp; Trust</h3>
            <ul className="space-y-2 text-sm text-[#EEF5EA]/80">
              <li>
                <button type="button" onClick={() => go('about')} className="hover:text-[#F2B705] cursor-pointer">
                  About Us, Lab &amp; Field Trials
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('smart-farm')} className="hover:text-[#F2B705] cursor-pointer">
                  Smart Farm AI App
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('privacy')} className="hover:text-[#F2B705] cursor-pointer">
                  Privacy Policy, Terms &amp; Grievance Officer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('admin')} className="hover:text-[#F2B705] cursor-pointer">
                  Dealer &amp; Admin Console
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm text-[#EEF5EA]/80">
            <h3 className="font-heading text-base font-semibold text-white">Contact Desk</h3>
            <p>Shimla Orchard Hub, Himachal Pradesh</p>
            <p>Sonipat Registered Office, Haryana</p>
            <p>Phone: +91 98XXX XXXXX (Mon–Sat, 9 AM–6 PM)</p>
            <p>Email: care@nutrifieldagro.in</p>
            <p className="text-xs text-[#A3D65C] pt-1">
              Languages: English · हिन्दी · ਪੰਜਾਬੀ (Coming Soon)
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EEF5EA]/65">
          <p>© {new Date().getFullYear()} Nutrifield Agro Science Private Limited. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#A3D65C]" />
            <span>Weather data by Open-Meteo · No Aadhaar or bank details collected.</span>
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/919800000000?text=Namaste%20Nutrifield%20Agro%20Science%2C%20I%20need%20orchard%20and%20soil%20testing%20advice."
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Nutrifield on WhatsApp"
        className="fixed right-4 bottom-20 lg:bottom-6 z-40 inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full bg-[#1E7A43] text-white font-bold text-sm shadow-xl hover:bg-[#14532D] transition-colors border-2 border-white/80"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Mobile Bottom Navigation Bar (5 Big Tap Targets >= 48px) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#14532D]/15 shadow-[0_-4px_20px_rgba(14,42,29,0.08)] grid grid-cols-5"
      >
        {(
          [
            { key: 'home', label: t.nav.home, icon: Home },
            { key: 'ask-ai', label: t.nav.askAi, icon: Bot },
            { key: 'soil-test', label: t.nav.soilTest, icon: FlaskConical },
            { key: 'nursery', label: t.nav.nursery, icon: Sprout },
            { key: 'contact', label: t.nav.contact, icon: Phone },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon
          const active = route === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => go(tab.key)}
              className={`min-h-[58px] py-1.5 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                active ? 'text-[#14532D] bg-[#EEF5EA]/70' : 'text-[#0E2A1D]/65'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[70px]">{tab.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Equal-Weight First-Visit Cookie & Consent Banner */}
      {!cookieChoice && (
        <div
          role="dialog"
          aria-label="Cookie and consent preferences"
          className="fixed bottom-16 lg:bottom-5 left-4 right-4 max-w-2xl mx-auto z-50 rounded-[14px] bg-white border-2 border-[#14532D]/20 shadow-2xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <Lock className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
            <div>
              <p className="font-heading text-base font-semibold text-[#0E2A1D]">{t.cookie.title}</p>
              <p className="text-xs sm:text-sm text-[#0E2A1D]/75 mt-0.5">{t.cookie.body}</p>
            </div>
          </div>

          {cookieCustomize && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#EEF5EA] font-medium">
                <input type="checkbox" checked disabled />
                <span>Essential (Always On)</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#14532D]/15 cursor-pointer">
                <input
                  type="checkbox"
                  checked={analyticsOpt}
                  onChange={(e) => setAnalyticsOpt(e.target.checked)}
                />
                <span>Analytics (Optional)</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#14532D]/15 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingOpt}
                  onChange={(e) => setMarketingOpt(e.target.checked)}
                />
                <span>Updates (Optional)</span>
              </label>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => saveConsent('all')}
              className="min-h-[44px] rounded-full border-2 border-[#14532D] bg-[#14532D] text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              {t.cookie.acceptAll}
            </button>
            <button
              type="button"
              onClick={() => saveConsent('essential')}
              className="min-h-[44px] rounded-full border-2 border-[#14532D] bg-white text-[#14532D] text-xs sm:text-sm font-bold cursor-pointer"
            >
              {t.cookie.rejectOptional}
            </button>
            <button
              type="button"
              onClick={() =>
                cookieCustomize
                  ? saveConsent(`custom:${analyticsOpt}:${marketingOpt}`)
                  : setCookieCustomize(true)
              }
              className="min-h-[44px] rounded-full border-2 border-[#14532D] bg-[#EEF5EA] text-[#14532D] text-xs sm:text-sm font-bold cursor-pointer"
            >
              {cookieCustomize ? 'Save' : t.cookie.choose}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
