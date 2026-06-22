import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' -> relative asset URLs, so the build works at a domain root or in
// any subfolder on a static host (e.g. uploaded via SFTP to /olgakuczak/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
