import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createApiApp } from './server/app.mjs'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'nutrifield-api-middleware',
      configureServer(server) {
        const apiApp = createApiApp()
        server.middlewares.use(apiApp)
      },
    },
  ],
  server: {
    host: '127.0.0.1',
    port: 5195,
  },
})
