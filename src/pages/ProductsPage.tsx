import { useState } from 'react'
import { CheckCircle2, Download, Lock, Search, X } from 'lucide-react'
import { COPY, PRODUCTS, type Lang, type ProductItem } from '../data/content'
import { apiJson } from '../lib/api'

const CATEGORIES = [
  'All',
  'Specialty Fertilizer',
  'Bio-Stimulant',
  'Micronutrient',
  'Soil Health',
  'Foliar Nutrition',
  'Orchard Machinery',
] as const

export function ProductsPage({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [category, setCategory] = useState<string>('All')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<ProductItem | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refId, setRefId] = useState<string | null>(null)

  const filtered = PRODUCTS.filter((p) => {
    const matchCat = category === 'All' || p.category === category
    const q = query.trim().toLowerCase()
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.crops.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q)
    return matchCat && matchQ
  })

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected) return
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<{ enquiry: { id: string } }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          kind: selected.category === 'Orchard Machinery' ? 'Orchard Machinery' : 'Product Enquiry',
          name,
          phone,
          location,
          subject: selected.name,
          message: `Interested in ${selected.name} (${selected.pack})`,
          consentPrivacy: consent,
        }),
      })
      setRefId(res.enquiry.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send enquiry. Please retry.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
          SPECIALTY NUTRITION &amp; ORCHARD TOOLS
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'विशेष फसल पोषण व बागवानी उपकरण' : 'Specialty Crop Nutrition & Machinery'}
        </h1>
        <p className="text-sm sm:text-base text-[#0E2A1D]/75">
          Targeted bio-available nutrition matched to lab reports, plus hillside power sprayers and orchard hand tools.
        </p>
      </div>

      {/* Search & Category Filter Chips */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#14532D]/60 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'फसल या उत्पाद खोजें (सेब, ब्लूबेरी, स्प्रेयर)...' : 'Search by crop or product (Apple, Blueberry, Sprayer)...'}
            className="w-full min-h-[48px] pl-11 pr-4 rounded-full bg-white border border-[#14532D]/20 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-white text-[#14532D] border-[#14532D]/20 hover:bg-[#EEF5EA]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[14px] bg-white border border-[#14532D]/15 p-10 text-center space-y-3">
          <p className="font-heading text-xl font-semibold">No matching products found</p>
          <p className="text-sm text-[#0E2A1D]/70">Try clearing filters or ask our agronomist for a custom soil-matched blend.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All')
              setQuery('')
            }}
            className="min-h-[46px] px-6 rounded-full bg-[#14532D] text-white text-sm font-bold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="rounded-[14px] bg-white border border-[#14532D]/15 p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold">
                    {p.category}
                  </span>
                  <span className="text-xs font-semibold text-[#0E2A1D]/60">{p.pack}</span>
                </div>
                <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">{p.name}</h2>
                <p className="text-sm text-[#0E2A1D]/75 leading-relaxed">{p.summary}</p>
                <p className="text-xs font-semibold text-[#1E7A43]">Crops: {p.crops}</p>
                <ul className="space-y-1 text-xs text-[#0E2A1D]/80 pt-1">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A43] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelected(p)
                    setRefId(null)
                    setError(null)
                  }}
                  className="flex-1 min-h-[48px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] text-sm font-bold cursor-pointer"
                >
                  Enquire / Buy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(p)
                    setRefId(null)
                  }}
                  title={`Datasheet (${p.datasheetSize})`}
                  className="min-h-[48px] px-3.5 rounded-full border border-[#14532D]/25 text-[#14532D] hover:bg-[#EEF5EA] inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Detail & Enquiry Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[14px] bg-[#FBFCF8] p-6 space-y-5 shadow-2xl border border-[#14532D]/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#1E7A43] uppercase">{selected.category}</span>
                <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">{selected.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close product enquiry"
                className="w-10 h-10 rounded-full bg-[#EEF5EA] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-[14px] bg-[#EEF5EA] text-sm space-y-1.5">
              <p><strong>Recommended crops:</strong> {selected.crops}</p>
              <p><strong>Pack size:</strong> {selected.pack}</p>
              <p><strong>How to use:</strong> {selected.usage}</p>
              <p className="text-xs text-[#14532D] font-semibold">Datasheet: {selected.datasheetSize}</p>
            </div>

            {refId ? (
              <div className="p-5 rounded-[14px] bg-[#14532D] text-white space-y-2 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#A3D65C] mx-auto" />
                <p className="font-heading text-xl font-semibold">Enquiry Received</p>
                <p className="text-sm">Reference ID: <strong className="text-[#F2B705]">{refId}</strong></p>
                <p className="text-xs text-[#EEF5EA]/80">Our Shimla / Sonipat team will call you during working hours (Mon–Sat, 9 AM–6 PM).</p>
              </div>
            ) : (
              <form onSubmit={submitEnquiry} className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#14532D] font-semibold bg-[#EEF5EA]/70 px-3 py-2 rounded-lg">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>{t.privacyBadge}</span>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[14px] bg-white border border-[#14532D]/25 text-sm"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit Mobile Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[14px] bg-white border border-[#14532D]/25 text-sm"
                />
                <input
                  type="text"
                  placeholder="Village / District (Optional)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[14px] bg-white border border-[#14532D]/25 text-sm"
                />

                <label className="flex items-start gap-2.5 text-xs text-[#0E2A1D]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4"
                  />
                  <span>I consent to Nutrifield contacting me about this product enquiry (never pre-ticked).</span>
                </label>

                {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[50px] rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Sending request...' : 'Request Price & Availability'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
