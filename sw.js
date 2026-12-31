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
  if (req.method !== 'GET' || req.headers.has('range') || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? c.match('index.html') : undefined))))
  );
});
// Notification reçue du serveur d'envoi, application ouverte ou fermée (aucun coup ni code ne transite).
const TURN = PREFIX + 'turn';
const show = (title, o) => self.registration.showNotification(title, Object.assign({ icon: 'icon-192.png' }, o));
// Pastille sur l'icône : liste des parties en attente, partagée avec le menu et les jeux.
async function pastille(id) {
  try {
    const c = await caches.open('jeux-pastille'), r = await c.match('/pastille.json'), l = r ? await r.json() : [];
    if (!l.includes(id)) l.push(id);
    await c.put('/pastille.json', new Response(JSON.stringify(l)));
    if (self.navigator.setAppBadge) await self.navigator.setAppBadge(l.length);
  } catch (err) {}
}
self.addEventListener('push', e => {
  // Le texte est composé par le serveur ; après « # », le repère de la partie à ouvrir.
  const raw = e.data ? e.data.text() : '', m = /\n#([0-9a-f]{12})$/.exec(raw), id = m ? m[1] : '', text = m ? raw.slice(0, m.index) : raw;
  if (/ vous a écrit\.$/.test(text)) { e.waitUntil(show('Yams', { body: text, tag: 'message' + (id && '-' + id), data: { open: id, chat: true } })); return; }
  // Invitation d'un contact : le toucher ouvre le menu.
  if (/ vous propose /.test(text)) { e.waitUntil(show('Nos jeux', { body: text, tag: 'invitation', data: { url: '/' } })); return; }
  if (id) {
    e.waitUntil(Promise.all([show('Yams', { body: text, tag: TURN + '-' + id, renotify: true, data: { open: id } }), / a terminé /.test(text) ? null : pastille(id)]));
    return;
  }
  e.waitUntil(show('Yams', { body: 'Du nouveau dans votre partie.', tag: TURN, renotify: true }));
});
// Un toucher ramène au jeu, dans la partie concernée quand elle est connue.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  if (d.url) { e.waitUntil(self.clients.openWindow(d.url)); return; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) {
      if (!String(c.url).startsWith(self.registration.scope) || !('focus' in c)) continue;
      if (d.open) c.postMessage({ ouvrir: d.open, chat: !!d.chat });
      return c.focus();
    }
    return self.clients.openWindow('./' + (d.open ? '#ouvrir=' + d.open + (d.chat ? '&chat' : '') : ''));
  }));
});
