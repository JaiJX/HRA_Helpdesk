import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  // cloudflare() builds server/worker.ts alongside the site and runs it in dev/preview, so /api works on the same origin.
  plugins: [react(), tailwindcss(), cloudflare()],
})
