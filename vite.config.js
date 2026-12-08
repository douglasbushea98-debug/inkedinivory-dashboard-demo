import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the built site works at a domain root (Surge, Netlify)
// or under a repo subpath (GitHub Pages project site).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          recharts: ['recharts'],
        },
      },
    },
  },
})
