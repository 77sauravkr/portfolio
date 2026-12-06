import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { main: page('index.html'), drowsiness: page('drowsiness/index.html'), stats: page('stats/index.html') },
    },
  },
})
