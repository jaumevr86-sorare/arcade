// Només serveix per rebre avisos: no guarda cap fitxer ni toca cap petició
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.t || "Big Chance", { body: m.b || "Obre l'app per veure les alineacions.", tag: m.k, renotify: !!m.k, icon: "icon-192.png?big", badge: "icon-192.png?big", lang: m.l || "ca" }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { const w = l.find(c => c.url.startsWith(self.registration.scope)); return w ? w.focus() : self.clients.openWindow("./"); }));
});
