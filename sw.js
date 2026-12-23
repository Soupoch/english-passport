// Service worker : garde l'appli et son contenu en cache pour qu'elle marche même sans réseau.
// Stratégie : on répond tout de suite avec le cache, et on le met à jour en arrière-plan.
const VERSION = "20261223-154500";
const PREFIXE = "english-passport-";   // jamais « english-quest- » : ce sont les caches de l'ancienne appli
const CACHE = PREFIXE + VERSION;
const CACHE_AUDIO = "ep-audio";   // sons (audio/*.mp3, nommés par leur contenu) : jamais vidé par une mise à jour (audit lot B)
// index.html contient toute l'appli (code, styles, polices) : voir front/vite.config.ts
// « no-cache » : GitHub garde les pages 10 min ; sans cela, une nouvelle version pouvait s'installer avec l'ancienne page
const FICHIERS = ["./", "index.html", "config.js", "manifest.webmanifest",
  "icone-180.png", "icone-192.png", "icone-512.png", "media/londres.jpg",
  "img/histoires/index.json", "audio/index.json",   // les sons (audio/*.mp3) vont dans « ep-audio », au fur et à mesure ou via « Préparer la séance hors ligne »
  "lecons.json", "vocab.json", "verbes.json", "histoires.json", "cine.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "no-cache" }))).then(() => c.add("reels.json").catch(() => {}))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(cles => Promise.all(cles.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;   // la synchro Supabase passe directement
  if (/\/audio\/[0-9a-f]{8}\.mp3$/.test(url.pathname)) {   // un son ne change jamais : le cache d'abord, le réseau sinon
    e.respondWith(caches.open(CACHE_AUDIO).then(async c => (await c.match(e.request, { ignoreSearch: true }))
      || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const enCache = await c.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => enCache || Response.error());
    return enCache || reseau;
  }));
});
