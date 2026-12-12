// Sigma (control de gastos) — la APLICACIÓN: pantallas, formularios y guardado.
// Funciona igual en iPhone, Android y Windows (se instala desde el navegador).
// Los cálculos están en logica.js (objeto L), que tiene sus propias pruebas.
"use strict";

// ═════════════════════════ Utilidades ═════════════════════════

const $ = (sel) => document.querySelector(sel);

// Los elementos vacíos (null, undefined o false) se ignoran al añadir hijos:
// así nunca aparece la palabra «null» escrita en pantalla.
for (const fn of ["append", "prepend", "replaceChildren"]) {
  const original = Element.prototype[fn];
  Element.prototype[fn] = function (...x) {
    return original.apply(this, x.flat(Infinity).filter((y) => y != null && y !== false));
  };
}

// Crea elementos HTML de forma segura: el texto nunca se interpreta como código
function h(tag, props = {}, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "style") for (const [p, val] of Object.entries(v)) p.startsWith("--") ? el.style.setProperty(p, val) : (el.style[p] = val);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value") el.value = v;
    else if (k === "checked") el.checked = !!v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const hijo of hijos.flat(Infinity)) if (hijo != null && hijo !== false) el.append(hijo.nodeType ? hijo : String(hijo));
  return el;
}
const SVG = "http://www.w3.org/2000/svg";
function s(tag, attrs = {}, texto) {
  const e = document.createElementNS(SVG, tag);
  for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (texto != null) e.textContent = texto;
  return e;
}

// Iconos de línea
const RUTAS = {
  mes: "M7 3v4M17 3v4M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  fijos: "M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h16M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H1",
  metas: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  anio: "M3 21h18M7 17v-5M12 17V6M17 17v-8",
  mas: "M5 12h.01M12 12h.01M19 12h.01",
  plus: "M12 5v14M5 12h14", izq: "M15 18l-6-6 6-6", der: "M9 18l6-6-6-6",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3", cerrar: "M18 6L6 18M6 6l12 12",
  borrar: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6", check: "M20 6L9 17l-5-5",
  candado: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z",
  etiqueta: "M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01",
  luna: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z", guardar: "M12 3v12M7 10l5 5 5-5M5 21h14",
  restaurar: "M12 21V9M7 14l5-5 5 5M5 3h14", escudo: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01", editar: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  banco: "M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18", filtro: "M3 6h18M7 12h10M10 18h4",
  reglas: "M4 7h10M4 12h9M4 17h6M15 16l2.5 2.5L22 14", importar: "M14 3v5h5M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM12 11v6M9 14l3 3 3-3",
  dispositivos: "M3 5h13v9H3zM1 18h17M18 8h5v12h-5z", trofeo: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3",
  aviso: "M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  movil: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
  hucha: "M12 2v4M8 8h8M5 12a7 6 0 0 1 14 0v2a7 6 0 0 1-14 0z",
  amigos: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  campana: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  compartir: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13",
  ojo: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  ojoNo: "M9.9 5.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.6 3.5M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20",
  sigma: "M17 5H7l6 7-6 7h10", doc: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",
  persona: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  cuentas: "M2 7h20v12H2zM2 11h20M6 15h4", qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4",
  teclado: "M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10",
  micro: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3",
  // categorías
  carrito: "M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.5L21 8H6.2M9.5 21h.01M17.5 21h.01", casa: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  bus: "M6 17V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v11zM6 12h12M8 20v-3M16 20v-3M9 15h.01M15 15h.01", copa: "M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v8M8 21h8",
  play: "M3 5h18v14H3zM10 9l5 3-5 3z", salud: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  ropa: "M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z", ingreso: "M12 3v12M7 10l5 5 5-5M4 17v3h16v-3",
  cafe: "M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h2a2 2 0 0 1 0 4h-2M8 2v3M12 2v3", regalo: "M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7C10 3 7 3 7 5s3 2 5 2zM12 7c2-4 5-4 5-2s-3 2-5 2z",
  libro: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5", avion: "M2 16l20-8-7 13-3-6zM12 15l10-7",
  pesa: "M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11",
  repetir: "M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4", bandera: "M5 21V4M5 4h11l-2 4 2 4H5",
};
function icono(nombre, grosor = 1.9) {
  const e = s("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": nombre === "mas" ? 3.2 : grosor, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" });
  e.append(s("path", { d: RUTAS[nombre] }));
  return e;
}

// Colores apagados para las categorías (a juego con el diseño)
const PALETA = {
  claro: ["#5E8A70", "#B07A57", "#7F7AB0", "#5F88A0", "#A88A3A", "#9A6E8C", "#7A8C4E", "#A86A5A", "#6F7E8C", "#8C806B"],
  oscuro: ["#93BDA3", "#D6A584", "#A9A5D6", "#8FB4CB", "#D4B970", "#C59BB8", "#AABD7E", "#D29A8A", "#A3B1BF", "#BCAF98"],
};
const temaOscuro = () => document.documentElement.dataset.tema === "oscuro";
const colorIndice = (i) => PALETA[temaOscuro() ? "oscuro" : "claro"][i % L.NUM_COLORES];
const colorCat = (c) => (D && c in D.colores ? colorIndice(D.colores[c]) : "#8C806B");
const COLOR_NIVEL = { ok: null, cerca: "var(--ocre)", pasado: "var(--terracota)" };

// ═════════════════════════ Estado ═════════════════════════

let D = null; // datos: movimientos, fijos, préstamos, metas…
let AJ = { tema: "auto", tono: "oro", acabado: "billete", noirPuro: false, graficos: false, op: {}, texto: "normal", pin: false, instalarVisto: false, nombre: "", saludo: true, privado: false }; // ajustes de este dispositivo
const t0 = L.hoy();
function filtroVacio() { return { tipo: "todos", prioridad: "todas", categoria: "", semana: false, etiqueta: "", todos: false, min: null, max: null, desde: "", hasta: "", revisar: false }; }
const est = {
  pagina: "mes", sub: null, anio: t0.getFullYear(), mes: t0.getMonth() + 1, anioVista: t0.getFullYear(), buscar: "",
  filtro: filtroVacio(),
  sellos: new Set(), // metas cuyo sello ya se ha animado en esta sesión
  seleccion: null, orden: "fecha", carteraAbierta: false, demo: null, cifraPrev: null,
};
const esMesActual = (a, m) => a === L.hoy().getFullYear() && m === L.hoy().getMonth() + 1;
const nombreMes = (a, m) => `${L.MESES[m - 1]} ${a}`;
const mesMin = (m) => L.MESES[m - 1].toLowerCase();

// ═════════════════════════ Guardado (con cifrado opcional) ═════════════════════════
// Sin PIN: los datos se guardan tal cual en este dispositivo.
// Con PIN: se cifran con AES-256-GCM y una clave sacada del PIN (PBKDF2-SHA-256, 600.000 vueltas).
// Cada clave tiene su «sal» aleatoria de 16 bytes y CADA cifrado usa un IV aleatorio nuevo de 12 bytes.

const CLAVE_DATOS = "cg.datos", CLAVE_CIFRADO = "cg.cifrado", CLAVE_AJUSTES = "cg.ajustes";
const ITER = 600000; // vueltas de PBKDF2 (recomendación OWASP para SHA-256)
let claveCripto = null, salCripto = null, iterCripto = ITER;
const cod = new TextEncoder(), decod = new TextDecoder();
function aB64(buf) {
  const b = new Uint8Array(buf); let r = "";
  for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(r);
}
const deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const salNueva = () => crypto.getRandomValues(new Uint8Array(16));
async function derivarClave(secreto, sal, iteraciones = ITER) {
  const base = await crypto.subtle.importKey("raw", cod.encode(secreto), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: iteraciones, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function cifrar(obj, clave, sal, iteraciones = ITER) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // nuevo en cada cifrado: repetir un IV con la misma clave rompe AES-GCM
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, clave, cod.encode(JSON.stringify(obj)));
  return { v: 2, it: iteraciones, sal: aB64(sal), iv: aB64(iv), datos: aB64(ct) };
}
async function descifrar(paquete, secreto) {
  const sal = deB64(paquete.sal), it = paquete.it || 310000; // sin «it»: copia de Oasis (310.000 vueltas)
  const clave = await derivarClave(secreto, sal, it);
  const plano = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deB64(paquete.iv) }, clave, deB64(paquete.datos));
  return { obj: JSON.parse(decod.decode(plano)), clave, sal, it };
}

let colaGuardado = Promise.resolve();
function guardar() {
  if (est.demo) return Promise.resolve(); // modo demostración: nada se guarda
  const copia = JSON.parse(JSON.stringify(D));
  colaGuardado = colaGuardado.then(async () => {
    try {
      if (AJ.pin && claveCripto) {
        localStorage.setItem(CLAVE_CIFRADO, JSON.stringify(await cifrar(copia, claveCripto, salCripto, iterCripto)));
        localStorage.removeItem(CLAVE_DATOS);
      } else localStorage.setItem(CLAVE_DATOS, JSON.stringify(copia));
    } catch (e) { aviso("No se pudo guardar: " + e.message); }
  });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  return colaGuardado;
}
const guardarAjustes = () => localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(AJ));

// Hace un cambio y ofrece deshacerlo durante unos segundos
async function conDeshacer(texto, cambio) {
  const antes = JSON.stringify(D);
  cambio();
  await guardar();
  render();
  aviso(texto, "Deshacer", async () => { D = L.normalizar(JSON.parse(antes)); await guardar(); render(); aviso("Deshecho"); });
}

// ═════════════════════════ Avisos, hojas y diálogos ═════════════════════════

let tAviso;
function aviso(texto, boton, accion) {
  const a = $("#toast");
  a.replaceChildren(h("span", { text: texto }), boton ? h("button", { text: boton, onclick: () => { a.hidden = true; accion(); } }) : "");
  a.hidden = false;
  clearTimeout(tAviso);
  tAviso = setTimeout(() => (a.hidden = true), boton ? 7000 : 2800);
}

let cerrarHojaActual = null;
function abrirHoja(titulo, construir, alCerrar) {
  cerrarHoja();
  const capa = $("#capa-hoja");
  const hoja = h("div", { class: "hoja", role: "dialog", "aria-modal": "true", "aria-label": titulo });
  // append «a prueba de huecos»: ignora null/false (piezas opcionales) y aplana listas, como h()
  const anadir = hoja.append.bind(hoja);
  hoja.append = (...x) => anadir(...x.flat(Infinity).filter((y) => y != null && y !== false));
  const cerrar = () => { capa.hidden = true; capa.replaceChildren(); cerrarHojaActual = null; if (alCerrar) alCerrar(); };
  hoja.append(h("div", { class: "asa" }), h("div", { class: "cab-hoja" }, h("h2", { text: titulo }), h("button", { class: "cerrar", "aria-label": "Cerrar", onclick: cerrar }, icono("cerrar"))));
  construir(hoja, cerrar);
  capa.replaceChildren(hoja);
  capa.hidden = false;
  capa.onclick = (e) => { if (e.target === capa) cerrar(); };
  deslizarParaCerrar(hoja, cerrar);
  cerrarHojaActual = cerrar;
  return cerrar;
}
function cerrarHoja() { if (cerrarHojaActual) cerrarHojaActual(); }

// 4.1.1 · Deslizar una hoja hacia abajo para cerrarla (como en las apps del iPhone).
// Desde el asa o el título, siempre; desde el contenido, solo si la hoja está arriba del todo (si no, desliza el contenido como siempre).
function deslizarParaCerrar(panel, cerrar) {
  let y0 = 0, x0 = 0, dy = 0, t0 = 0, posible = false, arrastrando = false;
  panel.addEventListener("touchstart", (e) => {
    arrastrando = false; dy = 0;
    if (e.touches.length !== 1) { posible = false; return; }
    const t = e.touches[0]; y0 = t.clientY; x0 = t.clientX; t0 = Date.now();
    const area = e.target.closest && e.target.closest("textarea");
    posible = !!e.target.closest(".asa, .cab-hoja") || (panel.scrollTop <= 0 && !(area && area.scrollTop > 0));
  }, { passive: true });
  panel.addEventListener("touchmove", (e) => {
    if (!posible) return;
    const t = e.touches[0], ddy = t.clientY - y0, ddx = t.clientX - x0;
    if (!arrastrando) {
      if (Math.abs(ddy) < 8 && Math.abs(ddx) < 8) return;
      if (ddy <= 0 || Math.abs(ddx) > Math.abs(ddy)) { posible = false; return; } // hacia arriba o de lado: no es para cerrar
      arrastrando = true;
      panel.style.animation = "none"; panel.style.transition = "none";
      if (document.activeElement && panel.contains(document.activeElement)) document.activeElement.blur(); // baja el teclado
    }
    e.preventDefault();
    dy = Math.max(0, ddy);
    panel.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const soltar = () => {
    if (!arrastrando) return;
    arrastrando = false; posible = false;
    const rapido = dy / Math.max(1, Date.now() - t0) > 0.6 && dy > 40;
    panel.style.transition = "transform .22s cubic-bezier(.2, .8, .2, 1)";
    if (dy > Math.min(140, panel.offsetHeight * 0.3) || rapido) {
      panel.style.transform = "translateY(105%)";
      setTimeout(() => { if (panel.isConnected) cerrar(); }, sinMovimiento() ? 0 : 200);
    } else panel.style.transform = "";
  };
  panel.addEventListener("touchend", soltar);
  panel.addEventListener("touchcancel", soltar);
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarHoja(); });

function confirmar(texto, botonSi = "Sí", peligro = true) {
  return new Promise((resolver) => {
    const capa = h("div", { class: "capa" });
    const fin = (v) => { capa.remove(); resolver(v); };
    const panel = h("div", { class: "hoja", role: "alertdialog" }, h("div", { class: "asa" }),
      h("p", { text: texto, style: { fontSize: "17px", fontWeight: "600", margin: "8px 2px 18px", whiteSpace: "pre-line" } }),
      h("div", { class: "botones" },
        h("button", { class: "boton " + (peligro ? "peligro" : "primario"), text: botonSi, onclick: () => fin(true) }),
        h("button", { class: "boton", text: "Cancelar", onclick: () => fin(false) })));
    capa.append(panel);
    capa.onclick = (e) => { if (e.target === capa) fin(false); };
    deslizarParaCerrar(panel, () => fin(false)); // deslizar hacia abajo = cancelar
    document.body.append(capa);
  });
}

// ─────────── Piezas de formulario ───────────
const campo = (etiqueta, input) => h("label", { class: "campo" }, h("span", { text: etiqueta }), input);
function entradaImporte(valor, grande = false, ph = "0,00") {
  return h("input", { type: "text", inputmode: "decimal", placeholder: grande ? ph + " €" : ph, class: grande ? "importe num" : "num", value: valor ? L.aTexto(valor) : "", autocomplete: "off", "aria-label": "Importe en euros" });
}
function leerImporte(input, nombre) {
  const v = L.aCentimos(input.value);
  if (v == null || v <= 0) { aviso(`Escribe un importe válido en «${nombre}»`); input.focus(); return null; }
  return v;
}
function segmento(opciones, actual, alCambiar, etiqueta) {
  const cont = h("div", { class: "segmento", role: "radiogroup", "aria-label": etiqueta || null });
  opciones.forEach((o, i) => {
    const b = h("button", { type: "button", text: o, role: "radio", "aria-checked": String(i === actual), class: i === actual ? "activo" : "" });
    b.onclick = () => { [...cont.children].forEach((x, j) => { x.className = j === i ? "activo" : ""; x.setAttribute("aria-checked", String(j === i)); }); alCambiar(i); };
    cont.append(b);
  });
  return cont;
}
function interruptor(etiqueta, activo, alCambiar) {
  const b = h("button", { type: "button", class: "interruptor", role: "switch", "aria-checked": String(activo) }, h("span", { class: "pista" }), h("span", { text: etiqueta }));
  b.onclick = () => { activo = !activo; b.setAttribute("aria-checked", String(activo)); alCambiar(activo); };
  return b;
}
// Chips de categoría (+ crear una nueva)
function selectorCategoria(actual, alElegir, { sinIngresos = false } = {}) {
  // Cuadrícula de iconos: se elige más rápido con el pulgar
  const cont = h("div", { class: "rejilla-cat", role: "radiogroup", "aria-label": "Categoría" });
  const pintar = () => {
    cont.replaceChildren();
    for (const c of D.categorias) {
      if (sinIngresos && c === "Ingresos") continue;
      const ic = iconoCat(c);
      const circulo = h("i", { "aria-hidden": "true" }, ic ? icono(ic, 2) : (c[0] || "?").toUpperCase());
      circulo.style.background = colorCat(c);
      cont.append(h("button", { type: "button", role: "radio", "aria-checked": String(c === actual), class: c === actual ? "elegido" : "", onclick: () => { actual = c; alElegir(c); pintar(); } },
        circulo, h("span", { text: c })));
    }
    const nueva = h("button", { type: "button", class: "nueva", onclick: () => {
      const input = h("input", { type: "text", placeholder: "Nombre", enterkeyhint: "done", style: { height: "44px", fontSize: "16px", gridColumn: "1 / -1" } });
      const ok = () => { const n = input.value.trim(); if (n) { actual = L.asegurarCategoria(D, n); alElegir(actual); } pintar(); };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } });
      input.addEventListener("blur", ok);
      nueva.replaceWith(input); input.focus();
    } }, h("i", { "aria-hidden": "true" }, icono("plus", 2)), h("span", { text: "Nueva" }));
    cont.append(nueva);
  };
  pintar();
  cont.elegir = (c) => { actual = c; pintar(); };
  return cont;
}
function barra(frac, color, marca, gruesa) {
  const b = h("div", { class: "barra" + (gruesa ? " gruesa" : "") + (!color || color === "var(--acento)" ? " metal" : "") }, h("i", { style: { width: Math.min(100, Math.max(0, frac * 100)) + "%", "--c": color || "var(--acento)" } }));
  if (marca != null) b.append(h("b", { style: { left: Math.min(100, marca * 100) + "%" } }));
  return b;
}
const dato = (e, v, clase = "") => h("div", { class: "dato" }, h("span", { text: e }), h("span", { class: clase, text: v }));
const letra = (texto, color) => h("span", { class: "letra", style: color ? { background: color, color: "#fff" } : null, text: texto });

// ═════════════════════════ Navegación ═════════════════════════

const PAGINAS = [
  { id: "mes", nombre: "Mes", icono: "mes" }, { id: "fijos", nombre: "Fijos", icono: "fijos" },
  { id: "metas", nombre: "Metas", icono: "metas" }, { id: "anio", nombre: "Balance", icono: "anio" }, { id: "mas", nombre: "Más", icono: "mas" },
];
function pintarNav() {
  $("#nav").replaceChildren(
    h("div", { class: "marca" }, logoSigma(30), "Sigma"),
    ...PAGINAS.map((p) => h("button", { class: est.pagina === p.id ? "activa" : "", "aria-label": p.nombre, "aria-current": est.pagina === p.id ? "page" : null, onclick: () => irA(p.id) },
      icono(p.icono), h("span", { class: "nombre", text: p.nombre }))));
}
function irA(pagina, sub = null) {
  est.pagina = pagina; est.sub = sub;
  render();
  window.scrollTo(0, 0);
}
function render() {
  if (!D) return;
  pintarNav();
  const c = $("#contenido");
  const scroll = window.scrollY;
  c.replaceChildren();
  const paginas = { mes: paginaMes, fijos: paginaFijos, metas: paginaMetas, anio: paginaAnio, mas: paginaMas };
  const subs = { prestamos: subPrestamos, categorias: subCategorias, reglas: subReglas, logros: subLogros, compartidos: subCompartidos, cuentas: subCuentas, etiquetas: subEtiquetas };
  if (est.pagina === "metas" && !est.sub) L.actualizarColchon(D);
  if (est.pagina !== "mes" || est.sub) quitarCabeceraFija();
  (est.sub ? subs[est.sub] : paginas[est.pagina])(c);
  pintarFab(); pintarBarraSeleccion();
  window.scrollTo(0, scroll);
}
function cabeza(titulo, pequeno, ...acciones) {
  return h("div", { class: "cabeza" }, h("h1", {}, titulo, pequeno ? h("small", { text: pequeno }) : null), h("span", { class: "hueco" }), ...acciones);
}
const botonMas = (etiqueta, accion) => h("button", { class: "redondo", "aria-label": etiqueta, onclick: accion }, icono("plus", 2.3));
const volver = (texto = "Más") => h("button", { class: "volver", onclick: () => irA("mas") }, icono("izq"), texto);

// ═════════════════════════ Página: MES ═════════════════════════

function paginaMes(c) {
  const { anio, mes } = est;
  const p = L.prevision(D, anio, mes);
  const dis = L.disponible(D, anio, mes);

  const actual = esMesActual(anio, mes);
  const sal = saludo();
  const titulo = op("carrusel") ? carruselMeses() : h("div", { class: "titulo-mes" },
    h("button", { class: "flecha", "aria-label": "Mes anterior", onclick: () => cambiarMes(-1) }, icono("izq")),
    h("h1", { style: { font: "inherit", margin: "0" } }, L.MESES[mes - 1], h("small", { text: String(anio) })),
    h("button", { class: "flecha", "aria-label": "Mes siguiente", onclick: () => cambiarMes(1) }, icono("der")),
    actual ? null : h("button", { class: "pastilla neutra", style: { marginLeft: "6px" }, text: "Hoy", onclick: () => { const t = L.hoy(); est.anio = t.getFullYear(); est.mes = t.getMonth() + 1; render(); } }));
  const cab = h("div", { class: "cab-mes" + (op("carrusel") ? " con-carrusel" : "") },
    avatar(),
    h("div", { style: { minWidth: "0", flex: "1" } }, sal ? h("div", { class: "saludo", text: sal }) : null, op("carrusel") ? null : titulo),
    botonPrivado(),
    h("button", { class: "icono-btn", "aria-label": "Añadir movimiento", onclick: () => hojaMovimiento() }, icono("plus", 2.2)));
  c.append(cab);
  if (op("carrusel")) c.append(titulo);
  prepararCabeceraFija(cab, `${L.MESES[mes - 1]} ${anio}`, p.momento === 0 && dis ? dis.restante : null);

  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));

  // ── La tarjeta (con la cartera de cuentas detrás, si la eliges) y los botones de acción ──
  const tarjeta = tarjetaMes(p, dis, anio, mes);
  const heroe = h("div", { class: "bloque" }, op("cartera") && D.cuentas.length > 1 && p.momento === 0 ? cartera(tarjeta) : tarjeta, accionesMes(anio, mes));
  if (op("metaAhorro")) heroe.append(h("div", { class: "zen-oculto", style: { marginTop: "12px" } }, bloqueMetaAhorro(p)));
  // Avisos de topes (solo el mes en curso)
  if (p.momento === 0) {
    const avisos = [];
    for (const t of L.estadoTopes(D, anio, mes)) {
      if (t.nivel === "pasado") avisos.push(["terracota", `Te has pasado ${L.euros(t.gastado - t.tope)} en ${t.cat}`, `Tope de ${L.eurosRedondo(t.tope)} al mes · ${t.prioridad}`]);
      else if (t.nivel === "cerca") avisos.push(["ocre", `${t.cat}: llevas ${L.eurosRedondo(t.gastado)} de ${L.eurosRedondo(t.tope)}`, `Te quedan ${L.euros(t.quedan)} este mes` + (t.diaLimite ? ` · a este ritmo llegarás el día ${t.diaLimite}` : "")]);
      else if (t.diaLimite) avisos.push(["ocre", `A este ritmo, el día ${t.diaLimite} llegarás al tope de ${t.cat}`, `Llevas ${L.eurosRedondo(t.gastado)} de ${L.eurosRedondo(t.tope)}`]);
    }
    if (avisos.length) heroe.append(h("div", { class: "avisos" }, avisos.slice(0, 4).map(([cl, t1, t2]) =>
      h("button", { class: "aviso-tope " + cl, onclick: () => irA("metas") }, icono("aviso"), h("span", {}, t1, h("span", { class: "t2", text: t2 }))))));
    heroe.append(...notasFuturos(), ...notasMes());
    const porRevisar = op("revisar") ? D.movimientos.filter((m) => m.revisar).length : 0;
    if (porRevisar) heroe.append(h("button", { class: "nota-aviso", onclick: () => { est.filtro.revisar = true; est.filtro.todos = true; render(); } }, icono("bandera"),
      h("span", {}, h("b", { text: porRevisar === 1 ? "Tienes 1 movimiento por revisar" : `Tienes ${porRevisar} movimientos por revisar` }), h("span", { class: "t2", text: "Toca para verlos" }))));
  }
  izq.append(heroe);
  if (!esInstalada() && !AJ.instalarVisto) izq.append(h("div", { class: "zen-oculto" }, tarjetaInstalar(true)));
  if (op("notasMes")) izq.append(h("div", { class: "bloque zen-oculto" }, bloqueNotaMes(anio, mes)));

  // ── Día a día ──
  izq.append(h("div", { class: "bloque zen-oculto" }, h("div", { class: "sub", style: { display: "flex", justifyContent: "space-between", fontWeight: "700" } },
    h("span", { text: "Gasto del día a día (sin fijos)" }), actual ? h("span", { text: `Hoy, ${L.hoy().getDate()}` }) : null), tiraDias(anio, mes)));

  // ── Cifras del mes ──
  const ahorroPrev = p.ingresos - p.gastoPrevisto;
  izq.append(h("div", { class: "bloque caja estad zen-oculto" },
    h("div", {}, h("span", { class: "e", text: "Ingresos" }), h("span", { class: "v verde", text: L.euros(p.ingresoReal) })),
    h("div", {}, h("span", { class: "e", text: "Gastos" }), h("span", { class: "v", text: L.euros(p.gastoReal) })),
    p.momento === -1 ? h("div", {}, h("span", { class: "e", text: "Ahorro" }), h("span", { class: "v" + (p.ingresoReal - p.gastoReal < 0 ? " terracota" : ""), text: L.conSigno(p.ingresoReal - p.gastoReal) }))
      : h("div", {}, h("span", { class: "e", text: "Ahorro previsto" }), h("span", { class: "v" + (ahorroPrev < 0 ? " terracota" : ""), text: L.conSigno(ahorroPrev) }))));

  // ── Añadir rápido ──
  const rap = h("div", { class: "rapidos" });
  if (!D.fijos.length) rap.append(h("button", { class: "chip", onclick: () => irA("fijos") }, icono("plus"), "Crear gastos fijos (alquiler, Netflix…)"));
  const clave = L.claveMes(anio, mes);
  for (const f of [...D.fijos].filter((x) => L.tocaEnMes(x, anio, mes)).sort((a, b) => a.dia - b.dia)) {
    const hecho = L.hecho(f, clave);
    rap.append(h("button", { class: "chip" + (hecho ? " hecho" : ""), onclick: () => anadirRapido(f) }, hecho ? icono("check") : h("span", { class: "punto", style: { background: colorCat(f.categoria) } }),
      `${f.concepto} · ${f.tipo === "ingreso" ? "+" : ""}${L.eurosRedondo(f.importe)}`));
  }
  izq.append(h("div", { class: "bloque zen-oculto" }, h("h2", { class: "titulo", text: "Añadir rápido" }), campoApuntar(), rap));
  // lo que te deben (o debes) los amigos, si hay algo pendiente
  const tc = L.totalesCompartidos(D);
  if (tc.meDeben || tc.debo) izq.append(h("button", { class: "bloque caja aviso-compartidos zen-oculto", onclick: () => irA("mas", "compartidos") }, icono("amigos"),
    h("span", {}, [tc.meDeben ? `Te deben ${L.euros(tc.meDeben)}` : null, tc.debo ? `debes ${L.euros(tc.debo)}` : null].filter(Boolean).join(" · ")), h("span", { class: "chev", style: { display: "flex", marginLeft: "auto" } }, icono("der"))));

  // ── En qué se va ──
  const bc = bloqueCategorias(p); bc.classList.add("zen-oculto");
  der.append(bc);
  const comp = bloqueAnioAnterior(anio, mes);
  if (comp) { comp.classList.add("zen-oculto"); der.append(comp); }

  // ── Movimientos ──
  const lista = h("div");
  const buscador = h("input", { type: "search", placeholder: "Buscar", value: est.buscar, enterkeyhint: "search", "aria-label": "Buscar movimientos" });
  buscador.addEventListener("input", () => { est.buscar = buscador.value; est.verHasta = 0; pintarMovimientos(lista); });
  const nf = filtrosActivos();
  const ordenes = ["fecha", "importe", "categoria"];
  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Movimientos", est.filtro.todos ? h("span", { class: "der", text: "todos los meses" }) : null),
    h("div", { class: "buscador" }, h("div", { class: "campo-buscar" }, icono("buscar"), buscador),
      h("button", { class: "redondo claro", "aria-label": "Filtros", onclick: hojaFiltros }, icono("filtro"))),
    op("ordenar") ? h("div", { class: "ordenar" }, segmento(["Fecha", "Importe", "Categoría"], Math.max(0, ordenes.indexOf(est.orden)), (i) => { est.orden = ordenes[i]; pintarMovimientos(lista); }, "Ordenar por")) : null,
    nf.length ? h("div", { class: "filtros-activos" }, nf.map(([t, quitar]) => h("button", { class: "pastilla", onclick: () => { quitar(); render(); } }, t, icono("cerrar")))) : null,
    lista));
  pintarMovimientos(lista);
}

function cambiarMes(d) { [est.anio, est.mes] = L.sumarMeses(est.anio, est.mes, d); render(); }

function tiraDias(a, m) {
  const total = L.diasMes(a, m);
  const dia = esMesActual(a, m) ? L.hoy().getDate() : null;
  const futuro = !dia && L.claveMes(a, m) > L.claveMes(L.hoy().getFullYear(), L.hoy().getMonth() + 1);
  const porDia = Array(total + 1).fill(0);
  for (const x of L.movimientosMes(D, a, m)) if (x.tipo === "gasto" && !x.fijo && !x.prestamo) porDia[+x.fecha.slice(8)] += x.importe;
  const max = Math.max(1, ...porDia);
  const W = 350, H = 56, paso = W / total, ancho = Math.min(8, paso * 0.62);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "dias", preserveAspectRatio: "none", role: "img", "aria-label": "Gasto variable por día del mes" });
  for (let d = 1; d <= total; d++) {
    const x = (d - 1) * paso + (paso - ancho) / 2;
    const pasado = futuro ? false : dia ? d <= dia : true;
    if (!pasado) { svg.append(s("rect", { x, y: H - 3, width: ancho, height: 3, rx: 1.5, fill: "var(--futuro)" })); continue; }
    const alto = Math.max(3, (H - 4) * porDia[d] / max);
    svg.append(s("rect", { x, y: H - alto, width: ancho, height: alto, rx: ancho / 2, fill: d === dia ? "var(--texto)" : porDia[d] ? "url(#sg-metal-v)" : "var(--futuro)" }, null));
  }
  return svg;
}

function bloqueCategorias(p) {
  const b = h("div", { class: "bloque" });
  b.append(h("h2", { class: "titulo" }, "En qué se va", p.mesesBase ? h("span", { class: "der leyenda-media" }, h("b"), "lo habitual") : null));
  const porCat = {};
  let total = 0;
  for (const m of L.movimientosMes(D, est.anio, est.mes)) if (m.tipo === "gasto") { porCat[m.categoria] = (porCat[m.categoria] || 0) + m.importe; total += m.importe; }
  for (const [cat, t] of Object.entries(D.topes)) if (t > 0 && !(cat in porCat)) porCat[cat] = 0;
  const filas = Object.entries(porCat).sort((a, b) => b[1] - a[1]);
  if (!filas.length) { b.append(h("div", { class: "caja vacio", text: "Aún no hay gastos este mes. Toca + para añadir el primero." })); return b; }
  let escala = 1;
  for (const [k, v] of filas) escala = Math.max(escala, v, p.mediaCat[k] || 0);
  for (const [cat, v] of filas) {
    const tope = D.topes[cat];
    let barraEl, imp;
    if (tope > 0) {
      const frac = v / tope;
      const nivel = frac > 1 ? "pasado" : frac >= 0.8 ? "cerca" : "ok";
      barraEl = barra(frac, COLOR_NIVEL[nivel] || colorCat(cat));
      imp = h("span", { class: "imp" + (nivel === "pasado" ? " terracota" : nivel === "cerca" ? " ocre" : "") }, L.euros(v), h("small", { text: `de ${L.eurosRedondo(tope)}` }));
    } else {
      barraEl = barra(v / escala, colorCat(cat), p.mediaCat[cat] ? p.mediaCat[cat] / escala : null);
      imp = h("span", { class: "imp" }, L.euros(v), h("small", { text: total ? `${Math.round(v * 100 / total)} %` : "" }));
    }
    b.append(h("button", { class: "fila-cat", onclick: () => hojaCategoria(cat) },
      h("span", { class: "nom" }, h("span", { class: "punto", style: { background: colorCat(cat) } }), h("span", { text: cat })), barraEl, imp));
  }
  return b;
}

// Frente al mismo mes del año pasado (si es el mes en curso, hasta el mismo día, para que sea justo)
function bloqueAnioAnterior(anio, mes) {
  const antes = L.movimientosMes(D, anio - 1, mes);
  if (!antes.some((x) => x.tipo === "gasto")) return null;
  const tope = esMesActual(anio, mes) ? L.hoy().getDate() : 31;
  const suma = (lista) => {
    const r = { gastos: 0, ingresos: 0, cat: {} };
    for (const x of lista) {
      if (+x.fecha.slice(8) > tope) continue;
      if (x.tipo === "ingreso") r.ingresos += x.importe;
      else { r.gastos += x.importe; r.cat[x.categoria] = (r.cat[x.categoria] || 0) + x.importe; }
    }
    return r;
  };
  const ya = suma(L.movimientosMes(D, anio, mes)), ant = suma(antes);
  const dif = ya.gastos - ant.gastos, pct = ant.gastos ? Math.round((dif * 100) / ant.gastos) : null;
  const cats = [...new Set([...Object.keys(ya.cat), ...Object.keys(ant.cat)])].map((c) => [c, (ya.cat[c] || 0) - (ant.cat[c] || 0)])
    .filter(([, d]) => Math.abs(d) >= 100).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4);
  const signo = (d) => (d > 0 ? "+" : d < 0 ? "−" : "") + L.euros(Math.abs(d));
  const b = h("div", { class: "bloque" }, h("h2", { class: "titulo" }, `Frente a ${mesMin(mes)} de ${anio - 1}`, tope < 31 ? h("span", { class: "der", text: `hasta el día ${tope}` }) : null));
  b.append(h("div", { class: "caja comparar" },
    h("div", { class: "frase-comp" }, dif === 0 ? "Gastas lo mismo que hace un año" : `Gastas ${L.euros(Math.abs(dif))} ${dif > 0 ? "más" : "menos"}`,
      pct != null && dif !== 0 ? h("span", { class: dif > 0 ? "terracota" : "verde", text: ` (${dif > 0 ? "+" : "−"}${Math.abs(pct)} %)` }) : null),
    h("div", { class: "dos-anios" },
      h("div", {}, h("span", { class: "versal", text: String(anio) }), h("b", { class: "num", text: L.euros(ya.gastos) })),
      h("div", {}, h("span", { class: "versal", text: String(anio - 1) }), h("b", { class: "num", text: L.euros(ant.gastos) }))),
    cats.map(([c, d]) => h("div", { class: "dato" }, h("span", {}, insigniaCat(c), c), h("span", { class: "num " + (d > 0 ? "terracota" : "verde"), text: signo(d) }))),
    ant.ingresos || ya.ingresos ? h("div", { class: "dato", style: { borderBottom: "0" } }, h("span", { text: "Ingresos" }), h("span", { class: "num", text: `${L.euros(ya.ingresos)} · antes ${L.euros(ant.ingresos)}` })) : null));
  return b;
}

function filtrosActivos() {
  const f = est.filtro, r = [];
  if (f.tipo !== "todos") r.push([f.tipo === "gastos" ? "Solo gastos" : "Solo ingresos", () => (f.tipo = "todos")]);
  if (f.prioridad !== "todas") r.push([`Prioridad: ${f.prioridad}`, () => (f.prioridad = "todas")]);
  if (f.categoria) r.push([f.categoria, () => (f.categoria = "")]);
  if (f.semana) r.push(["Últimos 7 días", () => (f.semana = false)]);
  if (f.etiqueta) r.push(["#" + f.etiqueta, () => (f.etiqueta = "")]);
  if (f.todos) r.push(["En todos los meses", () => (f.todos = false)]);
  if (f.revisar) r.push(["Por revisar", () => (f.revisar = false)]);
  if (f.min != null || f.max != null) r.push([f.min != null && f.max != null ? `De ${L.eurosRedondo(f.min)} a ${L.eurosRedondo(f.max)}` : f.min != null ? `Desde ${L.eurosRedondo(f.min)}` : `Hasta ${L.eurosRedondo(f.max)}`, () => { f.min = null; f.max = null; }]);
  if (f.desde || f.hasta) r.push([f.desde && f.hasta ? `Del ${L.fechaES(f.desde)} al ${L.fechaES(f.hasta)}` : f.desde ? `Desde el ${L.fechaES(f.desde)}` : `Hasta el ${L.fechaES(f.hasta)}`, () => { f.desde = ""; f.hasta = ""; }]);
  return r;
}

function pintarMovimientos(cont) {
  const q = L.normal(est.buscar);
  const f = est.filtro;
  const hace7 = L.iso(new Date(L.hoy().getFullYear(), L.hoy().getMonth(), L.hoy().getDate() - 6));
  // En «todos los meses» se busca en todo el historial (del más reciente al más antiguo)
  const base = f.todos ? [...D.movimientos].sort((x, y) => y.fecha.localeCompare(x.fecha) || y.id.localeCompare(x.id)) : L.movimientosMes(D, est.anio, est.mes, true);
  let lista = base.filter((m) =>
    (f.min == null || m.importe >= f.min) && (f.max == null || m.importe <= f.max) && (!f.desde || m.fecha >= f.desde) && (!f.hasta || m.fecha <= f.hasta) &&
    (!q || L.normal(m.concepto + " " + m.categoria + " " + (m.nota || "")).includes(q)) &&
    (f.tipo === "todos" || (f.tipo === "gastos") === (m.tipo === "gasto")) &&
    (f.prioridad === "todas" || (m.tipo === "gasto" && L.prioridadDe(D, m.categoria) === f.prioridad)) &&
    (!f.categoria || m.categoria === f.categoria) && (!f.semana || m.fecha >= hace7) && (!f.etiqueta || L.etiquetasDe(m).includes(f.etiqueta)) && (!f.revisar || m.revisar));
  cont.replaceChildren();
  // Buscando en un solo mes: atajo para buscar lo mismo en todos
  if (q && !f.todos) cont.append(h("button", { class: "pastilla busca-todo", onclick: () => { f.todos = true; render(); } }, icono("buscar"), `Buscar «${est.buscar.trim()}» en todos los meses`));
  if (!lista.length) {
    cont.append(q || filtrosActivos().length ? h("div", { class: "vacio", text: f.todos ? "Nada coincide en ningún mes" : "Nada coincide con la búsqueda o los filtros" })
      : estadoVacio("sigma", "Aún no hay movimientos", `Apunta tu primer gasto o ingreso de ${mesMin(est.mes)}.`, "Añadir movimiento", () => hojaMovimiento()));
    return;
  }
  // cuánto suma cada movimiento en los totales (lo que «no cuenta» no suma; una devolución resta del gasto)
  const valor = (m) => (m.noCuenta ? 0 : m.tipo === "ingreso" ? m.importe : -m.importe);
  // Al buscar o filtrar: cuántos hay y cuánto suman
  if (q || filtrosActivos().length) {
    let g = 0, i = 0;
    for (const m of lista) { if (m.noCuenta) continue; if (m.tipo === "ingreso" && !m.devolucion) i += m.importe; else g += m.tipo === "ingreso" ? -m.importe : m.importe; }
    cont.append(h("div", { class: "resumen-busq" }, h("span", { text: `${lista.length} ${lista.length === 1 ? "movimiento" : "movimientos"}` }),
      h("span", { class: "num" }, g ? `gastos ${L.euros(g)}` : "", g && i ? " · " : "", i ? `ingresos ${L.euros(i)}` : "")));
  }
  const tope = est.verHasta || 200;
  const anioHoy = L.hoy().getFullYear();
  const hoyI = L.hoyISO(), ayer = L.iso(new Date(L.hoy().getFullYear(), L.hoy().getMonth(), L.hoy().getDate() - 1));
  const sel = est.seleccion;
  const fila = (m) => {
    const ing = m.tipo === "ingreso";
    const marcado = sel && sel.has(m.id);
    const extra = (m.fijo ? " · fijo" : m.prestamo ? " · préstamo" : m.compartido ? " · compartido" : m.futuro ? " · futuro" : "") + (m.devolucion ? " · devolución" : "") + (m.noCuenta ? " · no cuenta" : "");
    const b = h("button", { class: "item" + (m.noCuenta ? " no-cuenta" : "") + (marcado ? " marcado" : ""), "aria-pressed": sel ? String(!!marcado) : null,
      onclick: () => { if (b.dataset.sinClick) return; abrirMovimiento(m); } },
      sel ? h("span", { class: "check-sel" + (marcado ? " si" : "") }, marcado ? icono("check", 2.6) : null) : null,
      insigniaCat(m.categoria),
      h("span", { class: "medio" }, h("div", { class: "t1" }, m.concepto, op("revisar") && m.revisar ? h("span", { class: "bandera" }, icono("bandera", 2.2)) : null),
        h("div", { class: "t2" }, m.categoria + extra + (D.cuentas.length > 1 ? " · " + ((D.cuentas.find((x) => x.id === L.cuentaDe(D, m)) || {}).nombre || "") : ""),
          L.etiquetasDe(m).filter((e) => !m.concepto.toLowerCase().includes("#" + e)).slice(0, 2).map((e) => h("span", { class: "etiqueta-chip", text: "#" + e })))),
      importeEl((ing ? "+" : "−") + L.euros(m.importe), ing ? "verde" : ""));
    return sel ? b : deslizable(b, m);
  };
  // Ordenar por importe: lista plana, de mayor a menor
  if (est.orden === "importe" && op("ordenar")) {
    const ul = h("div", { class: "lista" });
    for (const m of [...lista].sort((a, b) => b.importe - a.importe).slice(0, tope)) ul.append(fila(m));
    cont.append(ul);
  } else if (est.orden === "categoria" && op("ordenar")) {
    // Por categoría: un grupo por categoría con su total
    const grupos = new Map();
    for (const m of lista) { if (!grupos.has(m.categoria)) grupos.set(m.categoria, []); grupos.get(m.categoria).push(m); }
    const orden = [...grupos.entries()].map(([c, ms]) => [c, ms, ms.reduce((s, m) => s + valor(m), 0)]).sort((a, b) => a[2] - b[2]);
    for (const [c, ms, tot] of orden) {
      cont.append(h("div", { class: "dia" }, h("span", { text: c }), h("span", { class: "num tot-dia", text: tot < 0 ? "−" + L.euros(-tot) : L.conSigno(tot) })));
      cont.append(h("div", { class: "lista" }, ms.slice(0, tope).map(fila)));
    }
  } else {
    // Por fecha (lo normal): por días, con separadores de semana y el total de cada día
    const totDia = {}, totSem = {};
    for (const m of lista) { totDia[m.fecha] = (totDia[m.fecha] || 0) + valor(m); const k = +lunesDe(m.fecha); totSem[k] = (totSem[k] || 0) + valor(m); }
    let dia = "", semana = null, ul;
    for (const m of lista.slice(0, tope)) {
      if (m.fecha !== dia) {
        dia = m.fecha;
        const lun = lunesDe(dia);
        if (+lun !== semana) {
          semana = +lun;
          const ts = totSem[semana];
          cont.append(h("div", { class: "sep-sem" }, h("span", { text: etiquetaSemana(lun) }), h("b", { class: "num", text: ts < 0 ? "−" + L.euros(-ts) : L.conSigno(ts) })));
        }
        cont.append(h("div", { class: "dia" }, h("span", { text: dia === hoyI ? "Hoy" : dia === ayer ? "Ayer" : L.fechaLarga(dia).replace(/^./, (x) => x.toUpperCase()) + (+dia.slice(0, 4) !== anioHoy ? ` de ${dia.slice(0, 4)}` : "") }),
          h("span", { class: "num tot-dia", text: totDia[dia] < 0 ? "−" + L.euros(-totDia[dia]) : L.conSigno(totDia[dia]) })));
        ul = h("div", { class: "lista" }); cont.append(ul);
      }
      ul.append(fila(m));
    }
  }
  if (lista.length > tope) cont.append(h("button", { class: "boton", style: { marginTop: "12px" }, text: `Ver ${Math.min(200, lista.length - tope)} más (quedan ${lista.length - tope})`, onclick: () => { est.verHasta = tope + 200; pintarMovimientos(cont); } }));
  if (!sel && esTactil() && !AJ.pistaGestos && lista.length) {
    cont.append(h("p", { class: "sub pista-gestos", text: "Truco: desliza un movimiento a la izquierda para borrarlo, a la derecha para repetirlo hoy, o mantenlo pulsado para elegir varios." }));
  }
}

function hojaFiltros() {
  abrirHoja("Filtrar movimientos", (hoja, cerrar) => {
    const f = { ...est.filtro };
    const tipos = ["todos", "gastos", "ingresos"], prios = ["todas", ...L.PRIORIDADES];
    const sel = h("select", { "aria-label": "Categoría" }, h("option", { value: "", text: "Todas las categorías" }), D.categorias.map((c) => h("option", { value: c, text: c })));
    sel.value = f.categoria;
    const etqs = L.resumenEtiquetas(D);
    const selE = h("select", { "aria-label": "Etiqueta" }, h("option", { value: "", text: "Todas las etiquetas" }), etqs.map((e) => h("option", { value: e.etiqueta, text: "#" + e.etiqueta })));
    selE.value = f.etiqueta || "";
    const minI = entradaImporte(f.min, false, "Mínimo"), maxI = entradaImporte(f.max, false, "Máximo");
    minI.setAttribute("aria-label", "Importe mínimo"); maxI.setAttribute("aria-label", "Importe máximo");
    const desdeI = h("input", { type: "date", value: f.desde || "", "aria-label": "Desde" }), hastaI = h("input", { type: "date", value: f.hasta || "", "aria-label": "Hasta" });
    hoja.append(h("label", { class: "campo" }, h("span", { text: "Buscar en" })), segmento(["Este mes", "Todos los meses"], f.todos ? 1 : 0, (i) => (f.todos = i === 1)),
      h("label", { class: "campo" }, h("span", { text: "Tipo" })), segmento(["Todos", "Gastos", "Ingresos"], tipos.indexOf(f.tipo), (i) => (f.tipo = tipos[i])),
      h("label", { class: "campo" }, h("span", { text: "Prioridad de la categoría" })), segmento(["Todas", "Esencial", "Importante", "Prescindible"], prios.indexOf(f.prioridad), (i) => (f.prioridad = prios[i])),
      campo("Categoría", sel), etqs.length ? campo("Etiqueta", selE) : null,
      h("label", { class: "campo" }, h("span", { text: "Importe (€)" })), h("div", { class: "dos-campos" }, minI, maxI),
      h("label", { class: "campo" }, h("span", { text: "Fechas" })), h("div", { class: "dos-campos" }, desdeI, hastaI),
      interruptor("Solo los últimos 7 días", f.semana, (v) => (f.semana = v)),
      h("div", { class: "botones dos" }, h("button", { class: "boton", text: "Quitar filtros", onclick: () => { est.filtro = filtroVacio(); cerrar(); render(); } }),
        h("button", { class: "boton primario", text: "Aplicar", onclick: () => {
          f.categoria = sel.value; f.etiqueta = selE.value;
          const lee = (x) => (x.value.trim() ? L.aCentimos(x.value) : null);
          f.min = lee(minI); f.max = lee(maxI);
          if (f.min != null && f.max != null && f.min > f.max) [f.min, f.max] = [f.max, f.min];
          f.desde = desdeI.value; f.hasta = hastaI.value;
          if (f.desde && f.hasta && f.desde > f.hasta) [f.desde, f.hasta] = [f.hasta, f.desde];
          est.filtro = f; est.verHasta = 0; cerrar(); render();
        } })));
  });
}

async function anadirRapido(f) {
  const clave = L.claveMes(est.anio, est.mes);
  if (L.hecho(f, clave) && !(await confirmar(`«${f.concepto}» ya está anotado en ${mesMin(est.mes)}.\n¿Añadirlo otra vez?`, "Añadir otra vez", false))) return;
  const antes = JSON.stringify(D);
  const mov = L.anotarFijo(D, f, est.anio, est.mes);
  await guardar(); render();
  aviso(`Añadido: ${f.concepto} · ${L.euros(f.importe)}`, "Deshacer", async () => { D = L.normalizar(JSON.parse(antes)); await guardar(); render(); });
  avisarTopeTrasGuardar(mov);
}

function avisarTopeTrasGuardar(mov) {
  if (mov.tipo !== "gasto") return;
  const t = L.estadoTopes(D, +mov.fecha.slice(0, 4), +mov.fecha.slice(5, 7)).find((x) => x.cat === mov.categoria);
  if (!t || t.nivel === "ok") return;
  setTimeout(() => aviso(t.nivel === "pasado" ? `Te has pasado ${L.euros(t.gastado - t.tope)} del tope de ${t.cat}` : `${t.cat}: te quedan ${L.euros(t.quedan)} de tu tope`), 2900);
}

// ─────────── Formulario de movimiento (con aviso antes de guardar) ───────────
function hojaMovimiento(mov, previo) {
  const editando = !!mov;
  let tipo = mov ? mov.tipo : (previo && previo.tipo) || "gasto";
  let categoria = mov ? mov.categoria : (previo && previo.categoria) || (tipo === "ingreso" && D.categorias.includes("Ingresos") ? "Ingresos" : D.categorias.find((c) => c !== "Ingresos") || D.categorias[0]);
  let categoriaTocada = editando || !!(previo && previo.categoria);
  abrirHoja(editando ? "Editar movimiento" : "Nuevo movimiento", (hoja, cerrar) => {
    const importe = entradaImporte(mov ? mov.importe : previo && previo.importe, true);
    const avisoVivo = h("div", { class: "aviso-vivo", "aria-live": "polite" });
    const datalistId = "conceptos-" + Date.now();
    const concepto = h("input", { type: "text", placeholder: "Ej.: compra en el súper", value: mov ? mov.concepto : (previo && previo.concepto) || "", list: datalistId, autocomplete: "off", enterkeyhint: "done" });
    const vistos = new Map();
    for (const m of D.movimientos) vistos.set(m.concepto.toLowerCase(), m);
    const datalist = h("datalist", { id: datalistId }, [...vistos.values()].slice(-80).reverse().map((m) => h("option", { value: m.concepto })));
    const fechaDef = esMesActual(est.anio, est.mes) ? L.hoyISO() : L.fechaISO(est.anio, est.mes, 1);
    const fecha = h("input", { type: "date", value: mov ? mov.fecha : fechaDef });
    const cats = selectorCategoria(categoria, (c) => { categoria = c; categoriaTocada = true; actualizarAviso(); });
    const nota = h("textarea", { rows: "2", placeholder: "Opcional. Usa #etiquetas: #viaje-roma", value: mov ? mov.nota || "" : (previo && previo.nota) || "" });
    const selCuenta = D.cuentas.length > 1 ? selectorCuenta(mov ? L.cuentaDe(D, mov) : previo && previo.cuenta) : null;
    let cuentaTocada = editando || !!(previo && previo.cuenta);
    if (selCuenta) selCuenta.addEventListener("change", () => (cuentaTocada = true));
    const avisoRaro = h("div", { class: "aviso-vivo plegable", "aria-live": "polite" });
    const avisoRep = h("div", { class: "aviso-vivo plegable", "aria-live": "polite" });
    let devolucion = !!(mov && mov.devolucion), noCuenta = !!(mov && mov.noCuenta), revisar = !!(mov && mov.revisar);
    const intDevol = h("div", {}, interruptor("Es una devolución", devolucion, (v) => {
      devolucion = v;
      if (v && categoria === "Ingresos") { categoria = D.categorias.find((c) => c !== "Ingresos"); cats.elegir(categoria); }
      if (!v && !editando) { categoria = L.asegurarCategoria(D, "Ingresos"); cats.elegir(categoria); }
    }), h("p", { class: "sub", style: { margin: "2px 0 0" }, text: "Te devuelven algo que compraste: resta del gasto de su categoría en vez de contar como ingreso." }));
    intDevol.hidden = tipo !== "ingreso";
    const opcionesMov = h("div", { class: "caja opciones-mov" }, intDevol,
      h("div", {}, interruptor("No contar en el presupuesto", noCuenta, (v) => (noCuenta = v)), h("p", { class: "sub", style: { margin: "2px 0 0" }, text: "Queda apuntado, pero no baja lo que te queda ni sale en las estadísticas (p. ej., un gasto de trabajo que te devuelven)." })),
      op("revisar") ? interruptor("Marcar para revisar", revisar, (v) => (revisar = v)) : null);

    function actualizarAviso() {
      avisoVivo.className = "aviso-vivo"; avisoVivo.textContent = "";
      avisoRaro.className = "aviso-vivo plegable"; avisoRaro.textContent = "";
      avisoRep.className = "aviso-vivo plegable"; avisoRep.textContent = "";
      if (op("repetido") && !editando) {
        const r = L.posibleRepetido(D, concepto.value, L.aCentimos(importe.value), fecha.value, tipo);
        if (r) { avisoRep.className = "aviso-vivo plegable ocre"; avisoRep.textContent = `Ya tienes «${r.concepto}» de ${L.euros(r.importe)} ese día. ¿Lo habías apuntado?`; }
      }
      if (tipo !== "gasto" || noCuenta) return;
      const v = L.aCentimos(importe.value);
      const raro = L.gastoInusual(D, categoria, v, fecha.value, mov && mov.id);
      if (raro) { avisoRaro.className = "aviso-vivo plegable ocre"; avisoRaro.textContent = `Ojo: es ${String(raro.veces).replace(".", ",")} veces lo que sueles gastar en ${categoria} (${L.euros(raro.mediana)}). ¿Está bien el importe?`; }
      const av = L.avisoGasto(D, categoria, v, fecha.value, mov && mov.id);
      if (!av) return;
      if (av.categoria) {
        const a = av.categoria;
        avisoVivo.className = "aviso-vivo " + (a.nivel === "pasado" ? "terracota" : a.nivel === "cerca" ? "ocre" : "verde");
        avisoVivo.textContent = a.exceso > 0 ? `Te pasarás ${L.euros(a.exceso)} de tu tope de ${a.cat}` : `Con este gasto: ${L.eurosRedondo(a.despues)} de ${L.eurosRedondo(a.tope)} en ${a.cat}`;
      } else if (av.presupuesto) {
        const a = av.presupuesto;
        avisoVivo.className = "aviso-vivo " + (a.nivel === "pasado" ? "terracota" : a.nivel === "cerca" ? "ocre" : "suave");
        avisoVivo.textContent = a.exceso > 0 ? `Te pasarás ${L.euros(a.exceso)} del presupuesto` : `Te quedarán ${L.euros(a.tope - a.despues)} del presupuesto`;
      }
    }
    importe.addEventListener("input", actualizarAviso);
    fecha.addEventListener("change", actualizarAviso);
    concepto.addEventListener("input", actualizarAviso);
    // Categoría automática según tus reglas o lo que pusiste otras veces
    concepto.addEventListener("change", () => {
      if (editando) return;
      const auto = L.sugerirCategoria(D, concepto.value, tipo);
      if (auto && !categoriaTocada) { categoria = auto; cats.elegir(auto); actualizarAviso(); }
      if (selCuenta && !cuentaTocada) selCuenta.value = L.sugerirCuenta(D, concepto.value, categoria) || D.cuentas[0].id;
      const prev = vistos.get(concepto.value.trim().toLowerCase());
      if (prev && !importe.value) { importe.value = L.aTexto(prev.importe); actualizarAviso(); }
    });

    const guardarMov = async () => {
      const imp = leerImporte(importe, "importe"); if (imp == null) return;
      const con = concepto.value.trim(); if (!con) { aviso("Escribe un concepto"); concepto.focus(); return; }
      if (!fecha.value) { aviso("Elige una fecha"); return; }
      categoria = L.asegurarCategoria(D, categoria);
      let guardado;
      const extra = {};
      if (nota.value.trim()) extra.nota = nota.value.trim();
      if (selCuenta && selCuenta.value !== D.cuentas[0].id) extra.cuenta = selCuenta.value;
      if (tipo === "ingreso" && devolucion) extra.devolucion = true;
      if (noCuenta) extra.noCuenta = true;
      if (revisar && op("revisar")) extra.revisar = true;
      const raro = tipo === "gasto" && !editando ? L.gastoInusual(D, categoria, imp, fecha.value) : null;
      if (editando) {
        delete mov.nota; delete mov.cuenta; delete mov.devolucion; delete mov.noCuenta; if (op("revisar")) delete mov.revisar;
        Object.assign(mov, { importe: imp, concepto: con, fecha: fecha.value, categoria, tipo }, extra);
        if (mov.prestamo) for (const pr of D.prestamos) for (const pg of pr.pagos || []) if (pg.mov === mov.id) { pg.importe = imp; pg.fecha = fecha.value; }
        guardado = mov; aviso("Cambios guardados");
      } else {
        guardado = { id: L.nuevoID(), fecha: fecha.value, concepto: con, categoria, importe: imp, tipo, ...extra };
        D.movimientos.push(guardado);
        aviso(`Añadido: ${con} · ${L.euros(imp)}`);
      }
      est.anio = +fecha.value.slice(0, 4); est.mes = +fecha.value.slice(5, 7);
      await guardar(); cerrar(); render();
      if (raro) setTimeout(() => aviso(`Gasto inusual: ${String(raro.veces).replace(".", ",")}× lo normal en ${categoria}`), 1500);
      avisarTopeTrasGuardar(guardado);
    };
    hoja.append(
      segmento(["Gasto", "Ingreso"], tipo === "ingreso" ? 1 : 0, (i) => {
        tipo = i ? "ingreso" : "gasto";
        intDevol.hidden = tipo !== "ingreso";
        if (tipo === "ingreso" && !editando && !devolucion) { categoria = L.asegurarCategoria(D, "Ingresos"); cats.elegir(categoria); }
        else if (tipo === "gasto" && categoria === "Ingresos") { categoria = D.categorias.find((c) => c !== "Ingresos"); cats.elegir(categoria); }
        actualizarAviso();
      }, "Tipo"),
      importe, resultadoCuenta(importe), esTactil() ? tecladoImporte(importe) : null, avisoVivo, avisoRaro, avisoRep, campo("Concepto", concepto), datalist, h("label", { class: "campo" }, h("span", { text: "Categoría" })), cats,
      selCuenta ? h("div", { class: "dos" }, campo("Fecha", fecha), campo("Cuenta", selCuenta)) : campo("Fecha", fecha), campo("Nota", nota), opcionesMov,
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: guardarMov }, icono("check"), editando ? "Guardar cambios" : "Añadir"),
        !editando ? h("button", { class: "boton", onclick: () => {
          const v = L.aCentimos(importe.value);
          cerrar(); hojaCompartido(null, { importe: v > 0 ? v : 0, concepto: concepto.value.trim(), categoria: categoria !== "Ingresos" ? categoria : null, fecha: fecha.value });
        } }, icono("amigos"), "Lo pagamos entre varios") : null,
        editando && puedeHacerseFijo(mov) ? h("button", { class: "boton", onclick: () => { cerrar(); hacerFijo(mov); } }, icono("repetir"), "Hacer fijo / recurrente") : null,
        editando ? h("button", { class: "boton peligro", onclick: () => {
          cerrar();
          borrarMovimientos([mov.id], `Borrado: ${mov.concepto}`);
        } }, icono("borrar"), "Borrar") : null));
    actualizarAviso();
    if (!editando && !(previo && previo.importe) && !esTactil()) setTimeout(() => importe.focus(), 250);
  });
}
function quitarMovimiento(id) {
  D.movimientos = D.movimientos.filter((m) => m.id !== id);
  for (const pr of D.prestamos) pr.pagos = (pr.pagos || []).filter((pg) => pg.mov !== id);
  for (const g of D.compartidos) if (g.mov === id) g.mov = null;
}

function hojaPresupuesto() {
  abrirHoja("Presupuesto mensual", (hoja, cerrar) => {
    const input = entradaImporte(D.presupuesto, true, "Sin límite");
    hoja.append(h("p", { class: "texto-largo", text: "Lo máximo que quieres gastar cada mes, contando los fijos. Con él, la app te dice cuánto te queda y cuánto puedes gastar al día." }), input,
      h("div", { class: "botones" },
        h("button", { class: "boton primario", text: "Guardar", onclick: async () => {
          let v = 0;
          if (input.value.trim()) { v = L.aCentimos(input.value); if (v == null) { aviso("Importe no válido"); return; } }
          D.presupuesto = v; await guardar(); cerrar(); aviso(v ? "Presupuesto: " + L.euros(v) : "Presupuesto quitado"); render();
        } }),
        D.presupuesto ? h("button", { class: "boton peligro", text: "Quitar el presupuesto", onclick: async () => { D.presupuesto = 0; await guardar(); cerrar(); render(); } }) : null),
      bloqueEspeciales(cerrar));
    if (!esTactil()) setTimeout(() => input.focus(), 250);
  });
}

// ═════════════════════════ Página: FIJOS ═════════════════════════

function paginaFijos(c) {
  c.append(cabeza("Fijos", null, h("button", { class: "redondo claro", "aria-label": "Recordatorios en el calendario", onclick: hojaCalendario }, icono("campana")), botonMas("Nuevo fijo", () => hojaFijo())),
    h("p", { class: "intro", text: "Lo que se repite cada mes (alquiler, gimnasio, nómina…) o una vez al año (seguro del coche, IBI, dominio…). Pueden anotarse solos o con un toque." }));
  const tf = L.fijosDelMes(D);
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));
  izq.append(h("div", { class: "bloque caja estad" },
    h("div", {}, h("span", { class: "e", text: "Gastos fijos al mes" }), h("span", { class: "v", text: L.euros(tf.gastos) })),
    h("div", {}, h("span", { class: "e", text: "Ingresos fijos al mes" }), h("span", { class: "v verde", text: L.euros(tf.ingresos) }))),
    D.fijos.some((f) => f.periodo === "anual") ? h("p", { class: "sub", style: { marginTop: "-8px" }, text: "Los anuales cuentan aquí su parte de cada mes (importe ÷ 12)." }) : null);

  // Línea del mes con los días de cargo
  const t = L.hoy(), total = L.diasMes(t.getFullYear(), t.getMonth() + 1), hoyD = t.getDate();
  const W = 350, paso = (W - 12) / (total - 1);
  const svg = s("svg", { viewBox: `0 0 ${W} 58`, class: "grafico", role: "img", "aria-label": "Días del mes con cargos fijos" });
  for (let d = 1; d <= total; d++) svg.append(s("line", { x1: 6 + (d - 1) * paso, x2: 6 + (d - 1) * paso, y1: 24, y2: 32, stroke: "var(--futuro)", "stroke-width": 1.5, "stroke-linecap": "round" }));
  const diasConFijo = new Map();
  for (const f of D.fijos) if (L.tocaEnMes(f, t.getFullYear(), t.getMonth() + 1)) diasConFijo.set(Math.min(f.dia, total), f);
  for (const [d, f] of diasConFijo) svg.append(s("circle", { cx: 6 + (d - 1) * paso, cy: 28, r: 6, fill: colorCat(f.categoria) }));
  const xh = 6 + (hoyD - 1) * paso;
  svg.append(s("line", { x1: xh, x2: xh, y1: 12, y2: 42, stroke: "var(--texto)", "stroke-width": 1.5 }), s("text", { x: xh, y: 9, "text-anchor": "middle", class: "actual" }, "hoy"));
  for (const d of [1, 15, total]) svg.append(s("text", { x: 6 + (d - 1) * paso, y: 55, "text-anchor": "middle" }, String(d)));
  izq.append(h("div", { class: "bloque" }, h("div", { class: "sub", style: { fontWeight: "700" }, text: L.MESES[t.getMonth()] }), svg));

  const sx = bloqueSuscripciones();
  if (sx) izq.append(sx);
  if (!D.fijos.length) { der.append(h("div", { class: "caja" }, estadoVacio("fijos", "Aún no tienes fijos", "Alquiler, gimnasio, nómina… Lo que se repite cada mes o cada año.", "Añadir un fijo", () => hojaFijo()))); return; }
  const clave = L.claveMes(t.getFullYear(), t.getMonth() + 1);
  const esteMes = D.fijos.filter((f) => L.tocaEnMes(f, t.getFullYear(), t.getMonth() + 1));
  const pend = esteMes.filter((f) => !L.hecho(f, clave)).sort((a, b) => a.dia - b.dia);
  const hechos = esteMes.filter((f) => L.hecho(f, clave)).sort((a, b) => a.dia - b.dia);
  const anuales = D.fijos.filter((f) => f.periodo === "anual" && !L.tocaEnMes(f, t.getFullYear(), t.getMonth() + 1)).sort((a, b) => (L.proximaFecha(a) || "9").localeCompare(L.proximaFecha(b) || "9"));
  if (pend.length) {
    der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Pendientes" }), h("div", { class: "lista" }, pend.map((f) => {
      const faltan = f.dia - hoyD;
      return h("button", { class: "item", onclick: () => hojaFijo(f) }, h("span", { class: "letra", text: String(f.dia) }),
        h("span", { class: "medio" }, h("div", { class: "t1", text: f.concepto }),
          h("div", { class: "t2", text: `Día ${f.dia} · ${f.auto ? (faltan > 0 ? `se anota solo · dentro de ${faltan} ${faltan === 1 ? "día" : "días"}` : "se anota solo") : "manual"} · ${f.categoria}` })),
        f.auto ? h("span", { class: "imp num" + (f.tipo === "ingreso" ? " verde" : ""), text: (f.tipo === "ingreso" ? "+" : "−") + L.euros(f.importe) })
          : h("span", { class: "pastilla", role: "button", onclick: (e) => { e.stopPropagation(); const tt = L.hoy(); est.anio = tt.getFullYear(); est.mes = tt.getMonth() + 1; anadirRapido(f); } }, "Anotar"));
    }))));
  }
  if (hechos.length) {
    der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Ya anotados" }), h("div", { class: "lista" }, hechos.map((f) =>
      h("button", { class: "item", style: { color: "var(--suave)" }, onclick: () => hojaFijo(f) }, h("span", { class: "letra hueca" }, icono("check")),
        h("span", { class: "medio" }, h("div", { class: "t1", text: f.concepto }), h("div", { class: "t2", text: `Día ${f.dia} · ${f.auto ? "automático" : "manual"} · ${f.categoria}` })),
        h("span", { class: "imp num" + (f.tipo === "ingreso" ? " verde" : ""), text: (f.tipo === "ingreso" ? "+" : "−") + L.euros(f.importe) }))))));
  }
  if (anuales.length) {
    der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Anuales", h("span", { class: "der", text: "otros meses" })), h("div", { class: "lista" }, anuales.map((f) => {
      const prox = L.proximaFecha(f);
      return h("button", { class: "item", onclick: () => hojaFijo(f) }, h("span", { class: "letra", text: L.MESES[+f.mes - 1].slice(0, 3) }),
        h("span", { class: "medio" }, h("div", { class: "t1", text: f.concepto }), h("div", { class: "t2", text: `${prox ? "Próximo: " + L.fechaES(prox) : "Cada " + mesMin(+f.mes)} · ${f.categoria}` })),
        h("span", { class: "imp num" + (f.tipo === "ingreso" ? " verde" : "") }, (f.tipo === "ingreso" ? "+" : "−") + L.euros(f.importe), h("small", { text: "al año" })));
    })), h("p", { class: "sub", text: "Truco: crea una hucha en Metas para ir apartando cada mes lo que costarán." })));
  }
  izq.append(bloqueFuturos());
}

// previo (4.1): datos para rellenar un fijo nuevo, p. ej. desde «Hacer fijo» en un movimiento ({ concepto, importe, categoria, tipo, dia, origen })
function hojaFijo(f, previo) {
  const editando = !!f;
  const pv = !editando && previo ? previo : null;
  let tipo = f ? f.tipo : (pv && pv.tipo) || "gasto", categoria = f ? f.categoria : (pv && pv.categoria) || (D.categorias.includes("Casa") ? "Casa" : D.categorias[0]), auto = f ? f.auto : true;
  let anual = !!(f && f.periodo === "anual"), suscripcion = f ? L.esSuscripcion(f) : !!(pv && L.esSuscripcion({ tipo: pv.tipo || "gasto", categoria: pv.categoria })), suscripcionTocada = !!(f && "suscripcion" in f);
  abrirHoja(editando ? "Editar fijo" : pv ? "Hacer fijo" : "Nuevo fijo", (hoja, cerrar) => {
    const concepto = h("input", { type: "text", placeholder: "Ej.: Alquiler, Netflix, Nómina", value: f ? f.concepto : (pv && pv.concepto) || "", autocomplete: "off" });
    const importe = entradaImporte(f ? f.importe : pv && pv.importe);
    const dia = h("input", { type: "number", inputmode: "numeric", min: "1", max: "31", placeholder: "1", value: f ? f.dia : (pv && pv.dia) || "" });
    if (pv) hoja.append(h("p", { class: "sub", style: { margin: "0 0 10px" }, text: `Desde «${pv.concepto}». Revisa el día y si quieres que se anote solo cada mes. El gasto que ya apuntaste no se duplica.` }));
    const selMes = h("select", { "aria-label": "Mes del año" }, L.MESES.map((n, i) => h("option", { value: String(i + 1), text: n })));
    selMes.value = String(f && f.mes ? f.mes : L.hoy().getMonth() + 1);
    const campoMes = campo("¿En qué mes?", selMes);
    campoMes.hidden = !anual;
    const intSus = h("div");
    const pintarSus = () => intSus.replaceChildren(interruptor("Es una suscripción (Netflix, Spotify, gimnasio…)", suscripcion, (v) => { suscripcion = v; suscripcionTocada = true; }));
    pintarSus();
    const cats = selectorCategoria(categoria, (c) => { categoria = c; if (!suscripcionTocada) { suscripcion = c === "Suscripciones"; pintarSus(); } });
    const ayuda = h("p", { class: "sub" });
    const ponerAyuda = () => (ayuda.textContent = auto ? `Cada ${anual ? "año" : "mes"}, al llegar ese día, se añadirá solo a tus movimientos.` : "Aparecerá en «Añadir rápido» para anotarlo con un toque cuando lo pagues.");
    ponerAyuda();
    hoja.append(
      segmento(["Gasto", "Ingreso"], tipo === "ingreso" ? 1 : 0, (i) => { tipo = i ? "ingreso" : "gasto"; if (tipo === "ingreso") { categoria = L.asegurarCategoria(D, "Ingresos"); cats.elegir(categoria); } }),
      segmento(["Cada mes", "Una vez al año"], anual ? 1 : 0, (i) => { anual = i === 1; campoMes.hidden = !anual; ponerAyuda(); }, "Cada cuánto"),
      campo("Concepto", concepto), h("div", { class: "dos" }, campo("Importe (€)", importe), campo("Día del mes", dia)), campoMes,
      h("label", { class: "campo" }, h("span", { text: "Categoría" })), cats,
      interruptor("Anotarlo automáticamente", auto, (v) => { auto = v; ponerAyuda(); }), ayuda, tipo === "gasto" || !f ? intSus : null,
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: async () => {
          const con = concepto.value.trim(); if (!con) { aviso("Escribe un concepto"); concepto.focus(); return; }
          const imp = leerImporte(importe, "importe"); if (imp == null) return;
          const d = parseInt(dia.value, 10);
          if (!(d >= 1 && d <= 31)) { aviso("El día del mes debe ser un número del 1 al 31"); dia.focus(); return; }
          categoria = L.asegurarCategoria(D, categoria);
          const t = L.hoy(), actual = L.claveMes(t.getFullYear(), t.getMonth() + 1);
          const periodo = anual ? { periodo: "anual", mes: +selMes.value } : { periodo: "mensual" };
          if (editando) { delete f.mes; Object.assign(f, { concepto: con, importe: imp, dia: d, tipo, categoria, auto, suscripcion: tipo === "gasto" && suscripcion }, periodo); aviso("Fijo actualizado (se aplica a partir de ahora)"); }
          else {
            const nuevo = { id: L.nuevoID(), concepto: con, categoria, importe: imp, tipo, dia: d, auto, desde: actual, hechos: [], suscripcion: tipo === "gasto" && suscripcion, ...periodo };
            const tocaYa = L.tocaEnMes(nuevo, t.getFullYear(), t.getMonth() + 1);
            // Desde «Hacer fijo»: si el gasto original es de este mes, ya cuenta como anotado (no se duplica) y queda ligado al fijo
            const origen = pv && pv.origen && D.movimientos.find((x) => x.id === pv.origen.id);
            if (origen && origen.fecha.slice(0, 7) === actual && tocaYa) { L.marcar(nuevo, actual); origen.fijo = nuevo.id; }
            else if (auto && tocaYa && t.getDate() >= d && !(await confirmar(`El día ${d} de este mes ya ha pasado.\n¿Anoto ya «${con}» en ${mesMin(t.getMonth() + 1)}?\n(Di que no si ya lo habías apuntado.)`, "Sí, anotarlo", false))) L.marcar(nuevo, actual);
            D.fijos.push(nuevo); L.generarFijos(D); aviso("Fijo añadido: " + con);
          }
          await guardar(); cerrar(); render();
        } }, icono("check"), editando ? "Guardar cambios" : "Añadir fijo"),
        editando ? h("button", { class: "boton", onclick: () => { const t = L.hoy(); est.anio = t.getFullYear(); est.mes = t.getMonth() + 1; cerrar(); anadirRapido(f); } }, icono("plus"), "Anotar en este mes") : null,
        editando ? h("button", { class: "boton peligro", onclick: () => { cerrar(); conDeshacer(`Fijo borrado: ${f.concepto}`, () => { D.fijos = D.fijos.filter((x) => x.id !== f.id); }); } }, icono("borrar"), "Borrar fijo") : null));
  });
}

// ═════════════════════════ Página: METAS ═════════════════════════

function paginaMetas(c) {
  c.append(cabeza("Metas", null, botonMas("Nuevo objetivo de ahorro", () => hojaObjetivo())),
    h("p", { class: "intro", text: "Pon topes a lo que menos te importa, guarda para lo que más te importa y mira cómo vas mes a mes." }));
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));
  izq.append(bloqueIndice());

  // ── Progreso ──
  const hayMedida = D.presupuesto > 0 || Object.values(D.topes).some((x) => x > 0);
  const prog = h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Tu progreso", D.opciones.logros ? h("button", { class: "der enlace", text: `Logros (${L.logros(D).filter((x) => x.ok).length}/${L.logros(D).length})`, onclick: () => irA("mas", "logros") }) : null));
  if (!hayMedida) prog.append(h("div", { class: "caja texto-largo" }, "Pon un ", h("button", { class: "enlace", text: "presupuesto", onclick: hojaPresupuesto }), " o algún tope por categoría y aquí verás cuántos meses seguidos los cumples."));
  else {
    const r = L.racha(D);
    const t = L.hoy();
    const ultimos = [];
    let [a, m] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -6);
    for (let i = 0; i < 6; i++) { ultimos.push([a, m, L.mesCumplido(D, a, m)]); [a, m] = L.sumarMeses(a, m, 1); }
    const [pa, pm] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -1);
    prog.append(h("div", { class: "caja" },
      h("div", { class: "racha" }, h("span", { class: "numero", text: String(r) }), h("span", {}, h("div", { style: { fontWeight: "700" }, text: r === 1 ? "mes cumpliendo" : "meses seguidos cumpliendo" }), h("div", { class: "sub", text: "dentro del presupuesto y de todos tus topes" }))),
      h("div", { class: "meses-racha", "aria-label": "Últimos 6 meses" }, ultimos.map(([a2, m2, ok]) => h("span", { class: ok === true ? "ok" : ok === false ? "no" : "", title: `${nombreMes(a2, m2)}: ${ok === true ? "cumplido" : ok === false ? "no cumplido" : "sin datos"}` }))),
      h("div", { class: "sub", style: { display: "flex", justifyContent: "space-between", marginTop: "4px" } }, h("span", { text: L.MESES[ultimos[0][1] - 1].slice(0, 3) }), h("span", { text: L.MESES[ultimos[5][1] - 1].slice(0, 3) })),
      L.resumenMes(D, pa, pm) ? h("button", { class: "enlace", text: D.cierres.includes(L.claveMes(pa, pm)) ? `Ver el cierre de ${mesMin(pm)}` : `Cerrar ${mesMin(pm)}`, onclick: () => hojaCierre(pa, pm) }) : null));
  }
  izq.append(prog);

  // ── Topes ──
  const t = L.hoy();
  const topes = L.estadoTopes(D, t.getFullYear(), t.getMonth() + 1);
  const dis = L.disponible(D, t.getFullYear(), t.getMonth() + 1);
  const bt = h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Topes por categoría", h("span", { class: "der", text: "avisa al 80 %" })));
  if (!topes.length) bt.append(h("div", { class: "caja texto-largo", text: "Ejemplo: «quiero gastar como mucho 50 € al mes en salidas con amigos». Te avisaré cuando te acerques y antes de apuntar un gasto que te haga pasarte." }));
  for (const x of topes) {
    bt.append(h("button", { class: "fila-cat", onclick: () => hojaTope(x.cat) },
      h("span", { class: "nom" }, h("span", { class: "punto", style: { background: colorCat(x.cat) } }), h("span", { text: x.cat })),
      h("span", {}, barra(x.frac, COLOR_NIVEL[x.nivel] || colorCat(x.cat)), h("span", { class: "etq-prior " + x.prioridad, style: { display: "inline-block", marginTop: "6px" }, text: x.prioridad })),
      h("span", { class: "imp" + (x.nivel === "pasado" ? " terracota" : x.nivel === "cerca" ? " ocre" : "") }, L.euros(x.gastado), h("small", { text: `de ${L.eurosRedondo(x.tope)}` + (x.diaLimite ? ` · día ${x.diaLimite}` : "") }))));
  }
  if (dis && dis.prescindibles != null) bt.append(h("p", { class: "sub", text: `En tus categorías prescindibles te quedan ${L.euros(dis.prescindibles)} este mes.` }));
  bt.append(h("button", { class: "pastilla", style: { marginTop: "10px" }, onclick: () => hojaTope() }, icono("plus"), "Añadir tope"));
  izq.append(bt);

  // ── Objetivos ──
  const bo = h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Objetivos, colchón y huchas" }));
  if (!D.objetivos.length) bo.append(h("div", { class: "caja", style: { marginBottom: "12px" } }, estadoVacio("meta", "Aún no tienes metas", "Un viaje, un ordenador o el seguro del coche: Sigma te dice cuánto apartar cada mes para llegar a tiempo.", "Crear mi primera meta", () => hojaObjetivo())));
  if (!D.objetivos.some((o) => o.tipo === "colchon")) bo.append(h("button", { class: "nota-aviso", style: { marginBottom: "12px" }, onclick: hojaColchon }, icono("escudo"),
    h("span", {}, h("b", { text: "Crea tu colchón de emergencia" }), h("span", { class: "t2", text: "3 o 6 meses de gastos para imprevistos, calculado con lo que gastas" }))));
  for (const o of D.objetivos) {
    const e = L.estadoObjetivo(o);
    const linea = o.tipo === "colchon" ? (e.completado ? `¡Completo! Cubre ${o.mesesColchon} meses de gastos` : `Cubre ${String(Math.floor(e.frac * (o.mesesColchon || 3) * 10) / 10).replace(".", ",")} de ${o.mesesColchon || 3} meses · se ajusta solo a tu gasto medio`)
      : e.completado ? (o.tipo === "hucha" ? `¡Lista para ${mesMin(+o.fecha.slice(5))}!` : "¡Conseguido!") : e.meses === 0 ? `Fecha cumplida · faltan ${L.euros(e.falta)}`
      : e.porMes != null ? `${e.atrasado ? "Vas algo por detrás: " : ""}aparta ${L.euros(e.porMes)} al mes hasta ${mesMin(+o.fecha.slice(5))} de ${o.fecha.slice(0, 4)}` : `Faltan ${L.euros(e.falta)}`;
    bo.append(h("div", { class: "caja" + (e.completado ? " con-sello" : ""), style: { marginBottom: "12px" } },
      e.completado ? selloConseguido(o) : null,
      h("button", { style: { all: "unset", display: "block", width: "100%", cursor: "pointer" }, onclick: () => hojaDetalleObjetivo(o) },
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" } }, h("span", { style: { fontWeight: "600", fontSize: "17px" } }, o.nombre, o.tipo === "hucha" ? h("span", { class: "etiqueta-chip", text: "hucha" }) : o.tipo === "colchon" ? h("span", { class: "etiqueta-chip", text: "colchón" }) : null),
          h("span", { class: "num", style: { fontWeight: "700" } }, L.euros(e.ahorrado), h("span", { class: "sub", text: ` de ${L.eurosRedondo(o.meta)}` }))),
        lineaHitos(e), h("div", { class: "sub " + (e.atrasado ? "ocre" : e.completado ? "verde" : ""), style: { fontWeight: "700", marginTop: "6px" }, text: linea })),
      e.completado ? (o.tipo === "hucha" ? h("button", { class: "pastilla", style: { marginTop: "10px" }, onclick: () => hojaPagarHucha(o) }, icono("check"), "Ya lo he pagado") : null)
        : h("button", { class: "pastilla", style: { marginTop: "10px" }, onclick: () => hojaAportacion(o) }, icono("plus"), "Apartar dinero")));
  }
  der.append(bo);
}

// Sello Σ «Conseguido» (se estampa con animación la primera vez que lo ves en cada sesión)
function selloConseguido(o) {
  const ult = (o.aportaciones || []).reduce((m, x) => (x.fecha > m ? x.fecha : m), "");
  const nuevo = !est.sellos.has(o.id); est.sellos.add(o.id);
  return h("div", { class: "sello" + (nuevo && !sinMovimiento() ? " nuevo" : ""), "aria-hidden": "true" }, h("b", { text: "Σ" }), h("span", { text: "Conseguido" }),
    ult ? h("small", { text: `${L.MESES[+ult.slice(5, 7) - 1].slice(0, 3)} ${ult.slice(0, 4)}` }) : null);
}
function lineaHitos(e) {
  const pos = [0.25, 0.5, 0.75, 1];
  return h("div", {}, h("div", { class: "hitos" }, h("span", { class: "pista" }), h("span", { class: "lleno", style: { width: Math.min(100, e.frac * 100) + "%" } }),
    pos.map((p, i) => h("span", { class: "hito" + (e.hitos[i].alcanzado ? " ok" : ""), style: { left: p * 100 + "%" } }))),
  h("div", { class: "hitos-etq" }, h("span", { text: "0" }), h("span", { text: "25 %" }), h("span", { text: "50 %" }), h("span", { text: "75 %" }), h("span", { text: "Meta" })));
}

function hojaTope(cat) {
  const editando = !!(cat && D.topes[cat] > 0);
  let categoria = cat || D.categorias.find((c) => c !== "Ingresos" && !(D.topes[c] > 0)) || D.categorias[0];
  abrirHoja(editando ? `Tope de ${cat}` : "Nuevo tope", (hoja, cerrar) => {
    const importe = entradaImporte(D.topes[categoria], true);
    let prioridad = L.prioridadDe(D, categoria);
    const segPrior = h("div");
    const pintarPrior = () => segPrior.replaceChildren(segmento(["Esencial", "Importante", "Prescindible"], L.PRIORIDADES.indexOf(prioridad), (i) => (prioridad = L.PRIORIDADES[i]), "Prioridad"));
    pintarPrior();
    hoja.append(h("p", { class: "texto-largo", text: "Lo máximo que quieres gastar al mes en esta categoría. Te avisaré al llegar al 80 % y antes de apuntar un gasto que te haga pasarte." }));
    if (!cat) hoja.append(h("label", { class: "campo" }, h("span", { text: "Categoría" })), selectorCategoria(categoria, (c) => { categoria = c; prioridad = L.prioridadDe(D, c); pintarPrior(); if (D.topes[c]) importe.value = L.aTexto(D.topes[c]); }, { sinIngresos: true }));
    hoja.append(importe, h("label", { class: "campo" }, h("span", { text: "Prioridad" })), segPrior,
      h("p", { class: "sub", text: "Las prescindibles avisan antes y se destacan cuando el mes va justo." }),
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: async () => {
          const v = leerImporte(importe, "tope"); if (v == null) return;
          categoria = L.asegurarCategoria(D, categoria);
          D.topes[categoria] = v; D.prioridades[categoria] = prioridad;
          await guardar(); cerrar(); aviso(`Tope de ${categoria}: ${L.euros(v)} al mes`); render();
        } }, icono("check"), "Guardar tope"),
        editando ? h("button", { class: "boton peligro", onclick: () => { cerrar(); conDeshacer(`Tope de ${cat} quitado`, () => delete D.topes[cat]); } }, "Quitar tope") : null));
  });
}

function hojaObjetivo(o) {
  const editando = !!o;
  if (o && o.tipo === "colchon") { hojaEditarColchon(o); return; }
  let hucha = !!(o && o.tipo === "hucha");
  abrirHoja(editando ? (hucha ? "Editar hucha" : "Editar objetivo") : "Nuevo objetivo", (hoja, cerrar) => {
    const nombre = h("input", { type: "text", placeholder: "Ej.: Viaje de verano", value: o ? o.nombre : "", autocomplete: "off" });
    const explica = h("p", { class: "sub" });
    const ponerTipo = () => { nombre.placeholder = hucha ? "Ej.: Seguro del coche, IBI, regalos de Navidad" : "Ej.: Viaje de verano";
      explica.textContent = hucha ? "Una hucha reparte un gasto anual entre los meses: apartas un poco cada mes y, cuando llega el pago, ya lo tienes. Después vuelve a empezar para el año siguiente." : ""; };
    ponerTipo();
    if (!editando) hoja.append(segmento(["Objetivo", "Hucha para un gasto anual", "Colchón"], 0, (i) => { if (i === 2) { cerrar(); hojaColchon(); return; } hucha = i === 1; ponerTipo(); }, "Tipo"), explica);
    const meta = entradaImporte(o && o.meta);
    const t = L.hoy();
    const [fa, fm] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, 6);
    const fecha = h("input", { type: "month", value: o ? o.fecha : L.claveMes(fa, fm), min: L.claveMes(t.getFullYear(), t.getMonth() + 1) });
    const inicial = entradaImporte(0); inicial.placeholder = "0,00 (opcional)";
    hoja.append(campo("¿Para qué ahorras?", nombre), h("div", { class: "dos" }, campo("Cantidad (€)", meta), campo("¿Para cuándo?", fecha)),
      editando ? null : campo("Lo que ya tienes apartado (€)", inicial),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const n = nombre.value.trim(); if (!n) { aviso("Ponle un nombre"); nombre.focus(); return; }
        const v = leerImporte(meta, "cantidad"); if (v == null) return;
        if (!/^\d{4}-\d{2}$/.test(fecha.value)) { aviso("Elige el mes en que quieres conseguirlo"); return; }
        if (editando) Object.assign(o, { nombre: n, meta: v, fecha: fecha.value });
        else {
          const ini = inicial.value.trim() ? L.aCentimos(inicial.value) : 0;
          D.objetivos.push({ id: L.nuevoID(), nombre: n, meta: v, fecha: fecha.value, creado: L.hoyISO(), ...(hucha ? { tipo: "hucha" } : {}), aportaciones: ini > 0 ? [{ id: L.nuevoID(), fecha: L.hoyISO(), importe: ini }] : [] });
        }
        await guardar(); cerrar(); aviso(editando ? "Objetivo actualizado" : "Objetivo creado: " + n); render();
      } }, icono("check"), editando ? "Guardar cambios" : "Crear objetivo")));
    if (!editando) setTimeout(() => nombre.focus(), 250);
  });
}

function hojaAportacion(o) {
  abrirHoja(`Apartar para «${o.nombre}»`, (hoja, cerrar) => {
    const e = L.estadoObjetivo(o);
    const importe = entradaImporte(e.porMes && e.porMes > 0 ? e.porMes : 0, true);
    let retirar = false;
    hoja.append(segmento(["Apartar", "Retirar"], 0, (i) => (retirar = i === 1)), importe,
      h("p", { class: "sub", style: { textAlign: "center" }, text: `Llevas ${L.euros(e.ahorrado)} de ${L.euros(o.meta)}` }),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const v = leerImporte(importe, "importe"); if (v == null) return;
        const antes = L.estadoObjetivo(o);
        o.aportaciones.push({ id: L.nuevoID(), fecha: L.hoyISO(), importe: retirar ? -v : v });
        const despues = L.estadoObjetivo(o);
        await guardar(); cerrar(); render();
        const hito = despues.hitos.find((x, i) => x.alcanzado && !antes.hitos[i].alcanzado);
        aviso(despues.completado ? `¡Objetivo «${o.nombre}» conseguido!` : hito ? `Has pasado el ${hito.fraccion * 100} % de «${o.nombre}»` : `${retirar ? "Retirado" : "Apartado"}: ${L.euros(v)}`);
      } }, icono("check"), "Guardar")));
  });
}

function hojaDetalleObjetivo(o) {
  abrirHoja(o.nombre, (hoja, cerrar) => {
    const e = L.estadoObjetivo(o);
    hoja.append(h("div", { class: "etiqueta", text: "Llevas apartado" }), h("div", { class: "cifra media", text: L.euros(e.ahorrado) }),
      h("div", { class: "sub", text: o.fecha ? `de ${L.euros(o.meta)} para ${mesMin(+o.fecha.slice(5))} de ${o.fecha.slice(0, 4)}` : `de ${L.euros(o.meta)} (${o.mesesColchon || 3} meses de tu gasto medio)` }), lineaHitos(e),
      h("div", { style: { marginTop: "12px" } }, dato("Te falta", L.euros(e.falta)), e.porMes != null && !e.completado ? dato("Al mes, hasta la fecha", L.euros(e.porMes)) : null),
      h("h2", { class: "titulo", style: { marginTop: "18px" }, text: "Movimientos del objetivo" }));
    const lista = h("div", { class: "lista" });
    if (!(o.aportaciones || []).length) lista.append(h("div", { class: "vacio", text: "Aún no has apartado nada" }));
    for (const ap of [...o.aportaciones].reverse()) {
      lista.append(h("button", { class: "item", onclick: () => { cerrar(); conDeshacer("Movimiento del objetivo borrado", () => { o.aportaciones = o.aportaciones.filter((x) => x.id !== ap.id); }); } },
        h("span", { class: "medio" }, h("div", { class: "t1", text: L.fechaES(ap.fecha) }), h("div", { class: "t2", text: "Toca para borrarlo" })),
        h("span", { class: "imp num" + (ap.importe > 0 ? " verde" : ""), text: L.conSigno(ap.importe) })));
    }
    if (o.tipo === "hucha") hoja.append(h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: () => { cerrar(); hojaPagarHucha(o); } }, icono("check"), "Ya lo he pagado")),
      (o.ciclos || []).length ? h("p", { class: "sub", text: "Años anteriores: " + o.ciclos.map((x) => `${x.fecha.slice(0, 4)} · ${L.euros(x.ahorrado)}`).join(" · ") }) : null);
    hoja.append(lista, h("div", { class: "botones dos", style: { marginTop: "16px" } },
      h("button", { class: "boton", onclick: () => hojaObjetivo(o) }, icono("editar"), "Editar"),
      h("button", { class: "boton peligro", onclick: () => { cerrar(); conDeshacer(`Objetivo borrado: ${o.nombre}`, () => { D.objetivos = D.objetivos.filter((x) => x.id !== o.id); }); } }, icono("borrar"), "Borrar")));
  });
}

// Pagar una hucha anual: apunta el gasto y la hucha vuelve a empezar para el año siguiente
function hojaPagarHucha(o) {
  abrirHoja(`Pagar «${o.nombre}»`, (hoja, cerrar) => {
    const e = L.estadoObjetivo(o);
    const importe = entradaImporte(o.meta, true);
    let categoria = o.categoria || (D.categorias.includes("Casa") ? "Casa" : D.categorias.find((c) => c !== "Ingresos"));
    hoja.append(h("p", { class: "texto-largo", text: `Tenías ${L.euros(e.ahorrado)} apartados. Se apuntará el gasto y la hucha volverá a empezar para ${mesMin(+o.fecha.slice(5))} del año que viene.` }),
      importe, h("label", { class: "campo" }, h("span", { text: "Categoría del gasto" })), selectorCategoria(categoria, (c) => (categoria = c), { sinIngresos: true }),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const v = leerImporte(importe, "importe"); if (v == null) return;
        categoria = L.asegurarCategoria(D, categoria);
        D.movimientos.push({ id: L.nuevoID(), fecha: L.hoyISO(), concepto: o.nombre, categoria, importe: v, tipo: "gasto", nota: "Pagado con la hucha" });
        o.categoria = categoria; L.renovarHucha(o);
        await guardar(); cerrar(); render(); aviso(`Apuntado: ${o.nombre} · ${L.euros(v)}. La hucha vuelve a empezar.`);
      } }, icono("check"), "Apuntar el pago")));
  });
}
function hojaEditarColchon(o) {
  abrirHoja("Colchón de emergencia", (hoja, cerrar) => {
    let meses = o.mesesColchon || 3;
    hoja.append(h("p", { class: "texto-largo", text: `Tu gasto medio es de ${L.euros(L.gastoMedioMensual(D))} al mes. La meta se recalcula sola cuando cambia.` }),
      segmento(["3 meses", "6 meses"], meses === 6 ? 1 : 0, (i) => (meses = i ? 6 : 3), "Meses a cubrir"),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => { o.mesesColchon = meses; L.actualizarColchon(D); await guardar(); cerrar(); render(); } }, icono("check"), "Guardar")));
  });
}

// Resumen del mes anterior («Así fue noviembre»)
function hojaResumen(a, m, automatico) {
  const r = L.resumenMes(D, a, m);
  if (!r) return;
  if (automatico) { D.resumenVisto = L.claveMes(a, m); guardar(); }
  abrirHoja(`Así fue ${mesMin(m)}`, (hoja, cerrar) => {
    const racha = L.racha(D);
    hoja.append(h("div", { class: "etiqueta", text: r.ahorro >= 0 ? "Ahorraste" : "Gastaste más de lo que ingresaste" }),
      h("div", { class: "cifra media" + (r.ahorro < 0 ? " terracota" : " verde"), text: L.euros(Math.abs(r.ahorro)) }),
      h("div", { style: { marginTop: "10px" } },
        dato("Ingresos", L.euros(r.ingresos)), dato("Gastos", L.euros(r.gastos)),
        r.vsMedia != null ? dato("Respecto a lo habitual", `${r.vsMedia > 0 ? "+" : ""}${r.vsMedia} %`, r.vsMedia > 0 ? "terracota" : "verde") : null,
        r.presupuesto ? dato("Presupuesto", r.gastos <= r.presupuesto ? "Cumplido" : `Te pasaste ${L.euros(r.gastos - r.presupuesto)}`, r.gastos <= r.presupuesto ? "verde" : "terracota") : null,
        r.topesTotal ? dato("Topes cumplidos", `${r.topesCumplidos} de ${r.topesTotal}`) : null,
        r.mayor ? dato("Donde más gastaste", `${r.mayor.cat} · ${L.eurosRedondo(r.mayor.importe)}`) : null,
        r.aportado ? dato("Apartado para tus objetivos", L.euros(r.aportado), "verde") : null),
      racha > 0 ? h("p", { class: "pastilla", style: { marginTop: "14px" }, text: `${racha} ${racha === 1 ? "mes" : "meses seguidos"} cumpliendo` }) : null,
      h("div", { class: "botones dos", style: { marginTop: "14px" } },
        h("button", { class: "boton", text: `Ver ${mesMin(m)}`, onclick: () => { est.anio = a; est.mes = m; cerrar(); irA("mes"); } }),
        h("button", { class: "boton primario", text: "Seguir", onclick: cerrar })));
  });
}

// ═════════════════════════ Página: BALANCE («todo en uno») ═════════════════════════
// Cada fila es un trimestre: sus 3 meses en casillas y el total del trimestre a la derecha.
// Arriba, lo ahorrado o perdido en el año; abajo, los años y el mejor y peor mes.

const eurosCorto = (c) => (c < 0 ? "−" : "+") + L.eurosRedondo(Math.abs(c));

function paginaAnio(c) {
  const a = est.anioVista;
  const meses = L.balancePeriodos(D, "meses", a);
  const trims = L.balancePeriodos(D, "trimestres", a);
  const anios = L.balancePeriodos(D, "anios");
  const pasados = meses.filter((p) => !p.futuro);
  const conDatos = pasados.filter((p) => p.movimientos);

  c.append(cabeza("Balance", String(a), h("div", { class: "nav-mes" },
    h("button", { class: "flecha", "aria-label": "Año anterior", onclick: () => { est.anioVista--; render(); } }, icono("izq")),
    h("button", { class: "flecha", "aria-label": "Año siguiente", onclick: () => { est.anioVista++; render(); } }, icono("der")))));
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));

  // ── Cifra principal: el año ──
  let ing = 0, gas = 0;
  for (const p of pasados) { ing += p.ingresos; gas += p.gastos; }
  const total = ing - gas;
  izq.append(h("div", { class: "bloque" },
    h("div", { class: "etiqueta", text: (total >= 0 ? "Has ahorrado en " : "Has perdido en ") + a }),
    h("div", { class: "cifra" + (total < 0 ? " terracota" : ""), text: (total < 0 ? "−" : "") + L.euros(Math.abs(total)) }),
    h("div", { class: "sub", text: ing > 0 ? `Ingresos ${L.eurosRedondo(ing)} · gastos ${L.eurosRedondo(gas)} · ${total >= 0 ? "ahorras" : "gastas de más"} el ${Math.abs(Math.round(total * 100 / ing))} %` : conDatos.length ? `Gastos ${L.euros(gas)} · sin ingresos apuntados` : "Aún no hay movimientos este año" })));

  // ── Rejilla: trimestres en filas, meses en casillas ──
  const maxAbs = Math.max(1, ...pasados.map((p) => Math.abs(p.balance)));
  const casilla = (p) => {
    const vacio = p.futuro || !p.movimientos;
    const b = h("button", { class: "casilla" + (p.enCurso ? " actual" : "") + (p.futuro ? " futura" : ""), disabled: p.futuro ? true : null,
      "aria-label": `${p.nombre}: ${vacio ? "sin datos" : L.conSigno(p.balance)}`, onclick: () => { est.anio = p.anio; est.mes = p.mes; irA("mes"); } },
      h("span", { class: "m", text: p.etiqueta }), h("span", { class: "v" + (vacio ? "" : p.balance < 0 ? " terracota" : " verde"), text: vacio ? "—" : eurosCorto(p.balance) }));
    if (!vacio) {
      // cuanto más ahorras (o pierdes), más intenso el fondo
      const pct = Math.round(10 + 26 * Math.min(1, Math.abs(p.balance) / maxAbs));
      b.style.background = `color-mix(in srgb, var(${p.balance < 0 ? "--pierde" : "--gana"}) ${pct}%, var(--superficie))`;
    }
    return b;
  };
  const rejilla = h("div", { class: "rejilla-anio" });
  trims.forEach((t, q) => {
    const vacio = t.futuro || !t.movimientos;
    rejilla.append(h("div", { class: "fila-trim" }, meses.slice(q * 3, q * 3 + 3).map(casilla),
      h("button", { class: "casilla trim" + (t.futuro ? " futura" : ""), disabled: vacio ? true : null, "aria-label": `${t.nombre}: ${vacio ? "sin datos" : L.conSigno(t.balance)}`, onclick: () => hojaTramo(t) },
        h("span", { class: "m", text: t.etiqueta }), h("span", { class: "v" + (vacio ? "" : t.balance < 0 ? " terracota" : " verde"), text: vacio ? "—" : eurosCorto(t.balance) }))));
  });
  izq.append(h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Tu año de un vistazo", h("span", { class: "der", text: "meses · trimestre" })), rejilla,
    h("p", { class: "sub", style: { marginTop: "8px" }, text: "Toca un mes para abrirlo, o un trimestre para ver su detalle." })));

  // ── Mejor, peor y media ──
  if (conDatos.length) {
    const mejor = conDatos.reduce((x, y) => (y.balance > x.balance ? y : x));
    const peor = conDatos.reduce((x, y) => (y.balance < x.balance ? y : x));
    const media = Math.round(conDatos.reduce((s2, p) => s2 + p.balance, 0) / conDatos.length);
    izq.append(h("div", { class: "bloque caja" },
      dato("Mejor mes", `${L.MESES[mejor.mes - 1]} · ${L.conSigno(mejor.balance)}`, mejor.balance < 0 ? "terracota" : "verde"),
      dato("Peor mes", `${L.MESES[peor.mes - 1]} · ${L.conSigno(peor.balance)}`, peor.balance < 0 ? "terracota" : ""),
      h("div", { class: "dato", style: { borderBottom: "0" } }, h("span", { text: "Media al mes" }), h("span", { class: media < 0 ? "terracota" : "", text: L.conSigno(media) }))));
  }

  // ── 50/30/20 y patrimonio ──
  if (a === L.hoy().getFullYear()) {
    izq.append(bloque503020());
    if (D.cuentas.length) {
      const pt = L.patrimonio(D);
      izq.append(h("button", { class: "bloque caja", style: { width: "100%", textAlign: "left", display: "block" }, onclick: () => irA("mas", "cuentas") },
        h("div", { class: "versal", text: "Patrimonio neto" }), h("div", { class: "cifra media" + (pt.neto < 0 ? " terracota" : ""), text: L.euros(pt.neto) }),
        h("div", { class: "sub", text: `En cuentas ${L.euros(pt.cuentas)}${pt.deuda ? ` · préstamos −${L.euros(pt.deuda)}` : ""} · toca para ver el detalle` })));
    }
  }
  izq.append(h("div", { class: "bloque" }, h("button", { class: "boton", onclick: () => { const [ma, mm] = mesParaIndice(); hojaEstadoCuentas(ma, mm); } }, icono("doc"), "Estado de cuentas mensual (PDF)")));

  // ── Por años ──
  const lista = h("div", { class: "lista" });
  for (const p of [...anios].reverse()) {
    lista.append(h("button", { class: "item", onclick: () => { est.anioVista = p.anio; render(); window.scrollTo(0, 0); } },
      h("span", { class: "letra", style: p.anio === a ? { background: "var(--acento)", color: "var(--sobre-acento)" } : null, text: String(p.anio).slice(2) }),
      h("span", { class: "medio" }, h("div", { class: "t1", text: String(p.anio) + (p.enCurso ? " · en curso" : "") }),
        h("div", { class: "t2", text: p.movimientos ? `Ingresos ${L.eurosRedondo(p.ingresos)} · gastos ${L.eurosRedondo(p.gastos)}` : "Sin movimientos" })),
      h("span", { class: "imp num" + (p.balance < 0 ? " terracota" : " verde"), text: p.movimientos ? L.conSigno(p.balance) : "—" })));
  }
  const totalAnios = anios.reduce((s2, p) => s2 + p.balance, 0);
  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Por años", anios.length > 1 ? h("span", { class: "der", text: `en total ${L.conSigno(totalAnios)}` }) : null), lista));

  // ── En qué se fue el año ──
  const porCat = {};
  let tg = 0;
  for (const m of D.movimientos) if (m.tipo === "gasto" && m.fecha.startsWith(a + "-")) { porCat[m.categoria] = (porCat[m.categoria] || 0) + m.importe; tg += m.importe; }
  const filas = Object.entries(porCat).sort((x, y) => y[1] - x[1]);
  const bc = h("div", { class: "bloque" }, h("h2", { class: "titulo", text: `En qué se fue ${a}` }));
  if (!filas.length) bc.append(h("div", { class: "caja vacio", text: "Sin gastos este año" }));
  for (const [k, v] of filas) bc.append(h("div", { class: "fila-cat" }, h("span", { class: "nom" }, h("span", { class: "punto", style: { background: colorCat(k) } }), h("span", { text: k })),
    barra(v / filas[0][1], colorCat(k)), h("span", { class: "imp" }, L.euros(v), h("small", { text: `${Math.round(v * 100 / tg)} %` }))));
  der.append(bc);
  if (op("comparar")) der.append(h("div", { class: "bloque" }, h("button", { class: "nota-aviso", onclick: hojaComparar }, icono("anio"), h("span", {}, h("b", { text: "Comparar dos meses" }), h("span", { class: "t2", text: "Elige dos meses y míralos lado a lado" })))));
  if (op("notasMes")) { const nb = bloqueNotasAnio(a); if (nb) der.append(nb); }
  if (AJ.graficos) der.append(bloqueGraficos());
  else der.append(h("div", { class: "bloque" }, h("button", { class: "enlace", onclick: () => { AJ.graficos = true; guardarAjustes(); render(); } }, "Ver el apartado Gráficos (minigráficas por categoría)")));
}

// Detalle de un trimestre
function hojaTramo(t) {
  abrirHoja(t.nombre.replace(/^./, (x) => x.toUpperCase()), (hoja) => {
    const meses = L.balancePeriodos(D, "meses", t.anio).slice(t.trimestre * 3 - 3, t.trimestre * 3);
    hoja.append(h("div", { class: "etiqueta", text: t.balance >= 0 ? "Ahorraste" : "Perdiste" }),
      h("div", { class: "cifra media" + (t.balance < 0 ? " terracota" : ""), text: L.euros(Math.abs(t.balance)) }),
      h("div", { style: { marginTop: "10px" } }, dato("Ingresos", L.euros(t.ingresos), "verde"), dato("Gastos", L.euros(t.gastos)),
        dato(`Acumulado en ${t.anio} hasta aquí`, L.conSigno(t.acumulado), t.acumulado < 0 ? "terracota" : "")),
      h("h2", { class: "titulo", style: { marginTop: "16px" }, text: "Sus meses" }),
      h("div", { class: "lista" }, meses.map((p) => h("button", { class: "item", disabled: p.futuro ? true : null, onclick: () => { cerrarHoja(); est.anio = p.anio; est.mes = p.mes; irA("mes"); } },
        h("span", { class: "medio" }, h("div", { class: "t1", text: L.MESES[p.mes - 1] }), h("div", { class: "t2", text: p.futuro ? "Todavía no ha llegado" : p.movimientos ? `Ingresos ${L.euros(p.ingresos)} · gastos ${L.euros(p.gastos)}` : "Sin movimientos" })),
        h("span", { class: "imp num" + (p.balance < 0 ? " terracota" : " verde"), text: p.futuro || !p.movimientos ? "—" : L.conSigno(p.balance) })))));
  });
}

function escalaBonita(v) {
  const e = v / 100;
  if (e < 10) return 1000;
  const p = Math.pow(10, Math.floor(Math.log10(e)));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= e) return Math.round(m * p * 100);
  return Math.round(10 * p * 100);
}

// ═════════════════════════ Página: MÁS ═════════════════════════

function ajuste(ic, titulo, sub, accion) {
  return h("button", { class: "ajuste", onclick: accion }, h("span", { class: "ico" }, icono(ic)),
    h("span", { class: "medio" }, h("div", { class: "t1", text: titulo }), sub ? h("div", { class: "sub", text: sub }) : null), h("span", { class: "chev", style: { display: "flex" } }, icono("der")));
}
function paginaMas(c) {
  c.append(cabeza("Más"));
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));
  let deuda = 0;
  for (const p of D.prestamos) { const e = L.estadoPrestamo(p); deuda += e.pendiente + e.acumulado; }
  izq.append(bloqueTu());
  izq.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Organizar" }), h("div", { class: "caja", style: { padding: "2px 16px" } },
    ajuste("amigos", "Gastos compartidos", (() => { const t = L.totalesCompartidos(D); return t.meDeben || t.debo ? [t.meDeben ? `te deben ${L.euros(t.meDeben)}` : null, t.debo ? `debes ${L.euros(t.debo)}` : null].filter(Boolean).join(" · ") : "Cenas, viajes y regalos a medias con amigos"; })(), () => irA("mas", "compartidos")),
    ajuste("banco", "Préstamos", D.prestamos.length ? `${D.prestamos.length} · debes ${L.euros(deuda)}` : "Lo que debes y lo que vas pagando", () => irA("mas", "prestamos")),
    ajuste("etiqueta", "Categorías y prioridades", `${D.categorias.length} categorías`, () => irA("mas", "categorias")),
    ajuste("campana", "Recordatorios en el calendario", "Te avisa tu calendario antes de cada pago fijo", hojaCalendario),
    ajuste("reglas", "Reglas automáticas", D.reglas.length ? `${D.reglas.length} reglas · categorías al apuntar e importar` : "Ponen la categoría sola", () => irA("mas", "reglas")),
    ajuste("importar", "Importar extracto del banco", "Archivo CSV o Excel de tu banco", hojaImportar))));

  izq.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Tus datos" }), h("div", { class: "caja", style: { padding: "2px 16px" } },
    ajuste("guardar", "Copia de seguridad", "Guárdala en Archivos, iCloud Drive u OneDrive", hojaExportar),
    ajuste("dispositivos", "Pasar a otro dispositivo", "Del móvil al ordenador o al revés", hojaExportar),
    ajuste("restaurar", "Abrir una copia", "Recuperarla o combinarla con estos datos", hojaAbrirCopia),
    ajuste("importar", "Exportar a Excel", "Todos tus movimientos en un archivo CSV", exportarExcel),
    ajuste("borrar", "Papelera", D.papelera.length ? `${D.papelera.length} ${D.papelera.length === 1 ? "movimiento" : "movimientos"} · se guardan 30 días` : "Lo que borras se guarda 30 días", hojaPapelera),
    ajuste("movil", "Modo demostración", est.demo ? "Activo · toca para salir" : "Enseña la app con datos inventados", () => (est.demo ? salirDemo() : entrarDemo())))));

  der.append(bloqueApariencia());
  der.append(bloquePersonalizar());

  der.append(bloqueApuntarRapido());

  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Seguridad" }), h("div", { class: "caja" },
    interruptor("Bloquear con PIN o contraseña", AJ.pin, (v) => (v ? hojaActivarPin() : hojaDesactivarPin())),
    h("p", { class: "sub", style: { margin: "4px 0 0" }, text: AJ.pin ? `Tus datos están cifrados con tu ${nombreClave()}. La app se bloquea si la dejas más de 1 minuto.` : "Pide un PIN o una contraseña y guarda tus datos cifrados." }),
    AJ.pin ? h("div", { style: { display: "flex", gap: "18px", flexWrap: "wrap" } }, h("button", { class: "enlace", text: `Cambiar el ${nombreClave()}`, onclick: hojaCambiarPin }),
      h("button", { class: "enlace", text: "Bloquear ahora", onclick: bloquearAhora })) : null)));

  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Progreso" }), h("div", { class: "caja" },
    interruptor("Mostrar logros", !!D.opciones.logros, async (v) => { D.opciones.logros = v; await guardar(); render(); }),
    h("p", { class: "sub", style: { margin: "4px 0 0" }, text: "Pequeños hitos discretos (primer mes cumpliendo, objetivo conseguido…). Desactivados por defecto." }),
    D.opciones.logros ? h("button", { class: "enlace", text: "Ver logros", onclick: () => irA("mas", "logros") }) : null)));

  der.append(tarjetaInstalar(false));

  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Privacidad" }), h("p", { class: "texto-largo", style: { margin: 0 } },
    "Tus datos se guardan ", h("b", { text: "solo en este dispositivo" }), ". La app no tiene servidor, ni anuncios, ni estadísticas, y una regla del navegador le ",
    h("b", { text: "impide conectarse a internet" }), ": aunque quisiera, no podría enviar nada.")));
  der.append(h("div", { class: "bloque", style: { display: "flex", gap: "12px", alignItems: "center" } }, logoSigma(34),
    h("p", { class: "sub", style: { margin: "0" }, text: `Sigma · control de gastos · versión ${VERSION_APP} · ${D.movimientos.length} movimientos · letra Inter Tight (licencia OFL)` })));
}

// ─────────── Apuntar más rápido ───────────
function bloqueApuntarRapido() {
  const so = sistema();
  const texto = so === "ios" ? "En el iPhone, el icono de una app web no tiene menú de accesos directos. Con esta opción, al abrir Sigma ya tienes la hoja de gasto lista para escribir."
    : so === "android" ? "Mantén pulsado el icono de Sigma para ver sus accesos directos: Nuevo gasto, Nuevo ingreso, Buscar y Gasto compartido."
    : "Haz clic derecho en el icono de Sigma (barra de tareas o menú Inicio) para ver los accesos directos. Dentro de la app, pulsa N para un gasto nuevo o I para un ingreso.";
  return h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Apuntar más rápido" }), h("div", { class: "caja" },
    interruptor("Abrir Sigma con un gasto nuevo", !!AJ.abrirGasto, (v) => { AJ.abrirGasto = v; guardarAjustes(); }),
    h("p", { class: "sub", style: { margin: "4px 0 0" }, text: texto + " También al volver a la app tras más de un minuto fuera." })));
}

// ─────────── Instalar la app (cada sistema a su manera) ───────────
let promptInstalar = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); promptInstalar = e; if (D) render(); });
window.addEventListener("appinstalled", () => { promptInstalar = null; aviso("App instalada"); });
const esInstalada = () => window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
const sistema = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(navigator.userAgent) ? "android" : "ordenador";
function tarjetaInstalar(enMes) {
  if (esInstalada()) return enMes ? null : h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Instalación" }), h("p", { class: "sub", text: "La app ya está instalada en este dispositivo." }));
  const sis = sistema();
  const pasos = sis === "ios" ? ["Toca ", h("b", { text: "Compartir" }), " en Safari y luego ", h("b", { text: "«Añadir a pantalla de inicio»" }), "."]
    : sis === "android" ? ["En Chrome, abre el menú ", h("b", { text: "⋮" }), " y toca ", h("b", { text: "«Instalar app»" }), "."]
      : ["En Edge o Chrome, pulsa el icono de ", h("b", { text: "instalar" }), " de la barra de direcciones o, en el menú, ", h("b", { text: "«Instalar Sigma»" }), "."];
  return h("div", { class: "bloque caja" }, h("h2", { class: "titulo", text: "Instálala como app" }),
    h("p", { class: "texto-largo", style: { margin: "0 0 10px" } }, ...pasos, " Así tendrás su icono y funcionará sin conexión. Los datos de la app instalada y los de esta pestaña del navegador son independientes."),
    h("div", { class: "botones" + (enMes ? " dos" : "") },
      promptInstalar ? h("button", { class: "boton primario", onclick: async () => { promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; render(); } }, icono("guardar"), "Instalar ahora") : null,
      enMes ? h("button", { class: "boton", text: "Entendido", onclick: () => { AJ.instalarVisto = true; guardarAjustes(); render(); } }) : null));
}

// ─────────── Préstamos ───────────
const porcentaje = (x) => String(x).replace(".", ",") + " %";
function textoFin(e) {
  if (e.meses === 0) return "¡Pagado!";
  if (e.meses === -2) return "La cuota no cubre los intereses";
  if (e.meses > 0) return `${L.MESES[e.fin.getMonth()]} ${e.fin.getFullYear()} (${e.meses} meses)`;
  return "Pon una cuota para calcularlo";
}
function subPrestamos(c) {
  c.append(volver(), cabeza("Préstamos", null, botonMas("Nuevo préstamo", () => hojaPrestamo())),
    h("p", { class: "intro", text: "Apunta lo que debes, su interés y lo que vas pagando: te calcula lo que te queda y cuándo terminarás." }));
  if (!D.prestamos.length) { c.append(h("div", { class: "caja vacio", text: "No tienes préstamos apuntados. Toca + para añadir uno." })); return; }
  const cont = h("div", { class: "columnas" });
  D.prestamos.forEach((p) => {
    const e = L.estadoPrestamo(p);
    const frac = p.capital ? (p.capital - e.pendiente) / p.capital : 0;
    cont.append(h("button", { class: "caja", style: { display: "block", width: "100%", textAlign: "left", marginBottom: "14px" }, onclick: () => hojaDetallePrestamo(p) },
      h("div", { style: { display: "flex", justifyContent: "space-between", fontWeight: "800", fontSize: "17px" } }, p.nombre, h("span", { class: "sub", text: porcentaje(p.interes) + " TIN" })),
      h("div", { class: "etiqueta", style: { marginTop: "8px" }, text: "Te queda por pagar" }), h("div", { class: "cifra media", text: L.euros(e.pendiente + e.acumulado) }),
      barra(frac, "var(--acento)", null, true), h("div", { class: "sub", style: { marginTop: "8px", fontWeight: "700" }, text: `${Math.max(0, Math.round(frac * 100))} % devuelto · Fin: ${textoFin(e)}` })));
  });
  c.append(cont);
}
function hojaPrestamo(p) {
  const editando = !!p;
  abrirHoja(editando ? "Editar préstamo" : "Nuevo préstamo", (hoja, cerrar) => {
    const nombre = h("input", { type: "text", placeholder: "Ej.: Préstamo del coche", value: p ? p.nombre : "", autocomplete: "off" });
    const capital = entradaImporte(p && p.capital);
    const interes = h("input", { type: "text", inputmode: "decimal", placeholder: "Ej.: 6,5", value: p ? String(p.interes).replace(".", ",") : "" });
    const cuota = entradaImporte(p && p.cuota); cuota.placeholder = "Opcional";
    const inicio = h("input", { type: "date", value: p ? p.inicio : L.hoyISO() });
    hoja.append(campo("Nombre", nombre), h("div", { class: "dos" }, campo("Dinero pedido (€)", capital), campo("Interés anual, TIN (%)", interes)),
      h("div", { class: "dos" }, campo("Cuota mensual (€)", cuota), campo("Fecha de inicio", inicio)),
      h("p", { class: "sub", text: "El TIN aparece en tu contrato. Si no tiene intereses, pon 0." }),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const n = nombre.value.trim(); if (!n) { aviso("Ponle un nombre al préstamo"); nombre.focus(); return; }
        const cap = leerImporte(capital, "dinero pedido"); if (cap == null) return;
        const tin = interes.value.trim() ? parseFloat(interes.value.replace("%", "").replace(",", ".")) : 0;
        if (!(tin >= 0 && tin <= 100)) { aviso("Escribe el interés como número, por ejemplo 6,5"); interes.focus(); return; }
        let cu = 0;
        if (cuota.value.trim()) { cu = leerImporte(cuota, "cuota"); if (cu == null) return; }
        if (!inicio.value) { aviso("Elige la fecha de inicio"); return; }
        if (editando) Object.assign(p, { nombre: n, capital: cap, interes: tin, cuota: cu, inicio: inicio.value });
        else D.prestamos.push({ id: L.nuevoID(), nombre: n, capital: cap, interes: tin, cuota: cu, inicio: inicio.value, pagos: [] });
        await guardar(); cerrar(); aviso(editando ? "Préstamo actualizado" : "Préstamo añadido: " + n); render();
      } }, icono("check"), editando ? "Guardar cambios" : "Añadir préstamo")));
  });
}
function hojaDetallePrestamo(p) {
  abrirHoja(p.nombre, (hoja, cerrar) => {
    const e = L.estadoPrestamo(p);
    const frac = p.capital ? (p.capital - e.pendiente) / p.capital : 0;
    hoja.append(h("div", { class: "etiqueta", text: "Te queda por pagar" }), h("div", { class: "cifra media", text: L.euros(e.pendiente + e.acumulado) }),
      barra(frac, "var(--acento)", null, true), h("div", { class: "sub", style: { margin: "8px 0", fontWeight: "700" }, text: `${Math.max(0, Math.round(frac * 100))} % del dinero pedido ya devuelto` }),
      dato("Dinero pedido", L.euros(p.capital)), dato("Interés (TIN)", porcentaje(p.interes)), dato("Pagado hasta ahora", L.euros(e.pagado)),
      dato("· de eso, intereses", L.euros(e.pagadoIntereses), "ocre"), e.acumulado > 0 ? dato("Intereses desde el último pago", L.euros(e.acumulado), "ocre") : null,
      dato("Terminarás", textoFin(e), e.meses === -2 ? "terracota" : ""), e.meses > 0 ? dato("Intereses que aún pagarás", L.euros(e.interesesFuturos), "ocre") : null);
    let comoGasto = true;
    const importe = entradaImporte(p.cuota);
    const fecha = h("input", { type: "date", value: L.hoyISO() });
    hoja.append(h("h2", { class: "titulo", style: { marginTop: "18px" }, text: "Registrar un pago" }), h("div", { class: "dos" }, campo("Importe (€)", importe), campo("Fecha", fecha)),
      interruptor("Anotarlo también como gasto del mes", true, (v) => (comoGasto = v)),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const imp = leerImporte(importe, "importe"); if (imp == null) return;
        if (!fecha.value) { aviso("Elige una fecha"); return; }
        const pago = { id: L.nuevoID(), fecha: fecha.value, importe: imp };
        if (comoGasto) {
          const m = { id: L.nuevoID(), fecha: fecha.value, concepto: "Pago " + p.nombre, categoria: L.asegurarCategoria(D, L.CAT_PRESTAMOS), importe: imp, tipo: "gasto", prestamo: p.id };
          D.movimientos.push(m); pago.mov = m.id;
        }
        p.pagos = p.pagos || []; p.pagos.push(pago);
        await guardar(); aviso("Pago registrado: " + L.euros(imp)); render(); hojaDetallePrestamo(p);
      } }, icono("check"), "Registrar pago")));
    hoja.append(h("h2", { class: "titulo", style: { marginTop: "18px" }, text: "Pagos" }));
    const ul = h("div", { class: "lista" });
    if (!e.detalle.length) ul.append(h("div", { class: "vacio", text: "Sin pagos todavía" }));
    for (const dp of [...e.detalle].reverse()) ul.append(h("button", { class: "item", onclick: () => { cerrar(); conDeshacer("Pago borrado", () => { p.pagos = p.pagos.filter((x) => x.id !== dp.pago.id); if (dp.pago.mov) D.movimientos = D.movimientos.filter((m) => m.id !== dp.pago.mov); }); } },
      h("span", { class: "medio" }, h("div", { class: "t1", text: L.fechaES(dp.pago.fecha) }), h("div", { class: "t2", text: `Intereses ${L.euros(dp.interes)} · capital ${L.euros(dp.capital)}` })),
      h("span", { class: "imp num", text: L.euros(dp.pago.importe) })));
    hoja.append(ul, h("p", { class: "sub", text: "Toca un pago para borrarlo." }), h("div", { class: "botones dos" },
      h("button", { class: "boton", onclick: () => hojaPrestamo(p) }, icono("editar"), "Editar"),
      h("button", { class: "boton peligro", onclick: () => { cerrar(); conDeshacer(`Préstamo borrado: ${p.nombre}`, () => { D.prestamos = D.prestamos.filter((x) => x.id !== p.id); for (const m of D.movimientos) if (m.prestamo === p.id) delete m.prestamo; }); } }, icono("borrar"), "Borrar")));
  });
}

// ─────────── Categorías y prioridades ───────────
function subCategorias(c) {
  c.append(volver(), cabeza("Categorías", null, botonMas("Nueva categoría", () => hojaCategoria())),
    h("p", { class: "intro", text: "Elige la prioridad de cada una: las prescindibles avisan antes cuando el mes va justo. Toca una para cambiar nombre, color, prioridad o tope." }));
  const cont = h("div", { class: "columnas" });
  for (const prio of L.PRIORIDADES) {
    const cats = D.categorias.filter((x) => x !== "Ingresos" && L.prioridadDe(D, x) === prio);
    cont.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: prio[0].toUpperCase() + prio.slice(1) }), h("div", { class: "lista" },
      cats.length ? cats.map(filaCategoria) : h("div", { class: "sub", text: "Ninguna" }))));
  }
  if (D.categorias.includes("Ingresos")) cont.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Ingresos" }), h("div", { class: "lista" }, filaCategoria("Ingresos"))));
  c.append(cont);
}
function filaCategoria(cat) {
  const u = L.usosCategoria(D, cat);
  return h("button", { class: "item", onclick: () => hojaCategoria(cat) }, h("span", { class: "letra", style: { background: colorCat(cat), color: "#fff" }, text: cat[0].toUpperCase() }),
    h("span", { class: "medio" }, h("div", { class: "t1", text: cat }), h("div", { class: "t2", text: `${u.movs} movimientos · ${u.fijos} fijos` })),
    D.topes[cat] > 0 ? h("span", { class: "imp" }, L.eurosRedondo(D.topes[cat]), h("small", { text: "tope/mes" })) : null);
}
function hojaCategoria(cat) {
  const editando = !!cat;
  let color = editando ? D.colores[cat] ?? 0 : D.categorias.length % L.NUM_COLORES;
  let prioridad = editando ? L.prioridadDe(D, cat) : "importante";
  abrirHoja(editando ? cat : "Nueva categoría", (hoja, cerrar) => {
    const nombre = h("input", { type: "text", value: cat || "", placeholder: "Ej.: Salidas con amigos, Mascotas…", autocomplete: "off" });
    const tope = entradaImporte(editando ? D.topes[cat] : 0); tope.placeholder = "Sin tope";
    const colores = h("div", { class: "colores", role: "radiogroup", "aria-label": "Color" });
    const pintar = () => colores.replaceChildren(...Array.from({ length: L.NUM_COLORES }, (_, i) =>
      h("button", { type: "button", class: i === color ? "elegido" : "", "aria-label": "Color " + (i + 1), style: { background: colorIndice(i) }, onclick: () => { color = i; pintar(); } })));
    pintar();
    const esIngresos = cat === "Ingresos";
    hoja.append(campo("Nombre", nombre), h("label", { class: "campo" }, h("span", { text: "Color" })), colores);
    if (!esIngresos) hoja.append(h("label", { class: "campo" }, h("span", { text: "Prioridad" })), segmento(["Esencial", "Importante", "Prescindible"], L.PRIORIDADES.indexOf(prioridad), (i) => (prioridad = L.PRIORIDADES[i]), "Prioridad"),
      campo("Tope al mes (€)", tope));
    hoja.append(h("div", { class: "botones" },
      h("button", { class: "boton primario", onclick: async () => {
        const n = nombre.value.trim(); if (!n) { aviso("Escribe un nombre"); nombre.focus(); return; }
        const existe = D.categorias.find((x) => x.toLowerCase() === n.toLowerCase() && x !== cat);
        if (existe) { aviso(`Ya existe «${existe}»`); return; }
        let tv = 0;
        if (!esIngresos && tope.value.trim()) { tv = L.aCentimos(tope.value); if (!(tv > 0)) { aviso("Tope no válido"); return; } }
        if (editando && n !== cat) {
          L.renombrarCategoria(D, cat, n);
          for (const k of ["prioridades", "topes"]) if (cat in D[k]) { D[k][n] = D[k][cat]; delete D[k][cat]; }
          for (const r of D.reglas) if (r.categoria === cat) r.categoria = n;
        } else if (!editando) L.asegurarCategoria(D, n);
        D.colores[n] = color;
        if (!esIngresos) { D.prioridades[n] = prioridad; if (tv > 0) D.topes[n] = tv; else delete D.topes[n]; }
        await guardar(); cerrar(); aviso(editando ? "Categoría guardada" : "Categoría añadida: " + n); render();
      } }, icono("check"), editando ? "Guardar cambios" : "Añadir categoría"),
      editando && cat !== "Otros" ? h("button", { class: "boton peligro", onclick: async () => {
        const u = L.usosCategoria(D, cat);
        if (u.movs + u.fijos && !(await confirmar(`La usan ${u.movs} movimientos y ${u.fijos} fijos: pasarán a «Otros».\n¿Borrar «${cat}»?`, "Borrar"))) return;
        cerrar();
        conDeshacer(`Categoría borrada: ${cat}`, () => { L.borrarCategoria(D, cat, "Otros"); delete D.topes[cat]; delete D.prioridades[cat]; D.reglas = D.reglas.filter((r) => r.categoria !== cat); });
      } }, icono("borrar"), "Borrar categoría") : null),
    editando && cat === "Otros" ? h("p", { class: "sub", text: "«Otros» no se puede borrar: es donde van los movimientos de las categorías que borras." }) : null);
  });
}

// ─────────── Reglas automáticas ───────────
function subReglas(c) {
  c.append(volver(), cabeza("Reglas", null, botonMas("Nueva regla", () => hojaRegla())),
    h("p", { class: "intro", text: "Si el concepto contiene un texto, la categoría se pone sola: al apuntar un gasto y al importar el extracto del banco. Ejemplo: «mercadona» → Comida." }));
  const l = h("div", { class: "lista caja", style: { padding: "2px 16px" } });
  if (!D.reglas.length) l.append(h("div", { class: "vacio", text: "Aún no hay reglas. También se crean solas al corregir categorías al importar." }));
  for (const r of D.reglas) l.append(h("button", { class: "item", onclick: () => hojaRegla(r) }, h("span", { class: "letra", style: { background: colorCat(r.categoria), color: "#fff" }, text: r.categoria[0].toUpperCase() }),
    h("span", { class: "medio" }, h("div", { class: "t1", text: `«${r.texto}»` }), h("div", { class: "t2", text: `→ ${r.categoria}` }))));
  c.append(l);
}
function hojaRegla(r) {
  const editando = !!r;
  let categoria = r ? r.categoria : D.categorias[0];
  abrirHoja(editando ? "Editar regla" : "Nueva regla", (hoja, cerrar) => {
    const texto = h("input", { type: "text", value: r ? r.texto : "", placeholder: "Ej.: mercadona", autocomplete: "off" });
    hoja.append(campo("Si el concepto contiene…", texto), h("label", { class: "campo" }, h("span", { text: "…la categoría será" })), selectorCategoria(categoria, (c) => (categoria = c)),
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: async () => {
          const t = texto.value.trim().toLowerCase(); if (!t) { aviso("Escribe el texto que debe contener"); texto.focus(); return; }
          if (editando) Object.assign(r, { texto: t, categoria }); else D.reglas.push({ id: L.nuevoID(), texto: t, categoria });
          const afectados = D.movimientos.filter((m) => m.tipo === "gasto" && L.normal(m.concepto).includes(L.normal(t)) && m.categoria !== categoria);
          await guardar(); cerrar(); render();
          if (afectados.length && await confirmar(`Hay ${afectados.length} movimientos ya apuntados que contienen «${t}».\n¿Cambiarlos también a ${categoria}?`, "Cambiarlos", false))
            conDeshacer(`${afectados.length} movimientos cambiados a ${categoria}`, () => afectados.forEach((m) => (m.categoria = categoria)));
          else aviso("Regla guardada");
        } }, icono("check"), "Guardar regla"),
        editando ? h("button", { class: "boton peligro", onclick: () => { cerrar(); conDeshacer("Regla borrada", () => { D.reglas = D.reglas.filter((x) => x.id !== r.id); }); } }, icono("borrar"), "Borrar regla") : null));
  });
}

// ─────────── Logros ───────────
function subLogros(c) {
  const lista = L.logros(D);
  c.append(volver(), cabeza("Logros", `${lista.filter((x) => x.ok).length} de ${lista.length}`),
    h("p", { class: "intro", text: "Pequeños hitos que se consiguen solos al usar la app. Puedes ocultarlos en Más → Progreso." }));
  c.append(h("div", { class: "caja", style: { padding: "2px 16px" } }, lista.map((l) => h("div", { class: "logro" },
    h("span", { class: "letra" + (l.ok ? "" : " no") }, l.ok ? icono("check") : icono("metas")),
    h("span", { class: "medio" }, h("div", { style: { fontWeight: "800" }, class: l.ok ? "" : "suave", text: l.nombre }), h("div", { class: "sub", text: l.texto }))))));
}

// ═════════════════════════ Gastos compartidos con amigos ═════════════════════════
// Apuntas quién pagó y entre quiénes se divide. Tu parte cuenta como gasto tuyo;
// lo que adelantaste por los demás queda como «te deben» hasta que saldáis cuentas.

const nombrePersona = (id) => (id === "yo" ? "Tú" : (D.personas.find((p) => p.id === id) || { nombre: "Amigo borrado" }).nombre);
const textoSaldo = (v) => (v > 0 ? `te debe ${L.euros(v)}` : v < 0 ? `le debes ${L.euros(-v)}` : "estáis en paz");

// Compartir un texto (WhatsApp, Mensajes…) o, si no se puede, copiarlo
async function compartirTexto(texto) {
  try {
    if (navigator.share) { await navigator.share({ text: texto }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(texto); aviso("Texto copiado: pégalo donde quieras"); }
  catch { aviso("No se pudo compartir"); }
}

// Chips de amigos (uno o varios) con «+ Amigo» para crear uno nuevo
function selectorPersonas(elegidos, multiple, alCambiar, { conYo = true } = {}) {
  const cont = h("div", { class: "chips", role: multiple ? "group" : "radiogroup" });
  const pintar = () => {
    cont.replaceChildren();
    const ids = [...(conYo ? ["yo"] : []), ...D.personas.map((p) => p.id)];
    for (const id of ids) {
      const on = elegidos.has(id);
      cont.append(h("button", { type: "button", role: multiple ? "checkbox" : "radio", "aria-checked": String(on), class: "chip" + (on ? " elegido" : ""), onclick: () => {
        if (multiple) { if (on) elegidos.delete(id); else elegidos.add(id); }
        else { elegidos.clear(); elegidos.add(id); }
        alCambiar(); pintar();
      } }, on && multiple ? icono("check") : null, nombrePersona(id)));
    }
    const nuevo = h("button", { type: "button", class: "chip", onclick: () => {
      const input = h("input", { type: "text", placeholder: "Nombre", enterkeyhint: "done", style: { height: "38px", fontSize: "16px", width: "150px", borderRadius: "19px" } });
      const ok = () => {
        const n = input.value.trim();
        if (n) {
          let p = D.personas.find((x) => x.nombre.toLowerCase() === n.toLowerCase());
          if (!p) { p = { id: L.nuevoID(), nombre: n }; D.personas.push(p); }
          if (!multiple) elegidos.clear();
          elegidos.add(p.id); alCambiar();
        }
        pintar();
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } });
      input.addEventListener("blur", ok);
      nuevo.replaceWith(input); input.focus();
    } }, icono("plus"), "Amigo");
    cont.append(nuevo);
  };
  pintar();
  cont.repintar = pintar; // para que los dos grupos (quién pagó / entre quiénes) vean a los amigos nuevos
  return cont;
}

function subCompartidos(c) {
  c.append(volver(), cabeza("Compartidos", null, botonMas("Nuevo gasto compartido", () => hojaCompartido())),
    h("p", { class: "intro", text: "Cenas, viajes, regalos a medias… Apunta quién pagó y entre quiénes: tu parte cuenta como gasto tuyo y el resto queda como lo que te deben." }));
  const t = L.totalesCompartidos(D);
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));
  izq.append(h("div", { class: "bloque caja estad" },
    h("div", {}, h("span", { class: "e", text: "Te deben" }), h("span", { class: "v verde", text: L.euros(t.meDeben) })),
    h("div", {}, h("span", { class: "e", text: "Debes" }), h("span", { class: "v" + (t.debo ? " terracota" : ""), text: L.euros(t.debo) }))));

  const saldos = L.saldosCompartidos(D);
  const amigos = h("div", { class: "lista" });
  if (!D.personas.length) amigos.append(h("div", { class: "vacio", text: "Aún no has añadido amigos. Se añaden al crear el primer gasto compartido." }));
  for (const p of [...D.personas].sort((a, b) => Math.abs(saldos[b.id] || 0) - Math.abs(saldos[a.id] || 0))) {
    const v = saldos[p.id] || 0;
    amigos.append(h("button", { class: "item", onclick: () => hojaPersona(p) }, h("span", { class: "letra", text: p.nombre[0].toUpperCase() }),
      h("span", { class: "medio" }, h("div", { class: "t1", text: p.nombre }), h("div", { class: "t2", text: v > 0 ? "Te debe" : v < 0 ? "Le debes" : "Estáis en paz" })),
      h("span", { class: "imp num" + (v > 0 ? " verde" : v < 0 ? " terracota" : ""), text: v ? L.euros(Math.abs(v)) : "—" })));
  }
  izq.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Amigos" }), amigos));

  const lista = h("div", { class: "lista" });
  const recientes = [...D.compartidos].sort((a, b) => (a.fecha < b.fecha ? 1 : -1)).slice(0, 40);
  if (!recientes.length) lista.append(h("div", { class: "caja vacio", text: "Toca + para apuntar el primero, por ejemplo «Cena 60 €, pagué yo, entre 4»." }));
  for (const g of recientes) {
    const n = Object.keys(g.partes || {}).length;
    lista.append(h("button", { class: "item", onclick: () => hojaCompartido(g) }, h("span", { class: "letra", style: { background: "var(--acento-suave)", color: colorCat(g.categoria) }, text: (g.categoria[0] || "?").toUpperCase() }),
      h("span", { class: "medio" }, h("div", { class: "t1", text: g.concepto }), h("div", { class: "t2", text: `${L.fechaES(g.fecha)} · pagó ${g.pagador === "yo" ? "tú" : nombrePersona(g.pagador)} · entre ${n}` })),
      h("span", { class: "imp num" }, L.euros(g.total), h("small", { text: g.partes && g.partes.yo ? `tu parte ${L.euros(g.partes.yo)}` : "no participas" }))));
  }
  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Gastos compartidos" }), lista));
}

// Nuevo gasto compartido (o editar uno). «previo» rellena el formulario (desde «Nuevo movimiento»).
function hojaCompartido(g, previo) {
  const editando = !!g;
  const pagador = new Set([g ? g.pagador : "yo"]);
  const participantes = new Set(g ? Object.keys(g.partes || {}) : ["yo", ...D.personas.slice(0, 0).map((p) => p.id)]);
  let categoria = g ? g.categoria : (previo && previo.categoria) || D.categorias.find((c) => c === "Ocio") || D.categorias[0];
  let modoIgual = g ? (() => { const r = L.repartir(g.total, Object.keys(g.partes)); return Object.keys(g.partes).every((k) => r[k] === g.partes[k]); })() : true;
  let anotarMiParte = g ? !!g.mov : true;
  abrirHoja(editando ? "Gasto compartido" : "Nuevo gasto compartido", (hoja, cerrar) => {
    const total = entradaImporte(g ? g.total : previo && previo.importe, true);
    const concepto = h("input", { type: "text", placeholder: "Ej.: Cena en el italiano", value: g ? g.concepto : (previo && previo.concepto) || "", autocomplete: "off" });
    const fecha = h("input", { type: "date", value: g ? g.fecha : (previo && previo.fecha) || L.hoyISO() });
    const cats = selectorCategoria(categoria, (c) => (categoria = c), { sinIngresos: true });
    const reparto = h("div");
    const resumen = h("div", { class: "aviso-vivo" });
    const cantidades = new Map(g && !modoIgual ? Object.entries(g.partes).map(([k, v]) => [k, L.aTexto(v)]) : []);
    const interruptorMiParte = h("div");

    // calcula las partes según el modo; devuelve null si no cuadran
    const calcularPartes = () => {
      const tot = L.aCentimos(total.value);
      const ids = [...participantes];
      if (!(tot > 0) || !ids.length) return { partes: null, tot };
      if (modoIgual) return { partes: L.repartir(tot, ids), tot };
      const partes = {};
      let suma = 0;
      for (const id of ids) { const v = L.aCentimos(cantidades.get(id) || "") || 0; partes[id] = v; suma += v; }
      return { partes, tot, suma };
    };
    const actualizar = () => {
      const { partes, tot, suma } = calcularPartes();
      resumen.className = "aviso-vivo";
      if (!(tot > 0)) resumen.textContent = "Escribe cuánto costó en total";
      else if (!participantes.size) resumen.textContent = "Elige entre quiénes se divide";
      else if (!modoIgual && suma !== tot) { resumen.className = "aviso-vivo ocre"; resumen.textContent = suma < tot ? `Faltan ${L.euros(tot - suma)} por repartir` : `Te pasas ${L.euros(suma - tot)} del total`; }
      else if (modoIgual) resumen.textContent = `${L.euros(Math.max(...Object.values(partes)))} cada uno (${participantes.size} ${participantes.size === 1 ? "persona" : "personas"})`;
      else resumen.textContent = "Las cuentas cuadran";
      const miParte = partes && partes.yo;
      interruptorMiParte.replaceChildren(miParte ? interruptor(`Anotar mi parte (${L.euros(miParte)}) como gasto`, anotarMiParte, (v) => (anotarMiParte = v)) : h("p", { class: "sub", text: "No participas en este gasto: no se apunta nada en tus gastos." }));
      pintarReparto();
    };
    const pintarReparto = () => {
      reparto.replaceChildren();
      if (modoIgual) return;
      for (const id of participantes) {
        const input = h("input", { type: "text", inputmode: "decimal", placeholder: "0,00", class: "num", value: cantidades.get(id) || "", "aria-label": "Parte de " + nombrePersona(id) });
        input.addEventListener("input", () => { cantidades.set(id, input.value); const r = calcularPartes(); resumen.textContent = r.suma === r.tot ? "Las cuentas cuadran" : r.suma < r.tot ? `Faltan ${L.euros(r.tot - r.suma)} por repartir` : `Te pasas ${L.euros(r.suma - r.tot)} del total`; resumen.className = "aviso-vivo" + (r.suma === r.tot ? " verde" : " ocre"); });
        reparto.append(h("label", { class: "campo fila-parte" }, h("span", { text: nombrePersona(id) }), input));
      }
    };
    total.addEventListener("input", actualizar);
    const selPagador = selectorPersonas(pagador, false, () => { actualizar(); selParticipantes.repintar(); });
    const selParticipantes = selectorPersonas(participantes, true, () => { actualizar(); selPagador.repintar(); });

    const guardarG = async () => {
      const con = concepto.value.trim(); if (!con) { aviso("Escribe un concepto"); concepto.focus(); return; }
      const { partes, tot, suma } = calcularPartes();
      if (!(tot > 0)) { aviso("Escribe el importe total"); total.focus(); return; }
      if (!participantes.size) { aviso("Elige entre quiénes se divide"); return; }
      if (!modoIgual && suma !== tot) { aviso("Las partes tienen que sumar el total"); return; }
      const quien = [...pagador][0];
      if (quien !== "yo" && !participantes.has("yo") && !participantes.has(quien)) { /* gasto entre otros: válido, no te afecta */ }
      categoria = L.asegurarCategoria(D, categoria);
      const datos = { fecha: fecha.value || L.hoyISO(), concepto: con, categoria, total: tot, pagador: quien, partes };
      const antes = JSON.stringify(D);
      let obj = g;
      if (editando) Object.assign(g, datos); else { obj = { id: L.nuevoID(), mov: null, ...datos }; D.compartidos.push(obj); }
      // tu parte como gasto tuyo (se crea, se actualiza o se quita)
      const miParte = partes.yo || 0;
      const existente = obj.mov && D.movimientos.find((m) => m.id === obj.mov);
      if (miParte && anotarMiParte) {
        const valores = { fecha: obj.fecha, concepto: `${con} (mi parte)`, categoria, importe: miParte, tipo: "gasto", compartido: obj.id };
        if (existente) Object.assign(existente, valores); else { const m = { id: L.nuevoID(), ...valores }; D.movimientos.push(m); obj.mov = m.id; }
      } else if (existente) { D.movimientos = D.movimientos.filter((m) => m.id !== existente.id); obj.mov = null; }
      else obj.mov = null;
      await guardar(); cerrar(); render();
      aviso(editando ? "Gasto compartido actualizado" : `Apuntado: ${con}`, "Deshacer", async () => { D = L.normalizar(JSON.parse(antes)); await guardar(); render(); });
    };

    const textoParaAmigos = () => {
      const { partes, tot } = calcularPartes();
      if (!partes) return null;
      const quien = [...pagador][0];
      const lineas = [`${concepto.value.trim() || "Gasto"}: ${L.euros(tot)} entre ${participantes.size}.`];
      for (const [id, v] of Object.entries(partes)) if (id !== quien) lineas.push(`· ${nombrePersona(id) === "Tú" ? "Yo" : nombrePersona(id)} ${id === "yo" ? "debo" : "debe"} ${L.euros(v)} a ${quien === "yo" ? "mí" : nombrePersona(quien)}`);
      return lineas.join("\n");
    };

    hoja.append(total, resumen, campo("Concepto", concepto),
      h("label", { class: "campo" }, h("span", { text: "¿Quién pagó?" })), selPagador,
      h("label", { class: "campo" }, h("span", { text: "¿Entre quiénes se divide?" })), selParticipantes,
      h("label", { class: "campo" }, h("span", { text: "Reparto" })), segmento(["A partes iguales", "Cantidades exactas"], modoIgual ? 0 : 1, (i) => { modoIgual = i === 0; actualizar(); }), reparto,
      interruptorMiParte, h("label", { class: "campo", style: { marginTop: "12px" } }, h("span", { text: "Categoría" })), cats, campo("Fecha", fecha),
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: guardarG }, icono("check"), editando ? "Guardar cambios" : "Apuntar"),
        h("button", { class: "boton", onclick: () => { const t = textoParaAmigos(); if (t) compartirTexto(t); else aviso("Completa el importe y entre quiénes"); } }, icono("compartir"), "Enviar a los amigos"),
        editando ? h("button", { class: "boton peligro", onclick: () => {
          cerrar();
          conDeshacer(`Borrado: ${g.concepto}`, () => { D.compartidos = D.compartidos.filter((x) => x.id !== g.id); if (g.mov) D.movimientos = D.movimientos.filter((m) => m.id !== g.mov); });
        } }, icono("borrar"), "Borrar") : null));
    actualizar();
    if (!editando && !(previo && previo.importe)) setTimeout(() => total.focus(), 250);
  });
}

// Un amigo: lo que os debéis, saldar cuentas e historial
function hojaPersona(p) {
  abrirHoja(p.nombre, (hoja, cerrar) => {
    const v = L.saldosCompartidos(D)[p.id] || 0;
    const hist = L.historialPersona(D, p.id);
    hoja.append(h("div", { class: "etiqueta", text: v > 0 ? `${p.nombre} te debe` : v < 0 ? `Le debes a ${p.nombre}` : "Estáis en paz" }),
      h("div", { class: "cifra media" + (v < 0 ? " terracota" : ""), text: L.euros(Math.abs(v)) }));
    if (v !== 0) {
      const importe = entradaImporte(Math.abs(v));
      hoja.append(h("h2", { class: "titulo", style: { marginTop: "14px" }, text: "Saldar cuentas" }),
        h("p", { class: "sub", text: v > 0 ? "Cuando te lo devuelva (Bizum, efectivo…), apúntalo aquí. No cuenta como ingreso: es dinero que adelantaste." : "Cuando se lo devuelvas, apúntalo aquí. No cuenta como gasto: tu parte ya está apuntada." }),
        campo("Importe (€)", importe),
        h("div", { class: "botones dos" },
          h("button", { class: "boton primario", onclick: async () => {
            const imp = leerImporte(importe, "importe"); if (imp == null) return;
            D.liquidaciones.push({ id: L.nuevoID(), fecha: L.hoyISO(), persona: p.id, importe: imp, sentido: v > 0 ? "me-paga" : "le-pago" });
            await guardar(); cerrar(); render();
            const nuevo = L.saldosCompartidos(D)[p.id] || 0;
            aviso(nuevo === 0 ? `¡En paz con ${p.nombre}!` : `Apuntado. Ahora ${textoSaldo(nuevo)}`);
          } }, icono("check"), v > 0 ? "Me ha pagado" : "Le he pagado"),
          h("button", { class: "boton", onclick: () => {
            const detalle = hist.filter((x) => x.compartido).slice(0, 6).map((x) => `· ${x.texto} (${L.fechaES(x.fecha)}): ${x.efecto > 0 ? "me debes" : "te debo"} ${L.euros(Math.abs(x.efecto))}`).join("\n");
            compartirTexto(v > 0 ? `Hola ${p.nombre}, según mis cuentas me debes ${L.euros(v)}:\n${detalle}` : `Hola ${p.nombre}, según mis cuentas te debo ${L.euros(-v)}:\n${detalle}`);
          } }, icono("compartir"), "Enviar resumen")));
    }
    hoja.append(h("h2", { class: "titulo", style: { marginTop: "16px" }, text: "Historial" }));
    const ul = h("div", { class: "lista" });
    if (!hist.length) ul.append(h("div", { class: "vacio", text: "Todavía no hay nada con " + p.nombre }));
    for (const x of hist) ul.append(h("button", { class: "item", onclick: () => {
      if (x.compartido) { cerrar(); hojaCompartido(D.compartidos.find((g) => g.id === x.compartido)); }
      else { cerrar(); conDeshacer("Pago borrado", () => { D.liquidaciones = D.liquidaciones.filter((l) => l.id !== x.liquidacion); }); }
    } },
      h("span", { class: "medio" }, h("div", { class: "t1", text: x.texto }), h("div", { class: "t2", text: `${L.fechaES(x.fecha)} · ${x.detalle}${x.liquidacion ? " · toca para borrar" : ""}` })),
      h("span", { class: "imp num" + (x.efecto > 0 ? " verde" : " terracota"), text: (x.efecto > 0 ? "+" : "−") + L.euros(Math.abs(x.efecto)) })));
    hoja.append(ul, h("p", { class: "sub", text: "+ suma a lo que te debe · − suma a lo que le debes" }));
    // renombrar o borrar
    const nombre = h("input", { type: "text", value: p.nombre, autocomplete: "off" });
    hoja.append(h("h2", { class: "titulo", style: { marginTop: "16px" }, text: "Ajustes" }), campo("Nombre", nombre),
      h("div", { class: "botones dos" },
        h("button", { class: "boton", text: "Guardar nombre", onclick: async () => { const n = nombre.value.trim(); if (!n) return; p.nombre = n; await guardar(); cerrar(); render(); aviso("Nombre cambiado"); } }),
        h("button", { class: "boton peligro", onclick: async () => {
          const usado = D.compartidos.some((g) => g.pagador === p.id || (g.partes && p.id in g.partes)) || D.liquidaciones.some((l) => l.persona === p.id);
          if (usado) { aviso(`${p.nombre} tiene gastos apuntados: bórralos antes`); return; }
          cerrar(); conDeshacer(`${p.nombre} borrado`, () => { D.personas = D.personas.filter((x) => x.id !== p.id); });
        } }, icono("borrar"), "Borrar amigo")));
  });
}

// ═════════════════════════ Recordatorios en el calendario ═════════════════════════
// La app no puede mandar notificaciones sin un servidor, pero sí crear un archivo de calendario (.ics)
// con tus fijos y cuotas. Lo añades a tu calendario y es él quien te avisa, sin conexión.
function hojaCalendario() {
  abrirHoja("Recordatorios en tu calendario", (hoja, cerrar) => {
    let avisar = "antes", ingresos = false;
    const nGastos = D.fijos.filter((f) => f.tipo === "gasto").length + D.prestamos.filter((p) => p.cuota > 0).length;
    if (!D.fijos.length && !D.prestamos.some((p) => p.cuota > 0)) {
      hoja.append(h("p", { class: "texto-largo", text: "Primero crea tus gastos fijos (alquiler, suscripciones…) en la pestaña Fijos. Después podrás añadirlos a tu calendario." }),
        h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Ir a Fijos", onclick: () => { cerrar(); irA("fijos"); } })));
      return;
    }
    const sis = sistema();
    hoja.append(h("p", { class: "texto-largo", text: `Crea un archivo con tus ${nGastos} pagos fijos y cuotas, repetidos cada mes. Al añadirlo a tu calendario, él te avisará de cada pago. No se envía nada a ningún sitio.` }),
      h("label", { class: "campo" }, h("span", { text: "Avisarme" })),
      segmento(["El día antes", "El mismo día", "Sin aviso"], 0, (i) => (avisar = ["antes", "dia", "nada"][i]), "Cuándo avisar"),
      h("p", { class: "sub", style: { margin: "-4px 0 10px" }, text: "A las 9:00 de la mañana." }),
      interruptor("Incluir también los cobros (nómina…)", false, (v) => (ingresos = v)),
      h("div", { class: "caja texto-largo", style: { marginTop: "14px", fontSize: "14.5px" } },
        h("b", { text: sis === "ios" ? "En el iPhone: " : sis === "android" ? "En Android: " : "En el ordenador: " }),
        sis === "ios" ? "toca «Crear recordatorios» y elige «Guardar en Archivos». Luego abre el archivo desde la app Archivos y toca «Añadir todo» al calendario."
          : sis === "android" ? "toca «Crear recordatorios» y abre el archivo descargado con tu app de calendario. Si es Google Calendar, impórtalo desde calendar.google.com → Configuración → Importar."
            : "se descargará el archivo «sigma-pagos.ics». Ábrelo con doble clic y se añadirá a Outlook o al Calendario de Windows."),
      h("p", { class: "sub", text: "Si más adelante cambias tus fijos, borra el calendario «Sigma · pagos fijos» o sus eventos y crea el archivo de nuevo. Los fijos anuales se repiten una vez al año." }),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const r = L.calendarioICS(D, { avisar, ingresos });
        if (!r.eventos) { aviso("No hay pagos que añadir"); return; }
        const archivo = new File([r.texto], "sigma-pagos.ics", { type: "text/calendar" });
        cerrar();
        try {
          if (sis !== "ordenador" && navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], title: "Pagos de Sigma" }); aviso(`${r.eventos} recordatorios listos`); return; }
        } catch (e) { if (e.name === "AbortError") return; }
        const url = URL.createObjectURL(archivo);
        const a = h("a", { href: url, download: "sigma-pagos.ics" }); document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        aviso(`Archivo con ${r.eventos} recordatorios descargado`);
      } }, icono("campana"), "Crear recordatorios")));
  });
}

// ═════════════════════════ Apuntar rápido con una frase ═════════════════════════
// «café 3,50», «3,50 € de café», «cañas 12 ocio», «+1200 nómina». En el móvil se puede dictar con el micrófono del teclado.
function apuntarFrase(texto) {
  const r = L.interpretarFrase(D, texto);
  if (!r) { aviso("Pon también el importe, por ejemplo «café 3,50»"); return false; }
  hojaMovimiento(null, r);
  return true;
}
// 4.1 · Mientras escribes, Sigma aprende de tus movimientos anteriores y preselecciona categoría y cuenta (dos chips que puedes tocar).
// Al pulsar el check se apunta directamente, con «Deshacer». Si no sabe la categoría, abre la hoja para completarla.
function campoApuntar() {
  const input = h("input", { type: "text", enterkeyhint: "go", autocomplete: "off", placeholder: "Apunta: «café 3,50»", "aria-label": "Apuntar rápido: concepto e importe" });
  const chips = h("div", { class: "chips-apuntar", "aria-live": "polite", hidden: true });
  let catMano = null, cuentaMano = null; // lo que eliges a mano en los chips (se respeta mientras sigues escribiendo)
  const leer = () => {
    const r = input.value.trim() ? L.interpretarFrase(D, input.value) : null;
    if (!r) return null;
    const categoria = catMano || r.categoria || L.sugerirCategoria(D, r.concepto, r.tipo);
    const cuenta = D.cuentas.length > 1 ? cuentaMano || L.sugerirCuenta(D, r.concepto, categoria) || D.cuentas[0].id : null;
    return { ...r, categoria, cuenta };
  };
  const pintar = () => {
    const r = leer();
    chips.hidden = !r;
    if (!r) { chips.replaceChildren(); return; }
    const nomCuenta = r.cuenta ? (D.cuentas.find((c) => c.id === r.cuenta) || D.cuentas[0]).nombre : null;
    const punto = r.categoria ? h("span", { class: "punto", style: { background: colorCat(r.categoria) } }) : icono("etiqueta");
    chips.replaceChildren(
      h("button", { type: "button", class: "chip" + (r.categoria ? "" : " vacio"), "aria-label": r.categoria ? `Categoría: ${r.categoria}. Toca para cambiarla` : "Elegir categoría", onclick: elegirCategoria },
        punto, r.categoria || "Elegir categoría", r.categoria ? h("span", { class: "lapiz", text: "▾" }) : null),
      r.cuenta ? h("button", { type: "button", class: "chip", "aria-label": `Cuenta: ${nomCuenta}. Toca para cambiarla`, onclick: elegirCuenta }, icono("cuentas"), nomCuenta, h("span", { class: "lapiz", text: "▾" })) : null,
      h("span", { class: "chip-imp num" + (r.tipo === "ingreso" ? " ingreso" : ""), text: (r.tipo === "ingreso" ? "+" : "−") + L.euros(r.importe) }),
      !AJ.pistaChips ? h("span", { class: "pista-auto", text: r.categoria ? "Sigma lo ha deducido de lo que sueles apuntar. Toca un chip para cambiarlo y ✓ para guardar." : "No sé qué categoría es: elígela y la próxima vez lo recordaré." }) : null);
  };
  const elegirCategoria = () => {
    const r = leer(); if (!r) return;
    abrirHoja("Categoría", (hoja, cerrar) => {
      hoja.append(selectorCategoria(r.categoria, (c) => { catMano = c; cerrar(); pintar(); }, { sinIngresos: r.tipo === "gasto" }));
    });
  };
  const elegirCuenta = () => {
    const r = leer(); if (!r) return;
    abrirHoja("Cuenta", (hoja, cerrar) => {
      hoja.append(h("div", { class: "lista lista-cuentas" }, D.cuentas.map((c, i) => h("button", { class: "item", onclick: () => { cuentaMano = c.id; cerrar(); pintar(); } },
        h("span", { class: "medio" }, h("div", { class: "t1", text: c.nombre + (i === 0 ? " (principal)" : "") })), c.id === r.cuenta ? icono("check") : null))));
    });
  };
  const limpiar = () => { input.value = ""; catMano = cuentaMano = null; pintar(); };
  const enviar = async () => {
    if (!input.value.trim()) return;
    const r = leer();
    if (!r) { aviso("Pon también el importe, por ejemplo «café 3,50»"); return; }
    if (!r.categoria || !r.concepto) { hojaMovimiento(null, r); limpiar(); return; } // falta algo: se completa en la hoja
    const fecha = esMesActual(est.anio, est.mes) ? L.hoyISO() : L.fechaISO(est.anio, est.mes, 1);
    if (op("repetido")) {
      const rep = L.posibleRepetido(D, r.concepto, r.importe, fecha, r.tipo);
      if (rep && !(await confirmar(`Ya tienes «${rep.concepto}» de ${L.euros(rep.importe)} ese día.\n¿Apuntarlo otra vez?`, "Sí, apuntarlo", false))) return;
    }
    const mov = { id: L.nuevoID(), fecha, concepto: r.concepto, categoria: L.asegurarCategoria(D, r.categoria), importe: r.importe, tipo: r.tipo };
    if (r.cuenta && r.cuenta !== D.cuentas[0].id) mov.cuenta = r.cuenta;
    if (!AJ.pistaChips) { AJ.pistaChips = true; guardarAjustes(); }
    limpiar();
    await conDeshacer(`Añadido: ${mov.concepto} · ${mov.categoria} · ${L.euros(mov.importe)}`, () => D.movimientos.push(mov));
    avisarTopeTrasGuardar(mov);
  };
  input.addEventListener("input", pintar);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); enviar(); } });
  return h("div", {}, h("div", { class: "buscador apuntar" }, h("div", { class: "campo-buscar" }, icono("micro"), input),
    h("button", { class: "redondo", "aria-label": "Apuntar", onclick: enviar }, icono("check", 2.3))), chips);
}

// Enlaces con datos y accesos directos del icono: ?apuntar=café 3,50 · ?nuevo=gasto · ?nuevo=compartido
function abrirDesdeEnlace() {
  const q = new URLSearchParams(location.search);
  if (![...q.keys()].length) return;
  history.replaceState(null, "", location.pathname); // que no se repita al recargar
  if (q.get("apuntar")) apuntarFrase(q.get("apuntar"));
  else if (q.get("nuevo") === "gasto") hojaMovimiento();
  else if (q.get("nuevo") === "ingreso") hojaMovimiento(null, { tipo: "ingreso" });
  else if (q.get("buscar")) enfocarBuscador();
  else if (q.get("nuevo") === "compartido") hojaCompartido();
  else if (q.get("informe")) { const [a, m] = mesParaIndice(); hojaEstadoCuentas(a, m); }
}

// ═════════════════════════ Importar extracto del banco ═════════════════════════

function hojaImportar() {
  abrirHoja("Importar extracto", (hoja, cerrar) => {
    const cuerpo = h("div");
    hoja.append(cuerpo);
    const inicio = () => {
      cuerpo.replaceChildren(
        h("p", { class: "texto-largo" }, "En la web o app de tu banco, busca ", h("b", { text: "«Descargar movimientos»" }), " o ", h("b", { text: "«Exportar»" }),
          " y elige ", h("b", { text: "Excel (.xlsx)" }), " o ", h("b", { text: "CSV" }), ". Después elige aquí ese archivo. Antes de guardar nada verás una vista previa."),
        h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: elegir }, icono("importar"), "Elegir archivo")),
        h("p", { class: "sub", text: "El archivo se lee en tu dispositivo: no se envía a ningún sitio. Los movimientos que ya tengas se detectan y se desmarcan." }));
    };
    const elegir = () => {
      const input = h("input", { type: "file", accept: ".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      input.onchange = async () => {
        const f = input.files[0]; if (!f) return;
        try {
          if (f.size > L.MAX_ARCHIVO) throw new Error(`El archivo ocupa más de ${L.MAX_ARCHIVO / 1048576} MB. Descarga un periodo más corto desde tu banco.`);
          let filas;
          if (/\.xlsx$/i.test(f.name)) filas = await L.leerXLSX(await f.arrayBuffer());
          else if (/\.xls$/i.test(f.name)) throw new Error("Los .xls antiguos no se pueden leer: descárgalo como .xlsx o CSV");
          else {
            const buf = await f.arrayBuffer();
            let texto = new TextDecoder("utf-8").decode(buf);
            if (texto.includes("�")) texto = new TextDecoder("windows-1252").decode(buf); // muchos bancos usan esta codificación
            filas = L.leerCSV(texto);
          }
          if (!filas.length) throw new Error("El archivo está vacío");
          const col = L.detectarColumnas(filas);
          if (col.fecha < 0 || (col.importe < 0 && col.cargo < 0 && col.abono < 0)) elegirColumnas(filas, col); else vistaPrevia(filas, col);
        } catch (e) { aviso(e.message || "No se pudo leer el archivo"); }
      };
      input.click();
    };
    // Si no se reconocen las columnas, se eligen a mano
    const elegirColumnas = (filas, col) => {
      const cab = filas[Math.max(0, col.cabecera)];
      const opciones = (sel) => h("select", {}, h("option", { value: "-1", text: "— ninguna —" }), cab.map((t, i) => h("option", { value: String(i), text: `${String.fromCharCode(65 + i)}: ${String(t).slice(0, 28)}` })));
      const sf = opciones(), sc = opciones(), si = opciones();
      sf.value = String(col.fecha); sc.value = String(col.concepto); si.value = String(col.importe);
      cuerpo.replaceChildren(h("p", { class: "texto-largo", text: "No he reconocido las columnas de este archivo. Dime cuál es cada una (se muestra la primera fila):" }),
        campo("Fecha", sf), campo("Concepto", sc), campo("Importe (negativo = gasto)", si),
        h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Continuar", onclick: () => {
          const c2 = { cabecera: col.cabecera, fecha: +sf.value, concepto: +sc.value, importe: +si.value, cargo: -1, abono: -1 };
          if (c2.fecha < 0 || c2.importe < 0) { aviso("Elige al menos la fecha y el importe"); return; }
          vistaPrevia(filas, c2);
        } })));
    };
    const vistaPrevia = (filas, col) => {
      const props = L.prepararImportacion(D, filas, col);
      if (!props.length) { aviso("No he encontrado movimientos en el archivo"); return; }
      const reglasNuevas = new Map();
      const resumen = h("p", { class: "sub", style: { fontWeight: "700" } });
      const boton = h("button", { class: "boton primario" });
      const actualizar = () => {
        const n = props.filter((x) => x.incluir).length, dup = props.filter((x) => x.duplicado).length;
        resumen.textContent = `${props.length} movimientos en el archivo${dup ? ` · ${dup} ya los tenías (desmarcados)` : ""}${reglasNuevas.size ? ` · se ${reglasNuevas.size === 1 ? "creará 1 regla" : `crearán ${reglasNuevas.size} reglas`}` : ""}`;
        boton.replaceChildren(icono("check"), `Importar ${n} movimientos`);
        boton.disabled = n === 0;
      };
      const tabla = h("div", { class: "tabla-import" });
      const selects = new Map();
      for (const pr of props) {
        const sel = h("select", { "aria-label": "Categoría de " + pr.concepto }, D.categorias.map((c) => h("option", { value: c, text: c })));
        sel.value = pr.categoria;
        selects.set(pr, sel);
        sel.onchange = () => {
          pr.categoria = sel.value; pr.tocada = true;
          if (pr.tipo === "gasto") {
            const clave = L.palabraClave(pr.concepto);
            reglasNuevas.set(clave, sel.value);
            for (const otra of props) if (otra !== pr && !otra.tocada && L.normal(otra.concepto).includes(clave)) { otra.categoria = sel.value; selects.get(otra).value = sel.value; }
          }
          actualizar();
        };
        const check = h("input", { type: "checkbox", checked: pr.incluir, "aria-label": "Importar " + pr.concepto });
        check.onchange = () => { pr.incluir = check.checked; actualizar(); };
        tabla.append(h("div", { class: "fila-import" + (pr.duplicado ? " duplicado" : "") }, check,
          h("div", { style: { minWidth: "0" } }, h("div", { class: "t1", style: { fontWeight: "700", fontSize: "14.5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, text: pr.concepto }),
            h("div", { class: "sub", text: L.fechaES(pr.fecha) + (pr.duplicado ? " · ya lo tenías" : "") }), sel),
          h("span", { class: "num" + (pr.tipo === "ingreso" ? " verde" : ""), style: { fontWeight: "700" }, text: (pr.tipo === "ingreso" ? "+" : "−") + L.euros(pr.importe) })));
      }
      boton.onclick = () => {
        const elegidos = props.filter((x) => x.incluir);
        cerrar();
        conDeshacer(`${elegidos.length} movimientos importados`, () => {
          for (const pr of elegidos) D.movimientos.push({ id: L.nuevoID(), fecha: pr.fecha, concepto: pr.concepto, categoria: L.asegurarCategoria(D, pr.categoria), importe: pr.importe, tipo: pr.tipo, banco: true });
          for (const [texto, categoria] of reglasNuevas) if (!D.reglas.some((r) => L.normal(r.texto) === texto)) D.reglas.push({ id: L.nuevoID(), texto, categoria });
        });
      };
      cuerpo.replaceChildren(resumen, h("p", { class: "sub", text: "Revisa las categorías. Si corriges una, las parecidas se corrigen solas y se crea una regla para la próxima vez." }), tabla, h("div", { class: "botones" }, boton));
      actualizar();
    };
    inicio();
  });
}

// ═════════════════════════ Copias y otros dispositivos ═════════════════════════

function hojaExportar() {
  abrirHoja("Copia de seguridad", (hoja, cerrar) => {
    const clave = h("input", { type: "password", placeholder: "Contraseña (recomendada)", autocomplete: "new-password" });
    hoja.append(h("p", { class: "texto-largo" }, "Guarda un archivo con todos tus datos. Sirve como copia de seguridad y para ", h("b", { text: "pasarlos a otro dispositivo" }),
      ": guárdalo en iCloud Drive, OneDrive o Google Drive y ábrelo en el otro con «Abrir una copia»."));
    if (AJ.pin) hoja.append(h("p", { class: "pastilla", text: AJ.tipoClave === "contrasena" ? "Se cifrará con tu contraseña" : "Se cifrará con tu PIN" }));
    else hoja.append(campo("Protegerla con contraseña", clave), h("p", { class: "sub", text: "Si la dejas vacía, cualquiera que tenga el archivo podrá leerlo. La necesitarás para abrir la copia." }));
    hoja.append(h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
      const contenido = { app: "control-gastos", version: 2, fecha: new Date().toISOString() };
      if (AJ.pin && claveCripto) contenido.cifrado = await cifrar(D, claveCripto, salCripto, iterCripto);
      else if (clave.value) { const sal = salNueva(); contenido.cifrado = await cifrar(D, await derivarClave(clave.value, sal), sal); }
      else contenido.datos = D;
      const nombre = `sigma-copia-${L.hoyISO()}.json`;
      AJ.ultimaCopia = Date.now(); guardarAjustes();
      const archivo = new File([JSON.stringify(contenido)], nombre, { type: "application/json" });
      cerrar();
      try {
        if (navigator.canShare && navigator.canShare({ files: [archivo] }) && sistema() !== "ordenador") { await navigator.share({ files: [archivo], title: "Copia de Sigma" }); aviso("Copia lista"); render(); return; }
      } catch (e) { if (e.name === "AbortError") return; }
      const url = URL.createObjectURL(archivo);
      const a = h("a", { href: url, download: nombre }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      aviso("Copia descargada: " + nombre); render();
    } }, icono("guardar"), "Guardar copia")));
  });
}

function hojaAbrirCopia() {
  const input = h("input", { type: "file", accept: ".json,application/json" });
  input.onchange = async () => {
    const f = input.files[0]; if (!f) return;
    if (f.size > 50 * 1024 * 1024) { aviso("Ese archivo es demasiado grande para ser una copia de Sigma"); return; }
    let obj;
    try { obj = JSON.parse(await f.text()); } catch { aviso("Ese archivo no es una copia válida"); return; }
    // Acepta copias de esta app (con o sin cifrar) y el gastos.json del programa de Windows
    const crudo = obj && Array.isArray(obj.movimientos) ? obj : null;
    if (!crudo && !(obj && obj.app === "control-gastos" && (obj.datos || obj.cifrado))) { aviso("Ese archivo no es una copia de esta app"); return; }
    if (crudo) return elegirModo(crudo);
    if (obj.datos) return elegirModo(obj.datos);
    abrirHoja("Copia protegida", (hoja, cerrar) => {
      const p = h("input", { type: "password", placeholder: "Contraseña o PIN de la copia", autocomplete: "off" });
      hoja.append(h("p", { class: "texto-largo", text: "Esta copia está cifrada. Escribe la contraseña (o el PIN) con la que se guardó." }), campo("Contraseña o PIN", p),
        h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Abrir copia", onclick: async () => {
          try { const r = await descifrar(obj.cifrado, p.value); cerrar(); elegirModo(r.obj); } catch { aviso("Contraseña incorrecta"); }
        } })));
      setTimeout(() => p.focus(), 250);
    });
  };
  input.click();
}
function elegirModo(datos) {
  if (!Array.isArray(datos.movimientos)) { aviso("La copia está dañada"); return; }
  abrirHoja("¿Qué hago con la copia?", (hoja, cerrar) => {
    hoja.append(h("p", { class: "texto-largo", text: `La copia tiene ${datos.movimientos.length} movimientos. Ahora tienes ${D.movimientos.length}.` }),
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: () => {
          cerrar();
          let n;
          conDeshacer("Datos combinados", () => { n = L.combinar(D, datos); });
          setTimeout(() => aviso(`Añadidos ${n.movimientos} movimientos, ${n.fijos} fijos, ${n.objetivos} objetivos y ${n.prestamos} préstamos`), 3000);
        } }, "Combinar con mis datos"),
        h("p", { class: "sub", style: { margin: "0 4px 6px" }, text: "Añade lo que no tengas sin duplicar nada. Ideal para juntar el móvil y el ordenador." }),
        h("button", { class: "boton peligro", onclick: async () => {
          if (!(await confirmar("Se borrarán tus datos actuales y se pondrán los de la copia.\n¿Seguro?", "Reemplazar"))) return;
          cerrar(); conDeshacer("Datos reemplazados por la copia", () => { D = L.normalizar(JSON.parse(JSON.stringify(datos))); });
        } }, "Reemplazar todo")));
  });
}

// ═════════════════════════ SIGMA: identidad y funciones nuevas ═════════════════════════

// ─────────── Temas: colecciones de tonos (los colores están en temas/temas.js) ───────────
// Cada tono tiene su versión para marfil (claro) y para noir (oscuro). Acabados: «billete» (líneas finas de guilloché)
// o «foto» (una imagen muy tenue: solo algunos tonos de Océano y Espacio).
const TONO_RESERVA = { id: "oro", nombre: "Oro", claro: { g: ["#C9AA72", "#B8975C", "#AA8C57"], texto: "#141414", acento: "#9D752A", suave: "#F1E6CF" }, oscuro: { g: ["#C9AA72", "#B8975C", "#AA8C57"], texto: "#141414", acento: "#D4AF76", suave: "#262016" } };
const COLECCIONES = (self.TEMAS && Array.isArray(self.TEMAS.colecciones) && self.TEMAS.colecciones.length) ? self.TEMAS.colecciones : [{ id: "metales", nombre: "Metales", tonos: [TONO_RESERVA] }];
const DESCRIPCION_COLECCION = { metales: "Satinados, como una tarjeta de metal", oceano: "Del abismo a la espuma", espacio: "Nebulosas, planetas y estrellas", cielos: "Del amanecer a la noche estrellada" };
function buscarTono(id) {
  for (const c of COLECCIONES) { const t = c.tonos.find((x) => x.id === id); if (t) return [c, t]; }
  return [COLECCIONES[0], COLECCIONES[0].tonos[0]];
}
const varianteTono = (t, oscuro = temaOscuro()) => t[oscuro ? "oscuro" : "claro"];
const degradadoTono = (v) => v.fondo || `linear-gradient(135deg, ${v.g[0]} 0%, ${v.g[1]} 55%, ${v.g[2]} 100%)`;
const urlFoto = (t, oscuro = temaOscuro()) => (t.foto && t.foto[oscuro ? "oscuro" : "claro"] ? new URL(t.foto[oscuro ? "oscuro" : "claro"], location.href).href : null);
function fondoTono(t, acabado, oscuro = temaOscuro()) {
  const v = varianteTono(t, oscuro), f = acabado === "foto" ? urlFoto(t, oscuro) : null;
  return f ? `url("${f}") right center / cover no-repeat, ${degradadoTono(v)}` : degradadoTono(v);
}

// Fondo «billete»: ondas finas y una roseta, como el guilloché de los billetes. Se dibuja una vez y se copia.
let guillocheBase = null;
function capaBillete() {
  if (!guillocheBase) {
    const e = s("svg", { viewBox: "0 0 346 206", preserveAspectRatio: "xMaxYMid slice", class: "billete", "aria-hidden": "true" });
    const g = s("g", { fill: "none", stroke: "currentColor" });
    for (let k = 0; k < 18; k++) for (const fase of [0, Math.PI]) {
      const pts = [];
      for (let x = -10; x < 360; x += 6) pts.push(`${x},${(8 + k * 12 + 9 * Math.sin(x / 34 + fase + k * 0.35)).toFixed(1)}`);
      g.append(s("polyline", { points: pts.join(" "), "stroke-width": 0.6 }));
    }
    for (let r = 18; r < 120; r += 7) {
      const pts = [];
      for (let i = 0; i <= 180; i++) { const a = (i * Math.PI) / 90, rr = r + 4 * Math.sin(9 * a); pts.push(`${(300 + rr * Math.cos(a)).toFixed(1)},${(150 + rr * Math.sin(a)).toFixed(1)}`); }
      g.append(s("polyline", { points: pts.join(" "), "stroke-width": 0.55 }));
    }
    e.append(g); guillocheBase = e;
  }
  return guillocheBase.cloneNode(true);
}
// 4.1 · Halo del texto pequeño de la tarjeta: claro si el texto es oscuro y oscuro si el texto es claro (se lee mejor sobre las ondas)
function haloTexto(color) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(color || "").trim());
  if (!m) return "rgba(0, 0, 0, .3)";
  const x = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) < 140 ? "rgba(255, 255, 255, .38)" : "rgba(0, 0, 0, .34)";
}
// Capas comunes de la tarjeta: fondo billete (si toca), Σ de marca de agua y el brillo satinado
function capasTarjeta() {
  const agua = s("svg", { viewBox: "0 0 1024 1024", class: "agua", "aria-hidden": "true" });
  agua.append(s("polyline", { points: "700,300 334,300 540,512 334,724 700,724", fill: "none", "stroke-width": 88, "stroke-linejoin": "miter" }));
  return [AJ.acabado === "foto" ? null : capaBillete(), agua, h("i", { class: "brillo", "aria-hidden": "true" })];
}

// Degradados metálicos para los gráficos (se definen una vez; los colores salen del tono elegido)
function definirDegradados() {
  if (document.getElementById("sg-defs")) return;
  const e = s("svg", { id: "sg-defs", width: 0, height: 0, "aria-hidden": "true", focusable: "false" });
  const d = s("defs");
  for (const [id, x2, y2] of [["sg-metal-v", 0, 1], ["sg-metal-d", 1, 1]]) {
    const lg = s("linearGradient", { id, x1: 0, y1: 0, x2, y2 });
    lg.append(s("stop", { offset: 0, class: "sg1" }), s("stop", { offset: 0.55, class: "sg2" }), s("stop", { offset: 1, class: "sg3" }));
    d.append(lg);
  }
  e.append(d); document.body.prepend(e);
}

// Muestra de un tono (rectangulito con su degradado o su foto)
function muestraTono(t, acabado, oscuro = temaOscuro()) {
  const m = h("span", { class: "muestra-t" + (acabado === "foto" ? " foto" : ""), "aria-hidden": "true" });
  m.style.background = fondoTono(t, acabado, oscuro);
  m.style.color = varianteTono(t, oscuro).texto;
  if (acabado !== "foto") m.append(capaBillete());
  m.append(h("b", { text: "Σ" }));
  return m;
}
function elegirTono(t, acabado) {
  AJ.tono = t.id; AJ.acabado = acabado; guardarAjustes(); aplicarTema(); render();
}
// Una carpeta (colección): sus tonos con fondo billete y, si tiene, la versión con fotos tenues
// La tarjeta de este mes vestida con un tono, sin tocar la app (para la vista previa)
function tarjetaMuestra(t, acabado, oscuro) {
  const hoy = L.hoy(), a = hoy.getFullYear(), m = hoy.getMonth() + 1;
  const e = tarjetaMes(L.prevision(D, a, m), L.disponible(D, a, m), a, m).cloneNode(true); // la copia no lleva los «al tocar»
  e.removeAttribute("role"); e.removeAttribute("tabindex"); e.setAttribute("aria-hidden", "true"); e.classList.add("muestra-grande");
  e.querySelectorAll(".billete").forEach((x) => x.remove());
  if (acabado !== "foto") e.prepend(capaBillete());
  const v = varianteTono(t, oscuro), st = e.style;
  st.setProperty("--tarjeta-fondo", fondoTono(t, acabado, oscuro));
  st.setProperty("--tarjeta-texto", v.texto); st.setProperty("--tarjeta-barra", v.texto); st.setProperty("--tarjeta-sigma", v.texto);
  st.setProperty("--tarjeta-suave", `color-mix(in srgb, ${v.texto} 66%, transparent)`);
  st.setProperty("--tarjeta-pista", `color-mix(in srgb, ${v.texto} 20%, transparent)`);
  st.setProperty("--tarjeta-halo", haloTexto(v.texto));
  st.setProperty("--tarjeta-borde", v.borde ? "rgba(20, 20, 20, .10)" : "transparent");
  st.setProperty("--tarjeta-sombra", oscuro ? "0 14px 30px rgba(0, 0, 0, .5)" : "0 14px 30px rgba(60, 45, 20, .16)");
  return e;
}
// Una carpeta (colección): arriba, la vista previa fija; debajo, los tonos con fondo billete y, si tiene, con fotos tenues.
// Tocar un tono solo cambia la vista previa; «Usar este tono» lo aplica a la app.
function hojaColeccion(col) {
  const enUso = col.tonos.find((x) => x.id === AJ.tono);
  const previa = { t: enUso || col.tonos[0], acabado: enUso ? AJ.acabado || "billete" : "billete" };
  let oscuro = temaOscuro();
  abrirHoja(col.nombre, (hoja, cerrar) => {
    const marco = h("div", { class: "marco-previa" }), nombre = h("div", { class: "nombre-previa" });
    const usar = h("button", { class: "boton primario", onclick: () => { elegirTono(previa.t, previa.acabado); cerrar(); aviso(`Tono ${previa.t.nombre} aplicado`); } });
    const fija = h("div", { class: "previa-fija" },
      segmento(["Marfil", "Noir"], oscuro ? 1 : 0, (i) => { oscuro = i === 1; pintar(); }, "Ver la vista previa en"), marco, h("div", { class: "pie-previa" }, nombre, usar));
    const tonos = h("div");
    hoja.append(fija, tonos);
    function pintar() {
      marco.dataset.tema = oscuro ? "oscuro" : "claro";
      marco.style.background = oscuro ? (AJ.noirPuro ? "#000000" : "#0D0D0D") : "#F7F4EE";
      marco.replaceChildren(tarjetaMuestra(previa.t, previa.acabado, oscuro));
      nombre.replaceChildren(h("b", { text: previa.t.nombre }), h("span", { text: previa.acabado === "foto" ? "Foto tenue" : "Fondo billete" }));
      const actual = AJ.tono === previa.t.id && (AJ.acabado || "billete") === previa.acabado;
      usar.textContent = actual ? "Es tu tono actual" : "Usar este tono"; usar.disabled = actual;
      const rejilla = (acabado, lista) => h("div", { class: "tonos", role: "radiogroup", "aria-label": `${col.nombre} · ${acabado === "foto" ? "fotos tenues" : "fondo billete"}` },
        lista.map((t) => {
          const visto = previa.t.id === t.id && previa.acabado === acabado;
          const uso = AJ.tono === t.id && (AJ.acabado || "billete") === acabado;
          return h("button", { type: "button", role: "radio", "aria-checked": String(visto), class: "tono-op" + (visto ? " elegida" : ""),
            onclick: () => { previa.t = t; previa.acabado = acabado; pintar(); } },
          muestraTono(t, acabado, oscuro), h("span", {}, t.nombre, uso ? h("small", { text: " · en uso" }) : null));
        }));
      const conFoto = col.tonos.filter((t) => t.foto);
      tonos.replaceChildren(h("p", { class: "sub", style: { margin: "4px 0 0" }, text: `${DESCRIPCION_COLECCION[col.id] || ""}. Toca un tono para verlo arriba.` }),
        h("div", { class: "versal", style: { marginTop: "14px" }, text: "Fondo billete" }), rejilla("billete", col.tonos),
        ...(conFoto.length ? [h("div", { class: "versal", style: { marginTop: "20px" }, text: "Fotos tenues" }), rejilla("foto", conFoto),
          h("p", { class: "sub", style: { marginTop: "8px" }, text: "Una imagen muy suave detrás de la cifra. Va incluida en la app: no se descarga nada." })] : []));
    }
    pintar();
  });
}

function bloqueApariencia() {
  const modos = ["auto", "claro", "grafito", "oscuro"];
  const [colAct, tonoAct] = buscarTono(AJ.tono);
  return h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Apariencia" }),
    segmento(["Auto", "Marfil", "Grafito", "Noir"], modos.indexOf(AJ.tema), (i) => { AJ.tema = modos[i]; guardarAjustes(); aplicarTema(); render(); }, "Tema"),
    h("p", { class: "sub", style: { margin: "-4px 0 0" }, text: "«Auto» sigue el modo claro u oscuro del dispositivo. Grafito es un gris oscuro cálido, más suave que el negro. El icono de la app cambia con el tema." }),
    h("div", { class: "versal", style: { marginTop: "16px" }, text: "Tamaño del texto" }),
    segmento(["Normal", "Grande", "Muy grande"], ["normal", "grande", "muygrande"].indexOf(AJ.texto || "normal"), (i) => { AJ.texto = ["normal", "grande", "muygrande"][i]; guardarAjustes(); aplicarVista(); render(); }, "Tamaño del texto"),
    necesitaPermisoMov() && !AJ.brilloMov ? h("button", { class: "pastilla", style: { marginTop: "12px" }, onclick: pedirMovimiento }, icono("sigma"), "Activar el brillo que sigue al móvil") : null,
    h("div", { class: "caja", style: { marginTop: "12px" } },
      interruptor("Noir puro (negro total)", !!AJ.noirPuro, (v) => { AJ.noirPuro = v; guardarAjustes(); aplicarTema(); render(); }),
      h("p", { class: "sub", style: { margin: "4px 0 0" }, text: "En modo noir, el fondo pasa a negro total. En pantallas OLED (iPhone) gasta menos batería." })),
    h("div", { class: "versal", style: { marginTop: "18px" }, text: `Tono · ${colAct.nombre} · ${tonoAct.nombre}${AJ.acabado === "foto" ? " (foto)" : ""}` }),
    h("div", { class: "carpetas" }, COLECCIONES.map((col) => {
      const tres = [col.tonos[0], col.tonos[Math.floor(col.tonos.length / 2)], col.tonos[col.tonos.length - 1]];
      const fotos = col.tonos.filter((t) => t.foto).length;
      return h("button", { type: "button", class: "carpeta" + (col.id === colAct.id ? " activa" : ""), "aria-label": `${col.nombre}: ${col.tonos.length} tonos${fotos ? ` y ${fotos} con foto` : ""}`, onclick: () => hojaColeccion(col) },
        h("span", { class: "abanico", "aria-hidden": "true" }, tres.map((t) => { const x = h("i"); x.style.background = degradadoTono(varianteTono(t)); return x; })),
        h("span", { class: "c-nom", text: col.nombre }), h("span", { class: "c-sub", text: `${col.tonos.length} tonos${fotos ? ` · ${fotos} con foto` : ""}` }));
    })),
    h("div", { class: "caja", style: { marginTop: "12px" } },
      interruptor("Apartado «Gráficos» en Balance", !!AJ.graficos, (v) => { AJ.graficos = v; guardarAjustes(); render(); }),
      h("p", { class: "sub", style: { margin: "4px 0 0" }, text: "Minigráficas de los últimos 6 meses en cada categoría. Desactivado por defecto para no recargar." })));
}

// Logo Σ: sus colores salen de estilos.css, así que cambia solo con el tema (claro: Σ negra sobre marfil · oscuro: Σ metálica sobre negro)
function logoSigma(t = 36) {
  const e = s("svg", { viewBox: "0 0 1024 1024", class: "logo", "aria-hidden": "true" });
  e.style.width = t + "px"; e.style.height = t + "px";
  e.append(s("rect", { x: 8, y: 8, width: 1008, height: 1008, rx: 222, fill: "var(--logo-fondo)", stroke: "var(--logo-borde)", "stroke-width": 16 }),
    s("polyline", { points: "682,321 353,321 539,512 353,703 682,703", fill: "none", stroke: "var(--logo-sigma)", "stroke-width": 79, "stroke-linejoin": "miter", "stroke-miterlimit": 10 }),
    s("rect", { x: 300, y: 512, width: 430, height: 240, fill: "var(--logo-fondo)", opacity: 0.42 }), s("rect", { x: 300, y: 506, width: 430, height: 12, fill: "var(--logo-fondo)" }));
  return e;
}

// Saludo según la hora, con tu nombre si lo has puesto
function saludo() {
  if (AJ.saludo === false) return "";
  const hr = new Date().getHours();
  const base = hr >= 6 && hr < 14 ? "Buenos días" : hr >= 14 && hr < 21 ? "Buenas tardes" : "Buenas noches";
  return AJ.nombre ? `${base}, ${AJ.nombre}` : base;
}

// ─────────── Modo privado: difumina las cantidades ───────────
function aplicarPrivado() { if (AJ.privado) document.documentElement.dataset.privado = ""; else delete document.documentElement.dataset.privado; }
function alternarPrivado() { AJ.privado = !AJ.privado; guardarAjustes(); aplicarPrivado(); render(); aviso(AJ.privado ? "Cifras ocultas" : "Cifras visibles"); }
const botonPrivado = () => h("button", { class: "icono-btn", "aria-label": AJ.privado ? "Mostrar las cifras" : "Ocultar las cifras", "aria-pressed": String(!!AJ.privado), onclick: alternarPrivado }, icono(AJ.privado ? "ojoNo" : "ojo"));

// ─────────── La tarjeta del mes ───────────
function partirCifra(c) { const t = L.euros(Math.abs(c)); const i = t.lastIndexOf(","); return [(c < 0 ? "−" : "") + t.slice(0, i), t.slice(i)]; }
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function tarjetaMes(p, dis, anio, mes) {
  const nm = mesMin(mes);
  let et, valor, frac = null, marca = null, pie, alTocar;
  if (p.momento === 0 && dis) {
    et = dis.restante < 0 ? `Te has pasado · ${nm}` : `Disponible · ${nm}`;
    valor = dis.restante;
    frac = (dis.gastado + dis.pendientes + (dis.huchas || 0)) / dis.presupuesto;
    marca = (L.hoy().getDate() - 0.5) / L.diasMes(anio, mes);
    pie = dis.restante < 0 ? "Frena lo prescindible hasta fin de mes" : `${L.euros(dis.porDia)} al día` + (dis.semana ? ` · ${dis.semana.quedan < 0 ? "−" + L.eurosRedondo(-dis.semana.quedan) : L.eurosRedondo(dis.semana.quedan)} esta semana` : ` · ${dis.dias} ${dis.dias === 1 ? "día" : "días"}`);
    if (dis.especial) et += " · especial";
    alTocar = () => hojaDesglose(dis, anio, mes);
  } else if (p.momento === 0) {
    et = `Balance · ${nm}`; valor = p.ingresoReal - p.gastoReal; pie = "Toca para poner un presupuesto"; alTocar = hojaPresupuesto;
  } else if (p.momento === -1) {
    const pres = L.presupuestoDe(D, anio, mes);
    et = `Gastaste en ${nm}`; valor = p.gastoReal; frac = pres ? p.gastoReal / pres : null;
    pie = pres ? (p.gastoReal <= pres ? "Dentro del presupuesto" : `${L.euros(p.gastoReal - pres)} por encima`) : `Ingresos ${L.euros(p.ingresoReal)}`;
    alTocar = () => hojaEstadoCuentas(anio, mes);
  } else {
    et = `Previsión · ${nm}`; valor = p.gastoPrevisto; pie = "Según tus fijos y lo que sueles gastar"; alTocar = () => hojaEstadoCuentas(anio, mes);
  }
  const [ent, dec] = partirCifra(valor);
  // Cifras que ruedan: si la cifra cambia (otro mes, un gasto nuevo…), gira como un cuentakilómetros
  const prev = est.cifraPrev; est.cifraPrev = ent;
  const rueda = op("ruedan") && est.animado && prev != null && prev !== ent && !sinMovimiento();
  const entero = rueda ? cifraRodante(ent, prev) : h("span", { text: ent });
  const pista = h("div", { class: "t-pista", style: frac == null ? { visibility: "hidden" } : null },
    h("i", { style: { width: Math.min(100, Math.max(0, (frac || 0) * 100)) + "%" } }), marca != null ? h("b", { style: { left: Math.min(99, marca * 100) + "%" } }) : null);
  // Al abrir el detalle de lo disponible, la tarjeta «viaja» hasta la hoja (si el navegador lo permite)
  const ir = () => {
    if (!(p.momento === 0 && dis) || !document.startViewTransition || sinMovimiento()) { alTocar(); return; }
    t.style.viewTransitionName = "tarjeta";
    document.startViewTransition(() => { t.style.viewTransitionName = ""; alTocar(); });
  };
  // 4.1 · En negativo, la tarjeta vira a bronce oscuro / terracota. Solo se anima al cruzar a negativo, no en cada repintado.
  const negativa = p.momento === 0 && valor < 0;
  const vira = negativa && est.negativaPrev === false;
  if (p.momento === 0) est.negativaPrev = negativa;
  const t = h("div", { class: "tarjeta" + (negativa ? " negativa" : "") + (vira ? " vira" : ""), role: "button", tabindex: "0", "aria-label": `${et}: ${L.euros(valor)}. Toca para ver el detalle.`, onclick: ir,
    onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ir(); } } },
  capasTarjeta(), h("div", { class: "t-et", text: et }), h("div", { class: "t-cifra" }, entero, h("small", { text: dec })), pista,
  AJ.nombre ? h("div", { class: "grabado", text: AJ.nombre.trim().toUpperCase() }) : null,
  h("div", { class: "t-pie" }, h("span", { text: pie }), h("span", { class: "marca-t", text: "SIGMA" })));
  // La cifra «cuenta» hasta su valor la primera vez que abres la app
  if (!est.animado && !sinMovimiento() && Math.abs(valor) >= 100) {
    est.animado = true;
    const inicio = performance.now(), dur = 650;
    const paso = (ahora) => {
      const x = Math.min(1, (ahora - inicio) / dur), suave = 1 - Math.pow(1 - x, 3);
      entero.textContent = partirCifra(Math.round(valor * suave / 100) * 100)[0];
      if (x < 1) requestAnimationFrame(paso); else entero.textContent = ent;
    };
    requestAnimationFrame(paso);
  }
  return t;
}
function accionesMes(anio, mes) {
  const b = (txt, contenido, fn) => h("button", { onclick: fn, "aria-label": txt }, h("span", { class: "circ" }, contenido), txt);
  return h("div", { class: "acciones" },
    b("Gasto", "−", () => hojaMovimiento(null, { tipo: "gasto" })), b("Ingreso", "+", () => hojaMovimiento(null, { tipo: "ingreso" })),
    b("Dividir", icono("amigos"), () => hojaCompartido()), b("Informe", "Σ", () => hojaEstadoCuentas(anio, mes)));
}
// Cómo se calcula lo disponible (con la doble línea del total)
function hojaDesglose(dis, anio, mes) {
  abrirHoja(`Disponible en ${mesMin(mes)}`, (hoja, cerrar) => {
    const fila = (k, v, cl = "") => dato(k, v, cl);
    const [ent, dec] = partirCifra(dis.restante);
    hoja.append(h("div", { class: "tarjeta en-hoja" + (dis.restante < 0 ? " negativa" : ""), style: { viewTransitionName: "tarjeta" }, "aria-hidden": "true" }, capasTarjeta(),
      h("div", { class: "t-et", text: `${dis.restante < 0 ? "Te has pasado" : "Disponible"} · ${mesMin(mes)}` }), h("div", { class: "t-cifra" }, h("span", { text: ent }), h("small", { text: dec })),
      h("div", { class: "t-pie" }, h("span", { text: `${L.euros(dis.porDia)} al día` }), h("span", { class: "marca-t", text: "SIGMA" }))));
    hoja.append(h("p", { class: "texto-largo", text: "Lo que aún puedes gastar sin pasarte del presupuesto, contando lo que ya sabes que va a llegar." }),
      h("div", { class: "caja" },
        fila(dis.especial ? "Presupuesto especial de este mes" : "Presupuesto del mes", L.euros(dis.presupuesto)), fila("Ya gastado", "−" + L.euros(dis.gastado)),
        dis.pendientes ? fila("Fijos y cuotas por llegar", "−" + L.euros(dis.pendientes)) : null,
        dis.huchas ? fila("Para tus huchas este mes", "−" + L.euros(dis.huchas)) : null,
        h("div", { class: "total-sigma" }, h("div", { class: "fila-t" }, h("span", {}, h("span", { class: "s", text: "Σ" }), "Disponible"), h("span", { class: dis.restante < 0 ? "terracota" : "", text: L.euros(dis.restante) })))),
      dis.detallePendientes.length ? h("p", { class: "sub", style: { marginTop: "10px" }, text: "Por llegar: " + dis.detallePendientes.join(", ") }) : null,
      dis.dias > 0 && dis.restante > 0 ? h("p", { class: "sub", text: `Entre los ${dis.dias} días que quedan: ${L.euros(dis.porDia)} al día.` }) : null,
      dis.semana ? h("div", { class: "caja", style: { marginTop: "12px" } }, h("div", { class: "versal", text: `Esta semana · del ${dis.semana.desde} al ${dis.semana.hasta}` }),
        fila("Te tocan", L.euros(dis.semana.asignado)), fila("Llevas gastado", "−" + L.euros(dis.semana.gastado)),
        fila("Te quedan", L.euros(dis.semana.quedan), dis.semana.quedan < 0 ? "terracota" : ""),
        h("p", { class: "sub", style: { margin: "6px 0 0" }, text: "Lo que quedaba el lunes, repartido entre los días del mes (sin fijos). Se reinicia cada lunes." })) : null,
      h("div", { class: "botones dos" }, h("button", { class: "boton", text: "Cambiar presupuesto", onclick: () => { cerrar(); hojaPresupuesto(); } }),
        h("button", { class: "boton primario", text: "Estado de cuentas", onclick: () => { cerrar(); hojaEstadoCuentas(anio, mes); } })));
  });
}

// Avisos discretos del mes: copia, cierre del mes anterior, renovaciones, huchas
function notasMes() {
  const r = [];
  const dias = AJ.ultimaCopia ? Math.floor((Date.now() - AJ.ultimaCopia) / 86400000) : null;
  if (D.movimientos.length >= 10 && (dias == null || dias >= 30))
    r.push(["guardar", dias == null ? "Aún no has hecho ninguna copia de seguridad" : `Hace ${dias} días que no haces copia`, "Tus datos solo están en este dispositivo. Toca para guardar una.", hojaExportar]);
  const t = L.hoy();
  const [pa, pm] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -1);
  if (!D.cierres.includes(L.claveMes(pa, pm)) && L.movimientosMes(D, pa, pm).length)
    r.push(["sigma", `Cierra ${mesMin(pm)}`, "Repasa el mes y reparte lo que sobró entre tus metas · 2 minutos", () => hojaCierre(pa, pm)]);
  for (const x of L.suscripciones(D).renovaciones)
    r.push(["campana", `${x.f.concepto} se renueva el ${L.fechaES(x.proxima)}`, `${L.euros(x.f.importe)} al año · ¿la sigues usando?`, () => hojaFijo(x.f)]);
  const clave = L.claveMes(t.getFullYear(), t.getMonth() + 1);
  for (const o of D.objetivos) if (o.tipo === "hucha" && o.fecha <= clave)
    r.push(["hucha", `Este mes toca pagar: ${o.nombre}`, `Tienes ${L.euros(L.estadoObjetivo(o).ahorrado)} apartados. Toca cuando lo pagues.`, () => hojaDetalleObjetivo(o)]);
  return r.map(([ic, t1, t2, fn]) => h("button", { class: "nota-aviso", onclick: fn }, icono(ic), h("span", {}, h("b", { text: t1 }), h("span", { class: "t2", text: t2 }))));
}

// ─────────── Estado de cuentas mensual (y PDF) ───────────
const limpiarInforme = () => $("#informe").replaceChildren();
window.addEventListener("afterprint", limpiarInforme);
function hojaEstadoCuentas(a, m) {
  abrirHoja("Estado de cuentas", (hoja) => {
    const cuerpo = h("div");
    hoja.append(cuerpo);
    const pintar = () => {
      const ec = L.estadoCuentas(D, a, m);
      const flechas = h("div", { class: "nav-mes", style: { justifyContent: "space-between", marginBottom: "6px" } },
        h("button", { class: "flecha", "aria-label": "Mes anterior", onclick: () => { [a, m] = L.sumarMeses(a, m, -1); pintar(); } }, icono("izq")),
        h("span", { style: { fontWeight: "600" }, text: nombreMes(a, m) }),
        h("button", { class: "flecha", "aria-label": "Mes siguiente", onclick: () => { [a, m] = L.sumarMeses(a, m, 1); pintar(); } }, icono("der")));
      const doc = h("div", { class: "caja", style: { borderRadius: "8px", padding: "18px 16px" } },
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" } },
          h("div", { style: { display: "flex", gap: "10px", alignItems: "center" } }, logoSigma(32), h("div", {}, h("div", { style: { fontWeight: "600" }, text: "Estado de cuentas" }), h("div", { class: "sub", text: `${nombreMes(a, m)} · del 1 al ${L.diasMes(a, m)}` }))),
          h("div", { class: "sub", style: { textAlign: "right", fontSize: "11.5px" }, text: `Nº ${ec.numero}` })),
        h("div", { style: { borderTop: "1.5px solid var(--texto)", margin: "14px 0 4px" } }),
        ec.saldoInicial != null ? dato("Saldo al inicio", L.euros(ec.saldoInicial)) : null,
        dato("Ingresos", "+" + L.euros(ec.ingresos)), dato("Gastos", "−" + L.euros(ec.gastos)),
        h("div", { class: "total-sigma" }, h("div", { class: "fila-t" }, h("span", {}, h("span", { class: "s", text: "Σ" }), ec.saldoFinal != null ? "Saldo al cierre" : "Ahorro del mes"),
          h("span", { text: ec.saldoFinal != null ? L.euros(ec.saldoFinal) : L.conSigno(ec.ahorro) }))),
        ec.saldoFinal != null ? h("div", { class: "sub " + (ec.ahorro >= 0 ? "verde" : "terracota"), style: { textAlign: "right", fontWeight: "600" }, text: `Ahorro del mes ${L.conSigno(ec.ahorro)}${ec.tasa != null ? ` · ${ec.tasa} %` : ""}` }) : null,
        ec.filas.length ? h("div", { style: { marginTop: "16px" } },
          h("div", { class: "versal", style: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) 64px 64px 60px", gap: "4px" } }, h("span", { text: "Categoría" }), h("span", { style: { textAlign: "right" }, text: "Previsto" }), h("span", { style: { textAlign: "right" }, text: "Real" }), h("span", { style: { textAlign: "right" }, text: "Dif." })),
          ec.filas.map((f) => h("div", { style: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) 64px 64px 60px", gap: "4px", padding: "7px 0", borderTop: "1px solid var(--linea)", fontSize: "13.5px" } },
            h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, text: f.categoria }),
            h("span", { class: "num sub", style: { textAlign: "right" }, text: f.previsto ? L.aTexto(f.previsto) : "—" }), h("span", { class: "num", style: { textAlign: "right" }, text: L.aTexto(f.real) }),
            h("span", { class: "num " + (f.previsto ? (f.diferencia >= 0 ? "verde" : "terracota") : "sub"), style: { textAlign: "right" }, text: f.previsto ? (f.diferencia >= 0 ? "+" : "−") + L.aTexto(Math.abs(f.diferencia)) : "—" })))) : null,
        h("p", { class: "sub", style: { marginTop: "14px", lineHeight: "1.5" }, text: conclusionEstado(ec) }));
      cuerpo.replaceChildren(flechas, doc, h("div", { class: "botones dos", style: { marginTop: "14px" } },
        h("button", { class: "boton primario", onclick: () => imprimirEstado(ec) }, icono("doc"), "Guardar PDF"),
        h("button", { class: "boton", onclick: () => compartirTexto(textoEstado(ec)) }, icono("compartir"), "Compartir")));
    };
    pintar();
  }, limpiarInforme);
}
function conclusionEstado(ec) {
  if (!ec.movimientos) return "Sin movimientos este mes.";
  const p = [];
  if (ec.presupuesto) p.push(ec.gastos <= ec.presupuesto ? "Presupuesto cumplido" : `Presupuesto superado en ${L.euros(ec.gastos - ec.presupuesto)}`);
  if (ec.topesTotal) p.push(`${ec.topesCumplidos} de ${ec.topesTotal} topes respetados`);
  p.push(`índice Sigma ${ec.indice.total} (${ec.indice.nivel.toLowerCase()})`);
  return p.join(" · ") + ".";
}
function textoEstado(ec) {
  return [`Estado de cuentas · ${nombreMes(ec.a, ec.m)}`, `Ingresos: ${L.euros(ec.ingresos)}`, `Gastos: ${L.euros(ec.gastos)}`, `Ahorro: ${L.conSigno(ec.ahorro)}${ec.tasa != null ? ` (${ec.tasa} %)` : ""}`,
    ...ec.filas.slice(0, 8).map((f) => `· ${f.categoria}: ${L.euros(f.real)}`), conclusionEstado(ec), "— Sigma"].join("\n");
}
// Para guardar en PDF se usa la impresión del sistema («Guardar como PDF»), con un diseño propio en estilos.css
function imprimirEstado(ec) {
  const inf = $("#informe");
  const fila = (k, v, cl) => h("tr", { class: cl || null }, h("td", { text: k }), h("td", { class: "n", text: v }));
  inf.replaceChildren(
    h("div", { class: "cab-i" }, h("div", {}, h("h1", { text: "Estado de cuentas" }), h("div", { text: `${nombreMes(ec.a, ec.m)} · del 1 al ${L.diasMes(ec.a, ec.m)}` })),
      h("div", { style: { textAlign: "right" } }, h("b", { text: "Σ Sigma" }), h("div", { text: `Nº ${ec.numero}` }), h("div", { text: `Emitido el ${L.fechaES(L.hoyISO())}` }))),
    h("table", {}, h("tbody", {}, ec.saldoInicial != null ? fila("Saldo al inicio", L.euros(ec.saldoInicial)) : null,
      fila("Ingresos", "+" + L.euros(ec.ingresos)), fila("Gastos", "−" + L.euros(ec.gastos)),
      fila(ec.saldoFinal != null ? "Σ Saldo al cierre" : "Σ Ahorro del mes", ec.saldoFinal != null ? L.euros(ec.saldoFinal) : L.conSigno(ec.ahorro), "tot"))),
    ec.filas.length ? h("table", {}, h("thead", {}, h("tr", {}, h("th", { text: "Categoría" }), h("th", { class: "n", text: "Previsto" }), h("th", { class: "n", text: "Real" }), h("th", { class: "n", text: "Diferencia" }))),
      h("tbody", {}, ec.filas.map((f) => h("tr", {}, h("td", { text: f.categoria }), h("td", { class: "n", text: f.previsto ? L.euros(f.previsto) : "—" }), h("td", { class: "n", text: L.euros(f.real) }),
        h("td", { class: "n", text: f.previsto ? (f.diferencia >= 0 ? "+" : "−") + L.euros(Math.abs(f.diferencia)) : "—" }))))) : null,
    h("p", { class: "pie-i", text: conclusionEstado(ec) + " Documento generado en tu dispositivo con Sigma; no se ha enviado a ningún sitio." }));
  window.print();
}

// ─────────── Índice Sigma ───────────
function anilloIndice(total, tam = 104) {
  const r = 42, C = 2 * Math.PI * r;
  const e = s("svg", { viewBox: "0 0 104 104", class: "anillo", role: "img", "aria-label": `Índice Sigma: ${total} de 100` });
  e.style.width = tam + "px"; e.style.height = tam + "px";
  e.append(s("circle", { cx: 52, cy: 52, r, fill: "none", "stroke-width": 9, class: "fondo-a" }),
    s("circle", { cx: 52, cy: 52, r, fill: "none", "stroke-width": 9, class: "valor-a", "stroke-linecap": "round", "stroke-dasharray": `${(C * total) / 100} ${C}`, transform: "rotate(-90 52 52)" }),
    s("text", { x: 52, y: 59, "text-anchor": "middle", "font-size": 26, "font-weight": 600, class: "valor-privado" }, String(total)));
  return e;
}
function mesParaIndice() {
  const t = L.hoy();
  const [pa, pm] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -1);
  return L.movimientosMes(D, pa, pm).length ? [pa, pm, false] : [t.getFullYear(), t.getMonth() + 1, true];
}
function bloqueIndice() {
  const [a, m, enCurso] = mesParaIndice();
  const ix = L.indiceSigma(D, a, m);
  return h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Índice Sigma", h("span", { class: "der", text: enCurso ? `${mesMin(m)}, en curso` : mesMin(m) })),
    h("button", { class: "caja", style: { width: "100%", textAlign: "left", display: "block" }, onclick: () => hojaIndice(a, m) },
      h("div", { class: "indice" }, anilloIndice(ix.total), h("div", {},
        h("div", { style: { fontSize: "20px", fontWeight: "600" }, text: ix.nivel }),
        h("div", { class: "sub", text: "Tu salud financiera de 0 a 100" }),
        h("div", { class: "sub", style: { marginTop: "8px", color: "var(--texto)" }, text: `Para subir: ${ix.mejorar.texto}` })))));
}
function hojaIndice(a, m) {
  const ix = L.indiceSigma(D, a, m);
  abrirHoja(`Índice Sigma · ${mesMin(m)}`, (hoja) => {
    hoja.append(h("div", { class: "indice", style: { marginBottom: "14px" } }, anilloIndice(ix.total, 96), h("div", {}, h("div", { style: { fontSize: "22px", fontWeight: "600" }, text: ix.nivel }), h("div", { class: "sub", text: "80 o más: excelente · 60: bien · 40: mejorable" }))),
      h("div", { class: "partes-indice" }, ix.partes.map((x) => h("div", {},
        h("div", { class: "fila-i" }, h("span", { style: { fontWeight: "600" }, text: x.nombre }), barra(x.puntos / x.max, "var(--acento)"), h("span", { text: `${x.puntos}/${x.max}` })),
        h("div", { class: "sub", style: { margin: "-2px 0 8px" }, text: x.texto })))),
      h("p", { class: "texto-largo", text: "Se calcula con lo que ahorras (30 puntos), si cumples el presupuesto (15) y los topes (15), tu colchón para imprevistos (25) y el peso de las cuotas de préstamos (15). Todo se calcula en tu dispositivo." }));
  });
}

// ─────────── Regla 50/30/20 ───────────
function bloque503020() {
  const [a, m, enCurso] = mesParaIndice();
  const r = L.regla503020(D, a, m);
  const b = h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Regla 50/30/20", h("span", { class: "der", text: enCurso ? `${mesMin(m)}, en curso` : mesMin(m) })));
  if (!r.ingresos) { b.append(h("div", { class: "caja texto-largo", text: "Apunta tus ingresos del mes para comparar tus gastos con la regla clásica: 50 % para lo esencial, 30 % para caprichos y 20 % para ahorrar." })); return b; }
  const pc = (v) => Math.max(0, Math.min(100, v || 0));
  b.append(h("div", { class: "caja" },
    h("div", { class: "reparto", "aria-hidden": "true" }, h("i", { style: { width: pc(r.pct.necesidades) + "%", background: "var(--texto)" } }), h("i", { style: { width: pc(r.pct.deseos) + "%", background: "var(--acento)" } }), h("i", { style: { width: pc(r.pct.ahorro) + "%", background: "var(--positivo)" } })),
    h("div", { class: "leyenda-r" },
      h("div", {}, "Esencial", h("b", { text: `${r.pct.necesidades} %` }), h("span", { class: "obj", text: "objetivo 50 %" })),
      h("div", {}, "Caprichos", h("b", { text: `${r.pct.deseos} %` }), h("span", { class: "obj", text: "objetivo 30 %" })),
      h("div", {}, "Ahorro", h("b", { class: r.pct.ahorro < 0 ? "terracota" : "", text: `${r.pct.ahorro} %` }), h("span", { class: "obj", text: "objetivo 20 %" }))),
    h("p", { class: "sub", style: { margin: "10px 0 0" }, text: r.consejo + " La prioridad de cada categoría se cambia en Más → Categorías." })));
  return b;
}

// ─────────── Cierre de mes guiado ───────────
function hojaCierre(a, m) { celebrarCierre(a, m).then(() => hojaCierreMes(a, m)); }
function hojaCierreMes(a, m) {
  const clave = L.claveMes(a, m);
  if (D.resumenVisto !== clave) { D.resumenVisto = clave; guardar(); }
  abrirHoja(`Cierre de ${mesMin(m)}`, (hoja, cerrar) => {
    const r = L.resumenMes(D, a, m) || { ingresos: 0, gastos: 0, ahorro: 0 };
    const ix = L.indiceSigma(D, a, m);
    hoja.append(h("div", { class: "versal", text: "1 · Cómo fue el mes" }),
      h("div", { class: "indice", style: { margin: "10px 0 6px" } }, anilloIndice(ix.total, 78), h("div", {},
        h("div", { class: "etiqueta", text: r.ahorro >= 0 ? "Ahorraste" : "Gastaste de más" }), h("div", { class: "cifra media" + (r.ahorro < 0 ? " terracota" : ""), text: L.euros(Math.abs(r.ahorro)) }))),
      dato("Ingresos", L.euros(r.ingresos)), dato("Gastos", L.euros(r.gastos)),
      r.mayor ? dato("Donde más gastaste", `${r.mayor.cat} · ${L.eurosRedondo(r.mayor.importe)}`) : null,
      r.vsMedia != null ? dato("Respecto a lo habitual", `${r.vsMedia > 0 ? "+" : ""}${r.vsMedia} %`, r.vsMedia > 0 ? "terracota" : "verde") : null);
    // 2 · fijos manuales que se quedaron sin anotar
    const sin = L.fijosSinAnotar(D, a, m).filter((f) => f.tipo === "gasto");
    if (sin.length) {
      const lista = h("div", { class: "lista" });
      const pintarSin = () => lista.replaceChildren(...L.fijosSinAnotar(D, a, m).filter((f) => f.tipo === "gasto").map((f) => h("div", { class: "item" },
        h("span", { class: "medio" }, h("div", { class: "t1", text: f.concepto }), h("div", { class: "t2", text: `${L.euros(f.importe)} · día ${f.dia}` })),
        h("button", { class: "pastilla", text: "Lo pagué", onclick: async () => { L.anotarFijo(D, f, a, m); await guardar(); pintarSin(); render(); } }),
        h("button", { class: "pastilla neutra", text: "No", onclick: async () => { L.marcar(f, clave); await guardar(); pintarSin(); } }))));
      pintarSin();
      hoja.append(h("div", { class: "versal", style: { marginTop: "20px" }, text: "2 · Fijos sin anotar" }), h("p", { class: "sub", text: "¿Pagaste estos fijos en " + mesMin(m) + "?" }), lista);
    }
    // 3 · repartir lo que sobró
    const sobrante = L.sobranteMes(D, a, m);
    const entradas = [];
    const bloqueReparto = h("div");
    if (sobrante > 0 && D.objetivos.some((o) => !L.estadoObjetivo(o).completado)) {
      const prop = L.repartoSobrante(D, sobrante);
      bloqueReparto.append(h("div", { class: "versal", style: { marginTop: "20px" }, text: `${sin.length ? 3 : 2} · Reparte lo que sobró` }),
        h("p", { class: "sub", text: `Te sobraron ${L.euros(sobrante)}${sobrante !== r.ahorro ? " (lo ahorrado menos lo que ya apartaste ese mes)" : ""}. Esta es una propuesta: cámbiala si quieres.` }),
        ...D.objetivos.filter((o) => !L.estadoObjetivo(o).completado).map((o) => {
          const p = prop.reparto.find((x) => x.id === o.id);
          const inp = entradaImporte(p ? p.importe : 0); inp.placeholder = "0,00";
          entradas.push([o, inp]);
          return h("label", { class: "campo fila-parte" }, h("span", { text: o.nombre + (o.tipo === "colchon" ? " (colchón)" : o.tipo === "hucha" ? " (hucha)" : "") }), inp);
        }));
    } else if (sobrante > 0) {
      bloqueReparto.append(h("p", { class: "sub", style: { marginTop: "16px" }, text: `Te sobraron ${L.euros(sobrante)}. Crea un objetivo o un colchón en Metas para darle destino.` }));
    }
    hoja.append(bloqueReparto, h("div", { class: "botones", style: { marginTop: "16px" } },
      h("button", { class: "boton primario", onclick: async () => {
        let total = 0;
        for (const [o, inp] of entradas) {
          const v = inp.value.trim() ? L.aCentimos(inp.value) : 0;
          if (v == null) { aviso("Revisa los importes"); return; }
          if (v > 0) { o.aportaciones.push({ id: L.nuevoID(), fecha: L.hoyISO(), importe: v }); total += v; }
        }
        if (!D.cierres.includes(clave)) D.cierres.push(clave);
        await guardar(); cerrar(); render();
        aviso(total ? `${mesMin(m)[0].toUpperCase() + mesMin(m).slice(1)} cerrado · ${L.euros(total)} a tus metas` : `${mesMin(m)[0].toUpperCase() + mesMin(m).slice(1)} cerrado`);
      } }, icono("check"), entradas.length ? "Apartar y cerrar el mes" : "Cerrar el mes"),
      h("button", { class: "boton", text: "Ver el estado de cuentas", onclick: () => { cerrar(); hojaEstadoCuentas(a, m); } })));
  });
}

// ─────────── Colchón de emergencia ───────────
function hojaColchon() {
  const media = L.actualizarColchon(D) || L.gastoMedioMensual(D);
  let meses = 3;
  abrirHoja("Colchón de emergencia", (hoja, cerrar) => {
    const meta = h("div", { class: "cifra media", text: L.euros(media * meses) });
    hoja.append(h("p", { class: "texto-largo", text: "Dinero apartado para imprevistos: una avería, una mudanza, un mes sin ingresos. Se calcula con tu gasto medio y se actualiza solo." }),
      dato("Tu gasto medio al mes", media ? L.euros(media) : "Aún sin datos"), h("label", { class: "campo", style: { marginTop: "14px" } }, h("span", { text: "¿Cuántos meses quieres cubrir?" })),
      segmento(["3 meses", "6 meses"], 0, (i) => { meses = i ? 6 : 3; meta.textContent = L.euros(media * meses); }),
      h("div", { class: "etiqueta", text: "Tu meta" }), meta,
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        D.objetivos.unshift({ id: L.nuevoID(), nombre: "Colchón de emergencia", tipo: "colchon", mesesColchon: meses, meta: media * meses || 100000, creado: L.hoyISO(), aportaciones: [] });
        await guardar(); cerrar(); render(); aviso("Colchón creado");
      } }, icono("check"), "Crear colchón")));
  });
}

// ─────────── Suscripciones (en la página Fijos) ───────────
function bloqueSuscripciones() {
  const sx = L.suscripciones(D);
  if (!sx.lista.length) return null;
  return h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Suscripciones", h("span", { class: "der", text: `${sx.lista.length}` })),
    h("div", { class: "caja estad" },
      h("div", {}, h("span", { class: "e", text: "Al año" }), h("span", { class: "v", text: L.euros(sx.anual) })),
      h("div", {}, h("span", { class: "e", text: "De media al mes" }), h("span", { class: "v", text: L.euros(sx.mensual) }))),
    h("div", { class: "lista" }, sx.lista.map((x) => h("button", { class: "item", onclick: () => hojaFijo(x.f) },
      h("span", { class: "medio" }, h("div", { class: "t1", text: x.f.concepto }), h("div", { class: "t2", text: (x.f.periodo === "anual" ? `Anual · ${mesMin(+x.f.mes)}` : "Mensual") + (x.proxima ? ` · próximo cargo ${L.fechaES(x.proxima)}` : "") })),
      h("span", { class: "imp num" }, L.euros(x.anual), h("small", { text: "al año" }))))),
    h("p", { class: "sub", text: "Te avisaremos en la pestaña Mes antes de cada renovación anual." }));
}

// ─────────── Cuentas y patrimonio ───────────
const NOMBRE_TIPO = { banco: "Banco", efectivo: "Efectivo", tarjeta: "Tarjeta", ahorro: "Ahorro" };
function subCuentas(c) {
  c.append(volver(), cabeza("Cuentas", null, botonMas("Nueva cuenta", () => hojaCuenta())),
    h("p", { class: "intro", text: "Banco, efectivo, tarjeta, ahorro: cada uno con su saldo. Con ellas verás tu patrimonio: lo que tienes menos lo que debes." }));
  if (!D.cuentas.length) {
    c.append(h("div", { class: "caja texto-largo" }, "Añade tu cuenta principal con lo que tienes hoy. A partir de ahí, cada gasto e ingreso que apuntes la irá actualizando.",
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: () => hojaCuenta() }, icono("plus"), "Añadir mi primera cuenta"))));
    return;
  }
  const p = L.patrimonio(D);
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));
  izq.append(h("div", { class: "bloque" }, h("div", { class: "versal", text: "Patrimonio neto" }), h("div", { class: "cifra" + (p.neto < 0 ? " terracota" : ""), text: L.euros(p.neto) }),
    h("div", { class: "caja", style: { marginTop: "10px" } }, dato("En tus cuentas", L.euros(p.cuentas)), p.deuda ? dato("Préstamos por pagar", "−" + L.euros(p.deuda)) : null,
      p.meDeben ? dato("Te deben tus amigos", "+" + L.euros(p.meDeben)) : null, p.debo ? dato("Debes a tus amigos", "−" + L.euros(p.debo)) : null,
      h("div", { class: "total-sigma" }, h("div", { class: "fila-t" }, h("span", {}, h("span", { class: "s", text: "Σ" }), "Patrimonio"), h("span", { text: L.euros(p.neto) })))),
    p.apartado ? h("p", { class: "sub", text: `De lo que tienes, ${L.euros(p.apartado)} están apartados para tus metas.` }) : null));
  const hist = L.historialPatrimonio(D, 12);
  if (hist.length >= 2) izq.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Evolución" }), lineaPatrimonio(hist)));
  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Tus cuentas", h("button", { class: "der enlace", text: "Transferir", onclick: hojaTransferencia })),
    h("div", { class: "lista" }, p.detalle.map(({ cuenta, saldo }, i) => h("button", { class: "item", onclick: () => hojaCuenta(cuenta) },
      h("span", { class: "letra", text: cuenta.nombre[0].toUpperCase() }),
      h("span", { class: "medio" }, h("div", { class: "t1", text: cuenta.nombre }), h("div", { class: "t2", text: NOMBRE_TIPO[cuenta.tipo] + (i === 0 ? " · principal" : "") })),
      h("span", { class: "imp num" + (saldo < 0 ? " terracota" : ""), text: L.euros(saldo) })))),
    h("p", { class: "sub", text: "Los gastos e ingresos van a la cuenta principal salvo que elijas otra al apuntarlos." })));
}
function lineaPatrimonio(hist) {
  const W = 340, H = 120, iz = 6, ab = 18, ar = 10;
  const vals = hist.map((x) => x.neto), min = Math.min(0, ...vals), max = Math.max(...vals, 1);
  const x = (i) => iz + ((W - iz * 2) * i) / (hist.length - 1), y = (v) => ar + (H - ab - ar) * (1 - (v - min) / (max - min || 1));
  const pts = hist.map((p, i) => `${x(i).toFixed(1)},${y(p.neto).toFixed(1)}`).join(" ");
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "linea-p", role: "img", "aria-label": "Patrimonio por mes: " + hist.map((p) => `${L.MESES[p.m - 1]} ${L.euros(p.neto)}`).join(", ") });
  svg.append(s("polygon", { points: `${x(0)},${H - ab} ${pts} ${x(hist.length - 1)},${H - ab}`, class: "a" }), s("polyline", { points: pts, class: "l" }));
  hist.forEach((p, i) => { svg.append(s("circle", { cx: x(i), cy: y(p.neto), r: i === hist.length - 1 ? 4 : 2.5, class: "p" })); svg.append(s("text", { x: x(i), y: H - 4, "text-anchor": "middle", class: "eje-val", "font-size": 10, fill: "var(--suave)" }, L.MESES[p.m - 1][0])); });
  return svg;
}
function hojaCuenta(cta) {
  const editando = !!cta;
  let tipo = cta ? cta.tipo : D.cuentas.length ? "efectivo" : "banco";
  abrirHoja(editando ? cta.nombre : "Nueva cuenta", (hoja, cerrar) => {
    const nombre = h("input", { type: "text", value: cta ? cta.nombre : D.cuentas.length ? "" : "Banco", placeholder: "Ej.: Banco, Efectivo, Cuenta ahorro", autocomplete: "off" });
    const saldo = entradaImporte(editando ? Math.abs(L.saldoCuenta(D, cta.id)) : 0, true);
    let negativo = editando && L.saldoCuenta(D, cta.id) < 0;
    hoja.append(campo("Nombre", nombre), h("label", { class: "campo" }, h("span", { text: "Tipo" })),
      segmento(["Banco", "Efectivo", "Tarjeta", "Ahorro"], L.TIPOS_CUENTA.indexOf(tipo), (i) => (tipo = L.TIPOS_CUENTA[i])),
      h("label", { class: "campo" }, h("span", { text: editando ? "Saldo actual (ajústalo si no coincide con tu banco)" : "¿Cuánto tienes hoy?" })), saldo,
      interruptor("El saldo es negativo (en descubierto o tarjeta)", negativo, (v) => (negativo = v)),
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: async () => {
          const n = nombre.value.trim(); if (!n) { aviso("Ponle un nombre"); return; }
          let v = saldo.value.trim() ? L.aCentimos(saldo.value) : 0; if (v == null) { aviso("Importe no válido"); return; }
          if (negativo) v = -v;
          if (editando) { cta.saldoInicial = (cta.saldoInicial || 0) + (v - L.saldoCuenta(D, cta.id)); Object.assign(cta, { nombre: n, tipo }); }
          else {
            // el saldo que escribes es el de ahora: se descuenta lo que ya hubiera apuntado hoy en esa cuenta
            const nueva = { id: L.nuevoID(), nombre: n, tipo, saldoInicial: 0, fechaInicial: L.hoyISO() };
            D.cuentas.push(nueva); nueva.saldoInicial = v - L.saldoCuenta(D, nueva.id);
          }
          await guardar(); cerrar(); render(); aviso(editando ? "Cuenta actualizada" : "Cuenta añadida: " + n);
        } }, icono("check"), editando ? "Guardar" : "Añadir cuenta"),
        editando && D.cuentas[0].id !== cta.id ? h("button", { class: "boton", text: "Hacerla la principal", onclick: async () => { D.cuentas = [cta, ...D.cuentas.filter((x) => x.id !== cta.id)]; await guardar(); cerrar(); render(); } }) : null,
        editando ? h("button", { class: "boton peligro", onclick: async () => {
          const usos = D.movimientos.filter((m) => m.cuenta === cta.id).length;
          if (!(await confirmar(`¿Borrar «${cta.nombre}»?${usos ? `\nSus ${usos} movimientos pasarán a la cuenta principal.` : ""}`, "Borrar"))) return;
          cerrar(); conDeshacer("Cuenta borrada", () => { D.cuentas = D.cuentas.filter((x) => x.id !== cta.id); for (const m of D.movimientos) if (m.cuenta === cta.id) delete m.cuenta; D.transferencias = D.transferencias.filter((t) => t.de !== cta.id && t.a !== cta.id); });
        } }, icono("borrar"), "Borrar cuenta") : null));
  });
}
function selectorCuenta(actual) {
  const sel = h("select", { "aria-label": "Cuenta" }, D.cuentas.map((c, i) => h("option", { value: c.id, text: c.nombre + (i === 0 ? " (principal)" : "") })));
  sel.value = actual && D.cuentas.some((c) => c.id === actual) ? actual : D.cuentas[0].id;
  return sel;
}
function hojaTransferencia() {
  if (D.cuentas.length < 2) { aviso("Necesitas al menos dos cuentas"); return; }
  abrirHoja("Transferir entre cuentas", (hoja, cerrar) => {
    const de = selectorCuenta(D.cuentas[0].id), a = selectorCuenta(D.cuentas[1].id);
    const importe = entradaImporte(0, true); const fecha = h("input", { type: "date", value: L.hoyISO() });
    const concepto = h("input", { type: "text", placeholder: "Ej.: Sacar del cajero", autocomplete: "off" });
    hoja.append(importe, h("div", { class: "dos" }, campo("Desde", de), campo("Hacia", a)), campo("Concepto (opcional)", concepto), campo("Fecha", fecha),
      h("p", { class: "sub", text: "No cuenta como gasto ni como ingreso: solo mueve dinero de una cuenta a otra." }),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const v = leerImporte(importe, "importe"); if (v == null) return;
        if (de.value === a.value) { aviso("Elige dos cuentas distintas"); return; }
        D.transferencias.push({ id: L.nuevoID(), fecha: fecha.value || L.hoyISO(), de: de.value, a: a.value, importe: v, concepto: concepto.value.trim() });
        await guardar(); cerrar(); render(); aviso("Transferencia apuntada");
      } }, icono("check"), "Transferir")));
  });
}

// ─────────── Etiquetas (#viaje-roma) ───────────
function subEtiquetas(c) {
  c.append(volver(), cabeza("Etiquetas"), h("p", { class: "intro", text: "Escribe #algo en el concepto o en la nota de un movimiento (por ejemplo #viaje-roma) y aquí verás cuánto te costó, aunque sean de categorías distintas." }));
  const r = L.resumenEtiquetas(D);
  if (!r.length) { c.append(h("div", { class: "caja vacio", text: "Aún no has usado ninguna etiqueta." })); return; }
  c.append(h("div", { class: "caja", style: { padding: "2px 16px" } }, h("div", { class: "lista" }, r.map((x) => h("button", { class: "item", onclick: () => hojaEtiqueta(x.etiqueta) },
    h("span", { class: "letra", text: "#" }), h("span", { class: "medio" }, h("div", { class: "t1", text: "#" + x.etiqueta }), h("div", { class: "t2", text: `${x.n} movimientos · ${L.fechaES(x.desde)}${x.hasta !== x.desde ? " – " + L.fechaES(x.hasta) : ""}` })),
    h("span", { class: "imp num", text: L.euros(x.gastos) }))))));
}
function hojaEtiqueta(et) {
  const lista = D.movimientos.filter((x) => L.etiquetasDe(x).includes(et)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const total = lista.reduce((t, x) => t + (x.tipo === "gasto" ? x.importe : -x.importe), 0);
  abrirHoja("#" + et, (hoja, cerrar) => {
    hoja.append(h("div", { class: "etiqueta", text: "Total gastado" }), h("div", { class: "cifra media", text: L.euros(total) }),
      h("div", { class: "lista" }, lista.map((m) => h("button", { class: "item", onclick: () => { cerrar(); hojaMovimiento(m); } },
        h("span", { class: "medio" }, h("div", { class: "t1", text: m.concepto }), h("div", { class: "t2", text: `${L.fechaES(m.fecha)} · ${m.categoria}` })),
        h("span", { class: "imp num" + (m.tipo === "ingreso" ? " verde" : ""), text: (m.tipo === "ingreso" ? "+" : "−") + L.euros(m.importe) })))));
  });
}

// ─────────── Exportar a Excel (CSV) ───────────
async function exportarExcel() {
  const nombre = `sigma-movimientos-${L.hoyISO()}.csv`;
  const archivo = new File([L.exportarCSV(D)], nombre, { type: "text/csv" });
  try { if (navigator.canShare && navigator.canShare({ files: [archivo] }) && sistema() !== "ordenador") { await navigator.share({ files: [archivo], title: "Movimientos de Sigma" }); return; } }
  catch (e) { if (e.name === "AbortError") return; }
  const url = URL.createObjectURL(archivo);
  const a = h("a", { href: url, download: nombre }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  aviso(`Exportados ${D.movimientos.length} movimientos: ábrelo con Excel`);
}

// ─────────── Compartir Sigma con un código QR ───────────
function hojaCompartirApp() {
  const url = location.origin + location.pathname.replace(/index\.html$/, "");
  abrirHoja("Compartir Sigma", (hoja) => {
    const mat = L.codigoQR(url), n = mat.length, q = 4;
    const svg = s("svg", { viewBox: `0 0 ${n + q * 2} ${n + q * 2}`, class: "qr", role: "img", "aria-label": "Código QR con el enlace de Sigma", "shape-rendering": "crispEdges" });
    let d = "";
    mat.forEach((fila, y) => fila.forEach((v, x) => { if (v) d += `M${x + q} ${y + q}h1v1h-1z`; }));
    svg.append(s("rect", { width: n + q * 2, height: n + q * 2, fill: "#fff" }), s("path", { d, fill: "#141414" }));
    hoja.append(h("p", { class: "texto-largo", text: "Que tus amigos escaneen este código con la cámara del móvil: se abrirá Sigma y podrán instalarla. Cada uno tendrá sus propios datos, solo en su dispositivo." }),
      svg, h("p", { class: "sub", style: { textAlign: "center", wordBreak: "break-all" }, text: url }),
      h("div", { class: "botones dos" }, h("button", { class: "boton primario", onclick: () => compartirTexto(`Te recomiendo Sigma para controlar tus gastos (privada, sin anuncios): ${url}`) }, icono("compartir"), "Enviar enlace"),
        h("button", { class: "boton", text: "Copiar enlace", onclick: async () => { try { await navigator.clipboard.writeText(url); aviso("Enlace copiado"); } catch { aviso("No se pudo copiar"); } } })));
  });
}

// ─────────── Atajos de teclado (ordenador) ───────────
function enfocarBuscador() { if (est.pagina !== "mes" || est.sub) irA("mes"); setTimeout(() => { const b = document.querySelector("input[type=search]"); if (b) { b.focus(); b.scrollIntoView({ block: "center" }); } }, 50); }
const ATAJOS = [["N", "Nuevo gasto"], ["I", "Nuevo ingreso"], ["D", "Dividir un gasto con amigos"], ["/", "Buscar movimientos"], ["← →", "Mes (o año) anterior y siguiente"],
  ["1 … 5", "Ir a Mes, Fijos, Metas, Balance o Más"], ["E", "Estado de cuentas"], ["P", "Ocultar o mostrar las cifras"], ["Esc", "Cerrar la ventana abierta"]];
function hojaAtajos() {
  abrirHoja("Atajos de teclado", (hoja) => {
    hoja.append(h("div", { class: "atajos" }, ATAJOS.map(([k, t]) => [h("kbd", { text: k }), h("span", { text: t })])));
  });
}
document.addEventListener("keydown", (e) => {
  if (!D || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.querySelector(".capa:not([hidden]), .bienvenida") || !$("#bloqueo").hidden) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")) return;
  const k = e.key.toLowerCase();
  const acciones = {
    n: () => hojaMovimiento(null, { tipo: "gasto" }), i: () => hojaMovimiento(null, { tipo: "ingreso" }), d: () => hojaCompartido(),
    e: () => hojaEstadoCuentas(est.anio, est.mes), p: alternarPrivado,
    "/": enfocarBuscador,
    arrowleft: () => (est.pagina === "anio" && !est.sub ? (est.anioVista--, render()) : est.pagina === "mes" && !est.sub ? cambiarMes(-1) : null),
    arrowright: () => (est.pagina === "anio" && !est.sub ? (est.anioVista++, render()) : est.pagina === "mes" && !est.sub ? cambiarMes(1) : null),
    1: () => irA("mes"), 2: () => irA("fijos"), 3: () => irA("metas"), 4: () => irA("anio"), 5: () => irA("mas"),
  };
  if (acciones[k]) { e.preventDefault(); acciones[k](); }
});

// ─────────── Perfil: tu nombre y el saludo ───────────
function hojaPerfil() {
  abrirHoja("Perfil", (hoja, cerrar) => {
    const nombre = h("input", { type: "text", value: AJ.nombre || "", placeholder: "Tu nombre", autocomplete: "given-name", maxlength: "30" });
    let conSaludo = AJ.saludo !== false;
    const vista = h("div", { class: "caja", style: { marginTop: "12px" } });
    const pintarVista = () => {
      const n = nombre.value.trim();
      vista.replaceChildren(h("div", { class: "versal", text: "Así te saludará" }),
        ...(conSaludo ? [["Buenos días", "de 6:00 a 13:59"], ["Buenas tardes", "de 14:00 a 20:59"], ["Buenas noches", "de 21:00 a 5:59"]].map(([sx, hr]) =>
          h("div", { style: { marginTop: "6px" } }, `${sx}${n ? ", " + n : ""} `, h("span", { class: "sub", text: "· " + hr }))) : [h("div", { class: "sub", style: { marginTop: "6px" }, text: "Sin saludo" })]));
    };
    nombre.addEventListener("input", pintarVista);
    pintarVista();
    hoja.append(h("p", { class: "texto-largo", text: "Tu nombre solo se usa para saludarte. Se guarda en este dispositivo, como el resto de tus datos." }),
      campo("Nombre", nombre), interruptor("Saludarme al abrir la app", conSaludo, (v) => { conSaludo = v; pintarVista(); }), vista,
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: () => {
        AJ.nombre = nombre.value.trim(); AJ.saludo = conSaludo; guardarAjustes(); cerrar(); render(); aviso(AJ.nombre ? `Encantados, ${AJ.nombre}` : "Perfil guardado");
      } }, icono("check"), "Guardar")));
  });
}

// ─────────── Bienvenida (primer uso): nombre, presupuesto, fijos y seguridad ───────────
function necesitaBienvenida() { return !AJ.bienvenida && D && !D.movimientos.length && !D.fijos.length && !(D.presupuesto > 0); }
function mostrarBienvenida() {
  return new Promise((terminar) => {
    const capa = h("div", { class: "bienvenida", role: "dialog", "aria-modal": "true", "aria-label": "Bienvenida a Sigma" });
    document.body.append(capa);
    let paso = 0;
    const datos = { nombre: AJ.nombre || "", presupuesto: 0, fijos: [], pin: false };
    const progreso = () => h("div", { class: "progreso" }, [0, 1, 2, 3].map((i) => h("span", { class: i <= paso ? "ok" : "" })));
    const fin = async () => {
      AJ.nombre = datos.nombre; AJ.bienvenida = true; guardarAjustes();
      if (datos.presupuesto > 0) D.presupuesto = datos.presupuesto;
      const t = L.hoy(), actual = L.claveMes(t.getFullYear(), t.getMonth() + 1);
      for (const f of datos.fijos)
        D.fijos.push({ id: L.nuevoID(), concepto: f.concepto, categoria: L.asegurarCategoria(D, f.categoria), importe: f.importe, tipo: f.tipo, dia: f.dia, auto: true, desde: actual, hechos: [] });
      L.generarFijos(D); // los que ya han pasado este mes se apuntan, para que «te quedan» sea real
      await guardar(); capa.remove(); render(); terminar();
      if (datos.pin) setTimeout(hojaActivarPin, 300);
    };
    const pie = (txtSig, alSig, txtSaltar = "Ahora no", alSaltar) => h("div", { class: "pie-b" }, h("button", { class: "boton primario", text: txtSig, onclick: alSig }),
      h("button", { class: "saltar", text: txtSaltar, onclick: alSaltar || (() => { paso++; pintar(); }) }));
    const pintar = () => {
      const p = h("div", { class: "paso" });
      if (paso === 0) {
        const inp = h("input", { type: "text", class: "grande", value: datos.nombre, placeholder: "Tu nombre", autocomplete: "given-name", maxlength: "30", enterkeyhint: "next" });
        const sig = () => { datos.nombre = inp.value.trim(); paso++; pintar(); };
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") sig(); });
        p.append(logoSigma(48), progreso(), h("div", { class: "versal", style: { marginTop: "16px" }, text: "Paso 1 de 4 · Bienvenida" }), h("h1", {}, "Encantados.", h("br"), "¿Cómo te llamas?"),
          h("p", { class: "texto-largo", text: "Lo usaremos solo para saludarte. Se queda en este dispositivo, como el resto de tus datos: Sigma no tiene servidor ni se conecta a internet." }),
          inp, pie("Continuar", sig, "Prefiero no decirlo", () => { datos.nombre = ""; paso++; pintar(); }));
        setTimeout(() => inp.focus(), 200);
      } else if (paso === 1) {
        const inp = entradaImporte(datos.presupuesto, false, "0,00"); inp.classList.add("grande");
        const sig = () => { const v = inp.value.trim() ? L.aCentimos(inp.value) : 0; if (v == null) { aviso("Escribe un importe válido"); return; } datos.presupuesto = v; paso++; pintar(); };
        p.append(logoSigma(48), progreso(), h("div", { class: "versal", style: { marginTop: "16px" }, text: "Paso 2 de 4 · Presupuesto" }),
          h("h1", { text: datos.nombre ? `${datos.nombre}, ¿cuánto quieres gastar como máximo al mes?` : "¿Cuánto quieres gastar como máximo al mes?" }),
          h("p", { class: "texto-largo", text: "Contando alquiler, recibos y todo lo demás. Con esta cifra, Sigma te dirá cada día cuánto te queda." }), inp,
          h("div", { class: "chips", style: { marginTop: "14px" } }, [60000, 80000, 100000, 120000].map((v) => h("button", { class: "chip", text: L.eurosRedondo(v), onclick: () => { inp.value = L.aTexto(v); } }))),
          pie("Continuar", sig));
      } else if (paso === 2) {
        const filas = [["Alquiler", "Casa", 1], ["Nómina", "Ingresos", 1], ["Netflix", "Suscripciones", 15]].map(([c, cat, dia]) => {
          const imp = entradaImporte(0); imp.placeholder = "0,00";
          const dd = h("input", { type: "number", inputmode: "numeric", min: "1", max: "31", value: dia, "aria-label": "Día del mes de " + c });
          return { c, cat, imp, dd, nodo: h("div", { style: { display: "grid", gridTemplateColumns: "1fr 110px 70px", gap: "8px", alignItems: "center", marginBottom: "8px" } }, h("span", { style: { fontWeight: "600" }, text: c }), imp, dd) };
        });
        const sig = () => {
          datos.fijos = [];
          for (const f of filas) { const v = f.imp.value.trim() ? L.aCentimos(f.imp.value) : 0; const d = parseInt(f.dd.value, 10); if (v > 0 && d >= 1 && d <= 31) datos.fijos.push({ concepto: f.c, categoria: f.cat, importe: v, tipo: f.cat === "Ingresos" ? "ingreso" : "gasto", dia: d }); }
          paso++; pintar();
        };
        p.append(logoSigma(48), progreso(), h("div", { class: "versal", style: { marginTop: "16px" }, text: "Paso 3 de 4 · Lo que se repite" }), h("h1", { text: "¿Tienes pagos o cobros fijos cada mes?" }),
          h("p", { class: "texto-largo", text: "Escribe el importe de los que tengas (y el día del mes). Se apuntarán solos cada mes. Luego podrás añadir más en la pestaña Fijos." }),
          h("div", { class: "sub", style: { display: "grid", gridTemplateColumns: "1fr 110px 70px", gap: "8px", margin: "14px 0 6px" } }, h("span", { text: "Concepto" }), h("span", { text: "Importe" }), h("span", { text: "Día" })),
          ...filas.map((f) => f.nodo), pie("Continuar", sig));
      } else {
        p.append(logoSigma(48), progreso(), h("div", { class: "versal", style: { marginTop: "16px" }, text: "Paso 4 de 4 · Seguridad" }), h("h1", { text: "¿Protegemos tus datos con un PIN?" }),
          h("p", { class: "texto-largo", text: "Con un PIN (de 6 a 12 cifras) o una contraseña, tus datos se guardan cifrados y la app se bloquea si la dejas un minuto. Si lo olvidas, nadie puede recuperarlos." }),
          h("div", { class: "caja", style: { marginTop: "18px" } }, dato("Nombre", datos.nombre || "—"), dato("Presupuesto", datos.presupuesto ? L.euros(datos.presupuesto) : "Sin presupuesto"), dato("Fijos", datos.fijos.length ? datos.fijos.map((f) => f.concepto).join(", ") : "Ninguno")),
          pie("Elegir PIN y empezar", () => { datos.pin = true; fin(); }, "Empezar sin PIN", fin));
      }
      capa.replaceChildren(p);
      capa.scrollTop = 0;
    };
    pintar();
  });
}

// ─────────── Más: sección «Tú» y extras ───────────
function bloqueTu() {
  return h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Tú" }), h("div", { class: "caja", style: { padding: "2px 16px" } },
    ajuste("persona", "Perfil", AJ.nombre ? `${AJ.nombre} · ${AJ.saludo === false ? "sin saludo" : "saludo según la hora"}` : "Tu nombre para saludarte", hojaPerfil),
    ajuste("cuentas", "Cuentas y patrimonio", D.cuentas.length ? `${D.cuentas.length} ${D.cuentas.length === 1 ? "cuenta" : "cuentas"} · patrimonio ${L.euros(L.patrimonio(D).neto)}` : "Banco, efectivo, tarjeta… y lo que tienes en total", () => irA("mas", "cuentas")),
    ajuste("etiqueta", "Etiquetas", "Cuánto costó un viaje o un evento (#viaje-roma)", () => irA("mas", "etiquetas")),
    ajuste("qr", "Compartir Sigma", "Con un código QR para tus amigos", hojaCompartirApp),
    sistema() === "ordenador" ? ajuste("teclado", "Atajos de teclado", "N gasto nuevo · / buscar · ← → cambiar de mes", hojaAtajos) : null));
}

// ─────────── Iconos por categoría (por palabras del nombre; si no encaja ninguno, la inicial) ───────────
const ICONOS_CAT = [
  [/comida|super|mercad|aliment|compra|restaur|cena|comer/, "carrito"], [/caf[eé]|desayun|bar\b/, "cafe"],
  [/casa|hogar|alquiler|hipoteca|luz|agua|gas\b|internet|piso/, "casa"], [/transp|coche|gasolin|bus|metro|tren|taxi|parking|moto/, "bus"],
  [/ocio|salid|fiesta|cine|concier|copas|juego/, "copa"], [/estudi|univer|uned|libro|curso|clase|colegio|academia/, "libro"],
  [/salud|farmac|m[eé]dic|dentist|[oó]ptic|seguro m/, "salud"], [/ropa|calzad|zapat|moda/, "ropa"],
  [/suscrip|netflix|spotify|stream|plataform/, "play"], [/ingreso|n[oó]mina|sueldo|salario|beca|paga/, "ingreso"],
  [/regalo|cumple/, "regalo"], [/viaje|vacacion|hotel|vuelo/, "avion"], [/gimnas|deporte|fitness|gym/, "pesa"],
];
function iconoCat(cat) {
  const n = L.normal(cat || "");
  for (const [re, ic] of ICONOS_CAT) if (re.test(n)) return ic;
  return null;
}
function insigniaCat(cat) {
  const ic = iconoCat(cat);
  return h("span", { class: "letra", style: { background: "var(--acento-suave)", color: colorCat(cat) }, "aria-hidden": "true" }, ic ? icono(ic, 1.8) : (cat[0] || "?").toUpperCase());
}
// Importe con los céntimos más pequeños: «−34» y «,20 €»
function importeEl(texto, clase = "") {
  const i = texto.lastIndexOf(",");
  return h("span", { class: "imp num " + clase }, i < 0 ? texto : [texto.slice(0, i), h("span", { class: "cts", text: texto.slice(i) })]);
}

// ─────────── Estados vacíos con dibujo de línea fina ───────────
const GLIFOS_VACIO = {
  sigma: s.bind(null, "polyline", { points: "111,54 81,54 98,72 81,90 111,90" }),
  meta: () => { const g = s("g"); g.append(s("circle", { cx: 95, cy: 72, r: 20 }), s("circle", { cx: 95, cy: 72, r: 8 }), s("path", { d: "M95 72l24-24M112 48h7v7" })); return g; },
  fijos: () => s("path", { d: "M80 64a17 17 0 0 1 29-8l4 4M113 52v8h-8M110 80a17 17 0 0 1-29 8l-4-4M77 92v-8h8" }),
};
function dibujoVacio(glifo = "sigma") {
  const e = s("svg", { viewBox: "0 0 190 150", class: "dibujo-vacio", "aria-hidden": "true", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
  const g = GLIFOS_VACIO[glifo]();
  g.setAttribute("class", "gl");
  e.append(s("circle", { cx: 95, cy: 72, r: 56, class: "aro" }), s("circle", { cx: 95, cy: 72, r: 38, class: "base" }), g,
    s("path", { d: "M150 30l4 -9 4 9 9 4 -9 4 -4 9 -4 -9 -9 -4z", class: "gl fino" }), s("path", { d: "M34 112l3 -6 3 6 6 3 -6 3 -3 6 -3 -6 -6 -3z", class: "chispa" }),
    s("path", { d: "M40 138h110", class: "suelo" }));
  return e;
}
function estadoVacio(glifo, titulo, texto, boton, accion) {
  return h("div", { class: "vacio-dibujo" }, dibujoVacio(glifo), h("div", { class: "v-tit", text: titulo }), texto ? h("p", { text: texto }) : null,
    boton ? h("button", { class: "boton primario", text: boton, onclick: accion }) : null);
}

// ─────────── Apartado opcional «Gráficos»: minigráfica de 6 meses por categoría ───────────
function bloqueGraficos() {
  const b = h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Gráficos", h("button", { class: "der enlace", text: "Ocultar", onclick: () => { AJ.graficos = false; guardarAjustes(); render(); } })));
  const t = L.hoy();
  const meses = [];
  let [a, m] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -5);
  for (let i = 0; i < 6; i++) { meses.push([a, m]); [a, m] = L.sumarMeses(a, m, 1); }
  const series = {};
  meses.forEach(([a2, m2], i) => { for (const x of L.movimientosMes(D, a2, m2)) if (x.tipo === "gasto") (series[x.categoria] ||= Array(6).fill(0))[i] += x.importe; });
  const filas = Object.entries(series).sort((x, y) => y[1][5] - x[1][5] || y[1].reduce((p, q) => p + q, 0) - x[1].reduce((p, q) => p + q, 0));
  if (!filas.length) { b.append(h("div", { class: "caja vacio", text: "Cuando tengas gastos de varios meses, aquí verás cómo evoluciona cada categoría." })); return b; }
  const caja = h("div", { class: "caja graficos-cat" });
  for (const [cat, v] of filas.slice(0, 12)) {
    const previos = v.slice(0, 5).filter((x) => x > 0);
    const media = previos.length ? previos.reduce((p, q) => p + q, 0) / previos.length : 0;
    const cambio = media ? Math.round(((v[5] - media) * 100) / media) : null;
    const W = 64, H = 26, mx = Math.max(...v), mn = Math.min(...v);
    const pts = v.map((y, i) => [2 + (i * (W - 4)) / 5, H - 3 - ((y - mn) / ((mx - mn) || 1)) * (H - 6)]);
    const sp = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "spark", "aria-hidden": "true" });
    sp.append(s("polyline", { points: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ") }), s("circle", { cx: pts[5][0].toFixed(1), cy: pts[5][1].toFixed(1), r: 2.6 }));
    const txt = cambio == null ? "nuevo" : cambio === 0 ? "= tu media" : `${cambio > 0 ? "+" : "−"}${Math.abs(cambio)} % vs. tu media`;
    caja.append(h("button", { class: "fila-spark", onclick: () => hojaCategoria(cat), "aria-label": `${cat}: ${L.euros(v[5])} este mes, ${txt}` },
      insigniaCat(cat), h("span", { class: "medio" }, h("div", { class: "t1", text: cat }), h("div", { class: "t2 " + (cambio > 0 ? "terracota" : cambio < 0 ? "verde" : ""), text: txt })),
      sp, importeEl(L.euros(v[5]))));
  }
  b.append(caja, h("p", { class: "sub", style: { marginTop: "8px" }, text: `De ${mesMin(meses[0][1])} a ${mesMin(meses[5][1])}. El punto es este mes; en rojo si gastas más que tu media, en verde si menos.` }));
  return b;
}

// ─────────── Deslizar con el dedo para cambiar de mes ───────────
(() => {
  let x0 = 0, y0 = 0, t0d = 0, activo = false;
  const cont = document.getElementById("contenido");
  cont.addEventListener("touchstart", (e) => {
    activo = est.pagina === "mes" && !est.sub && e.touches.length === 1 && !e.target.closest("input, textarea, select, .rapidos, .filtros-activos, .tarjeta-instalar, .desliza, .carrusel, .cartera") && !est.seleccion;
    if (!activo) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0d = Date.now();
  }, { passive: true });
  cont.addEventListener("touchend", (e) => {
    if (!activo) return;
    activo = false;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.5 || Date.now() - t0d > 700) return;
    const d = dx < 0 ? 1 : -1;
    cambiarMes(d);
    if (!sinMovimiento()) { cont.classList.remove("entra-izq", "entra-der"); void cont.offsetWidth; cont.classList.add(d > 0 ? "entra-der" : "entra-izq"); }
  }, { passive: true });
  cont.addEventListener("animationend", () => cont.classList.remove("entra-izq", "entra-der"));
})();

// ─────────── Novedades: se enseñan una vez después de cada actualización ───────────
const VERSION_APP = "4.1.1";
const NOVEDADES_411 = [
  ["movil", "Cierra las ventanas deslizando", "Las ventanas que se abren desde abajo (una categoría, un movimiento, un ajuste…) se cierran deslizándolas hacia abajo. Ya no hace falta buscar la ✕."],
];
const NOVEDADES_41 = [
  ["reglas", "Perfiles rápidos", "En Más → Personalizar, elige de un toque Esencial, Completo o Modo Zen. Los interruptores siguen debajo para afinar."],
  ["plus", "«Añadir rápido» aprende de ti", "Escribe «café 3,50» y Sigma preselecciona la categoría y la cuenta que sueles usar. Toca un chip para cambiarlas y ✓ para guardar al momento."],
  ["repetir", "Hacer fijo desde un movimiento", "En el detalle tipo ticket (o al editar), «Hacer fijo» convierte un gasto ya apuntado, como una suscripción, en un fijo sin teclearlo otra vez."],
  ["cuentas", "La tarjeta avisa cuando te pasas", "Con saldo negativo, la tarjeta vira a un bronce terracota: lo ves de un vistazo."],
  ["ojo", "Texto de la tarjeta más legible", "«Al día», «esta semana» y los avisos pequeños tienen más cuerpo y un halo suave: se leen mejor al sol."],
  ["check", "Arreglo", "Con el fondo vivo o el aura activados, los movimientos ya no salen en un recuadro negro: se funden con el fondo."],
];
const NOVEDADES_40 = [
  ["movil", "Gestos en la lista", "Desliza un movimiento a la izquierda para borrarlo y a la derecha para repetirlo hoy. Mantén pulsado para elegir varios a la vez."],
  ["borrar", "Papelera de 30 días", "Lo que borras se guarda un mes por si te arrepientes (Más → Papelera)."],
  ["plus", "Apuntar más rápido", "Botón + flotante, categorías en cuadrícula, teclado numérico propio y cuentas en el importe: «12,50+3,20»."],
  ["mes", "Gastos futuros", "La matrícula de febrero o el seguro de junio: cuentan solos cuando llega su mes (Fijos → Gastos futuros)."],
  ["restaurar", "Devoluciones y «no contar»", "Una devolución resta del gasto de su categoría, y puedes apuntar algo sin que cuente en el presupuesto."],
  ["anio", "Presupuesto semanal y especial", "La tarjeta te dice lo que te queda esta semana, y puedes poner un presupuesto distinto para un mes concreto."],
  ["candado", "Más privacidad", "Al salir de la app, las cifras se tapan en el selector de apps del móvil."],
  ["sigma", "Diseño", "Tema Grafito, tu nombre grabado en la tarjeta, avatar, brillo que sigue al móvil, cabeceras fijas, semanas en la lista y una celebración al cerrar un mes por debajo de lo previsto."],
  ["persona", "Tamaño del texto y modo demostración", "Texto más grande en Apariencia, y un modo con datos inventados para enseñar la app (Más → Tus datos)."],
  ["check", "Arreglos", "La pantalla ya no se amplía con doble toque ni al pellizcar, ni rebota, y el saludo de arriba se lee nítido."],
  ["reglas", "Personalizar", "Muchas opciones nuevas para activar a tu gusto: meta de ahorro del mes, comparar meses, ordenar, notas del mes, cartera de cuentas, modo Zen, alto contraste… (Más → Personalizar)."],
];
// Novedades de cada versión: al actualizar se enseñan las de las versiones que aún no habías visto
const NOVEDADES_32 = [
  ["sigma", "Vista previa en las carpetas de temas", "Toca un tono y míralo en la tarjeta grande, con tus cifras, en marfil o en noir. Solo se aplica al pulsar «Usar este tono»."],
  ["anio", "Frente al mismo mes del año pasado", "En Mes, compara lo que llevas gastado con el mismo mes de hace un año, hasta el mismo día, y en qué categorías cambia más."],
  ["buscar", "Buscar en todos los meses", "Escribe en el buscador y toca «Buscar en todos los meses». En Filtros también puedes elegir un rango de importes y de fechas."],
  ["plus", "Apuntar más rápido", "Accesos directos en el icono (Android y ordenador) y, en el iPhone, la opción «Abrir Sigma con un gasto nuevo» (Más → Apuntar más rápido)."],
];
const NOVEDADES = [
  ["sigma", "Temas en carpetas", "Metales, Océano, Espacio y Cielos: 48 tonos con fondo de billete, y versiones con fotos tenues en Océano y Espacio. Más → Apariencia."],
  ["cuentas", "Tarjeta a color también en marfil", "Con brillo satinado. Los tonos claros se ajustan para que se lean bien."],
  ["luna", "Noir puro", "Fondo negro total para pantallas OLED. Se activa en Apariencia."],
  ["candado", "Desbloqueo con la tarjeta", "Al acertar el PIN, la tarjeta se da la vuelta y entras."],
  ["mes", "Movimientos más claros", "Iconos por categoría, total de cada día y céntimos más pequeños."],
  ["der", "Desliza para cambiar de mes", "En la pantalla Mes, desliza a la izquierda o a la derecha."],
  ["anio", "Apartado Gráficos (opcional)", "Minigráficas de 6 meses por categoría. Actívalo en Apariencia o en Balance."],
  ["metas", "Acabado metálico y sello Σ", "Índice y barras con el degradado de tu tono; y un sello «Conseguido» al completar una meta."],
  ["movil", "Arranque y transiciones", "Pantalla de arranque en el iPhone, la tarjeta viaja al detalle y dibujos cuando algo está vacío."],
];
const NOVEDADES_POR_VERSION = [["4.1.1", NOVEDADES_411], ["4.1", NOVEDADES_41], ["4.0", NOVEDADES_40], ["3.2", NOVEDADES_32], ["3.1", NOVEDADES]];
const versionMayor = (a, b) => { const x = String(a).split(".").map(Number), y = String(b || "0").split(".").map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
function mostrarNovedades(alTerminar) {
  // Lo nuevo desde la última versión que viste, y siempre también la versión anterior a esta
  const grupos = NOVEDADES_POR_VERSION.filter(([v], i) => i <= 1 || versionMayor(v, AJ.versionVista));
  const capa = h("div", { class: "bienvenida novedades", role: "dialog", "aria-modal": "true", "aria-label": `Novedades de Sigma ${VERSION_APP}` });
  const fin = () => {
    AJ.versionVista = VERSION_APP; guardarAjustes();
    if (sinMovimiento()) { capa.remove(); alTerminar(); return; }
    capa.classList.add("saliendo"); setTimeout(() => { capa.remove(); alTerminar(); }, 260);
  };
  const tarjeta = h("div", { class: "tarjeta mini-nov", "aria-hidden": "true" }, capasTarjeta(),
    h("div", { class: "t-et", text: "Novedades" }), h("div", { class: "t-cifra" }, VERSION_APP.split(".")[0], h("small", { text: VERSION_APP.slice(VERSION_APP.indexOf(".")) })),
    h("div", { class: "t-pie" }, h("span", { text: "Actualización instalada" }), h("span", { class: "marca-t", text: "SIGMA" })));
  const entendido = h("button", { class: "boton primario", text: "Entendido", onclick: fin });
  // 4.1: atajo para probar los perfiles rápidos nada más actualizar
  const verPerfiles = VERSION_APP.startsWith("4.1") ?h("button", { class: "boton", style: { marginTop: "8px" }, text: "Probar los perfiles rápidos", onclick: () => {
    const antes = alTerminar;
    alTerminar = () => { antes(); irA("mas"); setTimeout(() => { const b = document.getElementById("personalizar"); if (b) b.scrollIntoView({ block: "start", behavior: sinMovimiento() ? "auto" : "smooth" }); }, 60); };
    fin();
  } }) : null;
  capa.append(h("div", { class: "paso" },
    tarjeta, h("h1", { text: `Lo nuevo en Sigma ${VERSION_APP}` }),
    h("p", { class: "sub", style: { margin: "8px 0 0" }, text: "Tus datos siguen igual y en tu dispositivo. Esto es lo que ha cambiado:" }),
    (grupos.length ? grupos : NOVEDADES_POR_VERSION.slice(0, 1)).map(([v, lista], i, todos) => [
      todos.length > 1 ? h("div", { class: "versal", style: { marginTop: i ? "26px" : "20px" }, text: `Sigma ${v}` }) : null,
      h("ul", { class: "lista-nov" + (todos.length > 1 ? " con-titulo" : "") }, lista.map(([ic, t, d]) => h("li", {}, h("span", { class: "ico" }, icono(ic)), h("span", {}, h("b", { text: t }), h("span", { class: "t2", text: d })))))]),
    h("div", { class: "pie-b" }, entendido, verPerfiles)));
  document.body.append(capa);
  setTimeout(() => entendido.focus({ preventScroll: true }), 300);
}

// ═════════════════════════ Tema ═════════════════════════

const consultaOscuro = window.matchMedia("(prefers-color-scheme: dark)");
function aplicarTema() {
  const oscuro = AJ.tema === "oscuro" || AJ.tema === "grafito" || (AJ.tema === "auto" && consultaOscuro.matches);
  const raiz = document.documentElement;
  raiz.dataset.tema = oscuro ? "oscuro" : "claro";
  delete raiz.dataset.paleta; delete raiz.dataset.metal;
  if (AJ.tema === "grafito") raiz.dataset.noir = "grafito"; else if (oscuro && AJ.noirPuro) raiz.dataset.noir = "puro"; else delete raiz.dataset.noir;
  aplicarVista();
  // El tono elegido pone sus colores en variables CSS (con el CSSOM, que la política de seguridad permite)
  const [, t] = buscarTono(AJ.tono);
  AJ.tono = t.id;
  if (AJ.acabado !== "foto" || !t.foto) AJ.acabado = "billete";
  const v = varianteTono(t, oscuro), st = raiz.style;
  st.setProperty("--acento", v.acento); st.setProperty("--acento-suave", v.suave);
  st.setProperty("--metal", t.oscuro.acento);
  st.setProperty("--metal-1", v.g[0]); st.setProperty("--metal-2", v.g[1]); st.setProperty("--metal-3", v.g[2]);
  st.setProperty("--sobre-metal", v.texto);
  st.setProperty("--tarjeta-halo", haloTexto(v.texto));
  st.setProperty("--tarjeta-fondo", fondoTono(t, AJ.acabado, oscuro));
  st.setProperty("--tarjeta-borde", v.borde ? "rgba(20, 20, 20, .10)" : "transparent");
  raiz.dataset.acabado = AJ.acabado;
  aplicarPrivado();
  // la barra del navegador toma el color de fondo del tema
  document.querySelector('meta[name="theme-color"]').setAttribute("content", getComputedStyle(raiz).getPropertyValue("--fondo").trim() || (oscuro ? "#0D0D0D" : "#F7F4EE"));
  // Icono según el tema: el de la pestaña (favicon) y el que usará el iPhone al «Añadir a pantalla de inicio»
  const ios = document.getElementById("icono-ios");
  if (ios) ios.setAttribute("href", oscuro ? "iconos/apple-touch-icon.png" : "iconos/apple-touch-icon-claro.png");
  if (AJ.tema !== "auto") {
    const fc = document.getElementById("favicon-claro"), fo = document.getElementById("favicon-oscuro");
    if (fc && fo) { fc.media = oscuro ? "not all" : "all"; fo.media = oscuro ? "all" : "not all"; }
  } else {
    const fc = document.getElementById("favicon-claro"), fo = document.getElementById("favicon-oscuro");
    if (fc && fo) { fc.media = "(prefers-color-scheme: light)"; fo.media = "(prefers-color-scheme: dark)"; }
  }
}
consultaOscuro.addEventListener("change", () => { if (AJ.tema === "auto") { aplicarTema(); render(); } });

// ═════════════════════════ PIN ═════════════════════════

// PIN de 6 a 12 cifras, o contraseña de 8 o más caracteres.
// Por qué no 4 cifras: si alguien copiara «cg.cifrado» podría probar las 10.000 combinaciones en su ordenador
// sin pasar por la app. Cada cifra más multiplica por 10 el trabajo; una contraseña larga es lo más seguro.
const nombreClave = (tipo = AJ.tipoClave) => (tipo === "contrasena" ? "contraseña" : "PIN");
function errorClave(p, tipo) {
  if (tipo === "contrasena") return p.length < 8 ? "La contraseña debe tener al menos 8 caracteres" : p.length > 128 ? "La contraseña es demasiado larga" : null;
  return /^\d{6,12}$/.test(p) ? null : "El PIN debe tener entre 6 y 12 cifras";
}
const entradaPin = (ph, tipo = AJ.tipoClave) => h("input", tipo === "contrasena"
  ? { type: "password", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: ph, maxlength: "128" }
  : { type: "password", inputmode: "numeric", pattern: "[0-9]*", maxlength: "12", autocomplete: "off", placeholder: ph, style: { letterSpacing: ".3em", textAlign: "center", fontSize: "22px" } });
// Elegir tipo y escribir la clave dos veces (para activar y para cambiar)
function camposNuevaClave(hoja) {
  let tipo = AJ.tipoClave === "contrasena" ? "contrasena" : "pin";
  const caja = h("div");
  const ayuda = h("p", { class: "sub" });
  let p1, p2;
  const pintar = () => {
    p1 = entradaPin(tipo === "pin" ? "De 6 a 12 cifras" : "8 caracteres o más", tipo); p2 = entradaPin("Repítelo", tipo);
    ayuda.textContent = tipo === "pin" ? "Cuantas más cifras, más seguro: con 8 o más es mucho más difícil de adivinar que con 6." : "Lo más seguro: por ejemplo, tres o cuatro palabras que solo tú relaciones.";
    caja.replaceChildren(campo(tipo === "pin" ? "Nuevo PIN" : "Nueva contraseña", p1), campo("Repítelo", p2), ayuda);
  };
  pintar();
  hoja.append(segmento(["PIN numérico", "Contraseña"], tipo === "pin" ? 0 : 1, (i) => { tipo = i ? "contrasena" : "pin"; pintar(); }, "Tipo de clave"), caja);
  return { leer: () => {
    const err = errorClave(p1.value, tipo);
    if (err) { aviso(err); p1.focus(); return null; }
    if (p1.value !== p2.value) { aviso("No coinciden"); p2.focus(); return null; }
    return { clave: p1.value, tipo };
  }, enfocar: () => p1.focus() };
}
async function ponerClave({ clave, tipo }) {
  salCripto = salNueva(); iterCripto = ITER;
  claveCripto = await derivarClave(clave, salCripto);
  AJ.pin = true; AJ.tipoClave = tipo; guardarAjustes();
  await guardar(); // al guardar cifrado se BORRA la copia sin cifrar (cg.datos)
  localStorage.removeItem(CLAVE_DATOS);
}
function hojaActivarPin() {
  abrirHoja("Proteger con PIN o contraseña", (hoja, cerrar) => {
    hoja.append(h("p", { class: "texto-largo" }, "Tus datos se cifrarán con la clave que elijas. ", h("b", { text: "Si la olvidas, nadie podrá recuperar los datos" }), ", así que guarda antes una copia si quieres."));
    const nc = camposNuevaClave(hoja);
    hoja.append(h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Activar", onclick: async () => {
      const r = nc.leer(); if (!r) return;
      await ponerClave(r);
      cerrar(); aviso(`${nombreClave()[0].toUpperCase() + nombreClave().slice(1)} activado: tus datos están cifrados`); render();
    } })));
    setTimeout(nc.enfocar, 250);
  }, render);
}
async function comprobarClaveActual(valor) {
  try { await descifrar(JSON.parse(localStorage.getItem(CLAVE_CIFRADO)), valor); return true; } catch { return false; }
}
function hojaDesactivarPin() {
  abrirHoja(`Quitar el ${nombreClave()}`, (hoja, cerrar) => {
    const p = entradaPin(`${nombreClave()} actual`);
    hoja.append(h("p", { class: "texto-largo", text: `Escribe tu ${nombreClave()} actual. Los datos dejarán de estar cifrados.` }), campo(`${nombreClave()} actual`, p),
      h("div", { class: "botones" }, h("button", { class: "boton peligro", text: `Quitar el ${nombreClave()}`, onclick: async () => {
        if (!(await comprobarClaveActual(p.value))) { aviso("No es correcto"); return; }
        AJ.pin = false; claveCripto = salCripto = null; guardarAjustes();
        await guardar(); localStorage.removeItem(CLAVE_CIFRADO);
        cerrar(); aviso("Cifrado quitado"); render();
      } })));
    setTimeout(() => p.focus(), 250);
  }, render);
}
function hojaCambiarPin() {
  abrirHoja(`Cambiar el ${nombreClave()}`, (hoja, cerrar) => {
    const a = entradaPin(`${nombreClave()} actual`);
    hoja.append(campo(`${nombreClave()} actual`, a));
    const nc = camposNuevaClave(hoja);
    hoja.append(h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Cambiar", onclick: async () => {
      if (!(await comprobarClaveActual(a.value))) { aviso("La clave actual no es correcta"); return; }
      const r = nc.leer(); if (!r) return;
      await ponerClave(r); // sal nueva y clave nueva
      cerrar(); aviso("Clave cambiada"); render();
    } })));
  });
}
// Intentos fallidos: se guardan en el dispositivo para que recargar la página no los reinicie.
// Los 4 primeros no tienen espera; desde el 5.º: 30 s, 1 min, 2 min, 4 min… hasta 1 hora.
const CLAVE_INTENTOS = "cg.intentos";
const leerIntentos = () => { try { return JSON.parse(localStorage.getItem(CLAVE_INTENTOS)) || { f: 0, hasta: 0 }; } catch { return { f: 0, hasta: 0 }; } };
function anotarFallo() {
  const x = leerIntentos(); x.f++;
  if (x.f >= 5) x.hasta = Date.now() + Math.min(3600, 30 * 2 ** (x.f - 5)) * 1000;
  localStorage.setItem(CLAVE_INTENTOS, JSON.stringify(x));
  return x;
}
const textoEspera = (ms) => { const sg = Math.ceil(ms / 1000); return sg < 60 ? `${sg} s` : `${Math.ceil(sg / 60)} min`; };

// La tarjeta del bloqueo: se ve del revés y, al acertar la clave, se da la vuelta
function llaveTarjeta() {
  const dorso = h("div", { class: "cara dorso-l" }, capaBillete(), h("span", { class: "l-et", text: "Tarjeta privada" }), logoSigma(52),
    h("span", { class: "l-num", text: "•••• ••••" }), h("span", { class: "l-marca", text: "SIGMA" }));
  const frente = h("div", { class: "cara tarjeta frente-l" }, capasTarjeta(), h("div", { class: "t-et", text: "Desbloqueada" }),
    h("div", { class: "t-pie" }, h("span", { text: "Tus datos, solo aquí" }), h("span", { class: "marca-t", text: "SIGMA" })));
  return h("div", { class: "llave", "aria-hidden": "true" }, h("div", { class: "giro" }, dorso, frente));
}
function mostrarBloqueo() {
  return new Promise((resolver) => {
    const b = $("#bloqueo");
    const esContrasena = AJ.tipoClave === "contrasena";
    let pin = "", ocupado = false;
    const puntos = h("div", { class: "puntos-pin", "aria-hidden": "true" });
    const msg = h("p", { text: esContrasena ? "Escribe tu contraseña" : "Introduce tu PIN", "aria-live": "polite" });
    const pintarPuntos = () => puntos.replaceChildren(...Array.from({ length: Math.max(6, pin.length) }, (_, i) => h("i", { class: i < pin.length ? "lleno" : "" })));
    let reloj = null;
    const esperar = () => {
      const x = leerIntentos(), falta = x.hasta - Date.now();
      if (falta <= 0) { msg.textContent = esContrasena ? "Escribe tu contraseña" : "Introduce tu PIN"; return false; }
      msg.textContent = `Demasiados intentos. Espera ${textoEspera(falta)}`;
      clearTimeout(reloj); reloj = setTimeout(esperar, 1000);
      return true;
    };
    const probar = async (valor) => {
      if (ocupado || !valor) return;
      if (esperar()) { pin = ""; pintarPuntos(); return; }
      ocupado = true; msg.textContent = "Comprobando…";
      try {
        const paquete = JSON.parse(localStorage.getItem(CLAVE_CIFRADO));
        const r = await descifrar(paquete, valor);
        D = L.normalizar(r.obj); claveCripto = r.clave; salCripto = r.sal; iterCripto = r.it;
        localStorage.removeItem(CLAVE_INTENTOS);
        localStorage.removeItem(CLAVE_DATOS); // por si quedara una copia sin cifrar de antes
        if (r.it < ITER) { salCripto = salNueva(); iterCripto = ITER; claveCripto = await derivarClave(valor, salCripto); await guardar(); } // venías de Oasis: se refuerza
        clearTimeout(reloj); document.removeEventListener("keydown", teclas);
        if (!sinMovimiento()) {
          msg.textContent = "Clave correcta"; llave.classList.add("girada");
          await new Promise((r) => setTimeout(r, 700)); b.classList.add("saliendo"); await new Promise((r) => setTimeout(r, 240)); b.classList.remove("saliendo");
        }
        b.hidden = true; b.replaceChildren(); resolver();
      } catch {
        const x = anotarFallo();
        if (op("borrarIntentos") && x.f >= 10) {
          for (const k of [CLAVE_CIFRADO, CLAVE_DATOS, CLAVE_INTENTOS]) localStorage.removeItem(k);
          AJ.pin = false; guardarAjustes();
          msg.textContent = "Demasiados intentos: los datos se han borrado de este dispositivo";
          setTimeout(() => location.reload(), 2500); ocupado = false; return;
        }
        if (!esperar()) msg.textContent = x.f >= 3 ? `Clave incorrecta (${x.f} intentos)` : "Clave incorrecta";
        if (op("borrarIntentos") && x.f >= 5) msg.textContent += ` · ${10 - x.f} intentos antes de borrar los datos`;
        puntos.classList.remove("error"); void puntos.offsetWidth; puntos.classList.add("error");
        pin = ""; pintarPuntos(); if (campoTexto) campoTexto.value = "";
      }
      ocupado = false;
    };
    const pulsar = (t) => { if (pin.length < 12) { pin += t; pintarPuntos(); } };
    const tecla = (t) => h("button", { type: "button", text: t, "aria-label": t, onclick: () => pulsar(t) });
    const teclado = h("div", { class: "teclado" }, ..."123456789".split("").map(tecla),
      h("button", { class: "borrar", text: "Borrar", onclick: () => { pin = pin.slice(0, -1); pintarPuntos(); } }), tecla("0"),
      h("button", { class: "borrar ok", text: "Entrar", "aria-label": "Entrar", onclick: () => probar(pin) }));
    let campoTexto = null;
    const teclas = (e) => {
      if (b.hidden) { document.removeEventListener("keydown", teclas); return; }
      if (esContrasena) return;
      if (/^\d$/.test(e.key)) pulsar(e.key); else if (e.key === "Backspace") { pin = pin.slice(0, -1); pintarPuntos(); } else if (e.key === "Enter") probar(pin);
    };
    document.addEventListener("keydown", teclas);
    const sal = saludo();
    const llave = llaveTarjeta();
    if (esContrasena) {
      campoTexto = entradaPin("Contraseña", "contrasena");
      campoTexto.addEventListener("keydown", (e) => { if (e.key === "Enter") probar(campoTexto.value); });
      b.replaceChildren(llave, h("h2", { text: sal || "Sigma" }), msg,
        h("div", { class: "entrar-clave" }, campoTexto, h("button", { class: "boton primario", text: "Entrar", onclick: () => probar(campoTexto.value) })));
      setTimeout(() => campoTexto.focus(), 200);
    } else {
      pintarPuntos();
      b.replaceChildren(llave, h("h2", { text: sal || "Sigma" }), msg, puntos, teclado);
    }
    b.hidden = false;
    esperar();
  });
}

// Bloquear: se borran de la memoria los datos, la clave y todo lo que haya en pantalla
async function bloquearAhora() {
  if (!AJ.pin || !D) return;
  await colaGuardado; // que termine de guardarse lo último
  cerrarHoja();
  document.querySelectorAll(".capa:not(#capa-hoja), .bienvenida").forEach((x) => x.remove());
  D = null; claveCripto = null;
  $("#contenido").replaceChildren(); $("#nav").replaceChildren(); limpiarInforme();
  const t = $("#toast"); t.hidden = true; t.replaceChildren();
  await mostrarBloqueo();
  render();
}

let ocultaDesde = 0;
document.addEventListener("visibilitychange", async () => {
  if (document.hidden) { ocultaDesde = Date.now(); return; }
  if (AJ.pin && D && Date.now() - ocultaDesde > 60000) await bloquearAhora();
  const fuera = Date.now() - ocultaDesde;
  if (D && L.generarFijos(D) > 0) { await guardar(); aviso("Se han anotado tus gastos fijos de hoy"); }
  render();
  if (AJ.abrirGasto && D && ocultaDesde && fuera > 60000 && $("#capa-hoja").hidden && !document.querySelector(".bienvenida")) hojaMovimiento();
});

// ═════════════════════════ Arranque ═════════════════════════

async function iniciar() {
  const usuarioPrevio = !!localStorage.getItem(CLAVE_AJUSTES); // para enseñar las novedades solo a quien ya usaba la app
  try { AJ = Object.assign(AJ, JSON.parse(localStorage.getItem(CLAVE_AJUSTES) || "{}")); } catch { /* ajustes por defecto */ }
  // Venías de Oasis: las paletas antiguas pasan a un tono metálico parecido
  if (AJ.paleta) { AJ.metal = AJ.metal && AJ.metal !== "oro" ? AJ.metal : ({ arcilla: "cobre", trigo: "laton", mono: "platino", lavanda: "rosa", bruma: "platino" })[AJ.paleta] || "oro"; delete AJ.paleta; AJ.bienvenida = true; guardarAjustes(); }
  // De Sigma 3.0: el «metal» pasa a ser un tono de la colección Metales (mismos nombres)
  if ("metal" in AJ) { AJ.tono = AJ.tono && AJ.tono !== "oro" ? AJ.tono : AJ.metal || "oro"; delete AJ.metal; guardarAjustes(); }
  const verNovedades = usuarioPrevio && AJ.versionVista !== VERSION_APP;
  definirDegradados();
  aplicarTema();
  animacionArranque(); iniciarMovimiento();
  if (AJ.pin && localStorage.getItem(CLAVE_CIFRADO)) await mostrarBloqueo();
  else {
    AJ.pin = false; localStorage.removeItem(CLAVE_INTENTOS);
    try { D = L.normalizar(JSON.parse(localStorage.getItem(CLAVE_DATOS) || "null")); }
    catch { D = L.datosNuevos(); aviso("No se pudieron leer los datos guardados"); }
  }
  const nuevos = L.generarFijos(D);
  if (nuevos > 0) { await guardar(); aviso(nuevos === 1 ? "Se ha anotado 1 gasto fijo" : `Se han anotado ${nuevos} gastos fijos`); }
  const nuevo = necesitaBienvenida();
  if (nuevo) await mostrarBienvenida();
  else if (!AJ.bienvenida) { AJ.bienvenida = true; guardarAjustes(); }
  render();
  registrarServiceWorker();
  // Al empezar un mes nuevo: cierre guiado del anterior (una sola vez; luego queda como aviso en Mes)
  const despues = () => {
    const t = L.hoy();
    const [pa, pm] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -1);
    if (new URLSearchParams(location.search).toString()) setTimeout(abrirDesdeEnlace, 300);
    else if (AJ.abrirGasto) setTimeout(() => { if (D && $("#capa-hoja").hidden) hojaMovimiento(); }, 300);
    else if (D && D.resumenVisto !== L.claveMes(pa, pm) && !D.cierres.includes(L.claveMes(pa, pm)) && L.resumenMes(D, pa, pm)) setTimeout(() => hojaCierre(pa, pm), 900);
  };
  // Tras una actualización: tarjeta con las novedades y el botón «Entendido» (a quien instala por primera vez no se le enseña)
  if (verNovedades && !nuevo) setTimeout(() => mostrarNovedades(despues), 350);
  else { if (AJ.versionVista !== VERSION_APP) { AJ.versionVista = VERSION_APP; guardarAjustes(); } despues(); }
}

function registrarServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const ofrecer = (w) => aviso("Hay una versión nueva", "Actualizar", () => w.postMessage("activar"));
    if (reg.waiting && navigator.serviceWorker.controller) ofrecer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) ofrecer(w); });
    });
  }).catch(() => {});
  let recargado = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!recargado) { recargado = true; location.reload(); } });
}

// Se arranca cuando han cargado todos los archivos (sigma4.js va después de este)
document.addEventListener("DOMContentLoaded", iniciar);
