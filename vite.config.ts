import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/private/**',
        '**/IMG_*',
        '**/彩蛋照片.JPG',
        '**/木屋内景.png',
        '**/整体效果.png',
        '**/Our First Christmas as Three.png',
        '**/*.blend',
        '**/Clipboard*',
        '**/ChatGPT*',
      ],
    },
  },
  build: {
    // This single WebGL scene uses Three on its first frame. Keep one JS bundle
    // for the standalone, network-free edition as well as the hosted page.
    chunkSizeWarningLimit: 700,
  },
})
