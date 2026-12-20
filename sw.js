// Service worker simples: guarda a página inicial para abrir rápido e mesmo sem internet.
// Os links dos sistemas (Google) sempre vão à internet.
const CACHE = 'sisgma-v9';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/gcm.png', './icons/gma.png', './icons/taser.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARQUIVOS.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));   // um arquivo faltando não impede a instalação
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // rede primeiro (pega atualizações dos links); se estiver sem internet, usa o que foi guardado
  e.respondWith(
    fetch(req).then((res) => {
      const copia = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copia));
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
