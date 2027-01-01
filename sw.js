const CACHE_NAME = 'gymcoach-local-v6';
const BASE = new URL('./', self.location.href);
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './EXERCISE_MEDIA_LICENSE_CC-BY-SA-4.0.txt',
  './data/exercises.json',
  './data/band-exercises.json',
  './data/exercise-media.json',
  './icons/app-icon.svg',
  './icons/app-icon-180.png',
  './icons/app-icon-192.png',
  './icons/app-icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(SHELL.map((path) => new URL(path, BASE)));
      const mediaResponse = await cache.match(new URL('./data/exercise-media.json', BASE));
      if (!mediaResponse) throw new Error('Exercise visual index is missing from the app shell.');
      const media = await mediaResponse.json();
      const visualUrls = Object.values(media).map((entry) => new URL(entry.asset, BASE));
      if (visualUrls.some((url) => url.origin !== self.location.origin)) {
        throw new Error('Exercise visuals must be hosted on this app origin.');
      }
      await cache.addAll(visualUrls);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith('gymcoach-local-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        if (request.mode === 'navigate') {
          return (await cache.match(new URL('./index.html', BASE))) ?? Response.error();
        }
        return Response.error();
      }
    })(),
  );
});
