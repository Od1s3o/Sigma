// Oasis (control de gastos) — LÓGICA: datos y cálculos.
// Es la misma lógica que el programa de Windows (datos.go), pasada a JavaScript.
// No toca la pantalla, por eso se puede probar por separado (pruebas.js).
"use strict";

const L = (() => {
  // Para las pruebas se puede fijar "hoy"
  let hoyFn = () => new Date();
  const fijarHoy = (f) => { hoyFn = f; };
  const hoy = () => hoyFn();

  const NUM_COLORES = 10;
  const CAT_PRESTAMOS = "Préstamos";
  const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
    "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  const categoriasPorDefecto = () =>
    ["Comida", "Casa", "Transporte", "Ocio", "Estudios", "Salud", "Ropa", "Suscripciones", "Otros", "Ingresos"];

  function datosNuevos() {
    const d = { version: 2, movimientos: [], presupuesto: 0, categorias: categoriasPorDefecto(), colores: {}, fijos: [], prestamos: [],
      prioridades: {}, topes: {}, objetivos: [], reglas: [], opciones: { logros: false }, resumenVisto: "",
      personas: [], compartidos: [], liquidaciones: [] };
    d.categorias.forEach((c, i) => { d.colores[c] = i % NUM_COLORES; });
    return d;
  }

  // Completa campos que falten (por si el formato cambia en el futuro)
  function normalizar(d) {
    const base = datosNuevos();
    d = Object.assign(base, d || {});
    for (const k of ["movimientos", "fijos", "prestamos", "objetivos", "reglas", "personas", "compartidos", "liquidaciones"]) if (!Array.isArray(d[k])) d[k] = [];
    for (const k of ["prioridades", "topes", "opciones"]) if (!d[k] || typeof d[k] !== "object") d[k] = {};
    if (typeof d.resumenVisto !== "string") d.resumenVisto = "";
    d.version = 2;
    if (!Array.isArray(d.categorias) || !d.categorias.length) d.categorias = categoriasPorDefecto();
    if (!d.colores || typeof d.colores !== "object") d.colores = {};
    d.categorias.forEach((c, i) => { if (!(c in d.colores)) d.colores[c] = i % NUM_COLORES; });
    return d;
  }

  let contador = 0;
  const nuevoID = () => Date.now().toString(36) + (++contador).toString(36) + Math.random().toString(36).slice(2, 6);

  // ───────── Dinero (en céntimos, para evitar errores de redondeo) ─────────

  function aCentimos(t) {
    t = String(t ?? "").replace(/[\s€]/g, "");
    if (!t) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if ((t.match(/\./g) || []).length === 1 && t.length - t.indexOf(".") === 4) t = t.replace(".", ""); // "1.500"
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
    const [e, d = ""] = t.split(".");
    return parseInt(e, 10) * 100 + parseInt((d + "00").slice(0, 2), 10);
  }
  const aTexto = (c) => `${Math.trunc(c / 100)},${String(Math.abs(c % 100)).padStart(2, "0")}`;
  const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  function euros(c) {
    const s = c < 0 ? "-" : ""; c = Math.abs(c);
    return `${s}${miles(Math.trunc(c / 100))},${String(c % 100).padStart(2, "0")} €`;
  }
  const eurosRedondo = (c) => (c < 0 ? "-" : "") + miles(Math.round(Math.abs(c) / 100)) + " €";
  const conSigno = (c) => (c > 0 ? "+" : "") + euros(c);

  // ───────── Fechas ─────────

  const dos = (n) => String(n).padStart(2, "0");
  const claveMes = (a, m) => `${a}-${dos(m)}`;
  const diasMes = (a, m) => new Date(a, m, 0).getDate();
  function sumarMeses(a, m, d) { const t = new Date(a, m - 1 + d, 1); return [t.getFullYear(), t.getMonth() + 1]; }
  const iso = (t) => `${t.getFullYear()}-${dos(t.getMonth() + 1)}-${dos(t.getDate())}`;
  const hoyISO = () => iso(hoy());
  function fechaISO(a, m, d) { return `${a}-${dos(m)}-${dos(Math.min(d, diasMes(a, m)))}`; }
  const fechaES = (f) => (f && f.length === 10 ? `${f.slice(8)}/${f.slice(5, 7)}/${f.slice(0, 4)}` : f);
  function fechaLarga(f) {
    const t = new Date(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8));
    const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    return `${dias[t.getDay()]} ${t.getDate()} de ${MESES[t.getMonth()].toLowerCase()}`;
  }
  function diasEntre(a, b) {
    const ta = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8));
    const tb = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8));
    return Math.max(0, Math.round((tb - ta) / 86400000));
  }

  // ───────── Consultas ─────────

  function movimientosMes(d, a, m) {
    const c = claveMes(a, m);
    return d.movimientos.filter((x) => x.fecha.startsWith(c))
      .sort((x, y) => (y.fecha.localeCompare(x.fecha)) || y.id.localeCompare(x.id));
  }
  function totales(lista) {
    let ingresos = 0, gastos = 0;
    for (const x of lista) x.tipo === "ingreso" ? (ingresos += x.importe) : (gastos += x.importe);
    return { ingresos, gastos };
  }

  // ───────── Categorías ─────────

  function asegurarCategoria(d, nombre) {
    const e = d.categorias.find((c) => c.toLowerCase() === nombre.toLowerCase());
    if (e) return e;
    d.categorias.push(nombre);
    d.colores[nombre] = (d.categorias.length - 1) % NUM_COLORES;
    return nombre;
  }
  function renombrarCategoria(d, viejo, nuevo) {
    d.categorias = d.categorias.map((c) => (c === viejo ? nuevo : c));
    for (const x of [...d.movimientos, ...d.fijos]) if (x.categoria === viejo) x.categoria = nuevo;
    if (viejo in d.colores) { d.colores[nuevo] = d.colores[viejo]; delete d.colores[viejo]; }
  }
  function borrarCategoria(d, nombre, destino = "Otros") {
    destino = asegurarCategoria(d, destino);
    d.categorias = d.categorias.filter((c) => c !== nombre);
    for (const x of [...d.movimientos, ...d.fijos]) if (x.categoria === nombre) x.categoria = destino;
    delete d.colores[nombre];
  }
  function usosCategoria(d, nombre) {
    return { movs: d.movimientos.filter((x) => x.categoria === nombre).length, fijos: d.fijos.filter((x) => x.categoria === nombre).length };
  }

  // ───────── Gastos fijos ─────────

  const hecho = (f, mes) => (f.hechos || []).includes(mes);
  function marcar(f, mes) { f.hechos = f.hechos || []; if (!f.hechos.includes(mes)) f.hechos.push(mes); }

  function anotarFijo(d, f, a, m) {
    let fecha = fechaISO(a, m, f.dia);
    const h = hoy();
    if (h.getFullYear() === a && h.getMonth() + 1 === m && fecha > hoyISO()) fecha = hoyISO();
    const mov = { id: nuevoID(), fecha, concepto: f.concepto, categoria: f.categoria, importe: f.importe, tipo: f.tipo, fijo: f.id };
    d.movimientos.push(mov);
    marcar(f, claveMes(a, m));
    return mov;
  }

  // Anota los fijos automáticos que ya tocan. Devuelve cuántos ha añadido.
  function generarFijos(d) {
    const h = hoy();
    const actual = claveMes(h.getFullYear(), h.getMonth() + 1);
    let n = 0;
    for (const f of d.fijos) {
      if (!f.auto || !f.desde) continue;
      let a = +f.desde.slice(0, 4), m = +f.desde.slice(5, 7);
      for (let g = 0; g < 240; g++) {
        const c = claveMes(a, m);
        if (c > actual) break;
        if (!hecho(f, c)) {
          const dia = Math.min(f.dia, diasMes(a, m));
          if (c < actual || h.getDate() >= dia) { anotarFijo(d, f, a, m); n++; }
        }
        [a, m] = sumarMeses(a, m, 1);
      }
    }
    return n;
  }

  function totalFijos(d) {
    let gastos = 0, ingresos = 0;
    for (const f of d.fijos) f.tipo === "ingreso" ? (ingresos += f.importe) : (gastos += f.importe);
    return { gastos, ingresos };
  }

  // ───────── Préstamos ─────────
  // Cada pago cubre primero los intereses generados desde el pago anterior
  // (interés simple diario sobre lo pendiente) y el resto reduce el capital.

  function estadoPrestamo(p) {
    const e = { pendiente: 0, acumulado: 0, pagado: 0, pagadoIntereses: 0, detalle: [], cuotaUsada: 0, meses: -1, fin: null, interesesFuturos: 0 };
    const pagos = [...(p.pagos || [])].sort((a, b) => a.fecha.localeCompare(b.fecha));
    let saldo = p.capital;
    const tasa = p.interes / 100;
    let ultima = p.inicio;
    for (const pg of pagos) {
      const interes = saldo * tasa * diasEntre(ultima, pg.fecha) / 365;
      const aInt = Math.min(interes, pg.importe);
      const aCap = pg.importe - aInt;
      saldo = Math.max(0, saldo + (interes - aInt) - aCap);
      e.pagado += pg.importe;
      e.pagadoIntereses += Math.round(aInt);
      e.detalle.push({ pago: pg, interes: Math.round(aInt), capital: Math.round(aCap), pendiente: Math.round(saldo) });
      if (pg.fecha > ultima) ultima = pg.fecha;
    }
    e.pendiente = Math.round(saldo);
    if (hoyISO() > ultima) e.acumulado = Math.round(saldo * tasa * diasEntre(ultima, hoyISO()) / 365);

    let cuota = p.cuota || 0;
    if (!cuota && pagos.length) {
      const ult = pagos.slice(-3);
      cuota = Math.trunc(ult.reduce((s, x) => s + x.importe, 0) / ult.length);
    }
    e.cuotaUsada = cuota;
    const deuda = e.pendiente + e.acumulado;
    if (deuda <= 0) e.meses = 0;
    else if (cuota <= 0) e.meses = -1;
    else {
      const r = tasa / 12;
      if (r === 0) e.meses = Math.ceil(deuda / cuota);
      else if (cuota <= deuda * r) e.meses = -2; // la cuota no cubre los intereses
      else e.meses = Math.ceil(-Math.log(1 - r * deuda / cuota) / Math.log(1 + r));
      if (e.meses > 0) {
        let total = 0, s = deuda;
        for (let i = 0; i < e.meses && s > 0.5; i++) { s += s * r; const pago = Math.min(cuota, s); total += pago; s -= pago; }
        e.interesesFuturos = Math.max(0, Math.round(total - deuda));
        const h = hoy();
        e.fin = new Date(h.getFullYear(), h.getMonth() + e.meses, 1);
      }
    }
    return e;
  }

  // ───────── Previsión ─────────

  const esVariable = (m) => !m.fijo && !m.prestamo;

  function prevision(d, a, m) {
    const p = { mesesBase: 0, fijos: 0, variables: 0, gastoPrevisto: 0, ingresos: 0, ritmo: 0, mediaCat: {}, mediaGasto: 0, momento: 0, gastoReal: 0, ingresoReal: 0 };
    const h = hoy();
    const actual = claveMes(h.getFullYear(), h.getMonth() + 1), clave = claveMes(a, m);
    p.momento = clave < actual ? -1 : clave > actual ? 1 : 0;

    let sumVar = 0, sumIngVar = 0, sumGasto = 0;
    const sumCat = {};
    let [ba, bm] = [a, m];
    for (let i = 0; i < 12 && p.mesesBase < 3; i++) {
      [ba, bm] = sumarMeses(ba, bm, -1);
      const lista = movimientosMes(d, ba, bm);
      if (!lista.length) continue;
      p.mesesBase++;
      for (const x of lista) {
        if (x.tipo === "ingreso") { if (!x.fijo) sumIngVar += x.importe; continue; }
        sumGasto += x.importe;
        sumCat[x.categoria] = (sumCat[x.categoria] || 0) + x.importe;
        if (esVariable(x)) sumVar += x.importe;
      }
    }
    if (p.mesesBase) {
      const n = p.mesesBase;
      p.variables = Math.trunc(sumVar / n);
      p.mediaGasto = Math.trunc(sumGasto / n);
      for (const k in sumCat) p.mediaCat[k] = Math.trunc(sumCat[k] / n);
      sumIngVar = Math.trunc(sumIngVar / n);
    }
    const tf = totalFijos(d);
    let cuotas = 0;
    for (const pr of d.prestamos) {
      const e = estadoPrestamo(pr);
      if (pr.cuota > 0 && e.pendiente + e.acumulado > 0) cuotas += pr.cuota;
    }
    p.fijos = tf.gastos + cuotas;
    p.ingresos = tf.ingresos + sumIngVar;

    let varMes = 0;
    for (const x of movimientosMes(d, a, m)) {
      if (x.tipo === "ingreso") p.ingresoReal += x.importe;
      else { p.gastoReal += x.importe; if (esVariable(x)) varMes += x.importe; }
    }
    if (p.momento === -1) p.gastoPrevisto = p.gastoReal;
    else if (p.momento === 1) p.gastoPrevisto = p.fijos + p.variables;
    else {
      p.gastoPrevisto = Math.max(p.fijos + Math.max(p.variables, varMes), p.gastoReal);
      p.ingresos = Math.max(p.ingresos, p.ingresoReal);
      if (h.getDate() >= 3) p.ritmo = p.fijos + Math.trunc(varMes * diasMes(a, m) / h.getDate());
    }
    return p;
  }

  // ═════════════════════════ NOVEDADES v2 ═════════════════════════

  // ───────── Prioridades de las categorías ─────────
  // esencial: no se puede evitar · importante · prescindible: aquí avisamos antes
  const PRIORIDADES = ["esencial", "importante", "prescindible"];
  const PRIORIDAD_DEFECTO = {
    casa: "esencial", comida: "esencial", transporte: "esencial", salud: "esencial", "préstamos": "esencial",
    estudios: "importante", suscripciones: "prescindible", ocio: "prescindible", ropa: "prescindible", otros: "importante",
  };
  function prioridadDe(d, cat) {
    if (d.prioridades && d.prioridades[cat]) return d.prioridades[cat];
    return PRIORIDAD_DEFECTO[(cat || "").toLowerCase()] || "importante";
  }
  const gastosPorCategoria = (lista) => {
    const r = {};
    for (const m of lista) if (m.tipo === "gasto") r[m.categoria] = (r[m.categoria] || 0) + m.importe;
    return r;
  };
  const diaHoySi = (a, m) => { const h = hoy(); return h.getFullYear() === a && h.getMonth() + 1 === m ? h.getDate() : null; };

  // ───────── Topes por categoría ─────────
  // nivel: "ok" | "cerca" (≥ 80 %) | "pasado" (> 100 %)
  function nivelDe(frac) { return frac > 1 ? "pasado" : frac >= 0.8 ? "cerca" : "ok"; }

  function estadoTopes(d, a, m) {
    const gastado = gastosPorCategoria(movimientosMes(d, a, m));
    const dia = diaHoySi(a, m);
    const r = [];
    for (const [cat, tope] of Object.entries(d.topes || {})) {
      if (!(tope > 0)) continue;
      const g = gastado[cat] || 0;
      const e = { cat, tope, gastado: g, frac: g / tope, nivel: nivelDe(g / tope), prioridad: prioridadDe(d, cat), diaLimite: null, quedan: tope - g };
      // A este ritmo, ¿qué día se llegará al tope?
      if (dia && dia >= 3 && g > 0 && g < tope) {
        const diaLimite = Math.ceil(tope / (g / dia));
        if (diaLimite <= diasMes(a, m)) e.diaLimite = diaLimite;
      }
      r.push(e);
    }
    const orden = { prescindible: 0, importante: 1, esencial: 2 };
    return r.sort((x, y) => y.frac - x.frac || orden[x.prioridad] - orden[y.prioridad]);
  }

  // Qué pasaría si apunto este gasto (para avisar ANTES de guardarlo)
  function avisoGasto(d, cat, importe, fecha, excluirId) {
    if (!fecha || !(importe > 0)) return null;
    const a = +fecha.slice(0, 4), m = +fecha.slice(5, 7);
    const lista = movimientosMes(d, a, m).filter((x) => x.id !== excluirId);
    const r = { categoria: null, presupuesto: null };
    const tope = (d.topes || {})[cat];
    if (tope > 0) {
      const antes = lista.filter((x) => x.tipo === "gasto" && x.categoria === cat).reduce((s, x) => s + x.importe, 0);
      const despues = antes + importe;
      r.categoria = { cat, tope, antes, despues, frac: despues / tope, nivel: nivelDe(despues / tope), exceso: Math.max(0, despues - tope), prioridad: prioridadDe(d, cat) };
    }
    if (d.presupuesto > 0) {
      const antes = totales(lista).gastos, despues = antes + importe;
      r.presupuesto = { tope: d.presupuesto, antes, despues, frac: despues / d.presupuesto, nivel: nivelDe(despues / d.presupuesto), exceso: Math.max(0, despues - d.presupuesto) };
    }
    return r.categoria || r.presupuesto ? r : null;
  }

  // ───────── "Te quedan X € · Y € al día" ─────────
  // Lo que queda del presupuesto, descontando los fijos y cuotas que aún llegarán este mes.
  function disponible(d, a, m) {
    if (!(d.presupuesto > 0)) return null;
    const lista = movimientosMes(d, a, m);
    const gastado = totales(lista).gastos;
    const clave = claveMes(a, m);
    let pendientes = 0;
    const detallePendientes = [];
    for (const f of d.fijos) if (f.tipo === "gasto" && !hecho(f, clave)) { pendientes += f.importe; detallePendientes.push(f.concepto); }
    for (const p of d.prestamos) {
      if (!(p.cuota > 0)) continue;
      const e = estadoPrestamo(p);
      if (e.pendiente + e.acumulado <= 0) continue;
      if (!(p.pagos || []).some((pg) => pg.fecha.startsWith(clave))) { pendientes += p.cuota; detallePendientes.push(p.nombre); }
    }
    const restante = d.presupuesto - gastado - pendientes;
    const dia = diaHoySi(a, m);
    const total = diasMes(a, m);
    const dias = dia ? total - dia + 1 : (clave > claveMes(hoy().getFullYear(), hoy().getMonth() + 1) ? total : 0);
    let prescindibles = null;
    for (const t of estadoTopes(d, a, m)) {
      if (t.prioridad !== "prescindible") continue;
      prescindibles = (prescindibles || 0) + Math.max(0, t.quedan);
    }
    return { presupuesto: d.presupuesto, gastado, pendientes, detallePendientes, restante, dias, porDia: dias > 0 ? Math.max(0, Math.trunc(restante / dias)) : 0, prescindibles };
  }

  // ───────── Progreso: meses cumpliendo ─────────
  // Un mes se "cumple" si no pasaste del presupuesto ni de ningún tope.
  // null = no hay nada que medir (sin presupuesto ni topes, o mes sin movimientos)
  function mesCumplido(d, a, m) {
    const lista = movimientosMes(d, a, m);
    const hayTopes = Object.values(d.topes || {}).some((t) => t > 0);
    if (!lista.length || (!(d.presupuesto > 0) && !hayTopes)) return null;
    if (d.presupuesto > 0 && totales(lista).gastos > d.presupuesto) return false;
    return !estadoTopes(d, a, m).some((t) => t.nivel === "pasado");
  }
  function racha(d) {
    const h = hoy();
    let [a, m] = sumarMeses(h.getFullYear(), h.getMonth() + 1, -1);
    let n = 0;
    for (let i = 0; i < 120; i++) {
      const c = mesCumplido(d, a, m);
      if (c !== true) break;
      n++;
      [a, m] = sumarMeses(a, m, -1);
    }
    return n;
  }

  // ───────── Resumen de un mes (se enseña al empezar el siguiente) ─────────
  function resumenMes(d, a, m) {
    const lista = movimientosMes(d, a, m);
    if (!lista.length) return null;
    const t = totales(lista);
    const porCat = Object.entries(gastosPorCategoria(lista)).sort((x, y) => y[1] - x[1]);
    const topes = estadoTopes(d, a, m);
    const clave = claveMes(a, m);
    let aportado = 0;
    for (const o of d.objetivos) for (const ap of o.aportaciones || []) if (ap.fecha.startsWith(clave)) aportado += ap.importe;
    const p = prevision(d, a, m);
    return {
      a, m, ingresos: t.ingresos, gastos: t.gastos, ahorro: t.ingresos - t.gastos,
      presupuesto: d.presupuesto || 0, cumplido: mesCumplido(d, a, m),
      topesCumplidos: topes.filter((x) => x.nivel !== "pasado").length, topesTotal: topes.length,
      mayor: porCat.length ? { cat: porCat[0][0], importe: porCat[0][1] } : null,
      vsMedia: p.mediaGasto > 0 ? Math.round((t.gastos - p.mediaGasto) * 100 / p.mediaGasto) : null,
      aportado,
    };
  }

  // ───────── Objetivos de ahorro ─────────
  // { id, nombre, meta (céntimos), fecha: "AAAA-MM" límite, creado: "AAAA-MM-DD", aportaciones: [{id, fecha, importe}] }
  function estadoObjetivo(o) {
    const ahorrado = (o.aportaciones || []).reduce((s, x) => s + x.importe, 0);
    const frac = o.meta > 0 ? ahorrado / o.meta : 0;
    const falta = Math.max(0, o.meta - ahorrado);
    const h = hoy();
    let meses = null, porMes = null, atrasado = false;
    if (o.fecha) {
      const fa = +o.fecha.slice(0, 4), fm = +o.fecha.slice(5, 7);
      meses = (fa - h.getFullYear()) * 12 + (fm - (h.getMonth() + 1)) + 1; // incluye este mes y el de la fecha
      if (meses < 1) meses = 0;
      porMes = meses > 0 ? Math.ceil(falta / meses) : falta;
      // ¿Va por detrás de lo esperado? (reparto lineal desde que se creó)
      if (o.creado && falta > 0) {
        const ca = +o.creado.slice(0, 4), cm = +o.creado.slice(5, 7);
        const total = (fa - ca) * 12 + (fm - cm) + 1;
        const pasados = (h.getFullYear() - ca) * 12 + (h.getMonth() + 1 - cm);
        if (total > 0 && pasados > 0) atrasado = ahorrado < o.meta * Math.min(1, pasados / total) * 0.9;
      }
    }
    return { ahorrado, frac, falta, meses, porMes, atrasado, completado: ahorrado >= o.meta && o.meta > 0,
      hitos: [0.25, 0.5, 0.75, 1].map((x) => ({ fraccion: x, alcanzado: frac >= x })) };
  }

  // ───────── Reglas para categorizar automáticamente ─────────
  const normal = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  function categorizar(d, concepto) {
    const c = normal(concepto);
    if (!c) return null;
    let mejor = null;
    for (const r of d.reglas || []) {
      const t = normal(r.texto);
      if (t && c.includes(t) && (!mejor || t.length > normal(mejor.texto).length)) mejor = r; // la regla más específica gana
    }
    if (mejor && d.categorias.includes(mejor.categoria)) return mejor.categoria;
    for (let i = d.movimientos.length - 1; i >= 0; i--) if (normal(d.movimientos[i].concepto) === c) return d.movimientos[i].categoria;
    return null;
  }
  // Propone la palabra que mejor identifica un concepto del banco ("COMPRA TARJ 5402 MERCADONA VALENCIA" → "mercadona")
  const RELLENO = new Set("compra compras pago pagos tarj tarjeta tarjeta. con en de del la el los las adeudo recibo transferencia transf bizum cargo abono comision operacion op ref num visa debito credito contactless www com es sl sa s.l. s.a. favor recibida emitida movil madrid barcelona valencia sevilla".split(" "));
  function palabraClave(concepto) {
    const palabras = normal(concepto).split(/[^a-z0-9ñ]+/).filter((p) => p.length >= 3 && !/^\d+$/.test(p) && !RELLENO.has(p));
    return palabras[0] || normal(concepto).slice(0, 20);
  }

  // ───────── Importar extractos del banco ─────────

  // CSV → filas (detecta separador ; , o tabulador y respeta comillas)
  function leerCSV(texto) {
    texto = String(texto).replace(/^﻿/, "");
    const primeras = texto.split(/\r?\n/).slice(0, 10).join("\n");
    const cuenta = (ch) => (primeras.match(new RegExp(ch === "\t" ? "\\t" : "\\" + ch, "g")) || []).length;
    const sep = [";", "\t", ","].sort((x, y) => cuenta(y) - cuenta(x))[0];
    const filas = [];
    let fila = [], campo = "", comillas = false;
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (comillas) {
        if (ch === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (ch === '"') comillas = false;
        else campo += ch;
      } else if (ch === '"') comillas = true;
      else if (ch === sep) { fila.push(campo); campo = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && texto[i + 1] === "\n") i++;
        fila.push(campo); campo = "";
        if (fila.some((x) => x.trim() !== "")) filas.push(fila);
        fila = [];
      } else campo += ch;
    }
    fila.push(campo);
    if (fila.some((x) => x.trim() !== "")) filas.push(fila);
    return filas.map((f) => f.map((x) => x.trim()));
  }

  // "-1.234,56" / "1,234.56" / "12,50-" / "(12,50)" / "−12.5 €" → céntimos con signo
  function importeBanco(t) {
    if (typeof t === "number") return Math.round(t * 100);
    let s = String(t || "").replace(/[€\s ]|EUR/gi, "").replace(/−/g, "-");
    if (!s) return null;
    let neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (s.endsWith("-")) { neg = true; s = s.slice(0, -1); }
    if (s.startsWith("-")) { neg = !neg; s = s.slice(1); }
    if (s.startsWith("+")) s = s.slice(1);
    const coma = s.lastIndexOf(","), punto = s.lastIndexOf(".");
    if (coma > punto) s = s.replace(/\./g, "").replace(",", ".");
    else if (punto > coma && coma >= 0) s = s.replace(/,/g, "");
    else if (punto >= 0 && coma < 0 && s.length - punto === 4 && (s.match(/\./g) || []).length >= 1 && !/\.\d{1,2}$/.test(s)) s = s.replace(/\./g, "");
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    const v = Math.round(parseFloat(s) * 100);
    return neg ? -v : v;
  }

  // "05/12/2026", "5-12-26", "2026-12-05", "05.12.2026", número de serie de Excel → "2026-12-05"
  function fechaBanco(t) {
    if (typeof t === "number" || /^\d{5}(\.\d+)?$/.test(String(t).trim())) {
      const n = Math.floor(+t);
      if (n > 20000 && n < 80000) { const f = new Date(Date.UTC(1899, 11, 30) + n * 86400000); return `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())}`; }
      return null;
    }
    const s = String(t || "").trim().split(/[ T]/)[0];
    let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    let a, mes, dia;
    if (m) [, a, mes, dia] = m.map(Number);
    else if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/))) { [, dia, mes, a] = m.map(Number); if (a < 100) a += 2000; }
    else return null;
    if (mes < 1 || mes > 12 || dia < 1 || dia > diasMes(a, mes)) return null;
    return `${a}-${dos(mes)}-${dos(dia)}`;
  }

  // Adivina qué columna es cada cosa. Devuelve { cabecera, fecha, concepto, importe, cargo, abono }
  function detectarColumnas(filas) {
    const pat = {
      fecha: /^(f\.?\s*)?(fecha|date|f\.? ?valor|fecha operaci|fecha valor|dia)/,
      concepto: /(concepto|descrip|detalle|movimiento|operaci[oó]n$|description|beneficiario|comercio|texto)/,
      importe: /^(importe|cantidad|amount|monto|valor)( |$|\()/,
      cargo: /(cargo|debe|gasto|debit|salida)/,
      abono: /(abono|haber|ingreso|credit|entrada)/,
    };
    for (let i = 0; i < Math.min(filas.length, 25); i++) {
      const cab = filas[i].map(normal);
      const r = { cabecera: i, fecha: -1, concepto: -1, importe: -1, cargo: -1, abono: -1 };
      cab.forEach((c, j) => {
        for (const k of ["fecha", "importe", "cargo", "abono", "concepto"]) if (r[k] < 0 && pat[k].test(c)) { r[k] = j; break; }
      });
      if (r.fecha >= 0 && (r.importe >= 0 || r.cargo >= 0 || r.abono >= 0)) {
        if (r.concepto < 0) r.concepto = cab.findIndex((_, j) => j !== r.fecha && j !== r.importe && j !== r.cargo && j !== r.abono);
        return r;
      }
    }
    // Sin cabecera: busca columnas por su contenido
    const muestra = filas.slice(0, 20);
    const n = Math.max(...muestra.map((f) => f.length));
    const r = { cabecera: -1, fecha: -1, concepto: -1, importe: -1, cargo: -1, abono: -1 };
    for (let j = 0; j < n; j++) {
      const col = muestra.map((f) => f[j]).filter(Boolean);
      if (!col.length) continue;
      if (r.fecha < 0 && col.filter((x) => fechaBanco(x)).length >= col.length * 0.8) r.fecha = j;
      else if (r.importe < 0 && col.filter((x) => importeBanco(x) != null).length >= col.length * 0.8) r.importe = j;
      else if (r.concepto < 0 && col.some((x) => /[a-z]{3}/i.test(x))) r.concepto = j;
    }
    return r;
  }

  // Convierte filas del banco en movimientos propuestos (sin guardarlos todavía)
  function prepararImportacion(d, filas, col) {
    const r = [];
    const existentes = new Set(d.movimientos.map((m) => `${m.fecha}|${m.importe}|${m.tipo}|${normal(m.concepto)}`));
    const existentesSinConcepto = new Set(d.movimientos.map((m) => `${m.fecha}|${m.importe}|${m.tipo}`));
    filas.forEach((f, i) => {
      if (i <= col.cabecera) return;
      const fecha = fechaBanco(f[col.fecha]);
      let imp = null;
      if (col.importe >= 0) imp = importeBanco(f[col.importe]);
      else {
        const cargo = col.cargo >= 0 ? importeBanco(f[col.cargo]) : null;
        const abono = col.abono >= 0 ? importeBanco(f[col.abono]) : null;
        if (cargo) imp = -Math.abs(cargo); else if (abono) imp = Math.abs(abono);
      }
      if (!fecha || imp == null || imp === 0) return;
      const concepto = String(col.concepto >= 0 ? f[col.concepto] || "" : "").replace(/\s+/g, " ").trim() || "Movimiento del banco";
      const tipo = imp < 0 ? "gasto" : "ingreso";
      const importe = Math.abs(imp);
      const categoria = categorizar(d, concepto) || (tipo === "ingreso" ? "Ingresos" : "Otros");
      const duplicado = existentes.has(`${fecha}|${importe}|${tipo}|${normal(concepto)}`) || existentesSinConcepto.has(`${fecha}|${importe}|${tipo}`);
      r.push({ id: nuevoID(), fecha, concepto, importe, tipo, categoria, duplicado, incluir: !duplicado, automatica: !!categorizar(d, concepto) });
    });
    return r;
  }

  // Lector mínimo de Excel (.xlsx): un .xlsx es un ZIP con archivos XML dentro.
  // Usa DecompressionStream (navegadores modernos y Node 18+). Devuelve las filas de la primera hoja.
  async function leerXLSX(buffer) {
    const u8 = new Uint8Array(buffer);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("No es un archivo Excel (.xlsx) válido");
    const n = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const archivos = {};
    for (let k = 0; k < n; k++) {
      const metodo = dv.getUint16(p + 10, true), comp = dv.getUint32(p + 20, true);
      const lnom = dv.getUint16(p + 28, true), lext = dv.getUint16(p + 30, true), lcom = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      const nombre = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + lnom));
      archivos[nombre] = { metodo, comp, local };
      p += 46 + lnom + lext + lcom;
    }
    const leer = async (nombre) => {
      const a = archivos[nombre];
      if (!a) return null;
      const ini = a.local + 30 + dv.getUint16(a.local + 26, true) + dv.getUint16(a.local + 28, true);
      const datos = u8.subarray(ini, ini + a.comp);
      if (a.metodo === 0) return new TextDecoder().decode(datos);
      const flujo = new Blob([datos]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new TextDecoder().decode(await new Response(flujo).arrayBuffer());
    };
    const xmlTexto = (t) => t.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
    const compartidas = [];
    const ss = await leer("xl/sharedStrings.xml");
    if (ss) for (const m of ss.matchAll(/<si>([\s\S]*?)<\/si>/g)) compartidas.push(xmlTexto(m[1].replace(/<rPh[\s\S]*?<\/rPh>/g, "")));
    let hoja = "xl/worksheets/sheet1.xml";
    if (!archivos[hoja]) hoja = Object.keys(archivos).find((x) => /^xl\/worksheets\/[^/]+\.xml$/.test(x));
    const xml = await leer(hoja);
    if (!xml) throw new Error("El Excel no tiene hojas");
    const colN = (ref) => { let c = 0; for (const ch of ref.replace(/\d+/g, "")) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
    const filas = [];
    for (const fm of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
      const fila = [];
      for (const cm of fm[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const at = cm[1], dentro = cm[2] || "";
        const ref = (at.match(/r="([A-Z]+)\d+"/) || [])[1];
        const t = (at.match(/t="([^"]+)"/) || [])[1];
        const v = (dentro.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
        let valor = "";
        if (t === "s") valor = compartidas[+v] ?? "";
        else if (t === "inlineStr") valor = xmlTexto((dentro.match(/<is>([\s\S]*?)<\/is>/) || [])[1] || "");
        else if (v != null) valor = t === "str" || t === "b" ? xmlTexto(v) : (isNaN(+v) ? xmlTexto(v) : +v);
        fila[ref ? colN(ref) : fila.length] = valor;
      }
      if (fila.some((x) => x !== "" && x != null)) filas.push(Array.from(fila, (x) => (x == null ? "" : x)));
    }
    return filas;
  }

  // ───────── Combinar datos de otro dispositivo ─────────
  // Une sin duplicar (por identificador). Lo borrado en un dispositivo no se borra en el otro.
  function combinar(d, otro) {
    otro = normalizar(JSON.parse(JSON.stringify(otro)));
    const n = { movimientos: 0, fijos: 0, prestamos: 0, objetivos: 0, compartidos: 0 };
    const unir = (lista, nuevos, clave, alUnir) => {
      const mapa = new Map(lista.map((x) => [x.id, x]));
      for (const x of nuevos) {
        if (!mapa.has(x.id)) { lista.push(x); mapa.set(x.id, x); n[clave]++; }
        else if (alUnir) alUnir(mapa.get(x.id), x);
      }
    };
    for (const c of otro.categorias) if (!d.categorias.includes(c)) { d.categorias.push(c); if (c in otro.colores) d.colores[c] = otro.colores[c]; }
    for (const k of ["prioridades", "topes"]) for (const [c, v] of Object.entries(otro[k])) if (!(c in d[k])) d[k][c] = v;
    unir(d.movimientos, otro.movimientos, "movimientos");
    unir(d.fijos, otro.fijos, "fijos", (a, b) => { a.hechos = [...new Set([...(a.hechos || []), ...(b.hechos || [])])]; });
    unir(d.prestamos, otro.prestamos, "prestamos", (a, b) => {
      const ids = new Set((a.pagos || []).map((x) => x.id));
      for (const pg of b.pagos || []) if (!ids.has(pg.id)) a.pagos.push(pg);
    });
    unir(d.objetivos, otro.objetivos, "objetivos", (a, b) => {
      const ids = new Set((a.aportaciones || []).map((x) => x.id));
      for (const ap of b.aportaciones || []) if (!ids.has(ap.id)) a.aportaciones.push(ap);
    });
    unir(d.personas, otro.personas, "personas");
    unir(d.compartidos, otro.compartidos, "compartidos");
    unir(d.liquidaciones, otro.liquidaciones, "liquidaciones");
    const reglas = new Set(d.reglas.map((r) => normal(r.texto)));
    for (const r of otro.reglas) if (!reglas.has(normal(r.texto))) d.reglas.push(r);
    if (!(d.presupuesto > 0) && otro.presupuesto > 0) d.presupuesto = otro.presupuesto;
    return n;
  }

  // ───────── Logros (opcionales, desactivados por defecto) ─────────
  function logros(d) {
    const h = hoy();
    let mejorAhorro = 0, mesesCumplidos = 0;
    let [a, m] = sumarMeses(h.getFullYear(), h.getMonth() + 1, -1);
    for (let i = 0; i < 36; i++) {
      const lista = movimientosMes(d, a, m);
      if (lista.length) {
        const t = totales(lista);
        if (t.ingresos > 0) mejorAhorro = Math.max(mejorAhorro, (t.ingresos - t.gastos) / t.ingresos);
        if (mesCumplido(d, a, m) === true) mesesCumplidos++;
      }
      [a, m] = sumarMeses(a, m, -1);
    }
    const r = racha(d);
    const objetivoHecho = d.objetivos.some((o) => estadoObjetivo(o).completado);
    const prestamoPagado = d.prestamos.some((p) => (p.pagos || []).length && estadoPrestamo(p).meses === 0);
    return [
      { id: "primer-mes", nombre: "Primer mes cumpliendo", texto: "Terminar un mes dentro del presupuesto y los topes", ok: mesesCumplidos >= 1 },
      { id: "racha-3", nombre: "Tres meses seguidos", texto: "Cumplir tres meses seguidos", ok: r >= 3 },
      { id: "racha-6", nombre: "Medio año", texto: "Cumplir seis meses seguidos", ok: r >= 6 },
      { id: "ahorro-20", nombre: "Ahorrar el 20 %", texto: "Ahorrar al menos el 20 % de lo ingresado en un mes", ok: mejorAhorro >= 0.2 },
      { id: "objetivo", nombre: "Objetivo cumplido", texto: "Completar un objetivo de ahorro", ok: objetivoHecho },
      { id: "constancia", nombre: "Constancia", texto: "Apuntar 100 movimientos", ok: d.movimientos.length >= 100 },
      { id: "prestamo", nombre: "Sin deudas", texto: "Terminar de pagar un préstamo", ok: prestamoPagado },
    ];
  }

  // ── Balance por tramos: meses de un año, trimestres de un año o años ──
  // Devuelve un tramo por periodo: ingresos, gastos, balance (lo ahorrado o perdido),
  // si es futuro (aún no ha llegado) y el acumulado desde el primer tramo mostrado.
  function aniosConDatos(d) {
    const t = hoy();
    let min = t.getFullYear(), max = t.getFullYear();
    for (const m of d.movimientos) { const a = +m.fecha.slice(0, 4); if (a < min) min = a; if (a > max) max = a; }
    const r = [];
    for (let a = min; a <= max; a++) r.push(a);
    return r;
  }
  function balancePeriodos(d, modo, anio) {
    const t = hoy(), actual = claveMes(t.getFullYear(), t.getMonth() + 1);
    const porMes = new Map(); // "AAAA-MM" → [ingresos, gastos, nº]
    for (const m of d.movimientos) {
      const k = m.fecha.slice(0, 7);
      const v = porMes.get(k) || [0, 0, 0];
      if (m.tipo === "ingreso") v[0] += m.importe; else v[1] += m.importe;
      v[2]++;
      porMes.set(k, v);
    }
    const sumar = (desde, hasta) => {
      let ing = 0, gas = 0, n = 0;
      for (const [k, v] of porMes) if (k >= desde && k <= hasta) { ing += v[0]; gas += v[1]; n += v[2]; }
      return { ingresos: ing, gastos: gas, balance: ing - gas, movimientos: n, futuro: desde > actual, enCurso: desde <= actual && actual <= hasta };
    };
    const r = [];
    if (modo === "meses") {
      for (let m = 1; m <= 12; m++) {
        const k = claveMes(anio, m);
        r.push({ etiqueta: MESES[m - 1].slice(0, 3), nombre: `${MESES[m - 1]} de ${anio}`, anio, mes: m, ...sumar(k, k) });
      }
    } else if (modo === "trimestres") {
      for (let q = 1; q <= 4; q++) {
        const desde = claveMes(anio, q * 3 - 2), hasta = claveMes(anio, q * 3);
        r.push({ etiqueta: `T${q}`, nombre: `${q}.º trimestre de ${anio} (${MESES[q * 3 - 3].slice(0, 3).toLowerCase()}–${MESES[q * 3 - 1].slice(0, 3).toLowerCase()})`, anio, trimestre: q, ...sumar(desde, hasta) });
      }
    } else {
      for (const a of aniosConDatos(d)) r.push({ etiqueta: String(a), nombre: `Año ${a}`, anio: a, ...sumar(`${a}-01`, `${a}-12`) });
    }
    let acumulado = 0;
    for (const p of r) { if (!p.futuro) acumulado += p.balance; p.acumulado = p.futuro ? null : acumulado; }
    return r;
  }

  // ───────── Gastos compartidos con amigos ─────────
  // Un gasto compartido: { id, fecha, concepto, categoria, total, pagador: "yo" | idAmigo,
  //   partes: { yo: céntimos, idAmigo: céntimos, ... }, mov: id del movimiento con «mi parte» (o null) }
  // Una liquidación (saldar cuentas): { id, fecha, persona, importe, sentido: "me-paga" | "le-pago" }
  // Solo importa lo que cada amigo tiene pendiente CONMIGO (lo que se deben entre ellos no se lleva).

  // Reparte un total a partes iguales; los céntimos que sobran van a los primeros
  function repartir(total, ids) {
    const r = {};
    if (!ids.length) return r;
    const base = Math.floor(total / ids.length);
    let resto = total - base * ids.length;
    for (const id of ids) { r[id] = base + (resto > 0 ? 1 : 0); if (resto > 0) resto--; }
    return r;
  }

  // Saldo con cada amigo: positivo = te debe; negativo = le debes
  function saldosCompartidos(d) {
    const s = {};
    for (const p of d.personas) s[p.id] = 0;
    const sumar = (id, v) => { s[id] = (s[id] || 0) + v; };
    for (const c of d.compartidos) {
      if (c.pagador === "yo") { for (const [id, v] of Object.entries(c.partes || {})) if (id !== "yo") sumar(id, v); }
      else if (c.partes && c.partes.yo) sumar(c.pagador, -c.partes.yo);
    }
    for (const l of d.liquidaciones) sumar(l.persona, l.sentido === "me-paga" ? -l.importe : l.importe);
    return s;
  }
  function totalesCompartidos(d) {
    let meDeben = 0, debo = 0;
    for (const v of Object.values(saldosCompartidos(d))) { if (v > 0) meDeben += v; else debo -= v; }
    return { meDeben, debo };
  }
  // Historial con un amigo (lo más reciente primero): qué gasto o pago cambió el saldo y cuánto
  function historialPersona(d, id) {
    const r = [];
    for (const c of d.compartidos) {
      if (c.pagador === "yo" && c.partes && c.partes[id]) r.push({ fecha: c.fecha, texto: c.concepto, detalle: "Pagaste tú", efecto: c.partes[id], compartido: c.id });
      else if (c.pagador === id && c.partes && c.partes.yo) r.push({ fecha: c.fecha, texto: c.concepto, detalle: "Pagó él/ella", efecto: -c.partes.yo, compartido: c.id });
    }
    for (const l of d.liquidaciones) if (l.persona === id)
      r.push({ fecha: l.fecha, texto: l.sentido === "me-paga" ? "Te pagó" : "Le pagaste", detalle: "Saldar cuentas", efecto: l.sentido === "me-paga" ? -l.importe : l.importe, liquidacion: l.id });
    return r.sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
  }

  // ───────── Recordatorios para el calendario (.ics) ─────────
  // Crea un archivo de calendario con los fijos y las cuotas de préstamos, repetidos cada mes.
  // El calendario del dispositivo es quien avisa: la app no necesita conectarse a nada.
  function calendarioICS(d, { avisar = "antes", ingresos = false } = {}) {
    const t = hoy();
    const dos = (n) => String(n).padStart(2, "0");
    const fechaICS = (a, m, dia) => `${a}${dos(m)}${dos(dia)}`;
    const ahora = new Date();
    const sello = `${ahora.getUTCFullYear()}${dos(ahora.getUTCMonth() + 1)}${dos(ahora.getUTCDate())}T${dos(ahora.getUTCHours())}${dos(ahora.getUTCMinutes())}${dos(ahora.getUTCSeconds())}Z`;
    const escapar = (x) => String(x).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    // Las líneas largas se parten (norma del formato): máximo 75 bytes, la continuación empieza con un espacio
    const plegar = (linea) => {
      const partes = [];
      let actual = "", bytes = 0;
      for (const ch of linea) {
        const b = new TextEncoder().encode(ch).length;
        if (bytes + b > (partes.length ? 74 : 75)) { partes.push(actual); actual = ""; bytes = 0; }
        actual += ch; bytes += b;
      }
      partes.push(actual);
      return partes.join("\r\n ");
    };
    // Primer día del cargo desde hoy (si el mes no tiene ese día, el último del mes)
    const primera = (dia) => {
      let a = t.getFullYear(), m = t.getMonth() + 1;
      if (Math.min(dia, diasMes(a, m)) < t.getDate()) [a, m] = sumarMeses(a, m, 1);
      return fechaICS(a, m, Math.min(dia, diasMes(a, m)));
    };
    // Regla de repetición: el día X de cada mes; para el 29, 30 o 31, el último día disponible
    const regla = (dia, veces) => {
      const base = dia <= 28 ? `FREQ=MONTHLY;BYMONTHDAY=${dia}` : `FREQ=MONTHLY;BYMONTHDAY=${Array.from({ length: dia - 27 }, (_, i) => 28 + i).join(",")};BYSETPOS=-1`;
      return base + (veces > 0 ? `;COUNT=${veces}` : "");
    };
    const alarma = avisar === "nada" ? [] : ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Recordatorio de pago",
      avisar === "antes" ? "TRIGGER:-PT15H" : "TRIGGER:PT9H", "END:VALARM"]; // el día antes a las 9:00, o el mismo día a las 9:00
    const evento = (uid, dia, titulo, descripcion, veces) => ["BEGIN:VEVENT", `UID:${uid}@oasis`, `DTSTAMP:${sello}`,
      `DTSTART;VALUE=DATE:${primera(dia)}`, `RRULE:${regla(dia, veces)}`, `SUMMARY:${escapar(titulo)}`, `DESCRIPTION:${escapar(descripcion)}`,
      "TRANSP:TRANSPARENT", ...alarma, "END:VEVENT"];
    const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Oasis//Control de gastos//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Oasis · pagos del mes"];
    let n = 0;
    for (const f of [...d.fijos].sort((a, b) => a.dia - b.dia)) {
      if (f.tipo === "ingreso" && !ingresos) continue;
      lineas.push(...evento(`fijo-${f.id}`, f.dia, `${f.tipo === "ingreso" ? "Cobro" : "Pago"}: ${f.concepto} · ${euros(f.importe)}`,
        `${f.tipo === "ingreso" ? "Ingreso" : "Gasto"} fijo apuntado en Oasis (${f.categoria}).`, 0));
      n++;
    }
    for (const p of d.prestamos) {
      if (!(p.cuota > 0)) continue;
      const e = estadoPrestamo(p);
      if (e.meses === 0) continue;
      lineas.push(...evento(`prestamo-${p.id}`, +p.inicio.slice(8, 10) || 1, `Cuota: ${p.nombre} · ${euros(p.cuota)}`, "Cuota del préstamo apuntado en Oasis.", e.meses > 0 ? e.meses : 0));
      n++;
    }
    lineas.push("END:VCALENDAR");
    return { texto: lineas.map(plegar).join("\r\n") + "\r\n", eventos: n };
  }

  // ───────── Apuntar rápido con una frase («café 3,50», «3,50 € de café», «+1200 nómina») ─────────
  function interpretarFrase(d, frase) {
    let t = String(frase || "").trim();
    if (!t) return null;
    // el importe: el primer número (con coma o punto decimal), con o sin «€» / «euros»
    const m = t.match(/(^|[\s+])(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?|eur)?(?=\s|$|[.,;!?])/i);
    if (!m) return null;
    const importe = aCentimos(m[2]);
    if (!(importe > 0)) return null;
    let concepto = (t.slice(0, m.index) + " " + t.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim();
    const signoMas = /^\+/.test(t) || /(^|\s)\+\s*$/.test(t.slice(0, m.index + 1));
    concepto = concepto.replace(/^\+\s*/, "").replace(/^(de|en|del|por|para)\s+/i, "").replace(/[.,;!?]+$/, "").trim();
    // ¿ingreso?: si empieza por «+» o habla de cobrar
    const ingreso = signoMas || /\b(n[oó]mina|cobr[eéoa]|cobro|ingreso|me (han )?pagad[oa]|me pag[oó]|sueldo|bizum recibido)\b/i.test(concepto);
    // la categoría: si nombras una («ocio», «comida»…) se usa y se quita del concepto; si no, tus reglas o tu historial
    let categoria = null;
    for (const c of [...d.categorias].sort((a, b) => b.length - a.length)) {
      const re = new RegExp(`(^|\\s)(en |de )?${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`, "i");
      if (normal(concepto) !== normal(c) && re.test(concepto)) { categoria = c; concepto = concepto.replace(re, " ").replace(/\s+/g, " ").trim(); break; }
    }
    if (!categoria) categoria = categorizar(d, concepto);
    if (ingreso && !categoria) categoria = d.categorias.includes("Ingresos") ? "Ingresos" : null;
    concepto = concepto ? concepto[0].toUpperCase() + concepto.slice(1) : "";
    return { importe, concepto, categoria, tipo: ingreso ? "ingreso" : "gasto" };
  }

  return {
    fijarHoy, hoy, NUM_COLORES, CAT_PRESTAMOS, MESES, categoriasPorDefecto, datosNuevos, normalizar, nuevoID,
    aCentimos, aTexto, euros, eurosRedondo, conSigno, claveMes, diasMes, sumarMeses, iso, hoyISO, fechaISO, fechaES, fechaLarga,
    movimientosMes, totales, asegurarCategoria, renombrarCategoria, borrarCategoria, usosCategoria,
    hecho, marcar, anotarFijo, generarFijos, totalFijos, estadoPrestamo, prevision,
    PRIORIDADES, prioridadDe, estadoTopes, avisoGasto, disponible, mesCumplido, racha, resumenMes, estadoObjetivo,
    categorizar, palabraClave, leerCSV, importeBanco, fechaBanco, detectarColumnas, prepararImportacion, leerXLSX, combinar, logros, normal, aniosConDatos, balancePeriodos,
    repartir, saldosCompartidos, totalesCompartidos, historialPersona, calendarioICS, interpretarFrase,
  };
})();

if (typeof module !== "undefined") module.exports = L;
