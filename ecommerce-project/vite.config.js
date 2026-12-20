import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/REPO_NAME/' : '/',
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
      },
      '/images': {
        target: 'http://localhost:3000',
      },
    },
  },
}))


