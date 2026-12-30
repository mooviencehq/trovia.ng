import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Trovia — Local talent. Real impact.',
    short_name: 'Trovia',
    description: 'Find trusted local artisans and skilled professionals, or grow your services business.',
    start_url: '/login?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    lang: 'en-NG',
    dir: 'ltr',
    background_color: '#063f3f',
    theme_color: '#008080',
    categories: ['business', 'productivity', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Find work', url: '/dashboard/find-work', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Post a job', url: '/client/post-job', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Messages', url: '/dashboard/messages', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  }
}
