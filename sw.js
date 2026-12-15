// StudyFlow: sempre pega a versão mais nova quando tem internet; sem internet usa a cópia salva
const V = 'sf-v12';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'flow.js', 'manifest.webmanifest', 'icons/dragon-icon-192.png', 'icons/dragon-icon-512.png', 'icons/dragon-apple-touch-icon.png', 'icons/dragon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sf-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // dados do Google e login sempre pela internet
  if (/googleapis\.com$|accounts\.google\.com$|googleusercontent\.com$/.test(u.hostname)) return;
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return res; };
  if (u.origin === location.origin) {
    // arquivos do app: internet primeiro (sem cache do navegador), cópia salva se estiver offline
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))));
    return;
  }
  // fontes: cópia salva primeiro
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
});
