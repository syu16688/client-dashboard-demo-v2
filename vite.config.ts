import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/client-dashboard-demo-v2/',
  plugins: [react()],
})
