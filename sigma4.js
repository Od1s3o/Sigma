// Sigma 4.0 — funciones nuevas: gestos en la lista, papelera, selección múltiple, gastos futuros,
// presupuesto especial y semanal, modo demostración, opciones de «Personalizar» y más.
// Se carga después de app.js y usa sus piezas (h, s, icono, abrirHoja, guardar, D, AJ, est…).

// ─────────── Opciones que el usuario elige (Más → Personalizar) ───────────
// [clave, título, explicación, grupo]
const OPCIONES = [
  ["repetido", "Aviso de gasto repetido", "Al apuntar algo igual a otro gasto del mismo día, te pregunta si ya lo habías apuntado.", "func"],
  ["metaAhorro", "Meta de ahorro del mes", "Eliges cuánto quieres ahorrar cada mes y Mes te enseña cómo vas.", "func"],
  ["comparar", "Comparar dos meses", "En Balance, elige dos meses cualesquiera y míralos lado a lado.", "func"],
  ["ordenar", "Ordenar la lista", "Ver los movimientos por fecha, por importe o por categoría.", "func"],
  ["revisar", "Marcar para revisar", "Una banderita en los movimientos que quieres repasar más tarde.", "func"],
  ["notasMes", "Notas del mes", "Un texto corto por mes («me mudé», «mes de exámenes»), visible en Mes y en Balance.", "func"],
  ["borrarIntentos", "Borrar los datos tras 10 intentos", "Si alguien falla el PIN 10 veces, se borran los datos de este dispositivo. Ten una copia de seguridad.", "func"],
  ["ruedan", "Cifras que ruedan", "Los números de la tarjeta giran como un cuentakilómetros al cambiar.", "estilo"],
  ["barraFlotante", "Barra de abajo flotante", "Una cápsula de cristal que flota sobre el contenido (móvil).", "estilo"],
  ["iconosColor", "Iconos de categoría a todo color", "El círculo se rellena con el color de la categoría.", "estilo"],
  ["cartera", "Cartera de cuentas", "Tus otras cuentas asoman detrás de la tarjeta, como en Wallet.", "estilo"],
  ["aura", "Aura del tono", "La parte de arriba de la pantalla toma un velo del color de tu tarjeta.", "estilo"],
  ["pildoras", "Acciones en píldoras", "Gasto, Ingreso, Dividir e Informe como botones anchos con texto.", "estilo"],
  ["ticket", "Detalle como ticket", "Al tocar un movimiento lo ves como un recibo; para cambiarlo, «Editar».", "estilo"],
  ["zen", "Modo Zen", "En Mes, solo la tarjeta, los botones y los movimientos.", "estilo"],
  ["fondoVivo", "Fondo vivo", "En los temas oscuros: estrellas diminutas y un resplandor de tu tono.", "estilo"],
  ["carrusel", "Carrusel de meses", "Los meses en una tira que se desliza, en vez de las flechas.", "estilo"],
  ["contraste", "Alto contraste", "Texto más oscuro y bordes marcados: se lee mejor al sol.", "estilo"],
  ["arranque", "Arranque animado", "Al abrir, la Σ se dibuja con un trazo dorado (menos de un segundo).", "estilo"],
];
const op = (k) => !!(AJ.op && AJ.op[k]);
function ponerOpcion(k, v) { AJ.op = { ...(AJ.op || {}), [k]: v }; guardarAjustes(); aplicarVista(); render(); }

// Atributos en <html> que activan los estilos opcionales (todo en CSS; aquí solo se marcan)
function aplicarVista() {
  const r = document.documentElement;
  const marca = (atr, si) => { if (si) r.setAttribute(atr, "si"); else r.removeAttribute(atr); };
  marca("data-barra-flotante", op("barraFlotante"));
  marca("data-pildoras", op("pildoras"));
  marca("data-aura", op("aura"));
  marca("data-zen", op("zen"));
  marca("data-fondo-vivo", op("fondoVivo"));
  marca("data-contraste", op("contraste"));
  marca("data-demo", !!est.demo);
  // Tamaño del texto: se amplía toda la interfaz por igual
  const z = { normal: "", grande: "1.1", muygrande: "1.22" }[AJ.texto || "normal"];
  r.style.zoom = z || "";
}

// ─────────── Que la pantalla no se amplíe ni rebote (como una app nativa) ───────────
["gesturestart", "gesturechange"].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
document.addEventListener("touchmove", (e) => { if (e.scale !== undefined && e.scale !== 1) e.preventDefault(); }, { passive: false });

// ─────────── Ocultar las cifras en el selector de apps del móvil ───────────
const esTactil = () => matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && matchMedia("(hover: none)").matches);
function tapar(si) { document.documentElement.classList.toggle("tapado", si); }
document.addEventListener("visibilitychange", () => tapar(document.hidden));
window.addEventListener("pagehide", () => tapar(true));
window.addEventListener("pageshow", () => tapar(false));
window.addEventListener("blur", () => { if (esTactil()) tapar(true); });
window.addEventListener("focus", () => tapar(false));

// ─────────── Franja bajo la hora y la batería + cabecera fija al bajar ───────────
const franja = h("div", { id: "franja-sup", "aria-hidden": "true" });
const cabFija = h("div", { id: "cabecera-fija", "aria-hidden": "true" });
document.body.append(franja, cabFija);
let observador = null;
function prepararCabeceraFija(cab, texto, valor) {
  cabFija.replaceChildren(
    h("button", { class: "flecha", tabindex: "-1", onclick: () => cambiarMes(-1) }, icono("izq")),
    h("b", { text: texto }),
    h("button", { class: "flecha", tabindex: "-1", onclick: () => cambiarMes(1) }, icono("der")),
    h("span", { class: "hueco" }), valor != null ? h("span", { class: "num cf-valor", text: L.euros(valor) }) : null);
  if (observador) observador.disconnect();
  observador = new IntersectionObserver(([e]) => cabFija.classList.toggle("visible", !e.isIntersecting && e.boundingClientRect.top < 0));
  observador.observe(cab);
}
function quitarCabeceraFija() { if (observador) observador.disconnect(); cabFija.classList.remove("visible"); }

// ─────────── Botón + flotante (móvil) ───────────
const fab = h("button", { id: "fab", "aria-label": "Apuntar un gasto", onclick: () => hojaMovimiento() }, icono("plus", 2.4));
document.body.append(fab);
function pintarFab() { fab.hidden = !D || !!est.seleccion || est.pagina === "mas"; }

// ─────────── Avatar con tu inicial ───────────
function avatar() {
  const n = (AJ.nombre || "").trim();
  return h("button", { class: "avatar", "aria-label": "Tu perfil", onclick: hojaPerfil, text: n ? n[0].toUpperCase() : "Σ" });
}

// ─────────── Carrusel de meses ───────────
function carruselMeses() {
  const c = h("div", { class: "carrusel", role: "tablist", "aria-label": "Mes" });
  for (let k = -6; k <= 3; k++) {
    const [a, m] = L.sumarMeses(est.anio, est.mes, k);
    const act = k === 0;
    c.append(h("button", { role: "tab", "aria-selected": String(act), class: act ? "act" : "", text: act ? `${L.MESES[m - 1]} ${a}` : L.MESES[m - 1].slice(0, 3) + (a !== est.anio ? ` ${String(a).slice(2)}` : ""),
      onclick: () => { est.anio = a; est.mes = m; render(); } }));
  }
  requestAnimationFrame(() => { const a = c.querySelector(".act"); if (a) c.scrollLeft = a.offsetLeft - c.clientWidth / 2 + a.offsetWidth / 2; });
  return c;
}

// ─────────── Cifras que ruedan (cuentakilómetros) ───────────
function cifraRodante(texto, anterior) {
  const cont = h("span", { class: "rodante" });
  const prev = (anterior || "").padStart(texto.length, " ");
  const columnas = [];
  [...texto].forEach((ch, i) => {
    if (!/\d/.test(ch)) { cont.append(h("span", { text: ch })); return; }
    const tira = h("span", { class: "tira" }, ..."0123456789".split("").map((d) => h("span", { text: d })));
    const ini = /\d/.test(prev[i]) ? +prev[i] : 0;
    tira.style.transform = `translateY(${-ini}em)`;
    tira.style.transitionDelay = `${i * 70}ms`;
    columnas.push([tira, +ch]);
    cont.append(h("span", { class: "col" }, tira));
  });
  requestAnimationFrame(() => requestAnimationFrame(() => columnas.forEach(([t, d]) => (t.style.transform = `translateY(${-d}em)`))));
  return cont;
}

// ─────────── Brillo que sigue al móvil ───────────
let movActivo = false;
function escucharInclinacion() {
  if (movActivo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  movActivo = true;
  let pendiente = false, gx = 0, gy = 0;
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    gx = Math.max(-1, Math.min(1, e.gamma / 30)); gy = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 30));
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      const r = document.documentElement.style;
      r.setProperty("--incl-x", gx.toFixed(3)); r.setProperty("--incl-y", gy.toFixed(3));
      document.documentElement.setAttribute("data-inclina", "si");
    });
  });
}
async function pedirMovimiento() {
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      if ((await DeviceOrientationEvent.requestPermission()) !== "granted") { aviso("Sin permiso del sensor: el brillo seguirá fijo"); return; }
    }
    AJ.brilloMov = true; guardarAjustes(); escucharInclinacion(); aviso("Inclina el móvil y mira la tarjeta"); render();
  } catch { aviso("Este dispositivo no permite usar el sensor"); }
}
// En Android y en el ordenador no hace falta permiso; en el iPhone, solo si ya lo diste (se llama al arrancar)
const necesitaPermisoMov = () => typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";
function iniciarMovimiento() { if (!necesitaPermisoMov() || AJ.brilloMov) escucharInclinacion(); }

// ─────────── Cartera de cuentas (detrás de la tarjeta) ───────────
const TONOS_CARTERA = ["abisal", "alga", "coral", "medusa", "laguna", "marte", "galaxia", "miel"];
function cartera(tarjeta) {
  const hoyI = L.hoyISO();
  const cuentas = D.cuentas.map((c, i) => {
    const [, t] = buscarTono(TONOS_CARTERA[i % TONOS_CARTERA.length]);
    return { c, t, saldo: L.saldoCuenta(D, c.id, hoyI) };
  });
  const abierta = !!est.carteraAbierta;
  const w = h("div", { class: "cartera" + (abierta ? " abierta" : "") });
  for (const { c, t, saldo } of cuentas) {
    const v = varianteTono(t);
    const e = h("button", { class: "c-otra", "aria-label": `${c.nombre}: ${L.euros(saldo)}`, onclick: () => { if (abierta) irA("mas", "cuentas"); else { est.carteraAbierta = true; render(); } } },
      h("span", { class: "ce", text: c.nombre }), h("span", { class: "cv num", text: L.euros(saldo) }));
    e.style.background = degradadoTono(v); e.style.color = v.texto;
    w.append(e);
  }
  w.append(tarjeta);
  if (abierta) w.append(h("button", { class: "enlace", style: { marginTop: "8px" }, text: "Recoger la cartera", onclick: () => { est.carteraAbierta = false; render(); } }));
  return w;
}

// ─────────── Meta de ahorro del mes ───────────
function bloqueMetaAhorro(p) {
  const meta = D.opciones.metaAhorro || 0;
  if (!meta) return h("button", { class: "nota-aviso", onclick: hojaMetaAhorro }, icono("metas"), h("span", {}, h("b", { text: "Ponte una meta de ahorro para este mes" }), h("span", { class: "t2", text: "Sigma te dirá si vas camino de conseguirla" })));
  const ahorro = p.momento === -1 ? p.ingresoReal - p.gastoReal : p.ingresos - p.gastoPrevisto;
  const frac = Math.max(0, ahorro) / meta;
  const texto = p.momento === -1 ? (ahorro >= meta ? `Conseguida: ahorraste ${L.euros(ahorro)}` : `Ahorraste ${L.euros(Math.max(0, ahorro))} de ${L.euros(meta)}`)
    : ahorro >= meta ? `Vas camino de ahorrar ${L.euros(ahorro)}: ¡la superas!` : `Vas camino de ahorrar ${L.euros(Math.max(0, ahorro))} de ${L.euros(meta)}`;
  return h("button", { class: "caja meta-mes", onclick: hojaMetaAhorro },
    h("div", { class: "mm-cab" }, h("span", { class: "versal", text: "Meta de ahorro del mes" }), h("b", { class: "num", text: L.euros(meta) })),
    barra(Math.min(1, frac), frac >= 1 ? "var(--positivo)" : "var(--acento)", null, true), h("div", { class: "sub", text: texto }));
}
function hojaMetaAhorro() {
  abrirHoja("Meta de ahorro del mes", (hoja, cerrar) => {
    const input = entradaImporte(D.opciones.metaAhorro, true, "Sin meta");
    hoja.append(h("p", { class: "texto-largo", text: "Lo que quieres ahorrar cada mes (ingresos menos gastos). Sigma lo compara con lo que llevas y lo que te falta por gastar." }), input,
      h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Guardar", onclick: async () => {
        const v = input.value.trim() ? L.aCentimos(input.value) : 0;
        if (v == null || v < 0) { aviso("Importe no válido"); return; }
        D.opciones.metaAhorro = v; await guardar(); cerrar(); render();
      } })));
  });
}

// ─────────── Gastos futuros puntuales ───────────
function bloqueFuturos() {
  const pend = D.futuros.filter((f) => !f.pagado).sort((a, b) => a.mes.localeCompare(b.mes));
  const b = h("div", { class: "bloque" }, h("h2", { class: "titulo" }, "Gastos futuros", h("button", { class: "der enlace", text: "Añadir", onclick: () => hojaFuturo() })));
  if (!pend.length) b.append(h("div", { class: "caja" }, h("p", { class: "sub", style: { margin: 0 }, text: "Lo que llegará una sola vez: la matrícula de febrero, el seguro de junio… Cuando llegue ese mes, ya contará en lo que te queda." }),
    h("button", { class: "pastilla", style: { marginTop: "10px" }, onclick: () => hojaFuturo() }, icono("plus"), "Añadir un gasto futuro")));
  else b.append(h("div", { class: "lista caja", style: { padding: "2px 14px" } }, pend.map((f) => {
    const [a, m] = f.mes.split("-").map(Number);
    return h("button", { class: "item", onclick: () => hojaFuturo(f) }, insigniaCat(f.categoria),
      h("span", { class: "medio" }, h("div", { class: "t1", text: f.concepto }), h("div", { class: "t2", text: `${L.MESES[m - 1]} de ${a} · ${f.categoria}` })),
      importeEl("−" + L.euros(f.importe)));
  })));
  return b;
}
function hojaFuturo(f) {
  const editando = !!f;
  let categoria = f ? f.categoria : D.categorias.find((c) => c !== "Ingresos");
  abrirHoja(editando ? "Gasto futuro" : "Nuevo gasto futuro", (hoja, cerrar) => {
    const importe = entradaImporte(f && f.importe, true);
    const concepto = h("input", { type: "text", value: f ? f.concepto : "", placeholder: "Ej.: matrícula, seguro del coche", autocomplete: "off" });
    const [na, nm] = L.sumarMeses(L.hoy().getFullYear(), L.hoy().getMonth() + 1, 1);
    const mes = h("input", { type: "month", value: f ? f.mes : L.claveMes(na, nm) });
    const cats = selectorCategoria(categoria, (c) => (categoria = c), { sinIngresos: true });
    hoja.append(h("p", { class: "sub", style: { margin: "0 0 10px" }, text: "Llega una sola vez. Ese mes contará como pendiente en lo que te queda, igual que un fijo." }),
      importe, campo("Concepto", concepto), campo("Mes en que llega", mes), h("label", { class: "campo" }, h("span", { text: "Categoría" })), cats,
      h("div", { class: "botones" },
        h("button", { class: "boton primario", text: editando ? "Guardar" : "Añadir", onclick: async () => {
          const v = leerImporte(importe, "importe"); if (v == null) return;
          if (!concepto.value.trim()) { aviso("Escribe un concepto"); return; }
          if (!/^\d{4}-\d{2}$/.test(mes.value)) { aviso("Elige el mes"); return; }
          const datos = { concepto: concepto.value.trim(), importe: v, mes: mes.value, categoria: L.asegurarCategoria(D, categoria) };
          if (editando) Object.assign(f, datos); else D.futuros.push({ id: L.nuevoID(), pagado: null, ...datos });
          await guardar(); cerrar(); render(); aviso(editando ? "Guardado" : `Apuntado para ${L.MESES[+mes.value.slice(5) - 1].toLowerCase()}`);
        } }),
        editando ? h("button", { class: "boton", text: "Ya lo he pagado", onclick: async () => { cerrar(); await pagarFuturoUI(f); } }) : null,
        editando ? h("button", { class: "boton peligro", text: "Borrar", onclick: () => { cerrar(); conDeshacer("Gasto futuro borrado", () => { D.futuros = D.futuros.filter((x) => x.id !== f.id); }); } }) : null));
  });
}
async function pagarFuturoUI(f) {
  if (!(await confirmar(`¿Apuntar «${f.concepto}» (${L.euros(f.importe)}) como pagado hoy?`, "Sí, apuntarlo", false))) return;
  L.pagarFuturo(D, f, L.hoyISO());
  await guardar(); render(); aviso(`Apuntado: ${f.concepto} · ${L.euros(f.importe)}`);
}
// Avisos en Mes: gastos futuros de este mes (o que se quedaron sin pagar)
function notasFuturos() {
  const t = L.hoy(), clave = L.claveMes(t.getFullYear(), t.getMonth() + 1);
  return D.futuros.filter((f) => !f.pagado && f.mes <= clave).map((f) => h("button", { class: "nota-aviso", onclick: () => pagarFuturoUI(f) }, icono("mes"),
    h("span", {}, h("b", { text: f.mes === clave ? `Este mes llega: ${f.concepto} · ${L.euros(f.importe)}` : `Pendiente desde ${mesMin(+f.mes.slice(5))}: ${f.concepto}` }),
      h("span", { class: "t2", text: "Ya cuenta en lo que te queda. Toca cuando lo pagues." }))));
}

// ─────────── Papelera (30 días) ───────────
function aPapelera(ids) {
  const set = new Set(ids);
  for (const m of D.movimientos) if (set.has(m.id)) D.papelera.push({ mov: JSON.parse(JSON.stringify(m)), borrado: Date.now() });
  for (const id of ids) quitarMovimiento(id);
}
function borrarMovimientos(ids, texto) {
  conDeshacer(texto || (ids.length === 1 ? "Movido a la papelera" : `${ids.length} movimientos a la papelera`), () => aPapelera(ids));
}
function hojaPapelera() {
  abrirHoja("Papelera", (hoja, cerrar) => {
    const cuerpo = h("div"); hoja.append(cuerpo);
    const pintar = () => {
      const lista = [...D.papelera].sort((a, b) => b.borrado - a.borrado);
      cuerpo.replaceChildren(h("p", { class: "sub", style: { margin: "0 0 10px" }, text: "Lo que borras se guarda aquí 30 días. Después se borra para siempre." }));
      if (!lista.length) { cuerpo.append(estadoVacio("sigma", "La papelera está vacía", "")); return; }
      cuerpo.append(h("div", { class: "lista" }, lista.map((x) => {
        const m = x.mov, dias = 30 - Math.floor((Date.now() - x.borrado) / 86400000);
        return h("div", { class: "item" }, insigniaCat(m.categoria),
          h("span", { class: "medio" }, h("div", { class: "t1", text: m.concepto }), h("div", { class: "t2", text: `${L.fechaES(m.fecha)} · ${dias} ${dias === 1 ? "día" : "días"} más` })),
          h("button", { class: "pastilla", text: "Recuperar", onclick: async () => {
            D.papelera = D.papelera.filter((y) => y !== x);
            if (!D.movimientos.some((y) => y.id === m.id)) D.movimientos.push(m);
            await guardar(); pintar(); render(); aviso(`Recuperado: ${m.concepto}`);
          } }));
      })), h("div", { class: "botones" }, h("button", { class: "boton peligro", text: "Vaciar la papelera", onclick: async () => {
        if (!(await confirmar("¿Vaciar la papelera? Lo que hay dentro se borrará para siempre.", "Vaciar"))) return;
        D.papelera = []; await guardar(); pintar(); render();
      } })));
    };
    pintar();
  });
}

// ─────────── Deslizar un movimiento: ← borrar · → repetir ───────────
function repetirMovimiento(m) {
  const nuevo = { id: L.nuevoID(), fecha: L.hoyISO(), concepto: m.concepto, categoria: m.categoria, importe: m.importe, tipo: m.tipo };
  for (const k of ["cuenta", "nota", "noCuenta", "devolucion"]) if (m[k]) nuevo[k] = m[k];
  conDeshacer(`Repetido hoy: ${m.concepto} · ${L.euros(m.importe)}`, () => D.movimientos.push(nuevo));
}
function deslizable(boton, m) {
  const env = h("div", { class: "desliza" }, h("div", { class: "tras t-izq" }, icono("borrar"), "Borrar"), h("div", { class: "tras t-der" }, icono("repetir"), "Repetir"), boton);
  let x0 = 0, y0 = 0, dx = 0, activo = false, decidido = false, largo = null;
  const fin = () => { clearTimeout(largo); largo = null; };
  env.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; activo = !est.seleccion; decidido = false;
    boton.style.transition = "none";
    // mantener pulsado: empieza la selección múltiple
    largo = setTimeout(() => { largo = null; activo = false; empezarSeleccion(m.id); if (navigator.vibrate) navigator.vibrate(12); }, 520);
  }, { passive: true });
  env.addEventListener("touchmove", (e) => {
    const t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
    if (Math.abs(ddx) > 8 || Math.abs(ddy) > 8) fin();
    if (!activo) return;
    if (!decidido) {
      if (Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return;
      decidido = true;
      if (Math.abs(ddy) > Math.abs(ddx)) { activo = false; return; }
    }
    e.preventDefault();
    dx = ddx;
    boton.style.transform = `translateX(${dx}px)`;
    env.dataset.lado = dx < 0 ? "izq" : "der";
    env.classList.toggle("listo", Math.abs(dx) > 100);
  }, { passive: false });
  env.addEventListener("touchend", () => {
    fin();
    if (!activo || !decidido) { activo = false; return; }
    activo = false;
    boton.style.transition = "";
    if (Math.abs(dx) > 100 && !AJ.pistaGestos) { AJ.pistaGestos = true; guardarAjustes(); }
    if (dx < -100) {
      boton.style.transform = "translateX(-110%)";
      boton.dataset.sinClick = "1";
      setTimeout(() => borrarMovimientos([m.id], `Borrado: ${m.concepto}`), 180);
    } else {
      boton.style.transform = "";
      env.classList.remove("listo");
      setTimeout(() => delete env.dataset.lado, 220); // al volver a su sitio, la fila recupera su fondo transparente (4.1)
      if (dx > 100) { boton.dataset.sinClick = "1"; repetirMovimiento(m); }
    }
    setTimeout(() => delete boton.dataset.sinClick, 400);
  });
  env.addEventListener("touchcancel", () => { fin(); activo = false; boton.style.transition = ""; boton.style.transform = ""; delete env.dataset.lado; env.classList.remove("listo"); });
  env.addEventListener("contextmenu", (e) => { if (esTactil()) return; e.preventDefault(); empezarSeleccion(m.id); });
  return env;
}

// ─────────── Selección múltiple ───────────
const barraSel = h("div", { id: "barra-seleccion", hidden: true });
document.body.append(barraSel);
function empezarSeleccion(id) { est.seleccion = new Set(id ? [id] : []); render(); }
function terminarSeleccion() { est.seleccion = null; barraSel.hidden = true; render(); }
function alternarSeleccion(id) {
  const s = est.seleccion; if (s.has(id)) s.delete(id); else s.add(id);
  render();
}
function pintarBarraSeleccion() {
  const s = est.seleccion;
  barraSel.hidden = !s || est.pagina !== "mes";
  if (barraSel.hidden) return;
  const ids = [...s], n = ids.length, movs = D.movimientos.filter((m) => s.has(m.id));
  barraSel.replaceChildren(
    h("div", { class: "bs-cab" }, h("b", { text: n === 1 ? "1 seleccionado" : `${n} seleccionados` }), h("span", { class: "hueco" }),
      h("button", { class: "enlace", text: "Cancelar", onclick: terminarSeleccion })),
    h("div", { class: "bs-acciones" },
      h("button", { disabled: !n, onclick: () => hojaCategoriaVarios(ids) }, icono("etiqueta"), "Categoría"),
      h("button", { disabled: !n, onclick: async () => { const todos = movs.every((m) => m.noCuenta); for (const m of movs) { if (todos) delete m.noCuenta; else m.noCuenta = true; } await guardar(); terminarSeleccion(); aviso(todos ? "Vuelven a contar en el presupuesto" : "Ya no cuentan en el presupuesto"); } }, icono("ojo"), "No contar"),
      op("revisar") ? h("button", { disabled: !n, onclick: async () => { const todos = movs.every((m) => m.revisar); for (const m of movs) { if (todos) delete m.revisar; else m.revisar = true; } await guardar(); terminarSeleccion(); } }, icono("bandera"), "Revisar") : null,
      h("button", { class: "peligro", disabled: !n, onclick: () => { const x = ids; est.seleccion = null; barraSel.hidden = true; borrarMovimientos(x); } }, icono("borrar"), "Borrar")));
}
function hojaCategoriaVarios(ids) {
  let cat = null;
  abrirHoja(`Categoría de ${ids.length} ${ids.length === 1 ? "movimiento" : "movimientos"}`, (hoja, cerrar) => {
    hoja.append(selectorCategoria(null, (c) => (cat = c)), h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Cambiar", onclick: async () => {
      if (!cat) { aviso("Elige una categoría"); return; }
      cat = L.asegurarCategoria(D, cat);
      for (const m of D.movimientos) if (ids.includes(m.id)) m.categoria = cat;
      await guardar(); cerrar(); terminarSeleccion(); aviso(`Ahora son de ${cat}`);
    } })));
  });
}

// ─────────── Detalle como ticket ───────────
function hojaTicket(m) {
  abrirHoja("Movimiento", (hoja, cerrar) => {
    const ing = m.tipo === "ingreso";
    const cuenta = D.cuentas.length > 1 ? (D.cuentas.find((x) => x.id === L.cuentaDe(D, m)) || {}).nombre : null;
    const fila = (k, v) => (v ? h("div", { class: "tk-fila" }, h("span", { text: k }), h("span", { text: v })) : null);
    hoja.append(h("div", { class: "ticket" },
      h("div", { class: "tk-cab" }, h("b", { text: "Σ" }), h("span", { text: "SIGMA" })),
      h("div", { class: "tk-tit" }, insigniaCat(m.categoria), h("h3", { text: m.concepto }), h("p", { text: L.fechaLarga(m.fecha).replace(/^./, (x) => x.toUpperCase()) + ` de ${m.fecha.slice(0, 4)}` })),
      h("hr"),
      fila("Tipo", ing ? (m.devolucion ? "Devolución" : "Ingreso") : "Gasto"), fila("Categoría", m.categoria), fila("Cuenta", cuenta),
      fila("Etiquetas", L.etiquetasDe(m).map((e) => "#" + e).join(" ")), fila("Nota", m.nota),
      fila("Presupuesto", m.noCuenta ? "No cuenta" : null), fila("Origen", m.fijo ? "Fijo" : m.prestamo ? "Préstamo" : m.compartido ? "Compartido" : m.futuro ? "Gasto futuro" : null),
      h("hr"),
      h("div", { class: "tk-total" }, h("span", { text: "TOTAL" }), h("b", { class: "num", text: (ing ? "+" : "") + L.euros(m.importe) })),
      h("div", { class: "tk-codigo", "aria-hidden": "true" }), h("div", { class: "tk-num", text: m.id.toUpperCase().slice(-10).replace(/(.{4})(?=.)/g, "$1 · ") }),
      h("div", { class: "tk-botones" + (puedeHacerseFijo(m) ? " cuatro" : "") },
        h("button", { text: "Editar", onclick: () => { cerrar(); const g = m.compartido && D.compartidos.find((x) => x.id === m.compartido); if (g) hojaCompartido(g); else hojaMovimiento(m); } }),
        h("button", { text: "Repetir", onclick: () => { cerrar(); repetirMovimiento(m); } }),
        puedeHacerseFijo(m) ? h("button", { text: "Hacer fijo", "aria-label": "Hacer fijo o recurrente", onclick: () => { cerrar(); hacerFijo(m); } }) : null,
        h("button", { class: "rojo", text: "Borrar", onclick: () => { cerrar(); borrarMovimientos([m.id], `Borrado: ${m.concepto}`); } }))));
  });
}
// 4.1 · «Hacer fijo / recurrente»: convierte un gasto que ya apuntaste (p. ej., una suscripción) en un fijo, sin teclearlo otra vez
const puedeHacerseFijo = (m) => !m.fijo && !m.prestamo && !m.compartido && !m.futuro && !m.devolucion;
function hacerFijo(m) {
  const ya = D.fijos.find((f) => L.normal(f.concepto) === L.normal(m.concepto) && f.tipo === m.tipo);
  if (ya) { aviso(`«${ya.concepto}» ya está en Fijos`); hojaFijo(ya); return; }
  hojaFijo(null, { concepto: m.concepto, importe: m.importe, categoria: m.categoria, tipo: m.tipo, dia: +m.fecha.slice(8, 10), origen: m });
}
function abrirMovimiento(m) {
  if (est.seleccion) { alternarSeleccion(m.id); return; }
  if (op("ticket")) { hojaTicket(m); return; }
  const g = m.compartido && D.compartidos.find((x) => x.id === m.compartido);
  if (g) hojaCompartido(g); else hojaMovimiento(m);
}

// ─────────── Notas del mes ───────────
function bloqueNotaMes(a, m) {
  const clave = L.claveMes(a, m), nota = D.notasMes[clave];
  return h("button", { class: "caja nota-mes", onclick: () => hojaNotaMes(a, m) },
    h("span", { class: "versal", text: `Nota de ${mesMin(m)}` }), h("span", { class: nota ? "nm-texto" : "nm-vacia", text: nota || "Añade una nota a este mes: qué pasó, por qué fue distinto…" }));
}
function hojaNotaMes(a, m) {
  const clave = L.claveMes(a, m);
  abrirHoja(`Nota de ${mesMin(m)} de ${a}`, (hoja, cerrar) => {
    const t = h("textarea", { rows: "4", maxlength: "280", placeholder: "Ej.: me mudé de piso · mes de exámenes · regalos de Navidad", value: D.notasMes[clave] || "" });
    hoja.append(t, h("div", { class: "botones" }, h("button", { class: "boton primario", text: "Guardar", onclick: async () => {
      const v = t.value.trim(); if (v) D.notasMes[clave] = v; else delete D.notasMes[clave];
      await guardar(); cerrar(); render();
    } })));
    setTimeout(() => t.focus(), 250);
  });
}
function bloqueNotasAnio(a) {
  const notas = Object.entries(D.notasMes).filter(([k]) => k.startsWith(a + "-")).sort();
  if (!notas.length) return null;
  return h("div", { class: "bloque" }, h("h2", { class: "titulo", text: `Notas de ${a}` }), h("div", { class: "caja", style: { padding: "4px 16px" } },
    notas.map(([k, v]) => h("button", { class: "dato nota-fila", onclick: () => hojaNotaMes(+k.slice(0, 4), +k.slice(5)) }, h("span", { class: "versal", text: L.MESES[+k.slice(5) - 1] }), h("span", { text: v })))));
}

// ─────────── Comparar dos meses ───────────
function hojaComparar() {
  const t = L.hoy();
  let [a1, m1] = [t.getFullYear(), t.getMonth() + 1], [a2, m2] = L.sumarMeses(a1, m1, -1);
  const meses = [];
  const anios = L.aniosConDatos(D);
  for (const a of anios.length ? anios : [a1]) for (let m = 1; m <= 12; m++) if (L.claveMes(a, m) <= L.claveMes(a1, m1)) meses.push([a, m]);
  meses.reverse();
  abrirHoja("Comparar dos meses", (hoja) => {
    const sel = (a, m) => { const s = h("select", {}, meses.map(([x, y]) => h("option", { value: `${x}-${y}`, text: `${L.MESES[y - 1]} ${x}` }))); s.value = `${a}-${m}`; return s; };
    const s1 = sel(a1, m1), s2 = sel(a2, m2), res = h("div");
    const pintar = () => {
      [a1, m1] = s1.value.split("-").map(Number); [a2, m2] = s2.value.split("-").map(Number);
      const c = L.compararMeses(D, a1, m1, a2, m2);
      const n1 = `${L.MESES[m1 - 1].slice(0, 3)} ${String(a1).slice(2)}`, n2 = `${L.MESES[m2 - 1].slice(0, 3)} ${String(a2).slice(2)}`;
      const fila = (k, x, y, invertir) => h("div", { class: "cmp-fila" }, h("span", { text: k }), h("span", { class: "num", text: L.euros(x) }), h("span", { class: "num", text: L.euros(y) }),
        h("span", { class: "num " + ((invertir ? y - x : x - y) > 0 ? "terracota" : (invertir ? y - x : x - y) < 0 ? "verde" : ""), text: (x - y > 0 ? "+" : x - y < 0 ? "−" : "") + L.euros(Math.abs(x - y)) }));
      res.replaceChildren(
        h("div", { class: "frase-comp", style: { margin: "14px 0 6px" } }, c.dif === 0 ? "Gastaste lo mismo" : `En ${L.MESES[m1 - 1].toLowerCase()} gastaste ${L.euros(Math.abs(c.dif))} ${c.dif > 0 ? "más" : "menos"}`,
          c.pct != null && c.dif ? h("span", { class: c.dif > 0 ? "terracota" : "verde", text: ` (${c.dif > 0 ? "+" : "−"}${Math.abs(c.pct)} %)` }) : null),
        h("div", { class: "cmp-tabla caja" },
          h("div", { class: "cmp-fila cab" }, h("span"), h("span", { text: n1 }), h("span", { text: n2 }), h("span", { text: "Dif." })),
          fila("Gastos", c.a.gastos, c.b.gastos), fila("Ingresos", c.a.ingresos, c.b.ingresos, true), fila("Ahorro", c.a.ingresos - c.a.gastos, c.b.ingresos - c.b.gastos, true),
          c.cats.slice(0, 8).map((x) => fila(x.categoria, x.a, x.b))));
    };
    s1.addEventListener("change", pintar); s2.addEventListener("change", pintar);
    hoja.append(h("div", { class: "dos-campos" }, s1, s2), res);
    pintar();
  });
}

// ─────────── Celebración al cerrar un mes por debajo de lo previsto ───────────
function celebrarCierre(a, m) {
  const clave = L.claveMes(a, m), pres = L.presupuestoDe(D, a, m), r = L.resumenMes(D, a, m);
  if (!(pres > 0) || !r || r.gastos >= pres || D.celebrados.includes(clave)) return Promise.resolve();
  return new Promise((listo) => {
    const rayos = Array.from({ length: 16 }, (_, i) => {
      const ang = (i * Math.PI) / 8, r1 = 70, r2 = i % 2 ? 92 : 84;
      return s("line", { x1: 100 + r1 * Math.cos(ang), y1: 100 + r1 * Math.sin(ang), x2: 100 + r2 * Math.cos(ang), y2: 100 + r2 * Math.sin(ang), class: "rayo" });
    });
    const dib = s("svg", { viewBox: "0 0 200 200", class: "celebra-dibujo", "aria-hidden": "true" });
    const defs = s("defs"), lg = s("linearGradient", { id: "cel-oro", x1: 0, y1: 0, x2: 1, y2: 1 });
    lg.append(s("stop", { offset: 0, "stop-color": "#FFF0C8" }), s("stop", { offset: 0.5, "stop-color": "#E8C27A" }), s("stop", { offset: 1, "stop-color": "#A8781E" }));
    defs.append(lg);
    dib.append(defs, ...rayos, s("circle", { cx: 100, cy: 100, r: 58, fill: "#141414", stroke: "url(#cel-oro)", "stroke-width": 2 }),
      s("polyline", { points: "125,72 79,72 105,100 79,128 125,128", fill: "none", stroke: "url(#cel-oro)", "stroke-width": 11, "stroke-linejoin": "miter" }));
    const capa = h("div", { class: "celebra", role: "dialog", "aria-label": "Mes cerrado" }, dib,
      h("h3", { text: `¡${L.MESES[m - 1]} cerrado!` }),
      h("p", { text: `Has gastado ${L.euros(pres - r.gastos)} menos de lo previsto.` + (D.objetivos.length ? " Ahora puedes repartirlo entre tus metas." : "") }),
      h("button", { class: "boton", text: "Genial", onclick: async () => { D.celebrados.push(clave); await guardar(); capa.classList.add("saliendo"); setTimeout(() => { capa.remove(); listo(); }, sinMovimiento() ? 0 : 250); } }));
    document.body.append(capa);
  });
}

// ─────────── Modo demostración ───────────
async function entrarDemo() {
  if (!(await confirmar("Modo demostración: la app se llena de datos inventados para enseñarla. Tus datos no se tocan y nada de lo que hagas se guardará.", "Empezar", false))) return;
  est.demo = { D, anio: est.anio, mes: est.mes };
  D = L.datosDemo();
  const t = L.hoy(); est.anio = t.getFullYear(); est.mes = t.getMonth() + 1;
  pintarBandaDemo(); aplicarVista(); irA("mes");
}
function salirDemo() {
  if (!est.demo) return;
  D = est.demo.D; est.anio = est.demo.anio; est.mes = est.demo.mes; est.demo = null;
  pintarBandaDemo(); aplicarVista(); irA("mes"); aviso("Has vuelto a tus datos");
}
const bandaDemo = h("div", { id: "banda-demo", hidden: true });
document.body.append(bandaDemo);
function pintarBandaDemo() {
  bandaDemo.hidden = !est.demo;
  bandaDemo.replaceChildren(h("span", { text: "Modo demostración · datos inventados" }), h("button", { text: "Salir", onclick: salirDemo }));
}

// ─────────── Arranque animado ───────────
function animacionArranque() {
  if (!op("arranque") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const e = s("svg", { viewBox: "0 0 1024 1024", "aria-hidden": "true" });
  e.append(s("polyline", { points: "682,321 353,321 539,512 353,703 682,703", class: "traza", pathLength: 1 }));
  const capa = h("div", { id: "arranque" }, e, h("span", { text: "SIGMA" }));
  document.body.append(capa);
  setTimeout(() => capa.classList.add("fuera"), 1050);
  setTimeout(() => capa.remove(), 1400);
}

// ─────────── Separadores de semana ───────────
const lunesDe = (iso) => { const d = new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
function etiquetaSemana(lunes) {
  const dom = new Date(lunes); dom.setDate(dom.getDate() + 6);
  const hoyL = lunesDe(L.hoyISO());
  const mc = (d) => L.MESES[d.getMonth()].slice(0, 3).toLowerCase();
  if (+lunes === +hoyL) return `Esta semana · ${lunes.getDate()}–${dom.getDate()} ${mc(dom)}`;
  return lunes.getMonth() === dom.getMonth() ? `Semana del ${lunes.getDate()} al ${dom.getDate()} ${mc(dom)}` : `Semana del ${lunes.getDate()} ${mc(lunes)} al ${dom.getDate()} ${mc(dom)}`;
}

// ─────────── Teclado numérico propio (al apuntar en el móvil) ───────────
function tecladoImporte(input) {
  input.setAttribute("inputmode", "none");
  const meter = (t) => {
    let v = input.value;
    if (t === "⌫") v = v.slice(0, -1);
    else if (t === ",") { const ult = v.split(/[-+×÷]/).pop(); if (!ult.includes(",")) v += v && /\d$/.test(v) ? "," : "0,"; }
    else if ("+−×÷".includes(t)) { if (!v) return; v = /[-+×÷−]$/.test(v) ? v.slice(0, -1) + t : v + t; }
    else { const ult = v.split(/[-+×÷−]/).pop(); if (/,\d\d$/.test(ult)) return; v += t; }
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const teclas = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", ",", "0", "⌫", "+"];
  return h("div", { class: "teclado-importe", role: "group", "aria-label": "Teclado del importe" },
    teclas.map((t) => h("button", { type: "button", class: "+−×÷".includes(t) ? "op" : t === "⌫" ? "borra" : "", text: t, "aria-label": t === "⌫" ? "Borrar" : t,
      onpointerdown: (e) => e.preventDefault(), onclick: () => meter(t) })));
}
// Debajo del importe: el resultado de la cuenta, si la hay («= 15,70 €»)
function resultadoCuenta(input) {
  const r = h("div", { class: "resultado-cuenta", "aria-live": "polite" });
  const act = () => {
    const t = input.value.replace(/\s/g, "");
    const es = /[+*/×xX÷()]/.test(t) || /.[-−]/.test(t);
    const v = es ? L.aCentimos(t) : null;
    r.textContent = es ? (v != null ? `= ${L.euros(v)}` : "…") : "";
  };
  input.addEventListener("input", act);
  act();
  return r;
}

// ─────────── Más → Personalizar ───────────
// 4.1 · Perfiles rápidos: tres combinaciones de un toque. Los interruptores de abajo siguen ahí para afinar.
// «Borrar los datos tras 10 intentos» y «Alto contraste» nunca los cambia un perfil: son decisiones de seguridad y de vista de cada persona.
const OPCIONES_FIJAS = ["borrarIntentos", "contraste"];
const PERFILES = [
  ["esencial", "Esencial", "sigma", "Lo justo: avisos útiles y la lista ordenable. Limpio y rápido.",
    ["repetido", "ordenar"]],
  ["completo", "Completo", "reglas", "Todo lo que Sigma sabe hacer: metas, notas, comparar, cartera, ticket, fondo vivo…",
    ["repetido", "metaAhorro", "comparar", "ordenar", "revisar", "notasMes", "ruedan", "barraFlotante", "iconosColor", "cartera", "aura", "pildoras", "ticket", "fondoVivo", "carrusel", "arranque"]],
  ["zen", "Modo Zen", "luna", "Solo la tarjeta, los botones y tus movimientos. Sin avisos ni adornos.",
    ["zen", "barraFlotante", "ticket"]],
];
const clavesPerfil = () => OPCIONES.map((o) => o[0]).filter((k) => !OPCIONES_FIJAS.includes(k));
function perfilActual() {
  const p = PERFILES.find(([, , , , on]) => clavesPerfil().every((k) => op(k) === on.includes(k)));
  return p ? p[0] : null;
}
function aplicarPerfil(id) {
  const p = PERFILES.find((x) => x[0] === id); if (!p) return;
  const antes = { ...(AJ.op || {}) };
  const nuevo = { ...antes };
  for (const k of clavesPerfil()) nuevo[k] = p[4].includes(k);
  AJ.op = nuevo; guardarAjustes(); aplicarVista(); render();
  aviso(`Perfil «${p[1]}» aplicado`, "Deshacer", () => { AJ.op = antes; guardarAjustes(); aplicarVista(); render(); });
}
function perfilesRapidos() {
  const act = perfilActual();
  return h("div", { class: "perfiles", role: "radiogroup", "aria-label": "Perfiles rápidos" },
    PERFILES.map(([id, nombre, ic, desc]) => h("button", { type: "button", role: "radio", "aria-checked": String(act === id), class: "perfil" + (act === id ? " activo" : ""),
      onclick: () => { if (act !== id) aplicarPerfil(id); } },
    h("span", { class: "pf-ico" }, icono(ic)), h("b", { text: nombre }), h("span", { class: "pf-desc", text: desc }),
    h("span", { class: "pf-uso", text: act === id ? "En uso" : "Usar" }))));
}
function bloquePersonalizar() {
  const grupo = (g) => OPCIONES.filter((o) => o[3] === g).map(([k, t, d]) => h("div", { class: "opcion" },
    interruptor(t, op(k), (v) => ponerOpcion(k, v)), h("p", { class: "sub", text: d }),
    k === "metaAhorro" && op(k) ? h("button", { class: "enlace", text: D.opciones.metaAhorro ? `Meta: ${L.euros(D.opciones.metaAhorro)} al mes · cambiar` : "Poner la meta", onclick: hojaMetaAhorro }) : null));
  const act = perfilActual();
  return h("div", { class: "bloque", id: "personalizar" }, h("h2", { class: "titulo", text: "Personalizar" }),
    h("p", { class: "sub", style: { margin: "-4px 0 10px" }, text: "Empieza con un perfil de un toque y, si quieres, afina cada opción debajo." }),
    h("div", { class: "versal", text: "Perfiles rápidos" }), perfilesRapidos(),
    h("p", { class: "sub", style: { margin: "8px 0 16px" }, text: act ? "Puedes cambiar de perfil cuando quieras; «Deshacer» te devuelve a lo que tenías."
      : clavesPerfil().every((k) => !op(k)) ? "Ahora mismo todo está apagado. Prueba «Completo» para ver todo lo que puede hacer Sigma."
      : "Ahora tienes una combinación tuya. Tocar un perfil la sustituye (con «Deshacer»)." }),
    h("div", { class: "versal", text: "Funciones" }), h("div", { class: "caja opciones" }, grupo("func")),
    h("div", { class: "versal", style: { marginTop: "16px" }, text: "Estilo" }), h("div", { class: "caja opciones" }, grupo("estilo")));
}

// ─────────── Presupuesto especial para un mes ───────────
function bloqueEspeciales(cerrar) {
  const lista = Object.entries(D.presupuestosMes).sort();
  const caja = h("div", { class: "caja", style: { marginTop: "18px" } }, h("div", { class: "versal", text: "Presupuesto especial para un mes" }),
    h("p", { class: "sub", style: { margin: "4px 0 10px" }, text: "Para un mes distinto (Navidad, vacaciones…). Ese mes se usa este presupuesto y el resto del año sigue el normal." }),
    lista.map(([k, v]) => h("div", { class: "dato" }, h("span", { text: `${L.MESES[+k.slice(5) - 1]} ${k.slice(0, 4)}` }),
      h("span", {}, h("b", { class: "num", text: L.euros(v) + " " }), h("button", { class: "enlace", text: "Quitar", onclick: async () => { delete D.presupuestosMes[k]; await guardar(); cerrar(); hojaPresupuesto(); render(); } })))));
  const t = L.hoy();
  const mes = h("input", { type: "month", value: L.claveMes(t.getFullYear(), t.getMonth() + 1), "aria-label": "Mes" });
  const imp = entradaImporte(0, false, "Importe");
  caja.append(h("div", { class: "dos-campos", style: { marginTop: "8px" } }, mes, imp),
    h("button", { class: "pastilla", onclick: async () => {
      const v = L.aCentimos(imp.value);
      if (!/^\d{4}-\d{2}$/.test(mes.value) || !(v > 0)) { aviso("Elige el mes y escribe el importe"); return; }
      D.presupuestosMes[mes.value] = v; await guardar(); cerrar(); hojaPresupuesto(); render();
      aviso(`${L.MESES[+mes.value.slice(5) - 1]}: presupuesto especial de ${L.euros(v)}`);
    } }, icono("plus"), "Añadir presupuesto especial"));
  return caja;
}
