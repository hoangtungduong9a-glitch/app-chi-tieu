import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/app-chi-tieu/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Quản lý chi tiêu',
        short_name: 'Chi tiêu',
        description: 'Ứng dụng quản lý chi tiêu cá nhân, chạy offline',
        lang: 'vi',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        // Android: chia sẻ ảnh chụp màn hình thẳng vào app.
        share_target: {
          action: 'nhan-anh',
          method: 'POST',
          enctype: 'multipart/form-data',
          params: { files: [{ name: 'anh', accept: ['image/*'] }] }
        },
        background_color: '#f8fafc',
        theme_color: '#0f172a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
        // Bộ đọc chữ khá nặng, chỉ tải khi dùng lần đầu rồi giữ lại để chạy offline.
        globIgnores: ['ocr/**'],
        importScripts: ['nhan-chia-se.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/ocr/'),
            handler: 'CacheFirst',
            options: { cacheName: 'doc-chu' }
          }
        ]
      }
    })
  ]
})
