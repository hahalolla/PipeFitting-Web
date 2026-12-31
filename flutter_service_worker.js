'use strict';
const SCOPE = self.registration.scope;
const PREFIX = 'pipe-fitting:' + SCOPE + ':';
const CACHE = PREFIX + '4ecb6cd28b7dab27';
const PATHS = [
  "assets/AssetManifest.bin",
  "assets/AssetManifest.bin.json",
  "assets/AssetManifest.json",
  "assets/FontManifest.json",
  "assets/NOTICES",
  "assets/assets/catalog.sql",
  "assets/assets/fittings/branch.webp",
  "assets/assets/fittings/cap.webp",
  "assets/assets/fittings/clamp.webp",
  "assets/assets/fittings/coupling.webp",
  "assets/assets/fittings/elbow.webp",
  "assets/assets/fittings/flange.webp",
  "assets/assets/fittings/gasket.webp",
  "assets/assets/fittings/hanger.webp",
  "assets/assets/fittings/material.webp",
  "assets/assets/fittings/nipple.webp",
  "assets/assets/fittings/pipe.webp",
  "assets/assets/fittings/plug.webp",
  "assets/assets/fittings/reducer.webp",
  "assets/assets/fittings/tee.webp",
  "assets/assets/fittings/union.webp",
  "assets/assets/fonts/Roboto-Bold.ttf",
  "assets/assets/fonts/Roboto-Medium.ttf",
  "assets/assets/fonts/Roboto-Regular.ttf",
  "assets/assets/fonts/Roboto_LICENSE.txt",
  "assets/fonts/MaterialIcons-Regular.otf",
  "assets/packages/cupertino_icons/assets/CupertinoIcons.ttf",
  "assets/shaders/ink_sparkle.frag",
  "canvaskit/canvaskit.js",
  "canvaskit/canvaskit.wasm",
  "canvaskit/chromium/canvaskit.js",
  "canvaskit/chromium/canvaskit.wasm",
  "favicon.png",
  "flutter.js",
  "flutter_bootstrap.js",
  "icons/Icon-192.png",
  "icons/Icon-512.png",
  "icons/Icon-maskable-192.png",
  "icons/Icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "index.html",
  "main.dart.js",
  "manifest.json",
  "sqlite3.wasm",
  "version.json"
];
const URLS = new Set(PATHS.map(name => new URL(name, SCOPE).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Activate only after the entire calculator is available offline.
    await cache.addAll([...URLS].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(SCOPE)) return;
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  const key = url.href === SCOPE ? new URL('index.html', SCOPE).href : url.href;
  if (!URLS.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key);
    if (saved) return saved;
    const response = await fetch(event.request);
    if (response.ok && !response.redirected) await cache.put(key, response.clone());
    return response;
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'verify-offline' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const saved = new Set((await cache.keys()).map(request => request.url));
    event.ports[0].postMessage([...URLS].every(url => saved.has(url)));
  })());
});
