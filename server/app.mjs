import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
const storePath = path.join(dataDir, 'store.json')

// Single Super-Admin Account (Email + Password only)
const SUPER_ADMIN_EMAIL = (process.env.SUPER_ADMIN_EMAIL || 'admin@nutrifieldagro.in').toLowerCase()
const SUPER_ADMIN_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || 'Nutrifield@2026'
const activeAdminSessions = new Map() // token -> { email, createdAt }

const PLACES = {
  shimla: { name: 'Shimla, Himachal Pradesh', lat: 31.1048, lon: 77.1734 },
  sonipat: { name: 'Sonipat, Haryana', lat: 28.9931, lon: 77.0151 },
  kotgarh: { name: 'Kotgarh Apple Belt, HP', lat: 31.3095, lon: 77.4754 },
  solan: { name: 'Solan, Himachal Pradesh', lat: 30.9045, lon: 77.0967 },
  kullu: { name: 'Kullu Valley, HP', lat: 31.9579, lon: 77.1095 },
}

const DEFAULT_CATALOG = [
  { id: 'bb-essence-250', name: 'Pure Blueberry Botanical Essence (250ml)', category: 'Blueberry Essence', unitPrice: 680, unitCost: 340, stock: 240, unitsSold: 68 },
  { id: 'bb-concentrate-500', name: 'Cold-Pressed Blueberry Concentrate (500ml)', category: 'Blueberry Essence', unitPrice: 1250, unitCost: 650, stock: 150, unitsSold: 42 },
  { id: 'bb-dried-pack', name: 'Orchard-Sealed Blueberry Pack (200g)', category: 'Blueberry Essence', unitPrice: 490, unitCost: 230, stock: 310, unitsSold: 95 },
  { id: 'apple-gala-m9', name: 'Gala Schnico Red (HDP Apple M9)', category: 'HDP Nursery', unitPrice: 240, unitCost: 135, stock: 3200, unitsSold: 620 },
  { id: 'apple-jeromine-mm106', name: 'Jeromine / Redlum Gala (MM106)', category: 'HDP Nursery', unitPrice: 220, unitCost: 120, stock: 2800, unitsSold: 480 },
  { id: 'blueberry-southern-highbush', name: 'Southern Highbush Blueberry Sapling', category: 'HDP Nursery', unitPrice: 320, unitCost: 175, stock: 1400, unitsSold: 310 },
  { id: 'persimmon-fuyu', name: 'Fuyu Non-Astringent Persimmon', category: 'HDP Nursery', unitPrice: 290, unitCost: 160, stock: 950, unitsSold: 190 },
  { id: 'rootstock-m9-mm106', name: 'Clonal Rootstocks (M9 / MM106)', category: 'HDP Nursery', unitPrice: 140, unitCost: 75, stock: 4500, unitsSold: 850 },
  { id: 'nf-apple-calbor', name: 'NutriField CalBor Orchard Pro', category: 'Specialty Nutrition', unitPrice: 850, unitCost: 480, stock: 180, unitsSold: 54 },
  { id: 'nf-berry-acid-fert', name: 'BerryAcid 14-07-14 + Fe', category: 'Specialty Nutrition', unitPrice: 920, unitCost: 520, stock: 140, unitsSold: 38 },
  { id: 'nf-micro-chelate-6', name: 'NutriChelate Zn-B-Fe-Mg Blend', category: 'Specialty Nutrition', unitPrice: 640, unitCost: 340, stock: 220, unitsSold: 61 },
  { id: 'nf-humic-carbon', name: 'LivingSoil Humic + Seaweed Consortia', category: 'Specialty Nutrition', unitPrice: 780, unitCost: 410, stock: 195, unitsSold: 49 },
  { id: 'nf-soil-balance', name: 'Custom Lab-Matched Soil Blend', category: 'Specialty Nutrition', unitPrice: 1450, unitCost: 820, stock: 90, unitsSold: 27 },
  { id: 'nf-orchard-sprayer', name: 'SmartMist Power Orchard Sprayer', category: 'Specialty Nutrition', unitPrice: 4200, unitCost: 2750, stock: 34, unitsSold: 12 },
]

const DEFAULT_ORDERS = [
  {
    id: 'NF-ORD-4101',
    customerName: 'Vikram Negi',
    phoneMasked: '+91 97XXXXXX09',
    location: 'Rohru, Shimla',
    itemsSummary: 'Gala Schnico Red (HDP Apple M9) × 150',
    category: 'HDP Nursery',
    quantity: 150,
    revenue: 36000,
    cost: 20250,
    profit: 15750,
    status: 'Delivered',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'NF-ORD-4102',
    customerName: 'Kavita Verma',
    phoneMasked: '+91 98XXXXXX64',
    location: 'Solan, Himachal Pradesh',
    itemsSummary: 'Cold-Pressed Blueberry Concentrate × 12, Pure Blueberry Botanical Essence × 18',
    category: 'Blueberry Essence',
    quantity: 30,
    revenue: 27240,
    cost: 13920,
    profit: 13320,
    status: 'Dispatched',
    createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(),
  },
  {
    id: 'NF-ORD-4103',
    customerName: 'Harish Kumar',
    phoneMasked: '+91 94XXXXXX31',
    location: 'Sonipat, Haryana',
    itemsSummary: 'NutriField CalBor Orchard Pro × 10, LivingSoil Humic + Seaweed × 8',
    category: 'Specialty Nutrition',
    quantity: 18,
    revenue: 14740,
    cost: 8080,
    profit: 6660,
    status: 'Confirmed',
    createdAt: new Date(Date.now() - 3600000 * 9).toISOString(),
  },
]

function maskPhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '')
  if (digits.length < 6) return '+91 XXXXXXXX'
  return `+91 ${digits.slice(0, 2)}XXXXXX${digits.slice(-2)}`
}

function readStore() {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    if (!fs.existsSync(storePath)) {
      const seed = {
        catalog: DEFAULT_CATALOG,
        orders: DEFAULT_ORDERS,
        soilTests: [
          {
            id: 'NF-SOIL-1041',
            farmerName: 'Rajesh Thakur',
            phoneMasked: '+91 98XXXXXX42',
            village: 'Kotgarh, Shimla',
            crop: 'High-Density Apple (M9)',
            testType: 'Complete Soil + Organic Carbon + Leaf Analysis',
            acres: 4.5,
            status: 'Report Ready',
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          {
            id: 'NF-SOIL-1042',
            farmerName: 'Sunita Devi',
            phoneMasked: '+91 94XXXXXX18',
            village: 'Ganaur, Sonipat',
            crop: 'Blueberry Polyhouse',
            testType: 'Soil pH + EC + Micronutrient Profile',
            acres: 2,
            status: 'Lab Testing',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        nurseryRequests: [
          {
            id: 'NF-NURS-2019',
            farmerName: 'Vikram Negi',
            phoneMasked: '+91 97XXXXXX09',
            village: 'Rohru, Shimla',
            plantName: 'Gala Schnico Red on M9 Rootstock',
            quantity: 450,
            plantingSeason: 'Jan - Feb (Dormant)',
            status: 'Reserved',
            createdAt: new Date(Date.now() - 43200000).toISOString(),
          },
        ],
        enquiries: [
          {
            id: 'NF-ENQ-3081',
            kind: 'Product / Machinery',
            name: 'Devender Malik',
            phoneMasked: '+91 99XXXXXX71',
            location: 'Sonipat, Haryana',
            subject: 'Orchard Power Sprayer + Calcium-Boron Foliar',
            message: 'Need pricing for 12-acre fruit orchard.',
            status: 'New',
            createdAt: new Date(Date.now() - 21600000).toISOString(),
          },
        ],
        auditLog: [
          {
            id: 'AUD-1',
            action: 'Super-Admin sales & profit control initialized (DPDP Act 2023 enabled)',
            actor: 'System',
            at: new Date().toISOString(),
          },
        ],
      }
      fs.writeFileSync(storePath, JSON.stringify(seed, null, 2))
      return seed
    }
    const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'))
    // Backfill new Super-Admin fields cleanly if loading an earlier store.json
    let dirty = false
    if (!Array.isArray(parsed.catalog) || parsed.catalog.length === 0) {
      parsed.catalog = DEFAULT_CATALOG
      dirty = true
    }
    if (!Array.isArray(parsed.orders)) {
      parsed.orders = DEFAULT_ORDERS
      dirty = true
    }
    if (dirty) writeStore(parsed)
    return parsed
  } catch {
    return {
      catalog: DEFAULT_CATALOG,
      orders: DEFAULT_ORDERS,
      soilTests: [],
      nurseryRequests: [],
      enquiries: [],
      auditLog: [],
    }
  }
}

function writeStore(data) {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2))
}

function requireSuperAdmin(req, res) {
  const authHeader = String(req.headers.authorization || '')
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  const session = activeAdminSessions.get(token)
  if (!session) {
    res.status(401).json({ error: 'Super Admin login required.' })
    return null
  }
  return session
}

// Simple in-memory rate limiter & OTP attempt guard
const rateHits = new Map()
const otpStore = new Map()

function checkRateLimit(key, maxPerMin = 30) {
  const now = Date.now()
  const entry = rateHits.get(key) || { count: 0, resetAt: now + 60000 }
  if (now > entry.resetAt) {
    entry.count = 0
    entry.resetAt = now + 60000
  }
  entry.count += 1
  rateHits.set(key, entry)
  return entry.count <= maxPerMin
}

function makeCode(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`
}

function computeAnalytics(store) {
  const orders = store.orders || []
  const catalog = store.catalog || []

  let grossRevenue = 0
  let totalCost = 0
  let netProfit = 0
  let totalUnitsSold = 0

  const byCategory = {
    'Blueberry Essence': { revenue: 0, profit: 0, units: 0 },
    'HDP Nursery': { revenue: 0, profit: 0, units: 0 },
    'Specialty Nutrition': { revenue: 0, profit: 0, units: 0 },
  }

  for (const ord of orders) {
    grossRevenue += Number(ord.revenue || 0)
    totalCost += Number(ord.cost || 0)
    netProfit += Number(ord.profit || 0)
    totalUnitsSold += Number(ord.quantity || 0)
    const cat = byCategory[ord.category] ? ord.category : 'HDP Nursery'
    byCategory[cat].revenue += Number(ord.revenue || 0)
    byCategory[cat].profit += Number(ord.profit || 0)
    byCategory[cat].units += Number(ord.quantity || 0)
  }

  const catalogLifetimeRevenue = catalog.reduce((s, c) => s + c.unitPrice * c.unitsSold, 0)
  const catalogLifetimeProfit = catalog.reduce((s, c) => s + (c.unitPrice - c.unitCost) * c.unitsSold, 0)

  const combinedRevenue = grossRevenue + catalogLifetimeRevenue
  const combinedProfit = netProfit + catalogLifetimeProfit
  const profitMarginPct =
    combinedRevenue > 0 ? Math.round((combinedProfit / combinedRevenue) * 1000) / 10 : 0

  return {
    totalOrders: orders.length,
    totalUnitsSold,
    orderRevenue: grossRevenue,
    orderProfit: netProfit,
    grossRevenue: combinedRevenue,
    totalCost: combinedRevenue - combinedProfit,
    netProfit: combinedProfit,
    profitMarginPct,
    byCategory,
  }
}

export function createApiApp() {
  const app = express()
  app.use(express.json({ limit: '1mb' }))

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'SAMEORIGIN')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    next()
  })

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'nutrifield-agro-science',
      timestamp: new Date().toISOString(),
    })
  })

  // Live Open-Meteo weather proxy
  app.get('/api/weather', async (req, res) => {
    const placeKey = String(req.query.place || 'shimla').toLowerCase()
    const place = PLACES[placeKey] || PLACES.shimla
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 5000)
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7`
      const r = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)
      if (!r.ok) throw new Error('Weather upstream error')
      const data = await r.json()
      const temp = Math.round(data.current?.temperature_2m ?? 18)
      const humidity = Math.round(data.current?.relative_humidity_2m ?? 58)
      const wind = Math.round(data.current?.wind_speed_10m ?? 8)
      const rainProb = data.daily?.precipitation_probability_max?.[0] ?? 15

      const farmAdvice =
        rainProb > 55
          ? 'Rain likely today — pause foliar sprays and check orchard drainage channels.'
          : wind > 18
            ? 'Breezy conditions — schedule foliar nutrition for calm early morning hours.'
            : 'Clear, calm orchard window — good conditions for soil sampling, drip fertigation, or gentle foliar nutrition.'

      res.json({
        live: true,
        source: 'Open-Meteo',
        updatedAt: new Date().toISOString(),
        place: place.name,
        current: { temp, humidity, wind, rainProb },
        farmAdvice,
        daily: (data.daily?.time || []).map((date, idx) => ({
          date,
          max: Math.round(data.daily.temperature_2m_max?.[idx] ?? temp + 4),
          min: Math.round(data.daily.temperature_2m_min?.[idx] ?? temp - 5),
          rainProb: data.daily.precipitation_probability_max?.[idx] ?? 10,
        })),
      })
    } catch {
      res.json({
        live: false,
        source: 'Open-Meteo (Cached Fallback)',
        updatedAt: new Date().toISOString(),
        place: place.name,
        current: { temp: 19, humidity: 54, wind: 7, rainProb: 15 },
        farmAdvice:
          'Live weather temporarily unreachable. Showing recent seasonal baseline — verify local sky before spraying.',
        daily: [
          { date: 'Today', max: 22, min: 11, rainProb: 15 },
          { date: 'Day 2', max: 23, min: 12, rainProb: 20 },
          { date: 'Day 3', max: 21, min: 10, rainProb: 35 },
          { date: 'Day 4', max: 20, min: 9, rainProb: 40 },
          { date: 'Day 5', max: 22, min: 11, rainProb: 15 },
          { date: 'Day 6', max: 24, min: 12, rainProb: 10 },
          { date: 'Day 7', max: 24, min: 13, rainProb: 10 },
        ],
      })
    }
  })

  // Indicative Crop Advisory
  app.post('/api/ask-ai', (req, res) => {
    const q = String(req.body?.question || '').trim()
    const lang = req.body?.lang === 'hi' ? 'hi' : 'en'
    if (q.length < 3) {
      return res.status(400).json({ error: 'Please enter a crop or soil question.' })
    }

    const lower = q.toLowerCase()
    let topic = 'General Orchard & Soil Nutrition'
    let summary =
      'Start with a periodic Soil & Leaf Lab Test to verify pH, Soil Organic Carbon (SOC), and hidden micronutrient gaps before applying inputs.'
    let steps = [
      'Collect representative root-zone soil cores from 4–6 spots per plot.',
      'Check soil pH and organic carbon before planning basal nutrition.',
      'Use clean, residue-free chelated micronutrients matched to your crop stage.',
    ]

    if (lower.includes('apple') || lower.includes('सेब')) {
      topic = 'High-Density Apple (HDP) Orchard Care'
      summary =
        'High-density apples on M9/MM106 rootstocks need balanced Calcium-Boron during fruit set, steady drip moisture, and virus-free planting material to avoid mid-life replant loss.'
      steps = [
        'Test soil pH (ideal 6.0–6.8) and Boron/Calcium levels before pink-bud stage.',
        'Maintain uniform drip fertigation along trellis rows without waterlogging.',
        'Monitor early leaf spots and consult our Shimla agronomist for verified guidance.',
      ]
    } else if (lower.includes('blueberr') || lower.includes('ब्लूबेरी')) {
      topic = 'Blueberry Acidic Media & Fertigation'
      summary =
        'Blueberries require acidic root media (pH 4.5–5.2), well-aerated coco-peat/pine-bark beds, and chloride-free ammonium-form nutrition.'
      steps = [
        'Verify irrigation water EC & pH weekly to keep root-zone pH strictly 4.5–5.2.',
        'Avoid nitrate-heavy or high-chloride fertilizers that cause leaf tip burn.',
        'Book a Nutrifield Soil & Water Lab test to calibrate your polyhouse fertigation.',
      ]
    } else if (lower.includes('soil') || lower.includes('मिट्टी') || lower.includes('ph')) {
      topic = 'Lab-to-Soil Health & Organic Carbon'
      summary =
        'Measuring Soil Organic Carbon (SOC), NPK, and trace elements (Zn, B, Fe, Mg) helps cut wasted fertilizer cost and rebuild living topsoil.'
      steps = [
        'Book a Nutrifield Soil & Leaf Test online in 1 minute.',
        'Follow our V-cut sample collection guide at 6–12 inch root depth.',
        'Receive colour-coded Low / Medium / High results with an organic-first action plan.',
      ]
    } else if (lower.includes('nursery') || lower.includes('sapling') || lower.includes('नर्सरी') || lower.includes('पौध')) {
      topic = 'Certified Virus-Free HDP Nursery Saplings'
      summary =
        'Always plant ELISA/PCR virus-indexed saplings propagated from elite mother trees on clonal rootstocks for uniform fruiting by Year 2–3.'
      steps = [
        'Choose rootstock matched to your soil vigor (M9 for high density, MM106 for medium).',
        'Inspect white fibrous root mass and healed graft union before transplanting.',
        'Request seasonal sapling availability early for winter dormant dispatch.',
      ]
    }

    res.json({
      topic,
      summary,
      steps,
      disclaimer:
        lang === 'hi'
          ? 'यह सलाह केवल मार्गदर्शक (indicative) है। हम यहाँ कीटनाशक की खुराक नहीं देते। सटीक निदान के लिए हमारे कृषि विशेषज्ञ से बात करें।'
          : 'Advice is indicative. We do not give pesticide doses here. Speak with a Nutrifield agronomist for plot-specific confirmation.',
      generatedAt: new Date().toISOString(),
    })
  })

  // Customer Basket Order Checkout (Updates Super Admin Sales, Revenue, Profit & Stock!)
  app.post('/api/orders', (req, res) => {
    const ip = req.ip || 'local'
    if (!checkRateLimit(`ord:${ip}`, 20)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' })
    }
    const { customerName, phone, location, items, consentPrivacy } = req.body || {}
    if (!customerName || !phone || !location || !consentPrivacy) {
      return res.status(400).json({
        error: 'Please fill Name, Mobile Number, Village/City, and tick the privacy consent box.',
      })
    }

    const store = readStore()
    const lineItems = Array.isArray(items) ? items : []
    let revenue = 0
    let cost = 0
    let totalQty = 0
    const summaryParts = []
    let primaryCategory = 'Blueberry Essence'

    for (const line of lineItems) {
      const qty = Math.max(1, Number(line.quantity) || 1)
      const catItem = store.catalog.find((c) => c.id === line.id)
      const unitPrice = catItem ? catItem.unitPrice : Number(line.unitPrice) || 240
      const unitCost = catItem ? catItem.unitCost : Math.round(unitPrice * 0.55)
      revenue += unitPrice * qty
      cost += unitCost * qty
      totalQty += qty
      summaryParts.push(`${catItem?.name || line.name || line.id} × ${qty}`)
      if (catItem) {
        primaryCategory = catItem.category
        catItem.unitsSold += qty
        catItem.stock = Math.max(0, catItem.stock - qty)
      }
    }

    const order = {
      id: makeCode('NF-ORD'),
      customerName: String(customerName).trim().slice(0, 80),
      phoneMasked: maskPhone(phone),
      location: String(location).trim().slice(0, 100),
      itemsSummary: summaryParts.join(', ') || 'Direct Orchard Order',
      category: primaryCategory,
      quantity: totalQty || 1,
      revenue,
      cost,
      profit: Math.max(0, revenue - cost),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }

    store.orders.unshift(order)
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `New Basket Order ${order.id} (₹${order.revenue.toLocaleString('en-IN')} · Profit ₹${order.profit.toLocaleString('en-IN')})`,
      actor: 'Customer Checkout',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.status(201).json({ ok: true, order })
  })

  // Book Soil / Leaf Test
  app.post('/api/soil-tests', (req, res) => {
    const ip = req.ip || 'local'
    if (!checkRateLimit(`soil:${ip}`, 15)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' })
    }
    const { farmerName, phone, village, crop, testType, acres, consentPrivacy } = req.body || {}
    if (!farmerName || !phone || !village || !consentPrivacy) {
      return res.status(400).json({
        error: 'Please fill Name, Mobile Number, Village/District, and tick the privacy consent box.',
      })
    }
    const store = readStore()
    const record = {
      id: makeCode('NF-SOIL'),
      farmerName: String(farmerName).trim().slice(0, 80),
      phoneMasked: maskPhone(phone),
      village: String(village).trim().slice(0, 100),
      crop: String(crop || 'High-Density Apple').trim().slice(0, 80),
      testType: String(testType || 'Complete Soil + Organic Carbon + Leaf').trim().slice(0, 100),
      acres: Math.max(0.5, Number(acres) || 1),
      status: 'Booked',
      createdAt: new Date().toISOString(),
    }
    store.soilTests.unshift(record)
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `New soil test booking ${record.id} (${record.village})`,
      actor: 'Farmer Web App',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.status(201).json({ ok: true, booking: record })
  })

  // Request Nursery Saplings
  app.post('/api/nursery-enquiries', (req, res) => {
    const ip = req.ip || 'local'
    if (!checkRateLimit(`nurs:${ip}`, 15)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' })
    }
    const { farmerName, phone, village, plantName, quantity, plantingSeason, consentPrivacy } =
      req.body || {}
    if (!farmerName || !phone || !village || !plantName || !consentPrivacy) {
      return res.status(400).json({
        error: 'Please fill all required fields and confirm privacy consent.',
      })
    }
    const store = readStore()
    const record = {
      id: makeCode('NF-NURS'),
      farmerName: String(farmerName).trim().slice(0, 80),
      phoneMasked: maskPhone(phone),
      village: String(village).trim().slice(0, 100),
      plantName: String(plantName).trim().slice(0, 100),
      quantity: Math.max(1, Number(quantity) || 10),
      plantingSeason: String(plantingSeason || 'Winter Dormant').trim().slice(0, 60),
      status: 'Availability Requested',
      createdAt: new Date().toISOString(),
    }
    store.nurseryRequests.unshift(record)
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `Nursery enquiry ${record.id} for ${record.plantName}`,
      actor: 'Farmer Web App',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.status(201).json({ ok: true, enquiry: record })
  })

  // General / Contact Enquiries
  app.post('/api/enquiries', (req, res) => {
    const ip = req.ip || 'local'
    if (!checkRateLimit(`enq:${ip}`, 20)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute.' })
    }
    const { kind, name, phone, location, subject, message, consentPrivacy } = req.body || {}
    if (!name || !phone || !consentPrivacy) {
      return res.status(400).json({
        error: 'Please provide Name, Mobile Number, and privacy consent.',
      })
    }
    const store = readStore()
    const record = {
      id: makeCode('NF-ENQ'),
      kind: String(kind || 'General Enquiry').slice(0, 60),
      name: String(name).trim().slice(0, 80),
      phoneMasked: maskPhone(phone),
      location: String(location || 'Himachal / Haryana').trim().slice(0, 100),
      subject: String(subject || 'Nutrifield Advisory').trim().slice(0, 120),
      message: String(message || '').trim().slice(0, 500),
      status: 'New',
      createdAt: new Date().toISOString(),
    }
    store.enquiries.unshift(record)
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `${record.kind} ${record.id} received`,
      actor: 'Farmer Web App',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.status(201).json({ ok: true, enquiry: record })
  })

  // Phone OTP Demo Login
  app.post('/api/auth/otp/request', (req, res) => {
    const phone = String(req.body?.phone || '').replace(/\D/g, '')
    if (phone.length < 10) {
      return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' })
    }
    const existing = otpStore.get(phone)
    if (existing && existing.lockedUntil && Date.now() < existing.lockedUntil) {
      return res.status(429).json({ error: 'Too many tries. Please wait 10 minutes.' })
    }
    const code = '123456'
    otpStore.set(phone, { code, tries: 0, expiresAt: Date.now() + 300000, lockedUntil: 0 })
    res.json({
      ok: true,
      message: 'If this number is registered, we sent a 6-digit code.',
      demoHint: 'Demo OTP: 123456',
      phoneMasked: maskPhone(phone),
    })
  })

  app.post('/api/auth/otp/verify', (req, res) => {
    const phone = String(req.body?.phone || '').replace(/\D/g, '')
    const code = String(req.body?.code || '').trim()
    const entry = otpStore.get(phone)
    if (!entry || Date.now() > entry.expiresAt) {
      return res.status(400).json({ error: 'OTP expired. Please request a new code.' })
    }
    if (code !== entry.code) {
      entry.tries += 1
      if (entry.tries >= 5) entry.lockedUntil = Date.now() + 600000
      return res.status(401).json({ error: 'Incorrect 6-digit code.' })
    }
    otpStore.delete(phone)
    res.json({
      ok: true,
      farmer: {
        name: 'Progressive Grower',
        phoneMasked: maskPhone(phone),
        village: 'Shimla, Himachal Pradesh',
        role: 'Farmer',
      },
    })
  })

  // ==================== SINGLE SUPER-ADMIN AUTH & CONTROL ====================
  app.post('/api/admin/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    if (email !== SUPER_ADMIN_EMAIL || password !== SUPER_ADMIN_PASSWORD) {
      return res.status(401).json({
        error: 'Invalid Super Admin email or password. Access restricted to authorized owner.',
      })
    }
    const token = crypto.randomBytes(24).toString('hex')
    activeAdminSessions.set(token, { email, createdAt: Date.now() })
    const store = readStore()
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `Super Admin signed in (${email})`,
      actor: 'Super Admin',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.json({ ok: true, token, email, role: 'Super Admin' })
  })

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = String(req.headers.authorization || '')
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
    activeAdminSessions.delete(token)
    res.json({ ok: true })
  })

  app.get('/api/admin/overview', (req, res) => {
    const session = requireSuperAdmin(req, res)
    if (!session) return
    const store = readStore()
    const analytics = computeAnalytics(store)
    res.json({
      ok: true,
      role: 'Super Admin',
      email: session.email,
      analytics,
      catalog: store.catalog,
      orders: store.orders,
      counts: {
        orders: store.orders.length,
        soilTests: store.soilTests.length,
        nurseryRequests: store.nurseryRequests.length,
        enquiries: store.enquiries.length,
      },
      soilTests: store.soilTests,
      nurseryRequests: store.nurseryRequests,
      enquiries: store.enquiries,
      auditLog: store.auditLog.slice(0, 30),
    })
  })

  // Record a Direct / Walk-in / Dealer Sale from Super Admin
  app.post('/api/admin/sales', (req, res) => {
    const session = requireSuperAdmin(req, res)
    if (!session) return
    const { customerName, location, productId, quantity } = req.body || {}
    const store = readStore()
    const item = store.catalog.find((c) => c.id === productId)
    if (!item) return res.status(400).json({ error: 'Select a valid product.' })
    const qty = Math.max(1, Number(quantity) || 1)
    const revenue = item.unitPrice * qty
    const cost = item.unitCost * qty
    const profit = Math.max(0, revenue - cost)

    item.unitsSold += qty
    item.stock = Math.max(0, item.stock - qty)

    const order = {
      id: makeCode('NF-ORD'),
      customerName: String(customerName || 'Direct Orchard Buyer').trim().slice(0, 80),
      phoneMasked: '+91 Direct Sale',
      location: String(location || 'Shimla / Sonipat').trim().slice(0, 100),
      itemsSummary: `${item.name} × ${qty}`,
      category: item.category,
      quantity: qty,
      revenue,
      cost,
      profit,
      status: 'Delivered',
      createdAt: new Date().toISOString(),
    }
    store.orders.unshift(order)
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `Direct sale ${order.id}: ${item.name} × ${qty} (Profit ₹${profit.toLocaleString('en-IN')})`,
      actor: session.email,
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.status(201).json({ ok: true, order, analytics: computeAnalytics(store) })
  })

  // Update Product Price, Cost & Stock (Full Profit Control)
  app.patch('/api/admin/catalog/:id', (req, res) => {
    const session = requireSuperAdmin(req, res)
    if (!session) return
    const store = readStore()
    const item = store.catalog.find((c) => c.id === req.params.id)
    if (!item) return res.status(404).json({ error: 'Product not found.' })
    if (req.body?.unitPrice !== undefined) item.unitPrice = Math.max(1, Number(req.body.unitPrice) || item.unitPrice)
    if (req.body?.unitCost !== undefined) item.unitCost = Math.max(0, Number(req.body.unitCost) || item.unitCost)
    if (req.body?.stock !== undefined) item.stock = Math.max(0, Number(req.body.stock) || 0)

    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `Updated ${item.name}: Price ₹${item.unitPrice}, Cost ₹${item.unitCost}, Stock ${item.stock}`,
      actor: session.email,
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.json({ ok: true, item, analytics: computeAnalytics(store) })
  })

  app.patch('/api/admin/records/:type/:id', (req, res) => {
    const session = requireSuperAdmin(req, res)
    if (!session) return
    const { type, id } = req.params
    const status = String(req.body?.status || '').trim().slice(0, 40)
    const store = readStore()
    const bucket = store[type]
    if (!Array.isArray(bucket)) {
      return res.status(400).json({ error: 'Unknown record type.' })
    }
    const item = bucket.find((r) => r.id === id)
    if (!item) return res.status(404).json({ error: 'Record not found.' })
    item.status = status || item.status
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `Updated ${id} status -> ${item.status}`,
      actor: session.email,
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.json({ ok: true, item })
  })

  return app
}
