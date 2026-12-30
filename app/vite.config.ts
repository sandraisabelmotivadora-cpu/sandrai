import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Salidas: dist (sitio web instalable), dist-sitio (el mismo, para elsercompleto.com/365diascondios), dist-enlace (vista por enlace) y dist-movil (tiendas).
export default defineConfig(({ mode }) => ({
  // Con ruta fija abre igual con barra final o sin ella.
  base: mode === 'sitio' ? '/365diascondios/' : './',
  build: { outDir: mode === 'production' ? 'dist' : `dist-${mode}`, assetsInlineLimit: 0, target: 'es2022' },
  plugins: [
    react(),
    (mode === 'production' || mode === 'sitio') && VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      workbox: { globPatterns: ['**/*.{js,css,html,json,jpg,png,woff2}'], maximumFileSizeToCacheInBytes: 3_000_000 },
      manifest: {
        name: '365 días con Dios', short_name: '365 con Dios', lang: 'es', description: 'Un encuentro diario con Dios, un día a la vez.',
        start_url: mode === 'sitio' ? '/365diascondios/' : './', scope: mode === 'sitio' ? '/365diascondios/' : './', display: 'standalone', background_color: '#FBF9F4', theme_color: '#FBF9F4',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}))
