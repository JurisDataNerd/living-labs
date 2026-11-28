import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['livinglabs.bandanaira.cloud', '.bandanaira.cloud', 'localhost', '127.0.0.1'],
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://127.0.0.1:8001',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3003,
    allowedHosts: ['livinglabs.bandanaira.cloud', '.bandanaira.cloud', 'localhost', '127.0.0.1'],
  },
})
