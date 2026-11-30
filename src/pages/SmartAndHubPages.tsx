import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Camera,
  CheckCircle2,
  CloudSun,
  ExternalLink,
  Landmark,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Store,
  TrendingUp,
  UserCheck,
  Wifi,
} from 'lucide-react'
import {
  CROP_CALENDAR,
  DISEASE_LIBRARY,
  GOVT_SCHEMES,
  MANDI_PRICES,
  type Lang,
} from '../data/content'
import { apiJson } from '../lib/api'

interface WeatherData {
  live: boolean
  source: string
  place: string
  current: { temp: number; humidity: number; wind: number; rainProb: number }
  farmAdvice: string
  daily: Array<{ date: string; max: number; min: number; rainProb: number }>
}

const CARD =
  'group relative rounded-[18px] bg-white border border-[#14532D]/14 shadow-[0_8px_24px_rgba(20,83,45,0.07)] hover:shadow-[0_20px_44px_rgba(20,83,45,0.16)] hover:border-[#1E7A43]/50 transition-all duration-300 overflow-hidden'

/* ========================= SMART FARM PAGE ========================= */
export function SmartFarmView({ lang, onOpenSoil }: { lang: Lang; onOpenSoil: () => void }) {
  const [place, setPlace] = useState('shimla')
  const [weather, setWeather] = useState<WeatherData | null>(null)

  useEffect(() => {
    let active = true
    apiJson<WeatherData>(`/api/weather?place=${encodeURIComponent(place)}`)
      .then((res) => {
        if (active) setWeather(res)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [place])

  const steps = [
    { num: '01', title: 'Capture', desc: 'Take a clear leaf or fruit photo right in your orchard.', icon: Camera },
    { num: '02', title: 'Quality Check', desc: 'Auto-checks lighting and focus before analysis.', icon: CheckCircle2 },
    { num: '03', title: 'Analysis', desc: 'Matches symptoms against verified orchard profiles.', icon: Sparkles },
    { num: '04', title: 'Risk Check', desc: 'Combines live weather & humidity stress alerts.', icon: AlertTriangle },
    { num: '05', title: 'Expert Review', desc: 'Escalates complex cases to a Nutrifield agronomist.', icon: UserCheck },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-[20px] bg-gradient-to-br from-[#14532D] via-[#1A6538] to-[#0E2A1D] text-white p-6 sm:p-8 shadow-lg"
      >
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#A3D65C] text-[11px] font-bold uppercase tracking-[0.16em]">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'hi' ? 'स्मार्ट फार्म एडवाइजरी' : 'NUTRIFIELD SMART FARM'}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold leading-tight">
            {lang === 'hi'
              ? 'लाइव मौसम, फसल जांच और कृषि विशेषज्ञ मार्गदर्शन।'
              : 'Plot-Level Weather, Crop Intelligence & Agronomist Support.'}
          </h1>
          <p className="text-sm text-white/85 leading-relaxed">
            Built for Indian orchards and low-signal hill farms — combining live Open-Meteo forecasts, periodic soil reports, and safe indicative crop guidance.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="rounded-[18px] bg-gradient-to-br from-[#EEF6FF] via-white to-[#F5FAFF] border border-[#2F7BE8]/25 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2F7BE8] to-[#1D5BC0] text-white shadow-md flex items-center justify-center">
              <CloudSun className="w-6 h-6" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2F7BE8]">
                {weather?.live ? 'LIVE WEATHER · OPEN-METEO' : 'WEATHER BASELINE · OPEN-METEO'}
              </p>
              <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">
                {weather ? `${weather.current.temp}°C · ${weather.place}` : 'Loading orchard weather...'}
              </h2>
            </div>
          </div>

          <select
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            aria-label="Select farm location"
            className="min-h-[42px] px-4 rounded-full bg-white border border-[#2F7BE8]/30 text-xs font-bold text-[#0E2A1D] cursor-pointer"
          >
            <option value="shimla">Shimla, HP</option>
            <option value="kotgarh">Kotgarh Apple Belt, HP</option>
            <option value="solan">Solan, HP</option>
            <option value="kullu">Kullu Valley, HP</option>
            <option value="sonipat">Sonipat, Haryana</option>
          </select>
        </div>

        {weather && (
          <>
            <div className="rounded-[12px] bg-white border border-[#2F7BE8]/15 p-3.5 text-xs text-[#0E2A1D]/85 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-[#14532D]">Today on your farm:</strong> {weather.farmAdvice}
              </span>
              <span className="font-semibold text-[#2F7BE8]">
                Humidity {weather.current.humidity}% · Wind {weather.current.wind} km/h
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {weather.daily.slice(0, 7).map((d) => (
                <motion.div
                  key={d.date}
                  whileHover={{ y: -4 }}
                  className="rounded-[12px] bg-white border border-[#2F7BE8]/18 hover:border-[#2F7BE8] p-2.5 text-center space-y-0.5 shadow-xs transition-colors"
                >
                  <p className="text-[10px] font-bold text-[#0E2A1D]/60">{d.date.slice(5) || d.date}</p>
                  <p className="text-sm font-extrabold text-[#0E2A1D]">
                    {d.max}° <span className="text-[#0E2A1D]/50 font-normal">/ {d.min}°</span>
                  </p>
                  <p className="text-[10px] font-semibold text-[#2F7BE8]">Rain {d.rainProb}%</p>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      <div className="space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E7A43]">
            FIVE-STEP SAFE CROP CHECK
          </p>
          <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">
            How Smart Farm Verifies Every Recommendation
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-stretch">
          {steps.map((s, idx) => {
            const Icon = s.icon
            return (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`h-full p-4 space-y-2 ${CARD}`}
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#14532D] to-[#1E7A43] text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-extrabold text-[#1E7A43]">{s.num}</span>
                </div>
                <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{s.title}</h3>
                <p className="text-xs text-[#0E2A1D]/72 leading-relaxed">{s.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {[
          {
            icon: ShieldCheck,
            title: 'No Invented Advice',
            desc: 'All digital guidance is strictly indicative and never prescribes chemical pesticide dosages.',
          },
          {
            icon: CheckCircle2,
            title: 'You Control Your Data',
            desc: 'DPDP Act 2023 compliant: masked phone numbers, opt-in consent, and zero Aadhaar collection.',
          },
          {
            icon: Wifi,
            title: 'Works on Weak Signal',
            desc: 'Lightweight pages engineered for budget Android phones and hilly rural networks.',
          },
        ].map((p) => {
          const Icon = p.icon
          return (
            <motion.div
              key={p.title}
              whileHover={{ y: -5 }}
              className="h-full rounded-[16px] bg-gradient-to-br from-[#EEF5EA] to-white border border-[#14532D]/14 p-5 space-y-2 shadow-xs"
            >
              <Icon className="w-5 h-5 text-[#1E7A43]" />
              <h3 className="font-heading text-base font-semibold text-[#0E2A1D]">{p.title}</h3>
              <p className="text-xs text-[#0E2A1D]/75 leading-relaxed">{p.desc}</p>
            </motion.div>
          )
        })}
      </div>

      <div className="rounded-[16px] bg-gradient-to-r from-[#EEF5EA] via-white to-[#EEF5EA] border border-[#14532D]/15 p-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-semibold text-[#0E2A1D]">
          Want plot-specific nutrition matched to your orchard? Start with a Lab-to-Soil Test.
        </p>
        <button
          type="button"
          onClick={onOpenSoil}
          className="min-h-[44px] px-6 rounded-full bg-gradient-to-r from-[#F2B705] to-[#f8c832] text-[#0E2A1D] text-xs font-extrabold uppercase tracking-[0.1em] cursor-pointer shadow-xs"
        >
          Book Soil Test →
        </button>
      </div>
    </div>
  )
}

/* ========================= FARMER HUB — VIBRANT ANIMATED VISUAL CARDS ========================= */
export function FarmerHubView({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<'calendar' | 'schemes' | 'mandi' | 'diseases'>('calendar')

  const tabs = [
    { key: 'calendar' as const, label: lang === 'hi' ? 'फसल कैलेंडर' : 'Crop Calendar', icon: Calendar },
    { key: 'schemes' as const, label: lang === 'hi' ? 'सरकारी योजनाएं' : 'Govt Schemes', icon: Landmark },
    { key: 'mandi' as const, label: lang === 'hi' ? 'मंडी भाव' : 'Mandi Prices', icon: Store },
    { key: 'diseases' as const, label: lang === 'hi' ? 'रोग पहचान' : 'Disease Library', icon: Stethoscope },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Lush Panoramic Visual Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-[20px] overflow-hidden min-h-[190px] flex items-end p-6 sm:p-8 shadow-lg"
      >
        <img
          src="/images/photos/farmer-hub-fields.jpg"
          alt="Himachal & Haryana Farmland"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2A1D]/92 via-[#14532D]/78 to-[#14532D]/35" />
        <div className="relative z-10 max-w-2xl space-y-1.5 text-white">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A3D65C]">
            {lang === 'hi' ? 'किसान ज्ञान केंद्र' : 'FARMER KNOWLEDGE HUB'}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold">
            {lang === 'hi'
              ? 'कैलेंडर, योजनाएं, मंडी भाव और रोग जानकारी।'
              : 'Seasonal Calendar, Govt Schemes, Mandi Rates & Diagnostics.'}
          </h1>
        </div>
      </motion.div>

      {/* Animated Sliding Pill Tab Bar */}
      <div className="inline-flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#EEF5EA] border border-[#14532D]/12">
        {tabs.map((t) => {
          const Icon = t.icon
          const active = tab === t.key
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`relative inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-[#14532D] hover:bg-white/70'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="farmerHubTab"
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#14532D] to-[#1E7A43] shadow-sm"
                />
              )}
              <Icon className="relative z-10 w-4 h-4" />
              <span className="relative z-10">{t.label}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* 1. CROP CALENDAR — 6 Animated Seasonal Visual Cards */}
        {tab === 'calendar' && (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch"
          >
            {CROP_CALENDAR.map((row, idx) => (
              <motion.div
                key={row.month}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -6 }}
                className={`h-full flex flex-col ${CARD}`}
              >
                {/* Soft Translucent Medium-Green Glassy Header (Light & Airy, Never Heavy Dark) */}
                <div className="px-4 py-3 bg-gradient-to-r from-[#1E7A43]/18 via-[#A3D65C]/24 to-[#EEF5EA]/80 backdrop-blur-md border-b border-[#1E7A43]/20 text-[#14532D] flex items-center justify-between">
                  <span className="font-heading text-lg font-semibold">{row.month}</span>
                  <Calendar className="w-4 h-4 text-[#1E7A43]" />
                </div>
                <div className="p-4 flex-1 space-y-2.5 text-xs">
                  <div className="cal-apple-box p-2.5 rounded-xl bg-[#FEF2F2] border border-[#C0453A]/15">
                    <p className="font-bold text-[#991B1B] text-[10px] uppercase tracking-wider">Apple HDP</p>
                    <p className="text-[#0E2A1D]/85 mt-0.5">{row.apple}</p>
                  </div>
                  <div className="cal-berry-box p-2.5 rounded-xl bg-[#EFF6FF] border border-[#2F7BE8]/15">
                    <p className="font-bold text-[#1E40AF] text-[10px] uppercase tracking-wider">Blueberry</p>
                    <p className="text-[#0E2A1D]/85 mt-0.5">{row.blueberry}</p>
                  </div>
                  <div className="cal-persimmon-box p-2.5 rounded-xl bg-[#FFFBEB] border border-[#C9922E]/20">
                    <p className="font-bold text-[#92400E] text-[10px] uppercase tracking-wider">Persimmon</p>
                    <p className="text-[#0E2A1D]/85 mt-0.5">{row.persimmon}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* 2. GOVT SCHEMES — Animated Gradient Accent Cards */}
        {tab === 'schemes' && (
          <motion.div
            key="schemes"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"
          >
            {GOVT_SCHEMES.map((s, idx) => (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`h-full p-5 flex flex-col justify-between gap-4 ${CARD}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#EEF5EA] text-[#14532D] text-[10px] font-extrabold uppercase tracking-wider">
                      Official Farmer Scheme
                    </span>
                    <Landmark className="w-4 h-4 text-[#1E7A43]" />
                  </div>
                  <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">{s.name}</h2>
                  <p className="text-xs text-[#0E2A1D]/80 leading-relaxed">{s.benefit}</p>
                  <p className="text-xs text-[#1E7A43] font-medium bg-[#EEF5EA]/65 p-3 rounded-xl">
                    <strong>How to apply:</strong> {s.steps}
                  </p>
                </div>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white text-xs font-bold transition-colors self-start"
                >
                  Open Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* 3. MANDI PRICES — Live-Style Market Ticker Cards */}
        {tab === 'mandi' && (
          <motion.div
            key="mandi"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch"
          >
            {MANDI_PRICES.map((m, idx) => (
              <motion.div
                key={`${m.mandi}-${m.crop}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className={`h-full p-5 flex flex-col justify-between gap-4 ${CARD}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E7A43]">
                      {m.mandi}
                    </p>
                    <h2 className="font-heading text-lg font-semibold text-[#0E2A1D] mt-0.5">
                      {m.crop}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold shrink-0">
                    <TrendingUp className="w-3.5 h-3.5 text-[#1E7A43]" /> {m.trend}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#14532D]/10">
                  <div className="p-3 rounded-xl bg-[#FBFCF8] border border-[#14532D]/10">
                    <p className="text-[10px] font-bold uppercase text-[#0E2A1D]/55">Min Rate</p>
                    <p className="font-heading text-lg font-semibold text-[#0E2A1D]">{m.min}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EEF5EA] border border-[#14532D]/15">
                    <p className="text-[10px] font-bold uppercase text-[#1E7A43]">Peak Rate</p>
                    <p className="font-heading text-lg font-semibold text-[#14532D]">{m.max}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* 4. DISEASE LIBRARY — Clean Visual Diagnostic Cards */}
        {tab === 'diseases' && (
          <motion.div
            key="diseases"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <p className="rounded-[12px] bg-[#FFF8E6] border border-[#C9922E]/35 px-4 py-2.5 text-xs text-[#7A5312] font-semibold">
              Advice is indicative. We do not give pesticide doses here. Speak with a Nutrifield agronomist for plot-specific confirmation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              {DISEASE_LIBRARY.map((d, idx) => (
                <motion.div
                  key={d.name}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  whileHover={{ y: -6 }}
                  className={`h-full p-5 flex flex-col justify-between gap-3 ${CARD}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-0.5 rounded-full bg-[#EEF5EA] text-[#14532D] text-[10px] font-extrabold uppercase">
                        {d.crop}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#1E7A43]" />
                    </div>
                    <h2 className="font-heading text-lg font-semibold text-[#0E2A1D]">{d.name}</h2>
                    <p className="text-xs text-[#0E2A1D]/80 leading-relaxed">
                      <strong>Symptoms:</strong> {d.symptoms}
                    </p>
                  </div>
                  <p className="text-xs text-[#14532D] font-medium bg-[#EEF5EA]/70 p-3 rounded-xl">
                    <strong>Safe First Step:</strong> {d.action}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
