// Guarda solo las páginas genéricas de sin conexión y de app reiniciándose, y muestra avisos sin contenido empresarial.
const cacheName = "agntia-offline-v2";
const offlinePath = "/offline.html";
const waitPath = "/volviendo.html";
const noticePath = "/?acceso=1&avisos=1";

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    for (const path of [offlinePath, waitPath]) await cache.add(new Request(path, { cache: "reload", credentials: "omit" }));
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
  event.respondWith((async () => {
    const response = await fetch(request).catch(() => null);
    // VOLVIENDO_V1 - 502 en adelante lo pone Cloudflare cuando la app no contesta, casi siempre porque se está publicando.
    // En vez de su página de error sale la nuestra, que espera y vuelve a abrir sola.
    if (response && response.status < 502) return response;
    const cache = await caches.open(cacheName);
    return await cache.match(response ? waitPath : offlinePath) ?? response ?? Response.error();
  })());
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
