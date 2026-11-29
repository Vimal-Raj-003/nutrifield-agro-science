import { useEffect, useState } from 'react'
import { AlertTriangle, Bot, CloudSun, Droplets, Mic, Send, Wind } from 'lucide-react'
import type { Lang, RouteKey } from '../data/content'
import { apiJson } from '../lib/api'

interface WeatherResponse {
  live: boolean
  source: string
  updatedAt: string
  place: string
  current: { temp: number; humidity: number; wind: number; rainProb: number }
  farmAdvice: string
  daily: Array<{ date: string; max: number; min: number; rainProb: number }>
}

interface AiResponse {
  topic: string
  summary: string
  steps: string[]
  disclaimer: string
}

const EXAMPLE_QUESTIONS = [
  'How do I maintain pH for Blueberry polyhouse?',
  'Best Calcium & Boron timing for High-Density Apple?',
  'How to check Soil Organic Carbon before planting?',
  'Which clonal rootstock suits Shimla orchards?',
]

export function AskAiWeatherPage({
  lang,
  onNavigate,
}: {
  lang: Lang
  onNavigate: (r: RouteKey) => void
}) {
  const [place, setPlace] = useState('shimla')
  const [weather, setWeather] = useState<WeatherResponse | null>(null)
  const [loadingWeather, setLoadingWeather] = useState(true)

  const [question, setQuestion] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [answer, setAnswer] = useState<AiResponse | null>(null)

  useEffect(() => {
    let active = true
    setLoadingWeather(true)
    apiJson<WeatherResponse>(`/api/weather?place=${encodeURIComponent(place)}`)
      .then((res) => {
        if (active) setWeather(res)
      })
      .catch(() => {
        if (active) setWeather(null)
      })
      .finally(() => {
        if (active) setLoadingWeather(false)
      })
    return () => {
      active = false
    }
  }, [place])

  const askQuestion = async (qText: string) => {
    const trimmed = qText.trim()
    if (!trimmed) return
    setQuestion(trimmed)
    setAiError(null)
    setAiBusy(true)
    try {
      const res = await apiJson<AiResponse>('/api/ask-ai', {
        method: 'POST',
        body: JSON.stringify({ question: trimmed, lang }),
      })
      setAnswer(res)
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to fetch advice right now.')
    } finally {
      setAiBusy(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2F7BE8]">
          ASK AI &amp; LIVE FARM WEATHER
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'एआई फसल सलाह और लाइव मौसम' : 'Ask AI & Check Your Orchard Weather'}
        </h1>
      </div>

      {/* Mandatory Safety Notice */}
      <div className="rounded-[14px] bg-[#FEF7E6] border border-[#C9922E]/40 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#6B4B0D]">
        <AlertTriangle className="w-5 h-5 text-[#C9922E] shrink-0 mt-0.5" />
        <p>
          <strong>Important Notice:</strong> Advice is indicative. We do not give pesticide doses here. Always confirm plot-specific inputs with a Nutrifield agronomist.
        </p>
      </div>

      {/* Ask AI Box */}
      <div className="rounded-[14px] bg-white border border-[#14532D]/18 p-5 sm:p-7 space-y-5 shadow-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            askQuestion(question)
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Bot className="w-5 h-5 text-[#14532D] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'अपनी फसल, मिट्टी या नर्सरी के बारे में पूछें...'
                  : 'Ask about Apple, Blueberry, Persimmon, soil pH or saplings...'
              }
              className="w-full min-h-[52px] pl-12 pr-12 rounded-full bg-[#FBFCF8] border-2 border-[#14532D]/25 text-sm sm:text-base"
            />
            <button
              type="button"
              onClick={() => askQuestion('Best Calcium & Boron timing for High-Density Apple?')}
              aria-label="Voice sample query"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#EEF5EA] text-[#14532D] flex items-center justify-center cursor-pointer"
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
          <button
            type="submit"
            disabled={aiBusy}
            className="min-h-[52px] px-7 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{aiBusy ? 'Checking...' : 'Ask AI'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {EXAMPLE_QUESTIONS.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => askQuestion(ex)}
              className="px-3.5 py-2 rounded-full bg-[#EEF5EA] hover:bg-[#14532D] hover:text-white text-xs font-semibold text-[#14532D] transition-colors cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>

        {aiError && <p className="text-sm font-semibold text-[#C0453A]">{aiError}</p>}

        {answer && (
          <div className="p-5 rounded-[14px] bg-[#EEF5EA] border border-[#14532D]/18 space-y-3">
            <h2 className="font-heading text-xl font-semibold text-[#14532D]">{answer.topic}</h2>
            <p className="text-sm text-[#0E2A1D]/90 leading-relaxed">{answer.summary}</p>
            <ul className="space-y-1.5 text-sm text-[#0E2A1D]/85 list-disc pl-5">
              {answer.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="text-xs text-[#6B4B0D] font-medium pt-1">{answer.disclaimer}</p>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[44px] px-5 rounded-full bg-[#14532D] text-white text-xs font-bold cursor-pointer"
            >
              Talk to an Agronomist
            </button>
          </div>
        )}
      </div>

      {/* Live Weather (Open-Meteo) */}
      <div className="rounded-[14px] bg-white border border-[#2F7BE8]/25 p-5 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CloudSun className="w-7 h-7 text-[#2F7BE8]" />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">
                Farm Weather &amp; 7-Day Strip
              </h2>
              <p className="text-xs text-[#0E2A1D]/65">
                Weather data by Open-Meteo · {weather?.live ? 'Live' : 'Last updated fallback'}
              </p>
            </div>
          </div>

          <select
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            aria-label="Choose orchard location"
            className="min-h-[48px] px-4 rounded-full bg-[#EEF5EA] border border-[#14532D]/20 text-sm font-bold text-[#14532D]"
          >
            <option value="shimla">Shimla, Himachal Pradesh</option>
            <option value="kotgarh">Kotgarh Apple Belt, HP</option>
            <option value="solan">Solan, Himachal Pradesh</option>
            <option value="kullu">Kullu Valley, HP</option>
            <option value="sonipat">Sonipat, Haryana</option>
          </select>
        </div>

        {loadingWeather ? (
          <div className="h-32 rounded-[14px] bg-[#EEF5EA] animate-pulse" />
        ) : weather ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 p-5 rounded-[14px] bg-[#2F7BE8]/10 border border-[#2F7BE8]/20 space-y-2">
                <p className="text-xs font-bold uppercase text-[#2F7BE8]">{weather.place}</p>
                <p className="font-heading text-4xl font-semibold text-[#0E2A1D]">
                  {weather.current.temp}°C
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#0E2A1D]/75">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="w-4 h-4 text-[#2F7BE8]" />
                    Humidity {weather.current.humidity}%
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Wind className="w-4 h-4 text-[#2F7BE8]" />
                    Wind {weather.current.wind} km/h
                  </span>
                </div>
              </div>

              <div className="md:col-span-7 p-5 rounded-[14px] bg-[#EEF5EA] space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1E7A43]">
                  TODAY ON YOUR FARM
                </p>
                <p className="text-sm sm:text-base font-medium text-[#0E2A1D] leading-relaxed">
                  {weather.farmAdvice}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {weather.daily.map((d) => (
                <div
                  key={d.date}
                  className="p-3 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/12 text-center space-y-1"
                >
                  <p className="text-[11px] font-bold text-[#0E2A1D]/65">{d.date.slice(5) || d.date}</p>
                  <p className="text-sm font-bold text-[#0E2A1D]">
                    {d.max}° / {d.min}°
                  </p>
                  <p className="text-[11px] font-semibold text-[#2F7BE8]">Rain {d.rainProb}%</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-[#C0453A]">Weather service temporarily unavailable.</p>
        )}
      </div>
    </div>
  )
}
