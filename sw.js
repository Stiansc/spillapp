// Bump VERSION whenever app files change so iPads pick up the new version.
const VERSION = 'spillapp-v6';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'js/app.js',
  'js/core/store.js', 'js/core/players.js', 'js/core/sides.js', 'js/core/session.js', 'js/core/stats.js', 'js/core/keyinput.js', 'js/core/history.js',
  'js/games/index.js', 'js/games/rank.js', 'js/games/turns.js', 'js/games/femmerball.js', 'js/games/x01.js',
  'js/games/cricket.js', 'js/games/atc.js', 'js/games/frames.js', 'js/games/counter.js',
  'js/ui/dom.js', 'js/ui/home.js', 'js/ui/players.js', 'js/ui/newgame.js', 'js/ui/play.js',
  'js/ui/result.js', 'js/ui/stats.js', 'js/ui/settings.js', 'js/ui/history.js',
  'js/ui/play/femmerball.js', 'js/ui/play/dart.js', 'js/ui/play/frames.js', 'js/ui/play/counter.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)),
  );
});
