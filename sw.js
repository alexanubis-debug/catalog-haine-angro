// Păstrează pe dispozitiv pozele, fonturile, stilurile și scripturile deja descărcate.
// Paginile și catalog.json vin mereu de pe site, ca modelele noi să apară imediat.
// Pentru a goli memoria la toți vizitatorii, mărește numărul din CACHE.
const CACHE = 'ajparis-1', LIMIT = 400, DAY = 24 * 60 * 60 * 1000;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

async function store(request, response) {
  const cache = await caches.open(CACHE);
  await cache.put(request, response);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - LIMIT))) await cache.delete(key);
}
async function answer(event, photo) {
  const {request} = event, saved = await (await caches.open(CACHE)).match(request);
  const refresh = () => fetch(request).then(response => {
    if (response.status === 200) event.waitUntil(store(request, response.clone()).catch(() => {}));
    return response;
  });
  if (!saved) return refresh();
  // Pozele se verifică cel mult o dată pe zi; codul, la fiecare vizită.
  if (!photo || !(Date.now() - Date.parse(saved.headers.get('date')) < DAY)) event.waitUntil(refresh().catch(() => {}));
  return saved;
}
self.addEventListener('fetch', event => {
  const {request} = event, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return;
  const photo = /^\/assets\/optimized\/.+\.webp$/.test(url.pathname);
  if (photo || /^\/assets\/.+\.(woff2?|ttf|svg)$/.test(url.pathname) || /^\/assets\/ajparis-wordmark\./.test(url.pathname) || (/\.(js|css)$/.test(url.pathname) && url.searchParams.has('v')))
    event.respondWith(answer(event, photo));
});
