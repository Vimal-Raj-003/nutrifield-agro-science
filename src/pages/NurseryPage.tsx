import { useState } from 'react'
import { CheckCircle2, Lock, ShieldCheck, Sprout } from 'lucide-react'
import { COPY, NURSERY_PLANTS, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

const NURSERY_CATS = ['All', 'Apple HDP', 'Blueberry', 'Persimmon', 'Rootstocks'] as const

export function NurseryPage({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [cat, setCat] = useState<string>('All')
  const [plantName, setPlantName] = useState(NURSERY_PLANTS[0].name)
  const [farmerName, setFarmerName] = useState('')
  const [phone, setPhone] = useState('')
  const [village, setVillage] = useState('')
  const [quantity, setQuantity] = useState('200')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refId, setRefId] = useState<string | null>(null)

  const list = NURSERY_PLANTS.filter((p) => cat === 'All' || p.category === cat)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<{ enquiry: { id: string } }>('/api/nursery-enquiries', {
        method: 'POST',
        body: JSON.stringify({
          farmerName,
          phone,
          village,
          plantName,
          quantity: Number(quantity) || 100,
          consentPrivacy: consent,
        }),
      })
      setRefId(res.enquiry.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit availability request.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Header Banner */}
      <div className="rounded-[14px] bg-[#14532D] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A3D65C]">
            <Sprout className="w-4 h-4" />
            <span>CERTIFIED HDP NURSERY · EUROPE &amp; NZ GERMPLASM</span>
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-semibold leading-tight">
            {lang === 'hi'
              ? 'वायरस-मुक्त हाई-डेंसिटी सेब, ब्लूबेरी और जापानी फल नर्सरी'
              : 'From Healthy Saplings to Living Soil.'}
          </h1>
          <p className="text-sm sm:text-base text-[#EEF5EA]/90 leading-relaxed">
            Propagated from elite mother blocks inside bio-secure, climate-controlled polyhouses with periodic ELISA/PCR virus indexing, clonal rootstock grafting, and phased outdoor hardening.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[240px]">
          <img
            src="/images/photos/hdp-nursery.jpg"
            alt="Nutrifield Bio-Secure HDP Nursery"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* 4 Core Nursery Quality Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Elite Mother Trees', desc: 'Authenticated national & European/New Zealand germplasm for 100% varietal purity.' },
          { title: 'ELISA / PCR Virus-Free', desc: 'Screened against latent viruses, root-knot nematodes, collar rot & soil pathogens.' },
          { title: 'Clonal Rootstocks', desc: 'M9, MM106 & M7 size-controlling rootstocks grafted for Year 2–3 commercial fruiting.' },
          { title: 'Phased Hardening', desc: 'Outdoor acclimatization before dispatch for zero transplant shock on hill orchards.' },
        ].map((p) => (
          <div key={p.title} className="p-5 rounded-[14px] bg-[#EEF5EA] border border-[#14532D]/12 space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#1E7A43]" />
            <h2 className="font-heading text-lg font-semibold text-[#0E2A1D]">{p.title}</h2>
            <p className="text-xs sm:text-sm text-[#0E2A1D]/75 leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      {/* Filter Chips & Sapling Catalog */}
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {NURSERY_CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-bold border cursor-pointer ${
                cat === c
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-white text-[#14532D] border-[#14532D]/20'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((plant) => (
            <div
              key={plant.id}
              className="rounded-[14px] bg-white border border-[#14532D]/15 overflow-hidden shadow-xs flex flex-col"
            >
              <img src={plant.image} alt={plant.name} className="w-full h-44 object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold">
                    {plant.category}
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-[#0E2A1D]">{plant.name}</h3>
                  <p className="text-xs font-semibold text-[#1E7A43]">{plant.rootstock}</p>
                  <p className="text-xs text-[#0E2A1D]/70">
                    Origin: {plant.origin} · Planting: {plant.plantingTime}
                  </p>
                  <ul className="space-y-1 text-xs text-[#0E2A1D]/80 pt-1">
                    {plant.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A43] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href="#sapling-booking"
                  onClick={() => setPlantName(plant.name)}
                  className="w-full min-h-[46px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] text-sm font-bold inline-flex items-center justify-center"
                >
                  Check availability
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sapling Availability Request Form */}
      <section
        id="sapling-booking"
        className="rounded-[14px] bg-white border border-[#14532D]/18 p-6 sm:p-8 max-w-2xl mx-auto space-y-5 shadow-sm"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
            CONTRACT PROPAGATION &amp; SEASONAL BOOKING
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0E2A1D]">
            Request Certified Sapling Availability
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#14532D] font-semibold bg-[#EEF5EA] px-3.5 py-2.5 rounded-lg">
          <Lock className="w-4 h-4 shrink-0" />
          <span>{t.privacyBadge}</span>
        </div>

        {refId ? (
          <div className="p-6 rounded-[14px] bg-[#14532D] text-white text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-[#A3D65C] mx-auto" />
            <h3 className="font-heading text-2xl font-semibold">Sapling Request Logged</h3>
            <p className="text-sm">Reference ID: <strong className="text-[#F2B705]">{refId}</strong></p>
            <p className="text-xs text-[#EEF5EA]/85">Our nursery desk will confirm stock, rootstock grading &amp; dispatch window.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold mb-1">Select Variety / Rootstock</label>
                <select
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
                >
                  {NURSERY_PLANTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Estimated Saplings Needed</label>
                <input
                  type="number"
                  min={10}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="Farmer / Orchard Owner Name"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
              />
              <input
                type="tel"
                inputMode="numeric"
                required
                placeholder="10-digit Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Village, Tehsil & District (e.g. Kotgarh, Shimla)"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
            />

            <label className="flex items-start gap-2.5 text-xs text-[#0E2A1D]/80 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4"
              />
              <span>I agree that Nutrifield may contact me regarding nursery sapling availability.</span>
            </label>

            {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[50px] rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Submitting...' : 'Request Sapling Availability'}
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
