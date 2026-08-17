import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    // A "proxy" lets the frontend call `/api/...` and Vite forwards
    // those requests to our Express backend on port 5000.
    // This avoids cross-origin (CORS) problems during development
    // and keeps our fetch URLs nice and short (e.g. fetch("/api/products")).
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
