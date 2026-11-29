import { useState } from 'react'
import {
  BarChart3,
  Download,
  IndianRupee,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { apiJson } from '../lib/api'

interface CatalogRow {
  id: string
  name: string
  category: string
  unitPrice: number
  unitCost: number
  stock: number
  unitsSold: number
}

interface OrderRow {
  id: string
  customerName: string
  phoneMasked: string
  location: string
  itemsSummary: string
  category: string
  quantity: number
  revenue: number
  cost: number
  profit: number
  status: string
  createdAt: string
}

interface OverviewPayload {
  role: string
  email: string
  analytics: {
    totalOrders: number
    totalUnitsSold: number
    orderRevenue: number
    orderProfit: number
    grossRevenue: number
    totalCost: number
    netProfit: number
    profitMarginPct: number
    byCategory: Record<string, { revenue: number; profit: number; units: number }>
  }
  catalog: CatalogRow[]
  orders: OrderRow[]
  counts: { orders: number; soilTests: number; nurseryRequests: number; enquiries: number }
  soilTests: Array<{
    id: string
    farmerName: string
    phoneMasked: string
    village: string
    crop: string
    status: string
  }>
  enquiries: Array<{
    id: string
    kind: string
    name: string
    phoneMasked: string
    subject: string
    status: string
  }>
  auditLog: Array<{ id: string; action: string; actor: string; at: string }>
}

export function SuperAdminPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [data, setData] = useState<OverviewPayload | null>(null)
  const [tab, setTab] = useState<'overview' | 'orders' | 'inventory' | 'soil'>('overview')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Quick Direct Sale form state
  const [saleBuyer, setSaleBuyer] = useState('')
  const [saleLocation, setSaleLocation] = useState('Shimla, HP')
  const [saleProductId, setSaleProductId] = useState('bb-essence-250')
  const [saleQty, setSaleQty] = useState(5)
  const [saleSaved, setSaleSaved] = useState<string | null>(null)

  // Inline catalog edits
  const [drafts, setDrafts] = useState<Record<string, { unitPrice: number; unitCost: number; stock: number }>>({})

  const fetchOverview = async (useToken: string) => {
    const res = await apiJson<OverviewPayload>('/api/admin/overview', {
      headers: { Authorization: `Bearer ${useToken}` },
    })
    setData(res)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const login = await apiJson<{ token: string; email: string }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setToken(login.token)
      await fetchOverview(login.token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    if (token) {
      await apiJson('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
    setToken(null)
    setData(null)
    setPassword('')
  }

  const recordDirectSale = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    setSaleSaved(null)
    setBusy(true)
    try {
      const res = await apiJson<{ order: { id: string; profit: number } }>('/api/admin/sales', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          customerName: saleBuyer || 'Direct Orchard Buyer',
          location: saleLocation,
          productId: saleProductId,
          quantity: saleQty,
        }),
      })
      setSaleBuyer('')
      setSaleSaved(`Recorded ${res.order.id} (+₹${res.order.profit.toLocaleString('en-IN')} profit)`)
      await fetchOverview(token)
    } finally {
      setBusy(false)
    }
  }

  const saveCatalogRow = async (row: CatalogRow) => {
    if (!token) return
    const patch = drafts[row.id]
    if (!patch) return
    await apiJson(`/api/admin/catalog/${row.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(patch),
    })
    setDrafts((prev) => {
      const copy = { ...prev }
      delete copy[row.id]
      return copy
    })
    await fetchOverview(token)
  }

  const updateRecordStatus = async (type: string, id: string, status: string) => {
    if (!token) return
    await apiJson(`/api/admin/records/${type}/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    })
    await fetchOverview(token)
  }

  const exportCsv = () => {
    if (!data) return
    const header = 'OrderID,Customer,Location,Category,Items,Quantity,Revenue_INR,Cost_INR,Profit_INR,Status,Date\n'
    const rows = data.orders
      .map((o) =>
        [
          o.id,
          `"${o.customerName}"`,
          `"${o.location}"`,
          `"${o.category}"`,
          `"${o.itemsSummary}"`,
          o.quantity,
          o.revenue,
          o.cost,
          o.profit,
          o.status,
          o.createdAt,
        ].join(','),
      )
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nutrifield-sales-profit-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!data || !token) {
    return (
      <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F4F7F2]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl bg-white border border-[#14532D]/18 p-7 space-y-5 shadow-xl"
        >
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold uppercase tracking-[0.16em]">
              <Lock className="w-3.5 h-3.5" /> Single Super Admin Access
            </span>
            <h1 className="font-heading text-3xl font-semibold text-[#0E2A1D]">
              Super Admin Sign In
            </h1>
            <p className="text-xs text-[#0E2A1D]/70">
              Restricted to the single authorized owner email &amp; password for full sales, profit, and inventory control.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#0E2A1D]/80 mb-1">
                Super Admin Email
              </label>
              <input
                type="email"
                required
                placeholder="admin@nutrifieldagro.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FBFCF8] border border-[#14532D]/25 text-sm text-[#0E2A1D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0E2A1D]/80 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter Super Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FBFCF8] border border-[#14532D]/25 text-sm text-[#0E2A1D]"
              />
            </div>
          </div>

          {error && <p className="text-xs font-semibold text-[#C0453A]">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[46px] rounded-full bg-[#14532D] hover:bg-[#0E2A1D] text-white font-bold text-xs uppercase tracking-[0.14em] cursor-pointer transition-colors"
          >
            {busy ? 'Verifying...' : 'Sign In as Super Admin'}
          </button>

          <p className="text-[11px] text-[#0E2A1D]/55 text-center">
            Demo owner credentials: <code>admin@nutrifieldagro.in</code> · <code>Nutrifield@2026</code>
          </p>
        </form>
      </div>
    )
  }

  const { analytics } = data
  const catEntries = Object.entries(analytics.byCategory)
  const maxCatRev = Math.max(1, ...catEntries.map(([, v]) => v.revenue))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#14532D]/15 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14532D] text-[#A3D65C] text-[11px] font-bold uppercase tracking-[0.14em]">
            <ShieldCheck className="w-3.5 h-3.5" /> SUPER ADMIN · {data.email}
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#0E2A1D] mt-2">
            Sales, Profit &amp; Operations Control Center
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF5EA] hover:bg-[#dcebd4] text-[#14532D] text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Sales CSV
          </button>
          <button
            type="button"
            onClick={() => fetchOverview(token)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#14532D] text-white text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C0453A]/12 text-[#C0453A] text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#14532D]/15 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#0E2A1D]/60">
            <span>TOTAL REVENUE</span>
            <IndianRupee className="w-4 h-4 text-[#1E7A43]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0E2A1D] mt-1">
            ₹{analytics.grossRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-[#1E7A43] font-semibold mt-1">
            {analytics.totalOrders} live orders · {analytics.totalUnitsSold} recent units
          </p>
        </div>

        <div className="rounded-2xl bg-[#0E2A1D] text-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#A3D65C]">
            <span>NET PROFIT</span>
            <TrendingUp className="w-4 h-4 text-[#F2B705]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#F2B705] mt-1">
            ₹{analytics.netProfit.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-white/75 mt-1">
            Margin: <strong className="text-[#A3D65C]">{analytics.profitMarginPct}%</strong> · Cost: ₹{analytics.totalCost.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#14532D]/15 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#0E2A1D]/60">
            <span>PRODUCTS IN STOCK</span>
            <Package className="w-4 h-4 text-[#1E7A43]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0E2A1D] mt-1">
            {data.catalog.reduce((s, c) => s + c.stock, 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-[#0E2A1D]/60 mt-1">
            Across {data.catalog.length} active SKUs
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#14532D]/15 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#0E2A1D]/60">
            <span>SOIL LAB &amp; ENQUIRIES</span>
            <BarChart3 className="w-4 h-4 text-[#2F7BE8]" />
          </div>
          <p className="font-heading text-3xl font-semibold text-[#0E2A1D] mt-1">
            {data.counts.soilTests + data.counts.enquiries}
          </p>
          <p className="text-[11px] text-[#0E2A1D]/60 mt-1">
            {data.counts.soilTests} Soil Tests · {data.counts.enquiries} Enquiries
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'overview', label: 'Sales & Profit Overview' },
          { key: 'orders', label: `Orders (${data.orders.length})` },
          { key: 'inventory', label: 'Pricing, Cost & Stock Control' },
          { key: 'soil', label: `Soil Lab (${data.soilTests.length}) & Audit` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              tab === t.key
                ? 'bg-[#14532D] text-white'
                : 'bg-white border border-[#14532D]/20 text-[#0E2A1D] hover:bg-[#EEF5EA]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW + DIRECT SALE ENTRY */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#14532D]/15 p-5 space-y-4">
            <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">
              Recent Orders — Category Sales &amp; Profit
            </h2>
            <div className="space-y-4">
              {catEntries.map(([cat, stats]) => (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0E2A1D]">{cat}</span>
                    <span className="text-[#0E2A1D]/75">
                      Revenue <strong>₹{stats.revenue.toLocaleString('en-IN')}</strong> · Profit{' '}
                      <strong className="text-[#1E7A43]">₹{stats.profit.toLocaleString('en-IN')}</strong>
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#EEF5EA] overflow-hidden">
                    <div
                      className="h-full bg-[#1E7A43] rounded-full"
                      style={{ width: `${Math.max(8, Math.round((stats.revenue / maxCatRev) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={recordDirectSale}
            className="lg:col-span-5 rounded-2xl bg-white border border-[#14532D]/15 p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#1E7A43]" />
              <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">
                Record Direct / Dealer Sale
              </h2>
            </div>
            <select
              value={saleProductId}
              onChange={(e) => setSaleProductId(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#FBFCF8] border border-[#14532D]/20 text-xs font-semibold"
            >
              {data.catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — ₹{c.unitPrice} (Profit ₹{c.unitPrice - c.unitCost})
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Buyer / Dealer Name"
                value={saleBuyer}
                onChange={(e) => setSaleBuyer(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl bg-[#FBFCF8] border border-[#14532D]/20 text-xs"
              />
              <input
                type="number"
                min={1}
                value={saleQty}
                onChange={(e) => setSaleQty(Math.max(1, Number(e.target.value)))}
                className="min-h-[40px] px-3 rounded-xl bg-[#FBFCF8] border border-[#14532D]/20 text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="Location (e.g. Kotgarh, Shimla)"
              value={saleLocation}
              onChange={(e) => setSaleLocation(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#FBFCF8] border border-[#14532D]/20 text-xs"
            />
            {saleSaved && <p className="text-xs font-bold text-[#1E7A43]">{saleSaved}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[42px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-extrabold text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              Add Sale &amp; Update Profit
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: ORDERS & FULFILMENT */}
      {tab === 'orders' && (
        <div className="rounded-2xl bg-white border border-[#14532D]/15 p-5 overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-[#EEF5EA] text-[#14532D]">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Items</th>
                <th className="p-3">Revenue</th>
                <th className="p-3">Cost</th>
                <th className="p-3">Net Profit</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14532D]/10">
              {data.orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-bold text-[#14532D]">{o.id}</td>
                  <td className="p-3">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="text-[11px] text-[#0E2A1D]/60">{o.location} · {o.phoneMasked}</p>
                  </td>
                  <td className="p-3 max-w-[240px]">{o.itemsSummary}</td>
                  <td className="p-3 font-bold">₹{o.revenue.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-[#0E2A1D]/65">₹{o.cost.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-extrabold text-[#1E7A43]">₹{o.profit.toLocaleString('en-IN')}</td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateRecordStatus('orders', o.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-[#14532D]/25 bg-[#FBFCF8] text-xs font-semibold"
                    >
                      <option>Pending</option>
                      <option>Confirmed</option>
                      <option>Dispatched</option>
                      <option>Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: FULL PRICING, COST & STOCK CONTROL */}
      {tab === 'inventory' && (
        <div className="rounded-2xl bg-white border border-[#14532D]/15 p-5 overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[820px]">
            <thead className="bg-[#EEF5EA] text-[#14532D]">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Sell Price (₹)</th>
                <th className="p-3">Cost Price (₹)</th>
                <th className="p-3">Unit Profit</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Sold</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14532D]/10">
              {data.catalog.map((row) => {
                const d = drafts[row.id] || {
                  unitPrice: row.unitPrice,
                  unitCost: row.unitCost,
                  stock: row.stock,
                }
                const unitProfit = d.unitPrice - d.unitCost
                const dirty = Boolean(drafts[row.id])
                return (
                  <tr key={row.id}>
                    <td className="p-3 font-semibold text-[#0E2A1D]">{row.name}</td>
                    <td className="p-3 text-[#0E2A1D]/70">{row.category}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={d.unitPrice}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [row.id]: { ...d, unitPrice: Number(e.target.value) },
                          }))
                        }
                        className="w-20 px-2 py-1 rounded border border-[#14532D]/25 bg-[#FBFCF8]"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={d.unitCost}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [row.id]: { ...d, unitCost: Number(e.target.value) },
                          }))
                        }
                        className="w-20 px-2 py-1 rounded border border-[#14532D]/25 bg-[#FBFCF8]"
                      />
                    </td>
                    <td className="p-3 font-bold text-[#1E7A43]">₹{unitProfit}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={d.stock}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [row.id]: { ...d, stock: Number(e.target.value) },
                          }))
                        }
                        className="w-20 px-2 py-1 rounded border border-[#14532D]/25 bg-[#FBFCF8]"
                      />
                    </td>
                    <td className="p-3 font-bold">{row.unitsSold}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        disabled={!dirty}
                        onClick={() => saveCatalogRow(row)}
                        className="px-3 py-1 rounded-full bg-[#14532D] disabled:bg-gray-200 disabled:text-gray-400 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: SOIL LAB & AUDIT LOG */}
      {tab === 'soil' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#14532D]/15 p-5 overflow-x-auto space-y-3">
            <h2 className="font-heading text-xl font-semibold">Soil &amp; Leaf Lab Bookings</h2>
            <table className="w-full text-left text-xs min-w-[520px]">
              <thead className="bg-[#EEF5EA] text-[#14532D]">
                <tr>
                  <th className="p-2.5">Ref ID</th>
                  <th className="p-2.5">Farmer</th>
                  <th className="p-2.5">Village</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#14532D]/10">
                {data.soilTests.map((s) => (
                  <tr key={s.id}>
                    <td className="p-2.5 font-bold text-[#14532D]">{s.id}</td>
                    <td className="p-2.5">{s.farmerName} ({s.phoneMasked})</td>
                    <td className="p-2.5">{s.village}</td>
                    <td className="p-2.5">
                      <select
                        value={s.status}
                        onChange={(e) => updateRecordStatus('soilTests', s.id, e.target.value)}
                        className="px-2 py-1 rounded border border-[#14532D]/25 bg-[#FBFCF8] text-xs"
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

          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#14532D]/15 p-5 space-y-3">
            <h2 className="font-heading text-xl font-semibold">Super Admin Audit Log</h2>
            <ul className="space-y-2 text-xs text-[#0E2A1D]/80 max-h-72 overflow-y-auto">
              {data.auditLog.map((a) => (
                <li key={a.id} className="border-b border-[#14532D]/10 pb-1.5">
                  <p className="font-medium">{a.action}</p>
                  <p className="text-[10px] text-[#0E2A1D]/55">
                    {a.actor} · {new Date(a.at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
