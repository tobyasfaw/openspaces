import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 3000,
    open: true,
  },
  // Allow large asset files (the base64 image data)
  build: {
    chunkSizeWarningLimit: 2000,
  },
})
