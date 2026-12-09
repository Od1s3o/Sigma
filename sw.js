// Sigma (control de gastos) — "service worker": guarda la app en el dispositivo para que
// funcione SIN CONEXIÓN. No toca tus datos (esos están en el almacenamiento local).
// Al publicar una versión nueva, cambia VERSION para que se actualice.
const VERSION = "sigma-v4.0.0";
// Todas las apps publicadas en la misma dirección (tu-usuario.github.io) comparten las cachés: el nombre lleva la carpeta para no pisarse.
const CARPETA = new URL(self.registration.scope).pathname;
const CACHE = `${VERSION}@${CARPETA}`;
const ARCHIVOS = [
  "./", "index.html", "estilos.css", "logica.js", "app.js", "sigma4.js", "manifest.webmanifest", "fuentes/intertight.woff",
  "iconos/apple-touch-icon.png", "iconos/apple-touch-icon-claro.png", "iconos/icono.svg", "iconos/icono-claro.svg",
  "iconos/icono-64.png", "iconos/icono-64-claro.png", "iconos/icono-192.png", "iconos/icono-192-claro.png",
  "iconos/icono-512.png", "iconos/icono-512-claro.png", "iconos/icono-mascara-512.png", "iconos/icono-mascara-512-claro.png",
  // Temas: los colores y las fotos tenues (unos 200 KB en total), para que funcionen sin conexión
  "temas/temas.js",
  "temas/fotos/abisal-oscuro.webp", "temas/fotos/alga-oscuro.webp", "temas/fotos/atlantico-oscuro.webp", "temas/fotos/bruma-claro.webp",
  "temas/fotos/bruma-oscuro.webp", "temas/fotos/cometa-claro.webp", "temas/fotos/cometa-oscuro.webp", "temas/fotos/coral-oscuro.webp",
  "temas/fotos/espuma-claro.webp", "temas/fotos/espuma-oscuro.webp", "temas/fotos/laguna-oscuro.webp", "temas/fotos/marino-oscuro.webp",
  "temas/fotos/medusa-oscuro.webp", "temas/fotos/nacar-claro.webp", "temas/fotos/nacar-oscuro.webp", "temas/fotos/nebulosa-oscuro.webp",
  "temas/fotos/pulsar-oscuro.webp", "temas/fotos/supernova-claro.webp", "temas/fotos/supernova-oscuro.webp", "temas/fotos/tahiti-oscuro.webp",
  "temas/fotos/turquesa-oscuro.webp",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)));
});

// Al activar, se borran las versiones anteriores de Sigma de ESTA carpeta (las cachés de otras apps de la misma dirección no se tocan)
const sobra = (k) => k !== CACHE && (
  (k.startsWith("sigma-") && (k.endsWith("@" + CARPETA) || !k.includes("@"))) || // versiones anteriores de Sigma aquí
  (CARPETA === "/oasis/" && k.startsWith("oasis-"))); // Sigma sustituye a Oasis en la misma carpeta
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((claves) => Promise.all(claves.filter(sobra).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// La app pide "activar" cuando el usuario acepta la actualización
self.addEventListener("message", (e) => { if (e.data === "activar") self.skipWaiting(); });

// Primero lo guardado; si no está, se descarga (solo archivos de la propia app).
// No se guarda en caché nada nuevo: solo los archivos de ARCHIVOS, al instalar.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
