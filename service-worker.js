
/* L’Abeille Voyageuse — service worker PWA.
   Mise à jour automatique en ligne + fonctionnement hors connexion.
   Les chemins restent relatifs pour fonctionner sur GitHub Pages. */
'use strict';

const CACHE_PREFIX = 'abeille-voyageuse-';
const CACHE_VERSION = 'v2';
const SHELL_CACHE = CACHE_PREFIX + 'shell-' + CACHE_VERSION;
const RUNTIME_CACHE = CACHE_PREFIX + 'runtime-' + CACHE_VERSION;
const MAX_RUNTIME_ENTRIES = 120;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './css/rami.css',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // Chaque nouvelle version du SW prépare son shell avant de prendre la main.
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key =>
          key.startsWith(CACHE_PREFIX) &&
          key !== SHELL_CACHE &&
          key !== RUNTIME_CACHE
        )
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

async function trimRuntimeCache() {
  const cache = await caches.open(RUNTIME_CACHE);
  const keys = await cache.keys();

  if (keys.length > MAX_RUNTIME_ENTRIES) {
    const excess = keys.slice(0, keys.length - MAX_RUNTIME_ENTRIES);
    await Promise.all(excess.map(key => cache.delete(key)));
  }
}

async function fetchAndCache(request) {
  // "no-store" évite de reprendre une ancienne réponse du cache HTTP du navigateur.
  const response = await fetch(request, { cache: 'no-store' });

  if (response && response.ok && response.type === 'basic') {
    const cache = await caches.open(RUNTIME_CACHE);
    await cache.put(request, response.clone());
    await trimRuntimeCache();
  }

  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages : réseau en priorité, dernière page en cache si hors connexion.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-store' });

        if (response && response.ok) {
          const cache = await caches.open(SHELL_CACHE);
          await cache.put('./index.html', response.clone());
        }

        return response;
      } catch (_) {
        return (
          await caches.match(request) ||
          await caches.match('./index.html') ||
          Response.error()
        );
      }
    })());
    return;
  }

  // Ressources statiques : réseau en priorité pour obtenir les versions récentes.
  const isStatic = /\.(?:css|js|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|pdf|mp3|wav|ogg|mp4|webm)$/i.test(url.pathname);
  if (!isStatic) return;

  event.respondWith((async () => {
    try {
      return await fetchAndCache(request);
    } catch (_) {
      // En cas de coupure, utiliser la dernière copie connue.
      return (await caches.match(request)) || Response.error();
    }
  })());
});
