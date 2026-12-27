// Keeps the whole game on the phone so it opens without internet.
// Change VERSION with every update; the new files are used from the next launch.
const VERSION = 'zefet-9';
const FILES = ['./', 'index.html', 'near-art.js', 'scores.js', 'manifest.webmanifest',
  'fonts/karantina-hebrew-700-normal.woff2', 'fonts/karantina-latin-700-normal.woff2',
  'fonts/rubik-hebrew-500-normal.woff2', 'fonts/rubik-latin-500-normal.woff2',
  'fonts/rubik-hebrew-700-normal.woff2', 'fonts/rubik-latin-700-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png',
  'audio/menu.mp3', 'audio/drop.mp3', 'audio/roofs.mp3', 'audio/roofs-acid.mp3', 'audio/netanya.mp3', 'audio/netanya-acid.mp3',
  'audio/roofs2.mp3', 'audio/roofs2-acid.mp3', 'audio/netanya2.mp3', 'audio/netanya2-acid.mp3',
  'audio/roofs3.mp3', 'audio/roofs3-acid.mp3', 'audio/netanya3.mp3', 'audio/netanya3-acid.mp3'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('zefet-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
