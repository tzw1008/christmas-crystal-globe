import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    // This single WebGL scene uses Three on its first frame. Keep one JS bundle
    // for the standalone, network-free edition as well as the hosted page.
    chunkSizeWarningLimit: 620,
  },
})
