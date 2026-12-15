const SHELL_CACHE = 'cryptolib-shell-v2'
const CONTENT_CACHE = 'cryptolib-content-v1'
const KNOWN_CACHES = [SHELL_CACHE, CONTENT_CACHE]
const PRECACHE = []

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('cryptolib-') && !KNOWN_CACHES.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith((async () => {
    const isHashedAsset = /\/assets\/.+-[A-Za-z0-9_-]{8,}\./.test(url.pathname)
    if (isHashedAsset) {
      const cachedAsset = await caches.match(request, { ignoreVary: true })
      if (cachedAsset) return cachedAsset
    }

    try {
      const response = await fetch(request)
      if (response.ok && response.type === 'basic') {
        const isContent = url.pathname.includes('/content/') || url.pathname.includes('/data/')
        const cache = await caches.open(isContent ? CONTENT_CACHE : SHELL_CACHE)
        await cache.put(request, response.clone())
      }
      return response
    } catch (error) {
      // Public static hosts may add Vary: Origin; requests here are same-origin only.
      const cached = await caches.match(request, { ignoreVary: true })
      if (cached) return cached
      if (request.mode === 'navigate') {
        const fallback = await caches.match('./index.html', { ignoreVary: true }) || await caches.match('./', { ignoreVary: true })
        if (fallback) return fallback
      }
      throw error
    }
  })())
})
