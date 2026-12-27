import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 2500 },
  plugins: [
    VitePWA({
      strategies: 'injectManifest', srcDir: 'src', filename: 'sw.js',
      injectManifest: { globPatterns: ['**/*.{js,css,html,png,svg,mp3,ogg,webmanifest}'], maximumFileSizeToCacheInBytes: 20_000_000 },
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      manifest: {
        name: "Nib's Meadow", short_name: "Nib's Meadow", description: 'A gentle place to poke at things.',
        display: 'fullscreen', orientation: 'landscape', background_color: '#c6ecf2', theme_color: '#8fd8c4', start_url: './', scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
