/* Offline support: the games keep working without internet once installed. */
const CACHE = "kids-tutor-v1";
const FILES = [
  "./", "index.html", "parent.html", "home.css",
  "shared/engine.js","shared/mathgen.js","shared/sound.js","shared/pixel.js","shared/speaking.js",
  "year7/","year7/index.html","year7/style.css","year7/game.js","year7/content-maths.js","year7/content-words.js","year7/manifest.json","year7/icon-192.png","year7/icon-512.png",
  "year5/","year5/index.html","year5/style.css","year5/game.js","year5/content.js","year5/manifest.json","year5/icon-192.png","year5/icon-512.png",
  "icon-192.png","icon-512.png","manifest.json"
];
self.addEventListener("install", e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new URL(f, self.registration.scope).href))).then(()=>self.skipWaiting())); });
self.addEventListener("activate", e=>{ e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
/* network first (so updates arrive), fall back to the saved copy when offline */
self.addEventListener("fetch", e=>{
  if(e.request.method!=="GET" || new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(fetch(e.request).then(r=>{ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); return r; }).catch(()=>caches.match(e.request, {ignoreSearch:true})));
});
