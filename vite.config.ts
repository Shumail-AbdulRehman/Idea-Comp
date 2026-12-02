import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  root: fileURLToPath(new URL('./apps/web/', import.meta.url)),
  resolve: { alias: { '@': fileURLToPath(new URL('./apps/web/src/', import.meta.url)) } },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': { target: process.env.PITCHRANK_API_URL ?? 'http://127.0.0.1:3001' },
    },
  },
  build: {
    outDir: 'dist',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'validation', test: /node_modules\/zod\// },
            { name: 'react-runtime', test: /node_modules\/(?:react(?:-dom)?|scheduler)\// },
          ],
        },
      },
    },
  },
})
