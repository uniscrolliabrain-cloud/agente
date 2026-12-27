// Guarda solo la página genérica sin conexión y muestra avisos sin contenido empresarial.
const cacheName = "agntia-offline-v1";
const offlinePath = "/offline.html";
const noticePath = "/?acceso=1&avisos=1";

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(offlinePath, { cache: "reload", credentials: "omit" }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("agntia-offline-") && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.mode !== "navigate" || url.origin !== self.location.origin ||
      /^\/(?:api|metrics|modelos-voz)(?:\/|$)/.test(url.pathname)) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(offlinePath) ?? Response.error();
  }));
});
self.addEventListener("push", event => {
  if (event.data?.text() !== "aviso") return;
  event.waitUntil(self.registration.showNotification("AgntiaPro", {
    body: "Tienes un aviso. Abre tu espacio para verlo.",
    icon: "/agntiapro-icon.png?v=2",
    tag: "agntia-aviso",
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(noticePath));
});
