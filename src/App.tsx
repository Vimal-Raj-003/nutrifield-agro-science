import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Bird, Lock, ShieldCheck, VolumeX } from 'lucide-react'
import { AskAiWidget } from './components/AskAiWidget'
import { NutrifieldLogo } from './components/BrandMark'
import { LivingGardenBackdrop } from './components/LivingGardenBackdrop'
import type { Lang } from './data/content'
import { useNatureAudio } from './lib/useNatureAudio'
import { AdminConsolePage } from './pages/AccountPrivacyAdminPages'
import { GardenExperience } from './pages/GardenExperience'

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [activeScene, setActiveScene] = useState('/images/photos/hero-apple-orchard.jpg')
  const [isAdmin, setIsAdmin] = useState(
    () => typeof window !== 'undefined' && window.location.pathname.startsWith('/admin'),
  )
  const natureAudio = useNatureAudio()

  useEffect(() => {
    document.documentElement.dataset.lang = lang
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en'
  }, [lang])

  useEffect(() => {
    const onPop = () => setIsAdmin(window.location.pathname.startsWith('/admin'))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openAdmin = (admin: boolean) => {
    setIsAdmin(admin)
    window.history.pushState({}, '', admin ? '/admin' : '/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-[#FBFCF8] text-[#0E2A1D]">
        <header className="sticky top-0 z-40 bg-[#0B1F14] text-white px-5 py-3.5 flex items-center justify-between">
          <button type="button" onClick={() => openAdmin(false)} className="cursor-pointer">
            <NutrifieldLogo />
          </button>
          <button
            type="button"
            onClick={() => openAdmin(false)}
            className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            ← Back to Website
          </button>
        </header>
        <AdminConsolePage />
      </div>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full text-white selection:bg-[#F2B705] selection:text-[#0E2A1D]">
        {/* Single Seamless Unbroken Living Garden Backdrop + Butterflies */}
        <LivingGardenBackdrop activeScene={activeScene} />

        {/* Sleek Translucent 2026 Glass Header with Exact Uploaded Nutrifield Logo */}
        <header className="fixed top-0 inset-x-0 z-50 bg-[#06140C]/60 backdrop-blur-xl border-b border-white/12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <a href="#hero" className="shrink-0">
              <NutrifieldLogo />
            </a>

            <nav className="hidden lg:flex items-center gap-6 text-xs font-bold uppercase tracking-[0.16em] text-white/85">
              <a href="#hero" className="hover:text-[#F2B705] transition-colors">
                {lang === 'hi' ? 'होम' : 'Home'}
              </a>
              <a href="#nursery" className="hover:text-[#F2B705] transition-colors">
                {lang === 'hi' ? 'नर्सरी' : 'Nursery'}
              </a>
              <a href="#products" className="hover:text-[#F2B705] transition-colors">
                {lang === 'hi' ? 'उत्पाद' : 'Products'}
              </a>
              <a href="#soil-test" className="hover:text-[#F2B705] transition-colors">
                {lang === 'hi' ? 'मिट्टी जांच' : 'Soil Lab'}
              </a>
              <a href="#contact" className="hover:text-[#F2B705] transition-colors">
                {lang === 'hi' ? 'संपर्क' : 'Contact'}
              </a>
              <button
                type="button"
                onClick={() => openAdmin(true)}
                className="hover:text-[#A3D65C] transition-colors cursor-pointer uppercase"
              >
                Admin
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              {/* Peaceful Morning Birdsong & Garden Breeze Audio Toggle */}
              <button
                type="button"
                onClick={natureAudio.toggle}
                aria-label={natureAudio.playing ? 'Mute garden birdsong' : 'Play garden birdsong'}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full border text-[11px] font-bold transition-all cursor-pointer ${
                  natureAudio.playing
                    ? 'bg-[#1E7A43] border-[#A3D65C] text-white'
                    : 'bg-white/10 border-white/25 text-white/90 hover:bg-white/20'
                }`}
              >
                {natureAudio.playing ? (
                  <Bird className="w-3.5 h-3.5 text-[#F2B705] animate-pulse" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-white/75" />
                )}
                <span className="hidden sm:inline">
                  {natureAudio.playing ? 'Garden Sound On' : 'Garden Sound'}
                </span>
              </button>

              {/* English / Hindi Toggle */}
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
                className="min-h-[38px] px-3 rounded-full bg-white/12 hover:bg-[#F2B705] hover:text-[#0E2A1D] border border-white/25 text-xs font-bold transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'हिन्दी' : 'EN'}
              </button>
            </div>
          </div>
        </header>

        {/* Main Seamless Living Garden Sections */}
        <main className="relative z-10">
          <GardenExperience lang={lang} onSceneChange={setActiveScene} />
        </main>

        {/* Minimal Seamless Translucent Footer */}
        <footer className="relative z-10 border-t border-white/12 bg-[#05110A]/80 backdrop-blur-xl px-5 sm:px-8 py-10 pb-20 text-white/80">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <NutrifieldLogo />
              <span className="hidden md:inline text-white/55">
                Shimla, Himachal Pradesh · Sonipat, Haryana
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-white/65">
              <span className="inline-flex items-center gap-1 text-[#A3D65C]">
                <ShieldCheck className="w-3.5 h-3.5" /> DPDP Act 2023 Protected
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Weather by Open-Meteo
              </span>
              <button
                type="button"
                onClick={() => openAdmin(true)}
                className="underline hover:text-white cursor-pointer"
              >
                Admin Console
              </button>
            </div>
          </div>
        </footer>

        {/* Neat Compact Floating "Ask AI" Widget on BOTTOM-LEFT */}
        <AskAiWidget lang={lang} />
      </div>
    </MotionConfig>
  )
}
