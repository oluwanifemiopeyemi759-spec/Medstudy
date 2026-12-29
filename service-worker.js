const CACHE = 'medstudy-shell-25';
const CORE = ['./', './index.html', './privacy.html', './delete-account.html', './owner-dashboard.html', './manifest.webmanifest', './icon.svg', './study-content.json', './study-library.json', './question-bank.json', './question-bank-expansion-a.json', './question-bank-expansion-b.json'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('medstudy-') && key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Keep API responses (including public configuration) out of the offline cache.
  if (url.pathname.startsWith('/api/')) return;
  // Course PDFs are stored in IndexedDB after the learner explicitly adds them.
  // Avoid caching a second copy of large PDFs in the service-worker cache.
  if (url.pathname.includes('/study-library/')) return;
  // Refresh lesson and question-bank JSON before reuse; keep a cached copy as the offline fallback.
  if (url.pathname.endsWith('.json')) {
    event.respondWith(fetch(request, { cache: 'no-store' }).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request)));
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put('./index.html', response.clone()));
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
    return response;
  })));
});
