import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { createApiApp } from './app.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')
const port = Number(process.env.PORT || 5195)
const host = process.env.HOST || '0.0.0.0'

const app = createApiApp()

if (fs.existsSync(distDir)) {
  // Immutable long cache ONLY for Vite-hashed /assets/* files
  app.use(
    '/assets',
    express.static(path.join(distDir, 'assets'), {
      maxAge: '365d',
      immutable: true,
    }),
  )
  // Static media/images with short revalidation; NEVER cache index.html so mobile always gets latest deploy!
  app.use(
    express.static(distDir, {
      index: false,
      maxAge: '1h',
    }),
  )
  app.get('/{*splat}', (req, res) => {
    const cookies = String(req.headers.cookie || '')
    if (!cookies.includes('nf_v2_fresh=1')) {
      res.setHeader('Clear-Site-Data', '"cache"')
      res.setHeader('Set-Cookie', 'nf_v2_fresh=1; Path=/; Max-Age=31536000; SameSite=Lax')
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    res.setHeader('Surrogate-Control', 'no-store')
    res.setHeader('Pragma', 'no-cache')
    res.setHeader('Expires', '0')
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.listen(port, host, () => {
  console.log(`Nutrifield Agro Science running at http://${host}:${port}`)
})
