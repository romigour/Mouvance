export const MANIFEST = {
  name: 'Mouvance',
  short_name: 'Mouvance',
  lang: 'fr',
  start_url: '/Mouvance/',
  scope: '/Mouvance/',
  display: 'standalone' as const,
  background_color: '#F2F5F7',
  theme_color: '#1C5D8F',
  icons: [
    { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    {
      src: 'maskable-icon-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
}
