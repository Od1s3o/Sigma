// Oasis (control de gastos) — la APLICACIÓN: pantallas, formularios y guardado.
// Funciona igual en iPhone, Android y Windows (se instala desde el navegador).
// Los cálculos están en logica.js (objeto L), que tiene sus propias pruebas.
"use strict";

// ═════════════════════════ Utilidades ═════════════════════════

const $ = (sel) => document.querySelector(sel);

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
  micro: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3",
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
// En blanco y negro, las categorías se distinguen por tonos de gris (y siempre llevan su nombre al lado)
PALETA.monoClaro = ["#000000", "#6B6B6B", "#A6A6A6", "#3D3D3D", "#888888", "#C4C4C4", "#202020", "#575757", "#959595", "#B5B5B5"];
PALETA.monoOscuro = ["#FFFFFF", "#9A9A9A", "#5E5E5E", "#D4D4D4", "#7C7C7C", "#474747", "#EDEDED", "#B0B0B0", "#6E6E6E", "#C8C8C8"];
const colorIndice = (i) => PALETA[AJ.paleta === "mono" ? (temaOscuro() ? "monoOscuro" : "monoClaro") : temaOscuro() ? "oscuro" : "claro"][i % L.NUM_COLORES];
// Paletas de color: [id, nombre, fondo, color principal] (para la muestra del selector)
const PALETAS = [
  ["salvia", "Salvia", "#F6F4EF", "#3F6B55"], ["oasis", "Oasis", "#F1F6F5", "#24786E"], ["bruma", "Bruma", "#F3F5F7", "#2F5673"],
  ["lavanda", "Lavanda", "#F6F4F8", "#5B4A86"], ["arcilla", "Arcilla", "#F7F2EC", "#A4522F"], ["trigo", "Trigo", "#F7F5EC", "#7A6420"],
  ["mono", "Blanco y negro", "#FFFFFF", "#000000"],
];
const colorCat = (c) => (D && c in D.colores ? colorIndice(D.colores[c]) : "#8C806B");
const COLOR_NIVEL = { ok: null, cerca: "var(--ocre)", pasado: "var(--terracota)" };

// ═════════════════════════ Estado ═════════════════════════

let D = null; // datos: movimientos, fijos, préstamos, metas…
let AJ = { tema: "auto", paleta: "salvia", pin: false, instalarVisto: false }; // ajustes de este dispositivo
const t0 = L.hoy();
const est = {
  pagina: "mes", sub: null, anio: t0.getFullYear(), mes: t0.getMonth() + 1, anioVista: t0.getFullYear(), buscar: "",
  filtro: { tipo: "todos", prioridad: "todas", categoria: "", semana: false },
};
const esMesActual = (a, m) => a === L.hoy().getFullYear() && m === L.hoy().getMonth() + 1;
const nombreMes = (a, m) => `${L.MESES[m - 1]} ${a}`;
const mesMin = (m) => L.MESES[m - 1].toLowerCase();

// ═════════════════════════ Guardado (con cifrado opcional) ═════════════════════════
// Sin PIN: los datos se guardan tal cual en este dispositivo.
// Con PIN: se cifran con AES-256-GCM y una clave sacada del PIN (PBKDF2, 310.000 vueltas).

const CLAVE_DATOS = "cg.datos", CLAVE_CIFRADO = "cg.cifrado", CLAVE_AJUSTES = "cg.ajustes";
let claveCripto = null, salCripto = null;
const cod = new TextEncoder(), decod = new TextDecoder();
function aB64(buf) {
  const b = new Uint8Array(buf); let r = "";
  for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(r);
}
const deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
async function derivarClave(secreto, sal) {
  const base = await crypto.subtle.importKey("raw", cod.encode(secreto), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function cifrar(obj, clave, sal) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, clave, cod.encode(JSON.stringify(obj)));
  return { v: 1, sal: aB64(sal), iv: aB64(iv), datos: aB64(ct) };
}
async function descifrar(paquete, secreto) {
  const sal = deB64(paquete.sal);
  const clave = await derivarClave(secreto, sal);
  const plano = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deB64(paquete.iv) }, clave, deB64(paquete.datos));
  return { obj: JSON.parse(decod.decode(plano)), clave, sal };
}

let colaGuardado = Promise.resolve();
function guardar() {
  const copia = JSON.parse(JSON.stringify(D));
  colaGuardado = colaGuardado.then(async () => {
    try {
      if (AJ.pin && claveCripto) {
        localStorage.setItem(CLAVE_CIFRADO, JSON.stringify(await cifrar(copia, claveCripto, salCripto)));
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
  const cerrar = () => { capa.hidden = true; capa.replaceChildren(); cerrarHojaActual = null; if (alCerrar) alCerrar(); };
  hoja.append(h("div", { class: "asa" }), h("div", { class: "cab-hoja" }, h("h2", { text: titulo }), h("button", { class: "cerrar", "aria-label": "Cerrar", onclick: cerrar }, icono("cerrar"))));
  construir(hoja, cerrar);
  capa.replaceChildren(hoja);
  capa.hidden = false;
  capa.onclick = (e) => { if (e.target === capa) cerrar(); };
  cerrarHojaActual = cerrar;
  return cerrar;
}
function cerrarHoja() { if (cerrarHojaActual) cerrarHojaActual(); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarHoja(); });

function confirmar(texto, botonSi = "Sí", peligro = true) {
  return new Promise((resolver) => {
    const capa = h("div", { class: "capa" });
    const fin = (v) => { capa.remove(); resolver(v); };
    capa.append(h("div", { class: "hoja", role: "alertdialog" }, h("div", { class: "asa" }),
      h("p", { text: texto, style: { fontSize: "17px", fontWeight: "600", margin: "8px 2px 18px", whiteSpace: "pre-line" } }),
      h("div", { class: "botones" },
        h("button", { class: "boton " + (peligro ? "peligro" : "primario"), text: botonSi, onclick: () => fin(true) }),
        h("button", { class: "boton", text: "Cancelar", onclick: () => fin(false) }))));
    capa.onclick = (e) => { if (e.target === capa) fin(false); };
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
  const cont = h("div", { class: "chips", role: "radiogroup", "aria-label": "Categoría" });
  const pintar = () => {
    cont.replaceChildren();
    for (const c of D.categorias) {
      if (sinIngresos && c === "Ingresos") continue;
      cont.append(h("button", { type: "button", role: "radio", "aria-checked": String(c === actual), class: "chip" + (c === actual ? " elegido" : ""), onclick: () => { actual = c; alElegir(c); pintar(); } },
        h("span", { class: "punto", style: { background: c === actual ? "currentColor" : colorCat(c) } }), c));
    }
    const nueva = h("button", { type: "button", class: "chip", onclick: () => {
      const input = h("input", { type: "text", placeholder: "Nombre", enterkeyhint: "done", style: { height: "38px", fontSize: "16px", width: "170px", borderRadius: "19px" } });
      const ok = () => { const n = input.value.trim(); if (n) { actual = L.asegurarCategoria(D, n); alElegir(actual); } pintar(); };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } });
      input.addEventListener("blur", ok);
      nueva.replaceWith(input); input.focus();
    } }, icono("plus"), "Nueva");
    cont.append(nueva);
  };
  pintar();
  cont.elegir = (c) => { actual = c; pintar(); };
  return cont;
}
function barra(frac, color, marca, gruesa) {
  const b = h("div", { class: "barra" + (gruesa ? " gruesa" : "") }, h("i", { style: { width: Math.min(100, Math.max(0, frac * 100)) + "%", "--c": color || "var(--acento)" } }));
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
    h("div", { class: "marca" }, h("img", { src: "iconos/icono-64.png", width: "30", height: "30", alt: "" }), "Oasis"),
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
  const subs = { prestamos: subPrestamos, categorias: subCategorias, reglas: subReglas, logros: subLogros, compartidos: subCompartidos };
  (est.sub ? subs[est.sub] : paginas[est.pagina])(c);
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
  c.append(cabeza(L.MESES[mes - 1], String(anio),
    h("div", { class: "nav-mes" },
      actual ? null : h("button", { class: "pastilla neutra", text: "Hoy", onclick: () => { const t = L.hoy(); est.anio = t.getFullYear(); est.mes = t.getMonth() + 1; render(); } }),
      h("button", { class: "flecha", "aria-label": "Mes anterior", onclick: () => cambiarMes(-1) }, icono("izq")),
      h("button", { class: "flecha", "aria-label": "Mes siguiente", onclick: () => cambiarMes(1) }, icono("der"))),
    botonMas("Añadir movimiento", () => hojaMovimiento())));

  if (!esInstalada() && !AJ.instalarVisto) c.append(tarjetaInstalar(true));

  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));

  // ── Cifra principal ──
  const heroe = h("div", { class: "bloque" });
  if (p.momento === 0 && dis) {
    const pasado = dis.restante < 0;
    heroe.append(h("div", { class: "etiqueta", text: pasado ? "Te has pasado del presupuesto" : "Te quedan para gastar" }),
      h("div", { class: "cifra" + (pasado ? " terracota" : ""), text: L.euros(Math.abs(dis.restante)) }),
      h("div", { class: "sub", text: [`de ${L.eurosRedondo(dis.presupuesto)} de presupuesto`, dis.pendientes ? `${L.euros(dis.pendientes)} en fijos y cuotas que aún llegarán` : null, `${dis.dias} ${dis.dias === 1 ? "día" : "días"} por delante`].filter(Boolean).join(" · ") }),
      h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "12px" } },
        pasado ? h("span", { class: "pastilla terracota", text: "Frena lo prescindible hasta fin de mes" }) : h("span", { class: "pastilla num", text: `≈ ${L.euros(dis.porDia)} al día para cumplirlo` }),
        dis.prescindibles != null ? h("span", { class: "pastilla neutra num", text: `Prescindible: quedan ${L.eurosRedondo(dis.prescindibles)}` }) : null,
        h("button", { class: "enlace", text: "Cambiar presupuesto", onclick: hojaPresupuesto })));
  } else if (p.momento === 0) {
    const bal = p.ingresoReal - p.gastoReal;
    heroe.append(h("div", { class: "etiqueta", text: "Balance del mes" }), h("div", { class: "cifra" + (bal < 0 ? " terracota" : ""), text: L.conSigno(bal) }),
      h("div", { class: "sub", text: "Pon un presupuesto mensual y te diré cuánto puedes gastar cada día." }),
      h("button", { class: "pastilla", style: { marginTop: "10px" }, onclick: hojaPresupuesto }, icono("plus"), "Poner presupuesto"));
  } else if (p.momento === -1) {
    heroe.append(h("div", { class: "etiqueta", text: "Gastaste en total" }), h("div", { class: "cifra", text: L.euros(p.gastoReal) }),
      h("div", { class: "sub", text: [D.presupuesto ? (p.gastoReal <= D.presupuesto ? `Dentro del presupuesto (${L.eurosRedondo(D.presupuesto)})` : `${L.euros(p.gastoReal - D.presupuesto)} por encima del presupuesto`) : null,
        p.mediaGasto ? `${p.gastoReal >= p.mediaGasto ? "+" : ""}${Math.round((p.gastoReal - p.mediaGasto) * 100 / p.mediaGasto)} % respecto a lo habitual` : null].filter(Boolean).join(" · ") }));
  } else {
    heroe.append(h("div", { class: "etiqueta", text: "Previsión de gasto" }), h("div", { class: "cifra", text: L.euros(p.gastoPrevisto) }),
      h("div", { class: "sub", text: "Según tus fijos, préstamos y lo que sueles gastar" }));
  }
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
  }
  izq.append(heroe);

  // ── Día a día ──
  izq.append(h("div", { class: "bloque" }, h("div", { class: "sub", style: { display: "flex", justifyContent: "space-between", fontWeight: "700" } },
    h("span", { text: "Gasto del día a día (sin fijos)" }), actual ? h("span", { text: `Hoy, ${L.hoy().getDate()}` }) : null), tiraDias(anio, mes)));

  // ── Cifras del mes ──
  const ahorroPrev = p.ingresos - p.gastoPrevisto;
  izq.append(h("div", { class: "bloque caja estad" },
    h("div", {}, h("span", { class: "e", text: "Ingresos" }), h("span", { class: "v verde", text: L.euros(p.ingresoReal) })),
    h("div", {}, h("span", { class: "e", text: "Gastos" }), h("span", { class: "v", text: L.euros(p.gastoReal) })),
    p.momento === -1 ? h("div", {}, h("span", { class: "e", text: "Ahorro" }), h("span", { class: "v" + (p.ingresoReal - p.gastoReal < 0 ? " terracota" : ""), text: L.conSigno(p.ingresoReal - p.gastoReal) }))
      : h("div", {}, h("span", { class: "e", text: "Ahorro previsto" }), h("span", { class: "v" + (ahorroPrev < 0 ? " terracota" : ""), text: L.conSigno(ahorroPrev) }))));

  // ── Añadir rápido ──
  const rap = h("div", { class: "rapidos" });
  if (!D.fijos.length) rap.append(h("button", { class: "chip", onclick: () => irA("fijos") }, icono("plus"), "Crear gastos fijos (alquiler, Netflix…)"));
  const clave = L.claveMes(anio, mes);
  for (const f of [...D.fijos].sort((a, b) => a.dia - b.dia)) {
    const hecho = L.hecho(f, clave);
    rap.append(h("button", { class: "chip" + (hecho ? " hecho" : ""), onclick: () => anadirRapido(f) }, hecho ? icono("check") : h("span", { class: "punto", style: { background: colorCat(f.categoria) } }),
      `${f.concepto} · ${f.tipo === "ingreso" ? "+" : ""}${L.eurosRedondo(f.importe)}`));
  }
  izq.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Añadir rápido" }), campoApuntar(), rap));
  // lo que te deben (o debes) los amigos, si hay algo pendiente
  const tc = L.totalesCompartidos(D);
  if (tc.meDeben || tc.debo) izq.append(h("button", { class: "bloque caja aviso-compartidos", onclick: () => irA("mas", "compartidos") }, icono("amigos"),
    h("span", {}, [tc.meDeben ? `Te deben ${L.euros(tc.meDeben)}` : null, tc.debo ? `debes ${L.euros(tc.debo)}` : null].filter(Boolean).join(" · ")), h("span", { class: "chev", style: { display: "flex", marginLeft: "auto" } }, icono("der"))));

  // ── En qué se va ──
  der.append(bloqueCategorias(p));

  // ── Movimientos ──
  const lista = h("div");
  const buscador = h("input", { type: "search", placeholder: "Buscar", value: est.buscar, enterkeyhint: "search", "aria-label": "Buscar movimientos" });
  buscador.addEventListener("input", () => { est.buscar = buscador.value; pintarMovimientos(lista); });
  const nf = filtrosActivos();
  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Movimientos"),
    h("div", { class: "buscador" }, h("div", { class: "campo-buscar" }, icono("buscar"), buscador),
      h("button", { class: "redondo claro", "aria-label": "Filtros", onclick: hojaFiltros }, icono("filtro"))),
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
    svg.append(s("rect", { x, y: H - alto, width: ancho, height: alto, rx: ancho / 2, fill: d === dia ? "var(--texto)" : porDia[d] ? "var(--acento)" : "var(--futuro)" }, null));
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

function filtrosActivos() {
  const f = est.filtro, r = [];
  if (f.tipo !== "todos") r.push([f.tipo === "gastos" ? "Solo gastos" : "Solo ingresos", () => (f.tipo = "todos")]);
  if (f.prioridad !== "todas") r.push([`Prioridad: ${f.prioridad}`, () => (f.prioridad = "todas")]);
  if (f.categoria) r.push([f.categoria, () => (f.categoria = "")]);
  if (f.semana) r.push(["Últimos 7 días", () => (f.semana = false)]);
  return r;
}

function pintarMovimientos(cont) {
  const q = L.normal(est.buscar);
  const f = est.filtro;
  const hace7 = L.iso(new Date(L.hoy().getFullYear(), L.hoy().getMonth(), L.hoy().getDate() - 6));
  const lista = L.movimientosMes(D, est.anio, est.mes).filter((m) =>
    (!q || L.normal(m.concepto + " " + m.categoria).includes(q)) &&
    (f.tipo === "todos" || (f.tipo === "gastos") === (m.tipo === "gasto")) &&
    (f.prioridad === "todas" || (m.tipo === "gasto" && L.prioridadDe(D, m.categoria) === f.prioridad)) &&
    (!f.categoria || m.categoria === f.categoria) && (!f.semana || m.fecha >= hace7));
  cont.replaceChildren();
  if (!lista.length) { cont.append(h("div", { class: "vacio", text: q || filtrosActivos().length ? "Nada coincide con la búsqueda o los filtros" : "No hay movimientos este mes. Toca + para añadir uno." })); return; }
  const hoyI = L.hoyISO(), ayer = L.iso(new Date(L.hoy().getFullYear(), L.hoy().getMonth(), L.hoy().getDate() - 1));
  let dia = "", ul;
  for (const m of lista) {
    if (m.fecha !== dia) {
      dia = m.fecha;
      cont.append(h("div", { class: "dia", text: dia === hoyI ? "Hoy" : dia === ayer ? "Ayer" : L.fechaLarga(dia).replace(/^./, (x) => x.toUpperCase()) }));
      ul = h("div", { class: "lista" }); cont.append(ul);
    }
    const ing = m.tipo === "ingreso";
    ul.append(h("button", { class: "item", onclick: () => { const g = m.compartido && D.compartidos.find((x) => x.id === m.compartido); if (g) hojaCompartido(g); else hojaMovimiento(m); } },
      h("span", { class: "letra", style: { background: "var(--acento-suave)", color: colorCat(m.categoria) }, text: (m.categoria[0] || "?").toUpperCase() }),
      h("span", { class: "medio" }, h("div", { class: "t1", text: m.concepto }), h("div", { class: "t2", text: m.categoria + (m.fijo ? " · fijo" : m.prestamo ? " · préstamo" : m.compartido ? " · compartido" : "") })),
      h("span", { class: "imp num" + (ing ? " verde" : ""), text: (ing ? "+" : "−") + L.euros(m.importe) })));
  }
}

function hojaFiltros() {
  abrirHoja("Filtrar movimientos", (hoja, cerrar) => {
    const f = { ...est.filtro };
    const tipos = ["todos", "gastos", "ingresos"], prios = ["todas", ...L.PRIORIDADES];
    const sel = h("select", { "aria-label": "Categoría" }, h("option", { value: "", text: "Todas las categorías" }), D.categorias.map((c) => h("option", { value: c, text: c })));
    sel.value = f.categoria;
    hoja.append(h("label", { class: "campo" }, h("span", { text: "Tipo" })), segmento(["Todos", "Gastos", "Ingresos"], tipos.indexOf(f.tipo), (i) => (f.tipo = tipos[i])),
      h("label", { class: "campo" }, h("span", { text: "Prioridad de la categoría" })), segmento(["Todas", "Esencial", "Importante", "Prescindible"], prios.indexOf(f.prioridad), (i) => (f.prioridad = prios[i])),
      campo("Categoría", sel), interruptor("Solo los últimos 7 días", f.semana, (v) => (f.semana = v)),
      h("div", { class: "botones dos" }, h("button", { class: "boton", text: "Quitar filtros", onclick: () => { est.filtro = { tipo: "todos", prioridad: "todas", categoria: "", semana: false }; cerrar(); render(); } }),
        h("button", { class: "boton primario", text: "Aplicar", onclick: () => { f.categoria = sel.value; est.filtro = f; cerrar(); render(); } })));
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

    function actualizarAviso() {
      avisoVivo.className = "aviso-vivo"; avisoVivo.textContent = "";
      if (tipo !== "gasto") return;
      const v = L.aCentimos(importe.value);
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
    // Categoría automática según tus reglas o lo que pusiste otras veces
    concepto.addEventListener("change", () => {
      if (editando) return;
      const auto = L.categorizar(D, concepto.value);
      if (auto && !categoriaTocada) { categoria = auto; cats.elegir(auto); actualizarAviso(); }
      const prev = vistos.get(concepto.value.trim().toLowerCase());
      if (prev && !importe.value) { importe.value = L.aTexto(prev.importe); actualizarAviso(); }
    });

    const guardarMov = async () => {
      const imp = leerImporte(importe, "importe"); if (imp == null) return;
      const con = concepto.value.trim(); if (!con) { aviso("Escribe un concepto"); concepto.focus(); return; }
      if (!fecha.value) { aviso("Elige una fecha"); return; }
      categoria = L.asegurarCategoria(D, categoria);
      let guardado;
      if (editando) {
        Object.assign(mov, { importe: imp, concepto: con, fecha: fecha.value, categoria, tipo });
        if (mov.prestamo) for (const pr of D.prestamos) for (const pg of pr.pagos || []) if (pg.mov === mov.id) { pg.importe = imp; pg.fecha = fecha.value; }
        guardado = mov; aviso("Cambios guardados");
      } else {
        guardado = { id: L.nuevoID(), fecha: fecha.value, concepto: con, categoria, importe: imp, tipo };
        D.movimientos.push(guardado);
        aviso(`Añadido: ${con} · ${L.euros(imp)}`);
      }
      est.anio = +fecha.value.slice(0, 4); est.mes = +fecha.value.slice(5, 7);
      await guardar(); cerrar(); render();
      avisarTopeTrasGuardar(guardado);
    };
    hoja.append(
      segmento(["Gasto", "Ingreso"], tipo === "ingreso" ? 1 : 0, (i) => {
        tipo = i ? "ingreso" : "gasto";
        if (tipo === "ingreso" && !editando) { categoria = L.asegurarCategoria(D, "Ingresos"); cats.elegir(categoria); }
        else if (tipo === "gasto" && categoria === "Ingresos") { categoria = D.categorias.find((c) => c !== "Ingresos"); cats.elegir(categoria); }
        actualizarAviso();
      }, "Tipo"),
      importe, avisoVivo, campo("Concepto", concepto), datalist, h("label", { class: "campo" }, h("span", { text: "Categoría" })), cats, campo("Fecha", fecha),
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: guardarMov }, icono("check"), editando ? "Guardar cambios" : "Añadir"),
        !editando ? h("button", { class: "boton", onclick: () => {
          const v = L.aCentimos(importe.value);
          cerrar(); hojaCompartido(null, { importe: v > 0 ? v : 0, concepto: concepto.value.trim(), categoria: categoria !== "Ingresos" ? categoria : null, fecha: fecha.value });
        } }, icono("amigos"), "Lo pagamos entre varios") : null,
        editando ? h("button", { class: "boton peligro", onclick: () => {
          cerrar();
          conDeshacer(`Borrado: ${mov.concepto}`, () => quitarMovimiento(mov.id));
        } }, icono("borrar"), "Borrar") : null));
    actualizarAviso();
    if (!editando && !(previo && previo.importe)) setTimeout(() => importe.focus(), 250);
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
        D.presupuesto ? h("button", { class: "boton peligro", text: "Quitar el presupuesto", onclick: async () => { D.presupuesto = 0; await guardar(); cerrar(); render(); } }) : null));
    setTimeout(() => input.focus(), 250);
  });
}

// ═════════════════════════ Página: FIJOS ═════════════════════════

function paginaFijos(c) {
  c.append(cabeza("Fijos", null, h("button", { class: "redondo claro", "aria-label": "Recordatorios en el calendario", onclick: hojaCalendario }, icono("campana")), botonMas("Nuevo fijo", () => hojaFijo())),
    h("p", { class: "intro", text: "Lo que se repite cada mes, en su día: alquiler, suscripciones, gimnasio, nómina… Pueden anotarse solos o con un toque." }));
  const tf = L.totalFijos(D);
  const izq = h("div"), der = h("div");
  c.append(h("div", { class: "columnas" }, izq, der));
  izq.append(h("div", { class: "bloque caja estad" },
    h("div", {}, h("span", { class: "e", text: "Gastos fijos al mes" }), h("span", { class: "v", text: L.euros(tf.gastos) })),
    h("div", {}, h("span", { class: "e", text: "Ingresos fijos al mes" }), h("span", { class: "v verde", text: L.euros(tf.ingresos) }))));

  // Línea del mes con los días de cargo
  const t = L.hoy(), total = L.diasMes(t.getFullYear(), t.getMonth() + 1), hoyD = t.getDate();
  const W = 350, paso = (W - 12) / (total - 1);
  const svg = s("svg", { viewBox: `0 0 ${W} 58`, class: "grafico", role: "img", "aria-label": "Días del mes con cargos fijos" });
  for (let d = 1; d <= total; d++) svg.append(s("line", { x1: 6 + (d - 1) * paso, x2: 6 + (d - 1) * paso, y1: 24, y2: 32, stroke: "var(--futuro)", "stroke-width": 1.5, "stroke-linecap": "round" }));
  const diasConFijo = new Map();
  for (const f of D.fijos) diasConFijo.set(Math.min(f.dia, total), f);
  for (const [d, f] of diasConFijo) svg.append(s("circle", { cx: 6 + (d - 1) * paso, cy: 28, r: 6, fill: colorCat(f.categoria) }));
  const xh = 6 + (hoyD - 1) * paso;
  svg.append(s("line", { x1: xh, x2: xh, y1: 12, y2: 42, stroke: "var(--texto)", "stroke-width": 1.5 }), s("text", { x: xh, y: 9, "text-anchor": "middle", class: "actual" }, "hoy"));
  for (const d of [1, 15, total]) svg.append(s("text", { x: 6 + (d - 1) * paso, y: 55, "text-anchor": "middle" }, String(d)));
  izq.append(h("div", { class: "bloque" }, h("div", { class: "sub", style: { fontWeight: "700" }, text: L.MESES[t.getMonth()] }), svg));

  if (!D.fijos.length) { der.append(h("div", { class: "caja vacio", text: "Aún no tienes fijos. Toca + para añadir el primero." })); return; }
  const clave = L.claveMes(t.getFullYear(), t.getMonth() + 1);
  const pend = D.fijos.filter((f) => !L.hecho(f, clave)).sort((a, b) => a.dia - b.dia);
  const hechos = D.fijos.filter((f) => L.hecho(f, clave)).sort((a, b) => a.dia - b.dia);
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
}

function hojaFijo(f) {
  const editando = !!f;
  let tipo = f ? f.tipo : "gasto", categoria = f ? f.categoria : (D.categorias.includes("Casa") ? "Casa" : D.categorias[0]), auto = f ? f.auto : true;
  abrirHoja(editando ? "Editar fijo" : "Nuevo fijo", (hoja, cerrar) => {
    const concepto = h("input", { type: "text", placeholder: "Ej.: Alquiler, Netflix, Nómina", value: f ? f.concepto : "", autocomplete: "off" });
    const importe = entradaImporte(f && f.importe);
    const dia = h("input", { type: "number", inputmode: "numeric", min: "1", max: "31", placeholder: "1", value: f ? f.dia : "" });
    const cats = selectorCategoria(categoria, (c) => (categoria = c));
    const ayuda = h("p", { class: "sub" });
    const ponerAyuda = () => (ayuda.textContent = auto ? "Cada mes, al llegar ese día, se añadirá solo a tus movimientos." : "Aparecerá en «Añadir rápido» para anotarlo con un toque cuando lo pagues.");
    ponerAyuda();
    hoja.append(
      segmento(["Gasto", "Ingreso"], tipo === "ingreso" ? 1 : 0, (i) => { tipo = i ? "ingreso" : "gasto"; if (tipo === "ingreso") { categoria = L.asegurarCategoria(D, "Ingresos"); cats.elegir(categoria); } }),
      campo("Concepto", concepto), h("div", { class: "dos" }, campo("Importe (€)", importe), campo("Día del mes", dia)),
      h("label", { class: "campo" }, h("span", { text: "Categoría" })), cats,
      interruptor("Anotarlo automáticamente", auto, (v) => { auto = v; ponerAyuda(); }), ayuda,
      h("div", { class: "botones" },
        h("button", { class: "boton primario", onclick: async () => {
          const con = concepto.value.trim(); if (!con) { aviso("Escribe un concepto"); concepto.focus(); return; }
          const imp = leerImporte(importe, "importe"); if (imp == null) return;
          const d = parseInt(dia.value, 10);
          if (!(d >= 1 && d <= 31)) { aviso("El día del mes debe ser un número del 1 al 31"); dia.focus(); return; }
          categoria = L.asegurarCategoria(D, categoria);
          const t = L.hoy(), actual = L.claveMes(t.getFullYear(), t.getMonth() + 1);
          if (editando) { Object.assign(f, { concepto: con, importe: imp, dia: d, tipo, categoria, auto }); aviso("Fijo actualizado (se aplica a partir de ahora)"); }
          else {
            const nuevo = { id: L.nuevoID(), concepto: con, categoria, importe: imp, tipo, dia: d, auto, desde: actual, hechos: [] };
            if (auto && t.getDate() >= d && !(await confirmar(`El día ${d} de este mes ya ha pasado.\n¿Anoto ya «${con}» en ${mesMin(t.getMonth() + 1)}?\n(Di que no si ya lo habías apuntado.)`, "Sí, anotarlo", false))) L.marcar(nuevo, actual);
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
      L.resumenMes(D, pa, pm) ? h("button", { class: "enlace", text: `Ver el resumen de ${mesMin(pm)}`, onclick: () => hojaResumen(pa, pm) }) : null));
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
  const bo = h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Objetivos de ahorro" }));
  if (!D.objetivos.length) bo.append(h("div", { class: "caja texto-largo" }, "¿Un viaje, un ordenador, un colchón para imprevistos? Crea un objetivo con + y la app te dirá cuánto apartar cada mes para llegar a tiempo."));
  for (const o of D.objetivos) {
    const e = L.estadoObjetivo(o);
    const linea = e.completado ? "¡Conseguido!" : e.meses === 0 ? `Fecha cumplida · faltan ${L.euros(e.falta)}`
      : e.porMes != null ? `${e.atrasado ? "Vas algo por detrás: " : ""}aparta ${L.euros(e.porMes)} al mes hasta ${mesMin(+o.fecha.slice(5))} de ${o.fecha.slice(0, 4)}` : `Faltan ${L.euros(e.falta)}`;
    bo.append(h("div", { class: "caja", style: { marginBottom: "12px" } },
      h("button", { style: { all: "unset", display: "block", width: "100%", cursor: "pointer" }, onclick: () => hojaDetalleObjetivo(o) },
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" } }, h("span", { style: { fontWeight: "800", fontSize: "17px" }, text: o.nombre }),
          h("span", { class: "num", style: { fontWeight: "700" } }, L.euros(e.ahorrado), h("span", { class: "sub", text: ` de ${L.eurosRedondo(o.meta)}` }))),
        lineaHitos(e), h("div", { class: "sub " + (e.atrasado ? "ocre" : e.completado ? "verde" : ""), style: { fontWeight: "700", marginTop: "6px" }, text: linea })),
      e.completado ? null : h("button", { class: "pastilla", style: { marginTop: "10px" }, onclick: () => hojaAportacion(o) }, icono("plus"), "Apartar dinero")));
  }
  der.append(bo);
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
  abrirHoja(editando ? "Editar objetivo" : "Nuevo objetivo", (hoja, cerrar) => {
    const nombre = h("input", { type: "text", placeholder: "Ej.: Viaje de verano", value: o ? o.nombre : "", autocomplete: "off" });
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
          D.objetivos.push({ id: L.nuevoID(), nombre: n, meta: v, fecha: fecha.value, creado: L.hoyISO(), aportaciones: ini > 0 ? [{ id: L.nuevoID(), fecha: L.hoyISO(), importe: ini }] : [] });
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
      h("div", { class: "sub", text: `de ${L.euros(o.meta)} para ${mesMin(+o.fecha.slice(5))} de ${o.fecha.slice(0, 4)}` }), lineaHitos(e),
      h("div", { style: { marginTop: "12px" } }, dato("Te falta", L.euros(e.falta)), e.porMes != null && !e.completado ? dato("Al mes, hasta la fecha", L.euros(e.porMes)) : null),
      h("h2", { class: "titulo", style: { marginTop: "18px" }, text: "Movimientos del objetivo" }));
    const lista = h("div", { class: "lista" });
    if (!(o.aportaciones || []).length) lista.append(h("div", { class: "vacio", text: "Aún no has apartado nada" }));
    for (const ap of [...o.aportaciones].reverse()) {
      lista.append(h("button", { class: "item", onclick: () => { cerrar(); conDeshacer("Movimiento del objetivo borrado", () => { o.aportaciones = o.aportaciones.filter((x) => x.id !== ap.id); }); } },
        h("span", { class: "medio" }, h("div", { class: "t1", text: L.fechaES(ap.fecha) }), h("div", { class: "t2", text: "Toca para borrarlo" })),
        h("span", { class: "imp num" + (ap.importe > 0 ? " verde" : ""), text: L.conSigno(ap.importe) })));
    }
    hoja.append(lista, h("div", { class: "botones dos", style: { marginTop: "16px" } },
      h("button", { class: "boton", onclick: () => hojaObjetivo(o) }, icono("editar"), "Editar"),
      h("button", { class: "boton peligro", onclick: () => { cerrar(); conDeshacer(`Objetivo borrado: ${o.nombre}`, () => { D.objetivos = D.objetivos.filter((x) => x.id !== o.id); }); } }, icono("borrar"), "Borrar")));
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
    ajuste("restaurar", "Abrir una copia", "Recuperarla o combinarla con estos datos", hojaAbrirCopia))));

  const modos = ["auto", "claro", "oscuro"];
  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Apariencia" }),
    segmento(["Automático", "Claro", "Oscuro"], modos.indexOf(AJ.tema), (i) => { AJ.tema = modos[i]; guardarAjustes(); aplicarTema(); render(); }, "Tema"),
    h("p", { class: "sub", style: { margin: "-4px 0 0" }, text: "«Automático» sigue el modo claro u oscuro del dispositivo." }),
    h("div", { class: "paletas", role: "radiogroup", "aria-label": "Paleta de color" }, PALETAS.map(([id, nombre, fondo, acento]) =>
      h("button", { type: "button", role: "radio", "aria-checked": String((AJ.paleta || "salvia") === id), class: "paleta-op" + ((AJ.paleta || "salvia") === id ? " elegida" : ""),
        onclick: () => { AJ.paleta = id; guardarAjustes(); aplicarTema(); render(); } },
        h("span", { class: "muestra", style: { background: `linear-gradient(135deg, ${fondo} 50%, ${acento} 50%)` } }), nombre)))));

  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Seguridad" }), h("div", { class: "caja" },
    interruptor("Bloquear con un PIN", AJ.pin, (v) => (v ? hojaActivarPin() : hojaDesactivarPin())),
    h("p", { class: "sub", style: { margin: "4px 0 0" }, text: AJ.pin ? "Tus datos están cifrados con tu PIN. La app se bloquea si la dejas más de 1 minuto." : "Pide un PIN de 6 cifras y guarda tus datos cifrados." }),
    AJ.pin ? h("button", { class: "enlace", text: "Cambiar el PIN", onclick: hojaCambiarPin }) : null)));

  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Progreso" }), h("div", { class: "caja" },
    interruptor("Mostrar logros", !!D.opciones.logros, async (v) => { D.opciones.logros = v; await guardar(); render(); }),
    h("p", { class: "sub", style: { margin: "4px 0 0" }, text: "Pequeños hitos discretos (primer mes cumpliendo, objetivo conseguido…). Desactivados por defecto." }),
    D.opciones.logros ? h("button", { class: "enlace", text: "Ver logros", onclick: () => irA("mas", "logros") }) : null)));

  der.append(tarjetaInstalar(false));

  der.append(h("div", { class: "bloque" }, h("h2", { class: "titulo", text: "Privacidad" }), h("p", { class: "texto-largo", style: { margin: 0 } },
    "Tus datos se guardan ", h("b", { text: "solo en este dispositivo" }), ". La app no tiene servidor, ni anuncios, ni estadísticas, y una regla del navegador le ",
    h("b", { text: "impide conectarse a internet" }), ": aunque quisiera, no podría enviar nada.")));
  der.append(h("div", { class: "bloque" }, h("p", { class: "sub", text: `Oasis · control de gastos · versión 2.3 · ${D.movimientos.length} movimientos · letra Manrope (licencia OFL)` })));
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
      : ["En Edge o Chrome, pulsa el icono de ", h("b", { text: "instalar" }), " de la barra de direcciones o, en el menú, ", h("b", { text: "«Instalar Oasis»" }), "."];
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
            : "se descargará el archivo «oasis-pagos.ics». Ábrelo con doble clic y se añadirá a Outlook o al Calendario de Windows."),
      h("p", { class: "sub", text: "Si más adelante cambias tus fijos, borra el calendario «Oasis · pagos del mes» o sus eventos y crea el archivo de nuevo." }),
      h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
        const r = L.calendarioICS(D, { avisar, ingresos });
        if (!r.eventos) { aviso("No hay pagos que añadir"); return; }
        const archivo = new File([r.texto], "oasis-pagos.ics", { type: "text/calendar" });
        cerrar();
        try {
          if (sis !== "ordenador" && navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], title: "Pagos de Oasis" }); aviso(`${r.eventos} recordatorios listos`); return; }
        } catch (e) { if (e.name === "AbortError") return; }
        const url = URL.createObjectURL(archivo);
        const a = h("a", { href: url, download: "oasis-pagos.ics" }); document.body.append(a); a.click(); a.remove();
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
function campoApuntar() {
  const input = h("input", { type: "text", enterkeyhint: "go", autocomplete: "off", placeholder: "Apunta: «café 3,50»", "aria-label": "Apuntar rápido: concepto e importe" });
  const enviar = () => { if (input.value.trim() && apuntarFrase(input.value)) input.value = ""; };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); enviar(); } });
  return h("div", { class: "buscador apuntar" }, h("div", { class: "campo-buscar" }, icono("micro"), input),
    h("button", { class: "redondo", "aria-label": "Apuntar", onclick: enviar }, icono("check", 2.3)));
}

// Enlaces con datos y accesos directos del icono: ?apuntar=café 3,50 · ?nuevo=gasto · ?nuevo=compartido
function abrirDesdeEnlace() {
  const q = new URLSearchParams(location.search);
  if (![...q.keys()].length) return;
  history.replaceState(null, "", location.pathname); // que no se repita al recargar
  if (q.get("apuntar")) apuntarFrase(q.get("apuntar"));
  else if (q.get("nuevo") === "gasto") hojaMovimiento();
  else if (q.get("nuevo") === "compartido") hojaCompartido();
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
    if (AJ.pin) hoja.append(h("p", { class: "pastilla", text: "Se cifrará con tu PIN" }));
    else hoja.append(campo("Protegerla con contraseña", clave), h("p", { class: "sub", text: "Si la dejas vacía, cualquiera que tenga el archivo podrá leerlo. La necesitarás para abrir la copia." }));
    hoja.append(h("div", { class: "botones" }, h("button", { class: "boton primario", onclick: async () => {
      const contenido = { app: "control-gastos", version: 2, fecha: new Date().toISOString() };
      if (AJ.pin && claveCripto) contenido.cifrado = await cifrar(D, claveCripto, salCripto);
      else if (clave.value) { const sal = crypto.getRandomValues(new Uint8Array(16)); contenido.cifrado = await cifrar(D, await derivarClave(clave.value, sal), sal); }
      else contenido.datos = D;
      const nombre = `oasis-copia-${L.hoyISO()}.json`;
      const archivo = new File([JSON.stringify(contenido)], nombre, { type: "application/json" });
      cerrar();
      try {
        if (navigator.canShare && navigator.canShare({ files: [archivo] }) && sistema() !== "ordenador") { await navigator.share({ files: [archivo], title: "Copia de Oasis" }); aviso("Copia lista"); return; }
      } catch (e) { if (e.name === "AbortError") return; }
      const url = URL.createObjectURL(archivo);
      const a = h("a", { href: url, download: nombre }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      aviso("Copia descargada: " + nombre);
    } }, icono("guardar"), "Guardar copia")));
  });
}

function hojaAbrirCopia() {
  const input = h("input", { type: "file", accept: ".json,application/json" });
  input.onchange = async () => {
    const f = input.files[0]; if (!f) return;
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

// ═════════════════════════ Tema ═════════════════════════

const consultaOscuro = window.matchMedia("(prefers-color-scheme: dark)");
function aplicarTema() {
  const oscuro = AJ.tema === "oscuro" || (AJ.tema === "auto" && consultaOscuro.matches);
  const raiz = document.documentElement;
  raiz.dataset.tema = oscuro ? "oscuro" : "claro";
  if (AJ.paleta && AJ.paleta !== "salvia") raiz.dataset.paleta = AJ.paleta; else delete raiz.dataset.paleta;
  // la barra del navegador toma el color de fondo de la paleta elegida
  document.querySelector('meta[name="theme-color"]').setAttribute("content", getComputedStyle(raiz).getPropertyValue("--fondo").trim() || (oscuro ? "#121311" : "#F6F4EF"));
}
consultaOscuro.addEventListener("change", () => { if (AJ.tema === "auto") { aplicarTema(); render(); } });

// ═════════════════════════ PIN ═════════════════════════

const pinValido = (p) => /^\d{6}$/.test(p);
const entradaPin = (ph) => h("input", { type: "password", inputmode: "numeric", pattern: "[0-9]*", maxlength: "6", autocomplete: "off", placeholder: ph, style: { letterSpacing: ".4em", textAlign: "center", fontSize: "22px" } });
function hojaActivarPin() {
  abrirHoja("Activar PIN", (hoja, cerrar) => {
    const p1 = entradaPin("6 cifras"), p2 = entradaPin("Repítelo");
    hoja.append(h("p", { class: "texto-largo" }, "Elige un PIN de 6 cifras: tus datos se cifrarán con él. ", h("b", { text: "Si lo olvidas, nadie podrá recuperar los datos" }), ", así que guarda antes una copia si quieres."),
      campo("Nuevo PIN", p1), campo("Repítelo", p2),
      h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Activar", onclick: async () => {
        if (!pinValido(p1.value)) { aviso("El PIN debe tener 6 cifras"); return; }
        if (p1.value !== p2.value) { aviso("Los PIN no coinciden"); return; }
        salCripto = crypto.getRandomValues(new Uint8Array(16));
        claveCripto = await derivarClave(p1.value, salCripto);
        AJ.pin = true; guardarAjustes(); await guardar();
        cerrar(); aviso("PIN activado: tus datos están cifrados"); render();
      } })));
    setTimeout(() => p1.focus(), 250);
  }, render);
}
function hojaDesactivarPin() {
  abrirHoja("Quitar el PIN", (hoja, cerrar) => {
    const p = entradaPin("PIN actual");
    hoja.append(h("p", { class: "texto-largo", text: "Escribe tu PIN actual. Los datos dejarán de estar cifrados." }), campo("PIN actual", p),
      h("div", { class: "botones" }, h("button", { class: "boton peligro", text: "Quitar el PIN", onclick: async () => {
        try { await descifrar(JSON.parse(localStorage.getItem(CLAVE_CIFRADO)), p.value); } catch { aviso("PIN incorrecto"); return; }
        AJ.pin = false; claveCripto = salCripto = null; guardarAjustes();
        await guardar(); localStorage.removeItem(CLAVE_CIFRADO);
        cerrar(); aviso("PIN quitado"); render();
      } })));
    setTimeout(() => p.focus(), 250);
  }, render);
}
function hojaCambiarPin() {
  abrirHoja("Cambiar el PIN", (hoja, cerrar) => {
    const a = entradaPin("PIN actual"), n1 = entradaPin("Nuevo PIN"), n2 = entradaPin("Repite el nuevo");
    hoja.append(campo("PIN actual", a), campo("Nuevo PIN", n1), campo("Repite el nuevo", n2),
      h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Cambiar", onclick: async () => {
        try { await descifrar(JSON.parse(localStorage.getItem(CLAVE_CIFRADO)), a.value); } catch { aviso("El PIN actual no es correcto"); return; }
        if (!pinValido(n1.value)) { aviso("El nuevo PIN debe tener 6 cifras"); return; }
        if (n1.value !== n2.value) { aviso("Los PIN nuevos no coinciden"); return; }
        salCripto = crypto.getRandomValues(new Uint8Array(16));
        claveCripto = await derivarClave(n1.value, salCripto);
        await guardar(); cerrar(); aviso("PIN cambiado");
      } })));
  });
}
let fallosPin = 0, esperaHasta = 0;
function mostrarBloqueo() {
  return new Promise((resolver) => {
    const b = $("#bloqueo");
    let pin = "";
    const puntos = h("div", { class: "puntos-pin", "aria-hidden": "true" });
    const msg = h("p", { text: "Introduce tu PIN", "aria-live": "polite" });
    const pintarPuntos = () => puntos.replaceChildren(...Array.from({ length: 6 }, (_, i) => h("i", { class: i < pin.length ? "lleno" : "" })));
    const probar = async () => {
      if (Date.now() < esperaHasta) { msg.textContent = `Espera ${Math.ceil((esperaHasta - Date.now()) / 1000)} s`; pin = ""; pintarPuntos(); return; }
      msg.textContent = "Comprobando…";
      try {
        const r = await descifrar(JSON.parse(localStorage.getItem(CLAVE_CIFRADO)), pin);
        D = L.normalizar(r.obj); claveCripto = r.clave; salCripto = r.sal; fallosPin = 0;
        b.hidden = true; b.replaceChildren(); resolver();
      } catch {
        fallosPin++;
        if (fallosPin >= 5) { esperaHasta = Date.now() + 30000; fallosPin = 0; }
        msg.textContent = Date.now() < esperaHasta ? "Demasiados intentos. Espera 30 s" : "PIN incorrecto";
        puntos.classList.remove("error"); void puntos.offsetWidth; puntos.classList.add("error");
        pin = ""; pintarPuntos();
      }
    };
    const pulsar = (t) => { if (pin.length < 6) { pin += t; pintarPuntos(); if (pin.length === 6) probar(); } };
    const tecla = (t) => h("button", { type: "button", text: t, "aria-label": t, onclick: () => pulsar(t) });
    const teclado = h("div", { class: "teclado" }, ..."123456789".split("").map(tecla), h("button", { class: "sin", "aria-hidden": "true", tabindex: "-1" }), tecla("0"),
      h("button", { class: "borrar", text: "Borrar", onclick: () => { pin = pin.slice(0, -1); pintarPuntos(); } }));
    const teclas = (e) => { if (b.hidden) { document.removeEventListener("keydown", teclas); return; } if (/^\d$/.test(e.key)) pulsar(e.key); else if (e.key === "Backspace") { pin = pin.slice(0, -1); pintarPuntos(); } };
    document.addEventListener("keydown", teclas);
    pintarPuntos();
    b.replaceChildren(h("img", { src: "iconos/icono-192.png", width: "72", height: "72", alt: "" }), h("h2", { text: "Oasis" }), msg, puntos, teclado);
    b.hidden = false;
  });
}

let ocultaDesde = 0;
document.addEventListener("visibilitychange", async () => {
  if (document.hidden) { ocultaDesde = Date.now(); return; }
  if (AJ.pin && D && Date.now() - ocultaDesde > 60000) {
    cerrarHoja(); D = null; claveCripto = null;
    $("#contenido").replaceChildren();
    await mostrarBloqueo();
  }
  if (D && L.generarFijos(D) > 0) { await guardar(); aviso("Se han anotado tus gastos fijos de hoy"); }
  render();
});

// ═════════════════════════ Arranque ═════════════════════════

async function iniciar() {
  try { AJ = Object.assign(AJ, JSON.parse(localStorage.getItem(CLAVE_AJUSTES) || "{}")); } catch { /* ajustes por defecto */ }
  aplicarTema();
  if (AJ.pin && localStorage.getItem(CLAVE_CIFRADO)) await mostrarBloqueo();
  else {
    AJ.pin = false;
    try { D = L.normalizar(JSON.parse(localStorage.getItem(CLAVE_DATOS) || "null")); }
    catch { D = L.datosNuevos(); aviso("No se pudieron leer los datos guardados"); }
  }
  const nuevos = L.generarFijos(D);
  if (nuevos > 0) { await guardar(); aviso(nuevos === 1 ? "Se ha anotado 1 gasto fijo" : `Se han anotado ${nuevos} gastos fijos`); }
  render();
  // Al empezar un mes nuevo: resumen del anterior
  const t = L.hoy();
  const [pa, pm] = L.sumarMeses(t.getFullYear(), t.getMonth() + 1, -1);
  if (new URLSearchParams(location.search).toString()) setTimeout(abrirDesdeEnlace, 300);
  else if (D.resumenVisto !== L.claveMes(pa, pm) && L.resumenMes(D, pa, pm)) setTimeout(() => hojaResumen(pa, pm, true), 600);
  registrarServiceWorker();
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

iniciar();
