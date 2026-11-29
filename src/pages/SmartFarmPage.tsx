import { Camera, CheckCircle2, Cpu, ShieldCheck, Smartphone, UserCheck, Wifi } from 'lucide-react'
import type { Lang, RouteKey } from '../data/content'

export function SmartFarmPage({
  lang,
  onNavigate,
}: {
  lang: Lang
  onNavigate: (r: RouteKey) => void
}) {
  const aiSteps = [
    { icon: Camera, title: '1. Capture', desc: 'Snap a leaf or orchard photo on any Android phone (GPS metadata stripped).' },
    { icon: CheckCircle2, title: '2. Quality Check', desc: 'Instant blur & lighting check so advice is never based on unclear photos.' },
    { icon: Cpu, title: '3. AI Analysis', desc: 'Screens early orchard stress, nutrient signals & seasonal weather risks.' },
    { icon: ShieldCheck, title: '4. Risk Check', desc: 'Strict guardrail blocks unverified claims and never outputs pesticide doses.' },
    { icon: UserCheck, title: '5. Expert Review', desc: 'Nutrifield Shimla & Sonipat agronomists confirm plot-level field steps.' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-[14px] bg-[#14532D] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A3D65C]">
            <Smartphone className="w-4 h-4" />
            <span>SMART FARM · SOIL TO HARVEST INTELLIGENCE</span>
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-semibold leading-tight">
            {lang === 'hi'
              ? 'प्लॉट-दर-प्लॉट फसल, मिट्टी और कार्बन मॉनिटरिंग'
              : 'Plot-by-Plot Crop, Soil & Carbon Intelligence.'}
          </h1>
          <p className="text-sm sm:text-base text-[#EEF5EA]/90 leading-relaxed">
            Combine crop history, periodic Soil Organic Carbon (SOC) lab reports, live Open-Meteo weather, early AI disease detection, and human agronomist review—built for weak hill-area mobile networks.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('ask-ai')}
              className="min-h-[48px] px-6 rounded-full bg-[#F2B705] text-[#0E2A1D] font-bold text-sm cursor-pointer"
            >
              Try Ask AI &amp; Weather
            </button>
            <button
              type="button"
              onClick={() => onNavigate('soil-test')}
              className="min-h-[48px] px-6 rounded-full bg-white/12 border border-white/30 text-white font-bold text-sm cursor-pointer"
            >
              Book Soil Test
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[260px]">
          <img
            src="/images/photos/smart-farmer-orchard.jpg"
            alt="Progressive Indian orchard farmer using Nutrifield Smart Farm"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* 5-Step AI Check Graphic */}
      <div className="space-y-4">
        <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0E2A1D]">
          Five-Step Verified AI Crop Check
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {aiSteps.map((s) => {
            const Icon = s.icon
            return (
              <div
                key={s.title}
                className="p-5 rounded-[14px] bg-white border border-[#14532D]/15 shadow-xs space-y-2"
              >
                <span className="w-10 h-10 rounded-[12px] bg-[#EEF5EA] text-[#14532D] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{s.title}</h3>
                <p className="text-xs text-[#0E2A1D]/75 leading-relaxed">{s.desc}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Crop History, Regenerative Agriculture & Trust Promises */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: ShieldCheck,
            title: 'No Invented Advice',
            desc: 'Every recommendation is anchored to your lab test & crop stage—never guaranteed yield claims or unverified pesticide doses.',
          },
          {
            icon: Wifi,
            title: 'Works on Weak Signal',
            desc: 'Lightweight mobile screens with offline form saving so orchard owners in Himalayan valleys never lose data.',
          },
          {
            icon: CheckCircle2,
            title: 'You Control Your Data',
            desc: 'GPS stripped from photos, village-level privacy, one-tap consent withdrawal, and full DPDP Act 2023 compliance.',
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.title}
              className="p-6 rounded-[14px] bg-[#EEF5EA] border border-[#14532D]/12 space-y-2.5"
            >
              <Icon className="w-6 h-6 text-[#1E7A43]" />
              <h3 className="font-heading text-xl font-semibold text-[#0E2A1D]">{card.title}</h3>
              <p className="text-sm text-[#0E2A1D]/80 leading-relaxed">{card.desc}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
