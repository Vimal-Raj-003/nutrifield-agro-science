import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
const storePath = path.join(dataDir, 'store.json')

const ADMIN_PIN = process.env.ADMIN_PIN || '2026'

const PLACES = {
  shimla: { name: 'Shimla, Himachal Pradesh', lat: 31.1048, lon: 77.1734 },
  sonipat: { name: 'Sonipat, Haryana', lat: 28.9931, lon: 77.0151 },
  kotgarh: { name: 'Kotgarh Apple Belt, HP', lat: 31.3095, lon: 77.4754 },
  solan: { name: 'Solan, Himachal Pradesh', lat: 30.9045, lon: 77.0967 },
  kullu: { name: 'Kullu Valley, HP', lat: 31.9579, lon: 77.1095 },
}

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
            action: 'System initialized with DPDP Act 2023 phone masking enabled',
            actor: 'System',
            at: new Date().toISOString(),
          },
        ],
      }
      fs.writeFileSync(storePath, JSON.stringify(seed, null, 2))
      return seed
    }
    return JSON.parse(fs.readFileSync(storePath, 'utf8'))
  } catch {
    return { soilTests: [], nurseryRequests: [], enquiries: [], auditLog: [] }
  }
}

function writeStore(data) {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2))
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

export function createApiApp() {
  const app = express()
  app.use(express.json({ limit: '1mb' }))

  // Baseline security headers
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

  // Server-proxied live Open-Meteo weather with graceful fallback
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

  // Indicative AI Crop Advisory (never gives pesticide dosages)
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
          ? 'यह सलाह केवल मार्गदर्शक (indicative) है। हम यहाँ कीटनाशक (pesticide) की खुराक नहीं देते। सटीक निदान के लिए हमारे कृषि विशेषज्ञ से बात करें।'
          : 'Advice is indicative. We do not give pesticide doses here. Speak with a Nutrifield agronomist for plot-specific confirmation.',
      generatedAt: new Date().toISOString(),
    })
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
      quantity: Math.max(10, Number(quantity) || 100),
      plantingSeason: String(plantingSeason || 'Winter Dormant').trim().slice(0, 60),
      status: 'Availability Requested',
      createdAt: new Date().toISOString(),
    }
    store.nurseryRequests.unshift(record)
    store.auditLog.unshift({
      id: makeCode('AUD'),
      action: `Nursery sapling enquiry ${record.id} for ${record.plantName}`,
      actor: 'Farmer Web App',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.status(201).json({ ok: true, enquiry: record })
  })

  // General / Product / Dealer / Story Enquiries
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

  // Phone OTP Demo Login (with attempt limits & neutral response)
  app.post('/api/auth/otp/request', (req, res) => {
    const phone = String(req.body?.phone || '').replace(/\D/g, '')
    if (phone.length < 10) {
      return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' })
    }
    const existing = otpStore.get(phone)
    if (existing && existing.lockedUntil && Date.now() < existing.lockedUntil) {
      return res.status(429).json({ error: 'Too many tries. Please wait 10 minutes.' })
    }
    const code = '123456' // Demo OTP for client review; swap with SMS provider in production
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
    if (!entry) {
      return res.status(400).json({ error: 'OTP expired. Please request a new code.' })
    }
    if (entry.lockedUntil && Date.now() < entry.lockedUntil) {
      return res.status(429).json({ error: 'Too many tries. Please wait 10 minutes.' })
    }
    if (Date.now() > entry.expiresAt) {
      return res.status(400).json({ error: 'OTP expired. Please request a new code.' })
    }
    if (code !== entry.code) {
      entry.tries += 1
      if (entry.tries >= 5) {
        entry.lockedUntil = Date.now() + 600000
      }
      return res.status(401).json({ error: 'Incorrect 6-digit code. Please check and try again.' })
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

  // Admin Console API (PIN-protected)
  app.get('/api/admin/overview', (req, res) => {
    const pin = String(req.headers['x-admin-pin'] || '')
    if (pin !== ADMIN_PIN) {
      return res.status(401).json({ error: 'Invalid Admin PIN.' })
    }
    const store = readStore()
    res.json({
      ok: true,
      role: 'Company Admin',
      counts: {
        soilTests: store.soilTests.length,
        nurseryRequests: store.nurseryRequests.length,
        enquiries: store.enquiries.length,
      },
      soilTests: store.soilTests,
      nurseryRequests: store.nurseryRequests,
      enquiries: store.enquiries,
      auditLog: store.auditLog.slice(0, 25),
    })
  })

  app.patch('/api/admin/records/:type/:id', (req, res) => {
    const pin = String(req.headers['x-admin-pin'] || '')
    if (pin !== ADMIN_PIN) {
      return res.status(401).json({ error: 'Invalid Admin PIN.' })
    }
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
      actor: 'Company Admin',
      at: new Date().toISOString(),
    })
    writeStore(store)
    res.json({ ok: true, item })
  })

  return app
}
