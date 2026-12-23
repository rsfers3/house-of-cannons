// Answers for House of Cannons. The page itself always comes from the net when
// there is one, so an update shows at once. Everything else never changes under
// its name, so the copy on the device is as good as new. The game fills the
// shelf itself, only with complete versions (src/place.ts).
const SHELF = 'house-of-cannons'
const HOME = new URL('./', self.location).href
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
const page = async (request) => {
  const kept = await (await caches.open(SHELF)).match(HOME)
  if (!kept) return fetch(request)
  const slow = new Promise((ok) => setTimeout(() => ok(kept), 4000))
  return Promise.race([fetch(request).then((r) => (r.ok ? r : kept), () => kept), slow])
}
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || !url.href.startsWith(HOME)) return
  if (e.request.mode === 'navigate') return e.respondWith(page(e.request))
  if (url.pathname.includes('/assets/')) e.respondWith(caches.open(SHELF).then((s) => s.match(url.href.split('?')[0])).then((hit) => hit || fetch(e.request)))
})
