const CACHE = 'pessebre-v44';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'story.js', 'audio.js', 'icon-192.png', 'manifest.webmanifest'];
// els dibuixos no canvien mai: es guarden al mòbil i no es tornen a baixar (així no parpellegen)
const FIGS = ['caganer', 'caganer-riu', 'caganer-radio', 'caganer-tron', 'pastor', 'bugadera', 'angel', 'castanyera', 'pescador', 'melcior', 'melcior-camell', 'gall-cantaire', 'tio-desembussat', 'pescador-sincer', 'barretina', 'bou', 'mula', 'filadora', 'dimoni', 'llenyataire', 'pastora', 'forner', 'patge', 'ovella', 'porro', 'ous', 'music', 'tio', 'gall'].map(f => `fig/${f}.webp`);

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([...SHELL, ...FIGS])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

// Xarxa primer per tenir sempre la versió nova; memòria cau si no hi ha connexió.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/fig/')) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return n; }))); return; }
  // no-cache: pregunta sempre al servidor si hi ha versió nova (si no, l'iPhone fa servir còpies de fins a 10 min)
  // si la xarxa triga més de 2,5 s (cobertura dolenta), s'obre amb la còpia guardada i la nova es desa per a la propera vegada
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); } return r; });
  const slow = new Promise(res => setTimeout(res, 2500)).then(() => caches.match(e.request, { ignoreSearch: true }));
  e.respondWith(new Promise((res, rej) => {
    let done = false; const ok = r => { if (r && !done) { done = true; res(r); } };
    net.then(ok, () => caches.match(e.request, { ignoreSearch: true }).then(r => r ? ok(r) : !done && rej(new Error('offline'))));
    slow.then(ok);
  }));
  e.waitUntil(net.catch(() => {}));
});

self.addEventListener('push', e => {
  let d = { title: 'El Caganer', body: 'Tens novetats al pessebre.' };
  try { d = { ...d, ...e.data.json() }; } catch {}
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage('refresh'))).then(() => self.registration.showNotification(d.title, { body: d.body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'pessebre-' + Date.now(), data: { url: './' } })));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return clients.openWindow(e.notification.data?.url || './');
  }));
});
