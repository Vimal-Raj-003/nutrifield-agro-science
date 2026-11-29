import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import {
  CROP_CALENDAR,
  DISEASE_LIBRARY,
  FARMER_STORIES,
  GOVT_SCHEMES,
  MANDI_PRICES,
  type Lang,
  type RouteKey,
} from '../data/content'

type TabKey = 'calendar' | 'diseases' | 'schemes' | 'mandi' | 'stories'

export function KnowledgePage({
  lang,
  onNavigate,
}: {
  lang: Lang
  onNavigate: (r: RouteKey) => void
}) {
  const [tab, setTab] = useState<TabKey>('calendar')

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'calendar', label: lang === 'hi' ? 'फसल कैलेंडर' : 'Crop Calendar' },
    { key: 'diseases', label: lang === 'hi' ? 'रोग एवं कीट गाइड' : 'Disease Library' },
    { key: 'schemes', label: lang === 'hi' ? 'सरकारी योजनाएं' : 'Govt Schemes' },
    { key: 'mandi', label: lang === 'hi' ? 'मंडी भाव' : 'Mandi Prices' },
    { key: 'stories', label: lang === 'hi' ? 'किसान कहानियाँ' : 'Farmer Stories' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
          FARMER KNOWLEDGE HUB
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'किसान ज्ञान केंद्र' : 'Crop Calendar, Schemes, Mandi & Stories'}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`min-h-[46px] px-5 rounded-full text-xs sm:text-sm font-bold border cursor-pointer ${
              tab === item.key
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#14532D] border-[#14532D]/20 hover:bg-[#EEF5EA]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'calendar' && (
        <div className="overflow-x-auto rounded-[14px] border border-[#14532D]/15 bg-white shadow-xs">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="bg-[#EEF5EA] text-[#14532D]">
              <tr>
                <th className="p-4 font-bold">Months</th>
                <th className="p-4 font-bold">High-Density Apple</th>
                <th className="p-4 font-bold">Blueberry</th>
                <th className="p-4 font-bold">Persimmon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14532D]/10">
              {CROP_CALENDAR.map((row) => (
                <tr key={row.month}>
                  <td className="p-4 font-bold text-[#14532D] whitespace-nowrap">{row.month}</td>
                  <td className="p-4 text-[#0E2A1D]/85">{row.apple}</td>
                  <td className="p-4 text-[#0E2A1D]/85">{row.blueberry}</td>
                  <td className="p-4 text-[#0E2A1D]/85">{row.persimmon}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'diseases' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {DISEASE_LIBRARY.map((d) => (
            <div
              key={d.name}
              className="p-5 rounded-[14px] bg-white border border-[#14532D]/15 space-y-2.5 shadow-xs"
            >
              <span className="px-2.5 py-0.5 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold">
                {d.crop}
              </span>
              <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">{d.name}</h2>
              <p className="text-sm text-[#0E2A1D]/80">
                <strong>Symptoms:</strong> {d.symptoms}
              </p>
              <p className="text-sm text-[#14532D]">
                <strong>Indicative Guidance:</strong> {d.action}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('ask-ai')}
                className="min-h-[44px] px-4 rounded-full bg-[#F2B705] text-[#0E2A1D] text-xs font-bold cursor-pointer"
              >
                Ask an Agronomist
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'schemes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GOVT_SCHEMES.map((s) => (
            <div
              key={s.name}
              className="p-5 rounded-[14px] bg-white border border-[#14532D]/15 space-y-2.5 shadow-xs"
            >
              <h2 className="font-heading text-xl font-semibold text-[#14532D]">{s.name}</h2>
              <p className="text-sm text-[#0E2A1D]/85">{s.benefit}</p>
              <p className="text-xs text-[#0E2A1D]/70">
                <strong>How to apply:</strong> {s.steps}
              </p>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F7BE8] hover:underline pt-1"
              >
                <span>Official Government Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}

      {tab === 'mandi' && (
        <div className="space-y-3">
          <p className="text-xs text-[#0E2A1D]/65">
            Indicative wholesale reference rates · Last updated: Today (Verify live auction rates at your local APMC mandi).
          </p>
          <div className="overflow-x-auto rounded-[14px] border border-[#14532D]/15 bg-white shadow-xs">
            <table className="w-full text-left text-sm min-w-[540px]">
              <thead className="bg-[#EEF5EA] text-[#14532D]">
                <tr>
                  <th className="p-4 font-bold">Mandi</th>
                  <th className="p-4 font-bold">Crop / Grade</th>
                  <th className="p-4 font-bold">Min Rate</th>
                  <th className="p-4 font-bold">Max Rate</th>
                  <th className="p-4 font-bold">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#14532D]/10">
                {MANDI_PRICES.map((m) => (
                  <tr key={m.mandi}>
                    <td className="p-4 font-semibold text-[#0E2A1D]">{m.mandi}</td>
                    <td className="p-4">{m.crop}</td>
                    <td className="p-4">{m.min}</td>
                    <td className="p-4 font-bold text-[#14532D]">{m.max}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF5EA] text-[#14532D] text-xs font-bold">
                        {m.trend}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'stories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FARMER_STORIES.map((st) => (
            <article
              key={st.id}
              className="p-5 rounded-[14px] bg-white border border-[#14532D]/15 space-y-2.5 shadow-xs"
            >
              <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">{st.farmer}</h2>
              <p className="text-xs font-bold text-[#1E7A43]">
                {st.place} · {st.crop}
              </p>
              <p className="text-xs text-[#0E2A1D]/70">
                <strong>Before:</strong> {st.before}
              </p>
              <p className="text-sm text-[#0E2A1D]/90 leading-relaxed">
                <strong>Result:</strong> {st.change}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
