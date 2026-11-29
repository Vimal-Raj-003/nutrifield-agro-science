import { useState } from 'react'
import { CheckCircle2, ChevronDown, Clock, Lock, Mail, MapPin, Phone } from 'lucide-react'
import { COPY, FAQS, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

export function AboutPage({ lang }: { lang: Lang }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
            ABOUT NUTRIFIELD AGRO SCIENCE PVT. LTD.
          </p>
          <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
            {lang === 'hi'
              ? 'हिमाचल और हरियाणा के किसानों के लिए वैज्ञानिक बागवानी'
              : 'Scientific Horticulture Built for Indian Orchard Growers.'}
          </h1>
          <p className="text-sm sm:text-base text-[#0E2A1D]/80 leading-relaxed">
            Headquartered in Sonipat, Haryana with our orchard innovation focus in Shimla, Himachal Pradesh, Nutrifield Agro Science unites Soil &amp; Leaf Testing, certified virus-free HDP nurseries, specialty crop nutrition, orchard tools, and AI Smart Farm advisory.
          </p>
        </div>
        <div className="lg:col-span-5">
          <img
            src="/images/photos/soil-testing-lab.jpg"
            alt="Nutrifield Soil and Leaf Testing Lab"
            className="w-full h-64 sm:h-72 object-cover rounded-[14px] shadow-md"
          />
        </div>
      </div>

      {/* Lab & Quality Standards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { title: 'Soil & Leaf Lab R&D', desc: 'Batch-verified NPK, Soil Organic Carbon (SOC), pH, EC & trace mineral screening.' },
          { title: 'Certified Nursery Standards', desc: 'ELISA/PCR virus indexing, biometric caliper grading & zero-shock outdoor hardening.' },
          { title: 'Regenerative Topsoil Promise', desc: 'Organic-first nutrition designed to build living soil biology season after season.' },
        ].map((item) => (
          <div key={item.title} className="p-6 rounded-[14px] bg-[#EEF5EA] border border-[#14532D]/12 space-y-2">
            <h2 className="font-heading text-xl font-semibold text-[#14532D]">{item.title}</h2>
            <p className="text-sm text-[#0E2A1D]/80 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Bilingual FAQ Accordion */}
      <div className="space-y-4 max-w-3xl">
        <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((f, idx) => {
            const isOpen = openFaq === idx
            return (
              <div
                key={f.qEn}
                className="rounded-[14px] bg-white border border-[#14532D]/15 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center justify-between gap-3 font-semibold text-sm sm:text-base text-[#0E2A1D] cursor-pointer"
                >
                  <span>{lang === 'hi' ? f.qHi : f.qEn}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#14532D] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#0E2A1D]/80 leading-relaxed border-t border-[#14532D]/10 pt-3">
                    {lang === 'hi' ? f.aHi : f.aEn}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function ContactPage({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [kind, setKind] = useState('Agronomist Advice')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refId, setRefId] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<{ enquiry: { id: string } }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          kind,
          name,
          phone,
          location,
          subject: kind,
          message,
          consentPrivacy: consent,
        }),
      })
      setRefId(res.enquiry.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
          CONTACT &amp; DEALER DESK
        </p>
        <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
          {lang === 'hi' ? 'हमसे संपर्क करें' : 'Speak With Our Agronomy Team'}
        </h1>

        <div className="space-y-3 text-sm text-[#0E2A1D]/85">
          <div className="p-4 rounded-[14px] bg-[#EEF5EA] flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#14532D]">Shimla Orchard Hub &amp; Sonipat Office</p>
              <p>Shimla, Himachal Pradesh · Sonipat, Haryana (India)</p>
            </div>
          </div>
          <div className="p-4 rounded-[14px] bg-white border border-[#14532D]/15 flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#14532D]" />
            <span>Helpline: +91 98XXX XXXXX (Placeholder)</span>
          </div>
          <div className="p-4 rounded-[14px] bg-white border border-[#14532D]/15 flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#14532D]" />
            <span>care@nutrifieldagro.in</span>
          </div>
          <div className="p-4 rounded-[14px] bg-white border border-[#14532D]/15 flex items-center gap-3">
            <Clock className="w-5 h-5 text-[#14532D]" />
            <span>Mon – Sat, 9:00 AM to 6:00 PM IST</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-[14px] bg-white border border-[#14532D]/18 p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">
          Send a Message / Become a Dealer
        </h2>

        <div className="flex items-center gap-2 text-xs text-[#14532D] font-semibold bg-[#EEF5EA] px-3.5 py-2.5 rounded-lg">
          <Lock className="w-4 h-4 shrink-0" />
          <span>{t.privacyBadge}</span>
        </div>

        {refId ? (
          <div className="p-6 rounded-[14px] bg-[#14532D] text-white text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-[#A3D65C] mx-auto" />
            <h3 className="font-heading text-2xl font-semibold">Message Received</h3>
            <p className="text-sm">Reference ID: <strong className="text-[#F2B705]">{refId}</strong></p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="w-full min-h-[48px] px-3.5 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm font-medium"
            >
              <option>Agronomist Advice</option>
              <option>Become a Dealer / Distributor</option>
              <option>Commercial HDP Orchard Contract</option>
              <option>Careers / Partnerships</option>
            </select>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              placeholder="Village / District / State (Optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
            />
            <textarea
              rows={4}
              placeholder="Tell us about your crop, orchard size, or enquiry..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
            />

            <label className="flex items-start gap-2.5 text-xs text-[#0E2A1D]/80 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4"
              />
              <span>I consent to Nutrifield responding to my enquiry. No Aadhaar or bank details requested.</span>
            </label>

            {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[50px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
