// Sigma (control de gastos) — "service worker": guarda la app en el dispositivo para que
// funcione SIN CONEXIÓN. No toca tus datos (esos están en el almacenamiento local).
// Al publicar una versión nueva, cambia VERSION para que se actualice.
const VERSION = "sigma-v3.0.0";
const ARCHIVOS = [
  "./", "index.html", "estilos.css", "logica.js", "app.js", "manifest.webmanifest", "fuentes/intertight.woff",
  "iconos/apple-touch-icon.png", "iconos/apple-touch-icon-claro.png", "iconos/icono.svg", "iconos/icono-claro.svg",
  "iconos/icono-64.png", "iconos/icono-64-claro.png", "iconos/icono-192.png", "iconos/icono-192-claro.png",
  "iconos/icono-512.png", "iconos/icono-512-claro.png", "iconos/icono-mascara-512.png", "iconos/icono-mascara-512-claro.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// La app pide "activar" cuando el usuario acepta la actualización
self.addEventListener("message", (e) => { if (e.data === "activar") self.skipWaiting(); });

// Primero lo guardado; si no está, se descarga (solo archivos de la propia app)
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
