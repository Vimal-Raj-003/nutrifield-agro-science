import { useEffect, useState } from 'react'
import { Download, Lock, LogOut, ShieldCheck, Trash2 } from 'lucide-react'
import { COPY, type Lang } from '../data/content'
import { apiJson } from '../lib/api'

export function AccountPage({
  lang,
  farmerUser,
  onLogin,
  onLogout,
}: {
  lang: Lang
  farmerUser: { name: string; phoneMasked: string; village?: string } | null
  onLogin: (u: { name: string; phoneMasked: string; village?: string }) => void
  onLogout: () => void
}) {
  const t = COPY[lang]
  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [resendTimer, setResendTimer] = useState(0)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (resendTimer <= 0) return
    const id = window.setTimeout(() => setResendTimer((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [resendTimer])

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<{ message: string; demoHint: string }>('/api/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      })
      setOtpSent(true)
      setResendTimer(30)
      setMsg(`${res.message} (${res.demoHint})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.')
    } finally {
      setBusy(false)
    }
  }

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<{ farmer: { name: string; phoneMasked: string; village: string } }>(
        '/api/auth/otp/verify',
        {
          method: 'POST',
          body: JSON.stringify({ phone, code: otpDigits.join('') }),
        },
      )
      onLogin(res.farmer)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.')
    } finally {
      setBusy(false)
    }
  }

  const downloadData = () => {
    const blob = new Blob([JSON.stringify({ farmerUser, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nutrifield-my-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (farmerUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="rounded-[14px] bg-[#14532D] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase text-[#A3D65C]">FARMER DASHBOARD</p>
            <h1 className="font-heading text-3xl font-semibold">{farmerUser.name}</h1>
            <p className="text-sm text-[#EEF5EA]/85">
              {farmerUser.phoneMasked} · {farmerUser.village || 'Shimla, Himachal Pradesh'}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[46px] px-5 rounded-full bg-white/15 border border-white/30 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
          </button>
        </div>

        <div className="rounded-[14px] bg-white border border-[#14532D]/15 p-6 space-y-4">
          <h2 className="font-heading text-2xl font-semibold text-[#0E2A1D]">
            Privacy &amp; Consent Centre (DPDP Act 2023)
          </h2>
          <p className="text-xs text-[#0E2A1D]/70">
            Exact GPS coordinates are never stored—only your village/district name is used for weather and soil advisory.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={downloadData}
              className="min-h-[46px] px-5 rounded-full bg-[#EEF5EA] text-[#14532D] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download my data</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[46px] px-5 rounded-full border border-[#C0453A] text-[#C0453A] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete my account</span>
            </button>
          </div>
          {confirmDelete && (
            <div className="p-4 rounded-[14px] bg-[#FEF2F2] border border-[#C0453A]/40 space-y-2 text-xs text-[#7F1D1D]">
              <p className="font-bold">Confirm Account Deletion?</p>
              <p>This will sign you out and remove your local session data immediately.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false)
                    onLogout()
                  }}
                  className="px-4 py-2 rounded-full bg-[#C0453A] text-white font-bold cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2 rounded-full bg-white border border-[#14532D]/20 text-[#0E2A1D] font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-[14px] bg-white border border-[#14532D]/18 p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
            FARMER LOGIN · OTP
          </p>
          <h1 className="font-heading text-3xl font-semibold text-[#0E2A1D]">
            {lang === 'hi' ? 'किसान लॉग इन' : 'Sign in with Mobile OTP'}
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#14532D] font-semibold bg-[#EEF5EA] px-3.5 py-2.5 rounded-lg">
          <Lock className="w-4 h-4 shrink-0" />
          <span>{t.privacyBadge}</span>
        </div>

        {!otpSent ? (
          <form onSubmit={requestOtp} className="space-y-4">
            <input
              type="tel"
              inputMode="numeric"
              required
              placeholder="10-digit Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[50px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-base"
            />
            {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[50px] rounded-full bg-[#F2B705] text-[#0E2A1D] font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Sending code...' : 'Send 6-Digit OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-4">
            {msg && <p className="text-xs font-semibold text-[#14532D] bg-[#EEF5EA] p-3 rounded-lg">{msg}</p>}
            <div className="grid grid-cols-6 gap-2">
              {otpDigits.map((d, i) => (
                <input
                  key={i}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  aria-label={`OTP digit ${i + 1}`}
                  onChange={(e) => {
                    const next = [...otpDigits]
                    next[i] = e.target.value.replace(/\D/g, '')
                    setOtpDigits(next)
                  }}
                  className="h-12 text-center text-lg font-bold rounded-[12px] bg-[#FBFCF8] border-2 border-[#14532D]/30"
                />
              ))}
            </div>
            {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[50px] rounded-full bg-[#14532D] text-white font-bold text-sm cursor-pointer"
            >
              {busy ? 'Verifying...' : 'Verify & Sign In'}
            </button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="text-[#14532D] underline cursor-pointer"
              >
                This is not me
              </button>
              <span className="text-[#0E2A1D]/65">
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Ready to resend'}
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export function PrivacyPage({ lang }: { lang: Lang }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
        <ShieldCheck className="w-4 h-4" />
        <span>DPDP ACT 2023 · TRUST &amp; GOVERNANCE</span>
      </div>
      <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-[#0E2A1D]">
        {lang === 'hi' ? 'गोपनीयता नीति और किसान डेटा सुरक्षा' : 'Privacy Policy, Terms & Grievance Desk'}
      </h1>
      <div className="rounded-[14px] bg-white border border-[#14532D]/15 p-6 sm:p-8 space-y-4 text-sm text-[#0E2A1D]/85 leading-relaxed">
        <p>
          <strong>1. Minimum Data Collection:</strong> Nutrifield Agro Science Private Limited collects only your name, mobile number, and village/district when you book a soil test, nursery enquiry, or agronomy call. We <strong>never</strong> ask for Aadhaar, bank account, or card details.
        </p>
        <p>
          <strong>2. Clear Consent &amp; Withdrawal:</strong> Every consent box is unchecked by default. You may withdraw consent, download your personal data, or delete your account anytime from the Farmer Account Privacy Centre.
        </p>
        <p>
          <strong>3. Indicative Advisory &amp; Weather:</strong> Crop advice is indicative and never includes pesticide dosages. Weather forecasts are provided by Open-Meteo.
        </p>
        <p>
          <strong>4. Grievance Officer (India DPDP Act 2023):</strong> Grievance Officer, Nutrifield Agro Science Pvt. Ltd., Sonipat, Haryana · Email: grievance@nutrifieldagro.in (Response within 7 working days).
        </p>
      </div>
    </div>
  )
}

export function AdminConsolePage() {
  const [pin, setPin] = useState('2026')
  const [data, setData] = useState<{
    role: string
    counts: { soilTests: number; nurseryRequests: number; enquiries: number }
    soilTests: Array<{ id: string; farmerName: string; phoneMasked: string; village: string; crop: string; status: string }>
    nurseryRequests: Array<{ id: string; farmerName: string; phoneMasked: string; plantName: string; quantity: number; status: string }>
    enquiries: Array<{ id: string; kind: string; name: string; phoneMasked: string; subject: string; status: string }>
    auditLog: Array<{ id: string; action: string; actor: string; at: string }>
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const loadAdmin = async (usePin: string) => {
    setError(null)
    setBusy(true)
    try {
      const res = await apiJson<NonNullable<typeof data>>('/api/admin/overview', {
        headers: { 'x-admin-pin': usePin },
      })
      setData(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock Admin Console.')
    } finally {
      setBusy(false)
    }
  }

  const updateStatus = async (type: string, id: string, status: string) => {
    await apiJson(`/api/admin/records/${type}/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-pin': pin },
      body: JSON.stringify({ status }),
    })
    loadAdmin(pin)
  }

  if (!data) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-[14px] bg-white border border-[#14532D]/20 p-6 space-y-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
            NUTRIFIELD OPERATIONS DESK
          </p>
          <h1 className="font-heading text-3xl font-semibold text-[#0E2A1D]">Admin Console</h1>
          <p className="text-xs text-[#0E2A1D]/70">Enter Admin PIN (default demo PIN: <strong>2026</strong>).</p>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#FBFCF8] border border-[#14532D]/25 text-sm"
          />
          {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}
          <button
            type="button"
            disabled={busy}
            onClick={() => loadAdmin(pin)}
            className="w-full min-h-[50px] rounded-full bg-[#14532D] text-white font-bold text-sm cursor-pointer"
          >
            {busy ? 'Loading...' : 'Open Admin Console'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#EEF5EA] text-[#14532D] text-xs font-bold">
            ROLE: {data.role}
          </span>
          <h1 className="font-heading text-3xl font-semibold text-[#0E2A1D] mt-2">
            Nutrifield Operations &amp; Audit Console
          </h1>
        </div>
        <button
          type="button"
          onClick={() => loadAdmin(pin)}
          className="min-h-[44px] px-5 rounded-full bg-[#14532D] text-white text-xs font-bold cursor-pointer"
        >
          Refresh Live Data
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-[14px] bg-white border border-[#14532D]/15">
          <p className="text-xs font-bold text-[#0E2A1D]/60">SOIL &amp; LEAF TESTS</p>
          <p className="font-heading text-3xl font-semibold text-[#14532D]">{data.counts.soilTests}</p>
        </div>
        <div className="p-5 rounded-[14px] bg-white border border-[#14532D]/15">
          <p className="text-xs font-bold text-[#0E2A1D]/60">NURSERY SAPLING REQUESTS</p>
          <p className="font-heading text-3xl font-semibold text-[#14532D]">{data.counts.nurseryRequests}</p>
        </div>
        <div className="p-5 rounded-[14px] bg-white border border-[#14532D]/15">
          <p className="text-xs font-bold text-[#0E2A1D]/60">PRODUCT &amp; DEALER ENQUIRIES</p>
          <p className="font-heading text-3xl font-semibold text-[#14532D]">{data.counts.enquiries}</p>
        </div>
      </div>

      <div className="rounded-[14px] bg-white border border-[#14532D]/15 p-5 space-y-3 overflow-x-auto">
        <h2 className="font-heading text-xl font-semibold">Soil Test Bookings (Masked Phones)</h2>
        <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
          <thead className="bg-[#EEF5EA] text-[#14532D]">
            <tr>
              <th className="p-3">Ref ID</th>
              <th className="p-3">Farmer</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Village</th>
              <th className="p-3">Crop</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#14532D]/10">
            {data.soilTests.map((s) => (
              <tr key={s.id}>
                <td className="p-3 font-bold text-[#14532D]">{s.id}</td>
                <td className="p-3">{s.farmerName}</td>
                <td className="p-3">{s.phoneMasked}</td>
                <td className="p-3">{s.village}</td>
                <td className="p-3">{s.crop}</td>
                <td className="p-3">
                  <select
                    value={s.status}
                    onChange={(e) => updateStatus('soilTests', s.id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-[#14532D]/25 bg-[#FBFCF8] text-xs font-semibold"
                  >
                    <option>Booked</option>
                    <option>Sample Collected</option>
                    <option>Lab Testing</option>
                    <option>Report Ready</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-[14px] bg-white border border-[#14532D]/15 p-5 space-y-2">
        <h2 className="font-heading text-xl font-semibold">Recent Audit Log</h2>
        <ul className="space-y-1.5 text-xs text-[#0E2A1D]/80">
          {data.auditLog.map((a) => (
            <li key={a.id} className="flex justify-between gap-2 border-b border-[#14532D]/8 pb-1.5">
              <span>{a.action} ({a.actor})</span>
              <span className="text-[#0E2A1D]/55 shrink-0">{new Date(a.at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
