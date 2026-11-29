import { useState } from 'react'
import { CheckCircle2, FlaskConical, Lock } from 'lucide-react'
import { COPY, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

function rateMetric(val: number, low: number, high: number) {
  if (val < low) return { label: 'Low', color: 'bg-[#C0453A] text-white' }
  if (val > high) return { label: 'High', color: 'bg-[#C9922E] text-white' }
  return { label: 'Optimal / Medium', color: 'bg-[#1E7A43] text-white' }
}

export function SoilTestPage({ lang }: { lang: Lang }) {
  const t = COPY[lang]

  // Interactive Soil Report Calculator state
  const [ph, setPh] = useState(6.2)
  const [soc, setSoc] = useState(0.55)
  const [nitrogen, setNitrogen] = useState(240)
  const [boron, setBoron] = useState(0.42)

  // Booking form state
  const [farmerName, setFarmerName] = useState('')
  const [phone, setPhone] = useState('')
  const [village, setVillage] = useState('')
  const [crop, setCrop] = useState('High-Density Apple (M9/MM106)')
  const [testType, setTestType] = useState('Complete Soil + Organic Carbon + Leaf Analysis')
  const [acres, setAcres] = useState('3')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookingId, setBookingId] = useState<string | null>(null)

  const phBadge = rateMetric(ph, 5.5, 7.2)
  const socBadge = rateMetric(soc, 0.5, 1.5)
  const nBadge = rateMetric(nitrogen, 280, 560)
  const bBadge = rateMetric(boron, 0.5, 1.5)

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<{ booking: { id: string } }>('/api/soil-tests', {
        method: 'POST',
        body: JSON.stringify({
          farmerName,
          phone,
          village,
          crop,
          testType,
          acres: Number(acres) || 1,
          consentPrivacy: consent,
        }),
      })
      setBookingId(res.booking.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book soil test. Please retry.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
          LAB-TO-SOIL REPORT ANALYSIS
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'मिट्टी और पत्ती प्रयोगशाला जांच' : 'Test Your Soil & Plant Leaves'}
        </h1>
        <p className="text-sm sm:text-base text-[#0E2A1D]/75">
          {lang === 'hi'
            ? '4 आसान चरणों में अपनी मिट्टी का pH, ऑर्गेनिक कार्बन (SOC), NPK और सूक्ष्म पोषक तत्व जांचें।'
            : 'Four simple steps to measure pH, Soil Organic Carbon (SOC), NPK, and trace minerals—turning lab numbers into clear, organic-first field actions.'}
        </p>
      </div>

      {/* 4 Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { step: '1. Book', desc: 'Choose Soil, Organic Carbon, or Leaf Tissue test online or on WhatsApp.' },
          { step: '2. Collect Sample', desc: 'Take 4–6 clean V-cut root-zone soil scoops in a dry labeled bag.' },
          { step: '3. Lab Analysis', desc: 'Our scientists test pH, EC, SOC, NPK & micronutrients (Zn, B, Fe, Mg).' },
          { step: '4. Field Action Plan', desc: 'Get colour-coded Low / Medium / High results & balanced nutrition steps.' },
        ].map((s) => (
          <div key={s.step} className="p-5 rounded-[14px] bg-[#EEF5EA] border border-[#14532D]/12 space-y-1.5">
            <p className="font-heading text-lg font-semibold text-[#14532D]">{s.step}</p>
            <p className="text-xs sm:text-sm text-[#0E2A1D]/75">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* Interactive "Understand Your Soil Report" Calculator + Booking Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 rounded-[14px] bg-white border border-[#14532D]/18 p-6 space-y-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="w-6 h-6 text-[#1E7A43]" />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">
                {lang === 'hi' ? 'मिट्टी रिपोर्ट कैलकुलेटर' : 'Understand Your Soil Report'}
              </h2>
              <p className="text-xs text-[#0E2A1D]/65">Adjust values from any soil card to see indicative Low / Medium / High status.</p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            {[
              { label: 'Soil pH', val: ph, min: 4.0, max: 8.8, step: 0.1, set: setPh, unit: 'pH', badge: phBadge },
              { label: 'Soil Organic Carbon (SOC)', val: soc, min: 0.1, max: 2.0, step: 0.05, set: setSoc, unit: '%', badge: socBadge },
              { label: 'Available Nitrogen (N)', val: nitrogen, min: 100, max: 650, step: 10, set: setNitrogen, unit: 'kg/ha', badge: nBadge },
              { label: 'Available Boron (B)', val: boron, min: 0.1, max: 2.0, step: 0.05, set: setBoron, unit: 'ppm', badge: bBadge },
            ].map((row) => (
              <div key={row.label} className="p-3.5 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/12 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0E2A1D]">
                    {row.label}: <span className="text-[#14532D]">{row.val} {row.unit}</span>
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${row.badge.color}`}>
                    {row.badge.label}
                  </span>
                </div>
                <input
                  type="range"
                  min={row.min}
                  max={row.max}
                  step={row.step}
                  value={row.val}
                  onChange={(e) => row.set(Number(e.target.value))}
                  className="w-full accent-[#14532D]"
                />
              </div>
            ))}
          </div>

          <p className="text-xs text-[#0E2A1D]/70 bg-[#EEF5EA] p-3 rounded-lg">
            <strong>Indicative Note:</strong> For Blueberry plots, ideal pH is 4.5–5.2; for High-Density Apple orchards, ideal pH is 6.0–6.8. Book a full Nutrifield lab test for plot-specific recommendations.
          </p>
        </div>

        {/* Soil Test Booking Form */}
        <div className="lg:col-span-6 rounded-[14px] bg-white border border-[#14532D]/18 p-6 space-y-5 shadow-xs">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">
              {lang === 'hi' ? 'मिट्टी जांच बुक करें' : 'Book Soil & Leaf Lab Test'}
            </h2>
            <p className="text-xs text-[#0E2A1D]/65">Instant reference number · No Aadhaar or bank details required.</p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#14532D] font-semibold bg-[#EEF5EA] px-3.5 py-2.5 rounded-lg">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{t.privacyBadge}</span>
          </div>

          {bookingId ? (
            <div className="p-6 rounded-[14px] bg-[#14532D] text-white text-center space-y-2">
              <CheckCircle2 className="w-9 h-9 text-[#A3D65C] mx-auto" />
              <h3 className="font-heading text-2xl font-semibold">Soil Test Booked!</h3>
              <p className="text-sm">Booking Reference: <strong className="text-[#F2B705]">{bookingId}</strong></p>
              <p className="text-xs text-[#EEF5EA]/85">Our lab team will confirm sample collection or courier drop-off instructions.</p>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Farmer Name"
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
              <input
                type="text"
                required
                placeholder="Village & District (e.g. Kotgarh, Shimla)"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
                >
                  <option>High-Density Apple (M9/MM106)</option>
                  <option>Blueberry Polyhouse</option>
                  <option>Persimmon Orchard</option>
                  <option>Wheat / Paddy / Vegetables</option>
                </select>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  placeholder="Area (Acres)"
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
                />
              </div>

              <select
                value={testType}
                onChange={(e) => setTestType(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
              >
                <option>Complete Soil + Organic Carbon + Leaf Analysis</option>
                <option>Soil pH + EC + NPK + Micronutrients</option>
                <option>Blueberry Substrate &amp; Irrigation Water Test</option>
              </select>

              <label className="flex items-start gap-2.5 text-xs text-[#0E2A1D]/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4"
                />
                <span>I consent to Nutrifield using my phone &amp; village name to coordinate this soil test.</span>
              </label>

              {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[50px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Booking test...' : 'Book soil test'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
