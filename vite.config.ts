import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // `vite preview` serves the production build, which calls the API at /api on the same origin.
  preview: {
    proxy: { '/api': 'http://localhost:3000' },
  },
})
