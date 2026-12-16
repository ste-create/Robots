self.addEventListener('install', e => {
  e.waitUntil(caches.open('dad-game-v2').then(c => c.addAll(['./', './ИГРАТЬ.html', './index.html', './manifest.json'])));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
