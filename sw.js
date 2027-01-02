// Garde l'appli en mémoire pour qu'elle s'ouvre vite, même sans réseau.
const V = 'nicco-v16';
const FILES = ['./', 'index.html', 'accueil.html', 'calendrier.html', 'liste.html', 'objectifs.html', 'app.js', 'theme.js', 'firebase-config.js', 'manifest.webmanifest', 'icon2-192.png', 'icon2-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const mine = u.origin === location.origin;
  const lib = u.hostname === 'www.gstatic.com' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!mine && !lib) return;
  // Affiche tout de suite la version en mémoire, et met à jour en arrière-plan.
  e.respondWith(caches.open(V).then(c => c.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r }).catch(() => hit);
    return hit || net;
  })));
});
