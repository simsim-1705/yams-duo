// Hors ligne : réseau d'abord, cache en secours.
const PREFIX = 'yams-';
const CACHE = PREFIX + 'shell-1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
// Ne supprime que les anciens caches de CE jeu (le domaine github.io est partagé avec d'autres sites).
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? c.match('index.html') : undefined))))
  );
});
// Notification reçue du serveur d'envoi, application ouverte ou fermée (aucun coup ni code ne transite).
self.addEventListener('push', e => {
  // Invitation d'un contact : la phrase est composée par le serveur d'envoi ; le toucher ouvre le menu.
  const invite = e.data ? e.data.text() : '';
  if (/ vous a écrit\.$/.test(invite)) {
    e.waitUntil(self.registration.showNotification('Yams', { body: invite, icon: 'icon-192.png', tag: 'message' }));
    return;
  }
  if (/ vous propose /.test(invite)) {
    e.waitUntil(self.registration.showNotification('Nos jeux', { body: invite, icon: 'icon-192.png', tag: 'invitation', data: { url: '/' } }));
    return;
  }
  e.waitUntil(self.registration.showNotification('Yams', { body: 'Du nouveau dans votre partie.', icon: 'icon-192.png', tag: PREFIX + 'turn', renotify: true }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.notification.data && e.notification.data.url) { e.waitUntil(self.clients.openWindow(e.notification.data.url)); return; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
