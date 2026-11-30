import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CloudSun, Droplets, Leaf, Send, X } from 'lucide-react'
import type { Lang } from '../data/content'
import { apiJson } from '../lib/api'

interface WeatherSnap {
  live: boolean
  place: string
  current: { temp: number; humidity: number; wind: number }
  farmAdvice: string
}

interface AiReply {
  topic: string
  summary: string
  steps: string[]
  disclaimer: string
}

const QUICK_CHIPS = [
  'Blueberry pH care?',
  'Apple M9 rootstock?',
  'Soil carbon test?',
]

// Compact, Neat Floating "Ask AI" Mini-Box on the BOTTOM-LEFT Corner
export function AskAiWidget({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState('shimla')
  const [weather, setWeather] = useState<WeatherSnap | null>(null)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState<AiReply | null>(null)

  useEffect(() => {
    if (!open) return
    let active = true
    apiJson<WeatherSnap>(`/api/weather?place=${encodeURIComponent(place)}`)
      .then((res) => {
        if (active) setWeather(res)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [open, place])

  const sendQuery = async (text: string) => {
    const clean = text.trim()
    if (!clean) return
    setQ(clean)
    setBusy(true)
    try {
      const res = await apiJson<AiReply>('/api/ask-ai', {
        method: 'POST',
        body: JSON.stringify({ question: clean, lang }),
      })
      setReply(res)
    } catch {
      setReply(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed left-3 sm:left-4 bottom-20 lg:bottom-4 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="mb-3 w-[320px] sm:w-[350px] max-w-[calc(100vw-2rem)] rounded-[22px] bg-[#0B1F14]/92 backdrop-blur-2xl border border-white/20 text-white shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/12 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#1E7A43] flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-[#A3D65C]" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white">
                    {lang === 'hi' ? 'न्यूट्रीफील्ड सलाह' : 'Nutrifield Grower Desk'}
                  </p>
                  <p className="text-[10px] text-[#A3D65C]">Live Weather · Orchard Guidance</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close grower desk"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 space-y-3 max-h-[65vh] overflow-y-auto">
              {/* Compact Live Open-Meteo Weather Strip */}
              <div className="p-3 rounded-2xl bg-[#2F7BE8]/18 border border-[#2F7BE8]/35 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <CloudSun className="w-5 h-5 text-[#7DD3FC] shrink-0" />
                  <div>
                    <p className="font-bold text-white">
                      {weather ? `${weather.current.temp}°C` : '--°C'} ·{' '}
                      <span className="text-[#BAE6FD] font-normal">
                        {weather ? `${weather.current.humidity}% RH` : 'Open-Meteo'}
                      </span>
                    </p>
                    <p className="text-[10px] text-white/70 truncate max-w-[140px]">
                      {weather?.place || 'Shimla, HP'}
                    </p>
                  </div>
                </div>
                <select
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  aria-label="Weather location"
                  className="bg-black/40 border border-white/20 rounded-lg px-2 py-1 text-[11px] text-white"
                >
                  <option value="shimla">Shimla</option>
                  <option value="kotgarh">Kotgarh</option>
                  <option value="solan">Solan</option>
                  <option value="sonipat">Sonipat</option>
                </select>
              </div>

              {/* Quick Tap Chips */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendQuery(chip)}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#1E7A43] text-[11px] font-medium text-[#EEF5EA] transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* AI Answer */}
              {reply && (
                <div className="p-3 rounded-2xl bg-white/8 border border-white/12 space-y-1.5 text-xs">
                  <p className="font-bold text-[#A3D65C]">{reply.topic}</p>
                  <p className="text-white/90 leading-relaxed">{reply.summary}</p>
                  <p className="text-[10px] text-[#FDE68A] flex items-start gap-1 pt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{reply.disclaimer}</span>
                  </p>
                </div>
              )}

              {/* Compact Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendQuery(q)
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={lang === 'hi' ? 'फसल या मिट्टी पूछें...' : 'Ask about Apple, Blueberry...'}
                  className="flex-1 min-h-[40px] px-3.5 rounded-full bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-[#A3D65C]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  aria-label="Send question"
                  className="w-10 h-10 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <p className="text-[10px] text-white/45 flex items-center gap-1">
                <Droplets className="w-3 h-3" />
                <span>Weather by Open-Meteo · No pesticide doses</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Neat Compact Bottom-Left Floating Botanical Leaf Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Ask Nutrifield"
        className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[44px] px-3 sm:px-4 rounded-full bg-[#0B2216]/90 hover:bg-[#14532D] backdrop-blur-xl border border-[#A3D65C]/45 text-white text-[11px] sm:text-xs font-bold shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all cursor-pointer"
      >
        <Leaf className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#A3D65C]" />
        <span>{lang === 'hi' ? 'पूछें' : 'Ask'}</span>
      </button>
    </div>
  )
}
