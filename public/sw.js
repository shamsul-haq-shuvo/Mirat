// Minimal pass-through service worker (v4).
// Intentionally does NOT intercept `fetch` navigation events so Android/tablet
// standalone WebAPK launches never stall on the splash screen.
// Opened Surahs and tafsir notes remain cached in localStorage for offline speed.

const CACHE_PREFIX = 'mirat-pwa-';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) || key.startsWith('revelation-pwa-'))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});
