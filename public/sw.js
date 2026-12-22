/* Trovia service worker: offline shell, cached static assets, never cached API data. */
const VERSION = 'trovia-v1'
const STATIC = `${VERSION}-static`
const PAGES = `${VERSION}-pages`
const OFFLINE_URL = '/offline'
const PRECACHE = [OFFLINE_URL, '/logo.png', '/icons/icon-192.png', '/icons/icon-512.png', '/manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // API calls and other origins always go to the network: account data is never stored offline.
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  // Pages: network first, fall back to the last copy, then to the offline page.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && !url.pathname.startsWith('/admin')) {
            const copy = res.clone()
            caches.open(PAGES).then((cache) => cache.put(request, copy))
          }
          return res
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(OFFLINE_URL))),
    )
    return
  }

  // Hashed build assets, fonts and images: cache first.
  if (url.pathname.startsWith('/_next/static/') || /\.(?:png|jpg|jpeg|svg|webp|gif|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(STATIC).then((cache) => cache.put(request, copy))
            }
            return res
          }),
      ),
    )
  }
})

// Shows push notifications when a push service is configured.
self.addEventListener('push', (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { body: event.data && event.data.text() } }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Trovia', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: data.url || '/' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.url) || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      const open = wins.find((w) => w.url.includes(target))
      return open ? open.focus() : self.clients.openWindow(target)
    }),
  )
})
