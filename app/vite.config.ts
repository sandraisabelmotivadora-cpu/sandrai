import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Tres salidas: dist (sitio web instalable), dist-enlace (vista por enlace) y dist-movil (tiendas).
export default defineConfig(({ mode }) => ({
  base: './',
  build: { outDir: mode === 'production' ? 'dist' : `dist-${mode}`, assetsInlineLimit: 0, target: 'es2022' },
  plugins: [
    react(),
    mode === 'production' && VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      workbox: { globPatterns: ['**/*.{js,css,html,json,jpg,png,woff2}'], maximumFileSizeToCacheInBytes: 3_000_000 },
      manifest: {
        name: '365 días con Dios', short_name: '365 con Dios', lang: 'es', description: 'Un encuentro diario con Dios, un día a la vez.',
        start_url: './', scope: './', display: 'standalone', background_color: '#FBF9F4', theme_color: '#FBF9F4',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}))
