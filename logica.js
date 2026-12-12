// Sigma (control de gastos) — LÓGICA: datos y cálculos.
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
      personas: [], compartidos: [], liquidaciones: [], cuentas: [], transferencias: [], cierres: [],
      futuros: [], papelera: [], presupuestosMes: {}, notasMes: {}, celebrados: [] };
    d.categorias.forEach((c, i) => { d.colores[c] = i % NUM_COLORES; });
    return d;
  }

  // Completa campos que falten (por si el formato cambia en el futuro)
  function normalizar(d) {
    const base = datosNuevos();
    d = Object.assign(base, d || {});
    for (const k of ["movimientos", "fijos", "prestamos", "objetivos", "reglas", "personas", "compartidos", "liquidaciones", "cuentas", "transferencias", "cierres", "futuros", "papelera", "celebrados"]) if (!Array.isArray(d[k])) d[k] = [];
    for (const k of ["prioridades", "topes", "opciones", "presupuestosMes", "notasMes"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
    // Papelera: lo borrado se guarda 30 días
    const limite = Date.now() - 30 * 86400000;
    d.papelera = d.papelera.filter((x) => x && x.mov && x.borrado > limite);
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

  // Un número escrito a la española: «12,50», «1.250,50», «12.5» o «1.500»
  function numeroES(t) {
    if (!t) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if ((t.match(/\./g) || []).length === 1 && t.length - t.indexOf(".") === 4) t = t.replace(".", "");
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    return Number(t);
  }
  // Cuentas en el importe: «12,50+3,20», «45/3», «2x3,5», «(10+5)*2». Sin eval: un pequeño analizador.
  function calcular(t) {
    const tok = t.replace(/[×xX]/g, "*").replace(/÷/g, "/").replace(/−/g, "-").match(/\d[\d.,]*|[-+*/()]/g);
    if (!tok || tok.join("") !== t.replace(/[×xX]/g, "*").replace(/÷/g, "/").replace(/−/g, "-")) return null;
    let i = 0;
    const exp = () => { let v = term(); while (v != null && (tok[i] === "+" || tok[i] === "-")) { const o = tok[i++], w = term(); if (w == null) return null; v = o === "+" ? v + w : v - w; } return v; };
    const term = () => { let v = fac(); while (v != null && (tok[i] === "*" || tok[i] === "/")) { const o = tok[i++], w = fac(); if (w == null || (o === "/" && w === 0)) return null; v = o === "*" ? v * w : v / w; } return v; };
    const fac = () => {
      const x = tok[i++];
      if (x === "-") { const v = fac(); return v == null ? null : -v; }
      if (x === "(") { const v = exp(); if (tok[i++] !== ")") return null; return v; }
      return x == null ? null : numeroES(x);
    };
    const v = exp();
    return i === tok.length && v != null && isFinite(v) ? v : null;
  }
  function aCentimos(t) {
    t = String(t ?? "").replace(/[\s€]/g, "");
    if (!t) return null;
    if (/[+*/×xX÷()]/.test(t) || /.[-−]/.test(t)) {
      const v = calcular(t);
      return v == null ? null : Math.round(v * 100);
    }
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

  // Para las cuentas: fuera lo marcado «no contar en el presupuesto»; una devolución resta del gasto de su categoría
  const contables = (lista) => lista.filter((x) => !x.noCuenta).map((x) => (x.devolucion && x.tipo === "ingreso" ? { ...x, tipo: "gasto", importe: -x.importe } : x));
  // listado = true: tal cual, para enseñar la lista de movimientos
  function movimientosMes(d, a, m, listado = false) {
    const c = claveMes(a, m);
    const r = d.movimientos.filter((x) => x.fecha.startsWith(c))
      .sort((x, y) => (y.fecha.localeCompare(x.fecha)) || y.id.localeCompare(x.id));
    return listado ? r : contables(r);
  }
  // Presupuesto de un mes: el especial de ese mes, si lo hay; si no, el normal
  const presupuestoDe = (d, a, m) => { const e = (d.presupuestosMes || {})[claveMes(a, m)]; return e > 0 ? e : d.presupuesto || 0; };
  // Gastos futuros puntuales (matrícula, seguro…): { id, concepto, categoria, importe, mes: "AAAA-MM", pagado: fecha | null }
  const futurosMes = (d, a, m) => (d.futuros || []).filter((f) => f.mes === claveMes(a, m) && !f.pagado);
  function pagarFuturo(d, f, fecha) {
    const mov = { id: nuevoID(), fecha, concepto: f.concepto, categoria: f.categoria, importe: f.importe, tipo: "gasto", futuro: f.id };
    d.movimientos.push(mov); f.pagado = fecha;
    return mov;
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
        if (!hecho(f, c) && tocaEnMes(f, a, m)) {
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

  const esVariable = (m) => !m.fijo && !m.prestamo && !m.futuro;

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
    const tf = fijosDelMes(d, a, m);
    let cuotas = 0;
    for (const pr of d.prestamos) {
      const e = estadoPrestamo(pr);
      if (pr.cuota > 0 && e.pendiente + e.acumulado > 0) cuotas += pr.cuota;
    }
    p.fijos = tf.gastos + cuotas + (p.momento >= 0 ? futurosMes(d, a, m).reduce((s, f) => s + f.importe, 0) : 0);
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
    const pres = presupuestoDe(d, a, m);
    if (pres > 0) {
      const antes = totales(lista).gastos, despues = antes + importe;
      r.presupuesto = { tope: pres, antes, despues, frac: despues / pres, nivel: nivelDe(despues / pres), exceso: Math.max(0, despues - pres) };
    }
    return r.categoria || r.presupuesto ? r : null;
  }

  // ───────── "Te quedan X € · Y € al día" ─────────
  // Lo que queda del presupuesto, descontando los fijos y cuotas que aún llegarán este mes.
  function disponible(d, a, m) {
    const pres = presupuestoDe(d, a, m);
    if (!(pres > 0)) return null;
    const lista = movimientosMes(d, a, m);
    const gastado = totales(lista).gastos;
    const clave = claveMes(a, m);
    let pendientes = 0;
    const detallePendientes = [];
    for (const f of d.fijos) if (f.tipo === "gasto" && tocaEnMes(f, a, m) && !hecho(f, clave)) { pendientes += f.importe; detallePendientes.push(f.concepto); }
    let huchas = 0;
    if (clave === claveMes(hoy().getFullYear(), hoy().getMonth() + 1)) { const hp = huchasPendientesMes(d); huchas = hp.total; detallePendientes.push(...hp.detalle); }
    for (const p of d.prestamos) {
      if (!(p.cuota > 0)) continue;
      const e = estadoPrestamo(p);
      if (e.pendiente + e.acumulado <= 0) continue;
      if (!(p.pagos || []).some((pg) => pg.fecha.startsWith(clave))) { pendientes += p.cuota; detallePendientes.push(p.nombre); }
    }
    for (const f of futurosMes(d, a, m)) { pendientes += f.importe; detallePendientes.push(f.concepto); }
    const restante = pres - gastado - pendientes - huchas;
    const dia = diaHoySi(a, m);
    const total = diasMes(a, m);
    const dias = dia ? total - dia + 1 : (clave > claveMes(hoy().getFullYear(), hoy().getMonth() + 1) ? total : 0);
    let prescindibles = null;
    for (const t of estadoTopes(d, a, m)) {
      if (t.prioridad !== "prescindible") continue;
      prescindibles = (prescindibles || 0) + Math.max(0, t.quedan);
    }
    // Presupuesto semanal: lo que te toca de lunes a domingo (dentro de este mes), según lo que quedaba el lunes
    let semana = null;
    if (dia) {
      const h = hoy(), dow = (h.getDay() + 6) % 7; // 0 = lunes
      const lunes = Math.max(1, dia - dow), domingo = Math.min(total, dia - dow + 6);
      const desde = fechaISO(a, m, lunes);
      const gastadoSemana = lista.filter((x) => x.tipo === "gasto" && esVariable(x) && x.fecha >= desde).reduce((s, x) => s + x.importe, 0);
      const diasDesdeLunes = total - lunes + 1, diasSemana = domingo - lunes + 1;
      const asignado = Math.max(0, Math.trunc(((restante + gastadoSemana) * diasSemana) / diasDesdeLunes));
      semana = { asignado, gastado: gastadoSemana, quedan: asignado - gastadoSemana, desde: lunes, hasta: domingo };
    }
    return { presupuesto: pres, especial: pres !== (d.presupuesto || 0), gastado, pendientes, huchas, detallePendientes, restante, dias, porDia: dias > 0 ? Math.max(0, Math.trunc(restante / dias)) : 0, prescindibles, semana };
  }

  // ───────── Progreso: meses cumpliendo ─────────
  // Un mes se "cumple" si no pasaste del presupuesto ni de ningún tope.
  // null = no hay nada que medir (sin presupuesto ni topes, o mes sin movimientos)
  function mesCumplido(d, a, m) {
    const lista = movimientosMes(d, a, m);
    const hayTopes = Object.values(d.topes || {}).some((t) => t > 0);
    const pres = presupuestoDe(d, a, m);
    if (!lista.length || (!(pres > 0) && !hayTopes)) return null;
    if (pres > 0 && totales(lista).gastos > pres) return false;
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
      presupuesto: presupuestoDe(d, a, m), cumplido: mesCumplido(d, a, m),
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
  // Límites para que un archivo enorme o dañado (o una «bomba ZIP») no bloquee el navegador
  const MAX_ARCHIVO = 15 * 1024 * 1024;  // 15 MB por archivo
  const MAX_XML = 40 * 1024 * 1024;      // 40 MB por cada XML descomprimido del Excel
  const MAX_FILAS = 20000;
  function leerCSV(texto) {
    texto = String(texto).replace(/^﻿/, "");
    if (texto.length > MAX_ARCHIVO) throw new Error("El archivo es demasiado grande");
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
        if (filas.length > MAX_FILAS) throw new Error(`El archivo tiene más de ${MAX_FILAS} filas. Descarga un periodo más corto.`);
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
    if (u8.length > MAX_ARCHIVO) throw new Error("El archivo es demasiado grande");
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const dentro = (pos, largo) => { if (!(pos >= 0 && pos + largo <= u8.length)) throw new Error("El Excel está dañado"); };
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("No es un archivo Excel (.xlsx) válido");
    const n = dv.getUint16(eocd + 10, true);
    if (n > 5000) throw new Error("El Excel está dañado");
    let p = dv.getUint32(eocd + 16, true);
    const archivos = {};
    for (let k = 0; k < n; k++) {
      dentro(p, 46);
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("El Excel está dañado");
      const metodo = dv.getUint16(p + 10, true), comp = dv.getUint32(p + 20, true);
      const lnom = dv.getUint16(p + 28, true), lext = dv.getUint16(p + 30, true), lcom = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      dentro(p + 46, lnom);
      const nombre = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + lnom));
      archivos[nombre] = { metodo, comp, local };
      p += 46 + lnom + lext + lcom;
    }
    const leer = async (nombre) => {
      const a = archivos[nombre];
      if (!a) return null;
      dentro(a.local, 30);
      const ini = a.local + 30 + dv.getUint16(a.local + 26, true) + dv.getUint16(a.local + 28, true);
      dentro(ini, a.comp);
      const datos = u8.subarray(ini, ini + a.comp);
      if (a.metodo === 0) return new TextDecoder().decode(datos);
      if (a.metodo !== 8) throw new Error("Formato de Excel no compatible");
      // Se descomprime por trozos y se corta si pasa del límite (una «bomba ZIP» ocupa poco pero se descomprime en gigas)
      const lector = new Blob([datos]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      const trozos = []; let total = 0;
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        total += value.length;
        if (total > MAX_XML) { await lector.cancel().catch(() => {}); throw new Error("El Excel es demasiado grande al descomprimirlo"); }
        trozos.push(value);
      }
      const junto = new Uint8Array(total); let o = 0;
      for (const t of trozos) { junto.set(t, o); o += t.length; }
      return new TextDecoder().decode(junto);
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
      if (fila.length > 200) throw new Error("El Excel está dañado");
      if (fila.some((x) => x !== "" && x != null)) filas.push(Array.from(fila, (x) => (x == null ? "" : x)));
      if (filas.length > MAX_FILAS) throw new Error(`El Excel tiene más de ${MAX_FILAS} filas. Descarga un periodo más corto.`);
    }
    return filas;
  }

  // ───────── Combinar datos de otro dispositivo ─────────
  // Une sin duplicar (por identificador). Lo borrado en un dispositivo no se borra en el otro.
  function combinar(d, otro) {
    otro = normalizar(JSON.parse(JSON.stringify(otro)));
    const n = { movimientos: 0, fijos: 0, prestamos: 0, objetivos: 0, compartidos: 0, personas: 0, liquidaciones: 0, cuentas: 0, transferencias: 0, futuros: 0 };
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
    unir(d.cuentas, otro.cuentas || [], "cuentas");
    unir(d.transferencias, otro.transferencias || [], "transferencias");
    for (const c of otro.cierres || []) if (!d.cierres.includes(c)) d.cierres.push(c);
    const reglas = new Set(d.reglas.map((r) => normal(r.texto)));
    for (const r of otro.reglas) if (!reglas.has(normal(r.texto))) d.reglas.push(r);
    if (!(d.presupuesto > 0) && otro.presupuesto > 0) d.presupuesto = otro.presupuesto;
    for (const k of ["presupuestosMes", "notasMes"]) for (const [c, v] of Object.entries(otro[k] || {})) if (!(c in d[k])) d[k][c] = v;
    unir(d.futuros, otro.futuros || [], "futuros");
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
    for (const m of contables(d.movimientos)) {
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
    const escapar = (x) => String(x).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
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
    const primera = (dia, mesAnual) => {
      let a = t.getFullYear(), m = t.getMonth() + 1;
      if (mesAnual) { m = mesAnual; if (claveMes(a, m) < claveMes(t.getFullYear(), t.getMonth() + 1) || (m === t.getMonth() + 1 && Math.min(dia, diasMes(a, m)) < t.getDate())) a++; }
      else if (Math.min(dia, diasMes(a, m)) < t.getDate()) [a, m] = sumarMeses(a, m, 1);
      return fechaICS(a, m, Math.min(dia, diasMes(a, m)));
    };
    // Regla de repetición: el día X de cada mes; para el 29, 30 o 31, el último día disponible
    const regla = (dia, veces, mesAnual) => {
      const frec = mesAnual ? `FREQ=YEARLY;BYMONTH=${mesAnual}` : "FREQ=MONTHLY";
      const base = dia <= 28 ? `${frec};BYMONTHDAY=${dia}` : `${frec};BYMONTHDAY=${Array.from({ length: dia - 27 }, (_, i) => 28 + i).join(",")};BYSETPOS=-1`;
      return base + (veces > 0 ? `;COUNT=${veces}` : "");
    };
    const alarma = avisar === "nada" ? [] : ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Recordatorio de pago",
      avisar === "antes" ? "TRIGGER:-PT15H" : "TRIGGER:PT9H", "END:VALARM"]; // el día antes a las 9:00, o el mismo día a las 9:00
    const evento = (uid, dia, titulo, descripcion, veces, mesAnual) => ["BEGIN:VEVENT", `UID:${uid}@sigma`, `DTSTAMP:${sello}`,
      `DTSTART;VALUE=DATE:${primera(dia, mesAnual)}`, `RRULE:${regla(dia, veces, mesAnual)}`, `SUMMARY:${escapar(titulo)}`, `DESCRIPTION:${escapar(descripcion)}`,
      "TRANSP:TRANSPARENT", ...alarma, "END:VEVENT"];
    const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sigma//Control de gastos//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Sigma · pagos fijos"];
    let n = 0;
    for (const f of [...d.fijos].sort((a, b) => a.dia - b.dia)) {
      if (f.tipo === "ingreso" && !ingresos) continue;
      lineas.push(...evento(`fijo-${f.id}`, f.dia, `${f.tipo === "ingreso" ? "Cobro" : "Pago"}: ${f.concepto} · ${euros(f.importe)}`,
        `${f.tipo === "ingreso" ? "Ingreso" : "Gasto"} fijo${f.periodo === "anual" ? " anual" : ""} apuntado en Sigma (${f.categoria}).`, 0, f.periodo === "anual" ? +f.mes : 0));
      n++;
    }
    for (const p of d.prestamos) {
      if (!(p.cuota > 0)) continue;
      const e = estadoPrestamo(p);
      if (e.meses === 0) continue;
      lineas.push(...evento(`prestamo-${p.id}`, +p.inicio.slice(8, 10) || 1, `Cuota: ${p.nombre} · ${euros(p.cuota)}`, "Cuota del préstamo apuntado en Sigma.", e.meses > 0 ? e.meses : 0));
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

  // ═════════════════════════ NOVEDADES SIGMA (v3) ═════════════════════════

  // ───────── Fijos mensuales o anuales ─────────
  // Un fijo puede repetirse cada mes (por defecto) o una vez al año: { periodo: "anual", mes: 1..12 }
  const tocaEnMes = (f, a, m) => f.periodo !== "anual" || +f.mes === m;
  // Lo que suman los fijos en un mes concreto, o su equivalente mensual (anuales / 12) si no se indica mes
  function fijosDelMes(d, a, m) {
    let gastos = 0, ingresos = 0;
    for (const f of d.fijos) {
      const v = a ? (tocaEnMes(f, a, m) ? f.importe : 0) : (f.periodo === "anual" ? Math.round(f.importe / 12) : f.importe);
      f.tipo === "ingreso" ? (ingresos += v) : (gastos += v);
    }
    return { gastos, ingresos };
  }
  // Próxima fecha en que toca un fijo (AAAA-MM-DD), desde hoy
  function proximaFecha(f) {
    const h = hoy();
    let a = h.getFullYear(), m = h.getMonth() + 1;
    for (let i = 0; i < 14; i++) {
      if (tocaEnMes(f, a, m)) {
        const fecha = fechaISO(a, m, f.dia);
        if (fecha >= hoyISO() && !hecho(f, claveMes(a, m))) return fecha;
      }
      [a, m] = sumarMeses(a, m, 1);
    }
    return null;
  }

  // ───────── Suscripciones ─────────
  const esSuscripcion = (f) => f.tipo === "gasto" && (f.suscripcion === true || (f.suscripcion !== false && normal(f.categoria) === "suscripciones"));
  function suscripciones(d) {
    const lista = d.fijos.filter(esSuscripcion).map((f) => ({
      f, anual: f.periodo === "anual" ? f.importe : f.importe * 12,
      mensual: f.periodo === "anual" ? Math.round(f.importe / 12) : f.importe, proxima: proximaFecha(f),
    })).sort((x, y) => y.anual - x.anual);
    const anual = lista.reduce((s, x) => s + x.anual, 0);
    // renovaciones anuales en los próximos 45 días (para avisar)
    const h = hoyISO();
    const renovaciones = lista.filter((x) => x.f.periodo === "anual" && x.proxima && diasEntre(h, x.proxima) <= 45);
    return { lista, anual, mensual: Math.round(anual / 12), renovaciones };
  }

  // ───────── Cuentas (banco, efectivo, tarjeta, ahorro) y transferencias ─────────
  // cuenta: { id, nombre, tipo, saldoInicial (céntimos), fechaInicial "AAAA-MM-DD" }
  // Un movimiento sin cuenta va a la primera (la principal). Las transferencias no son gasto ni ingreso.
  const TIPOS_CUENTA = ["banco", "efectivo", "tarjeta", "ahorro"];
  const cuentaDe = (d, x) => (x.cuenta && d.cuentas.some((c) => c.id === x.cuenta) ? x.cuenta : d.cuentas.length ? d.cuentas[0].id : null);
  function saldoCuenta(d, id, hasta) {
    const c = d.cuentas.find((x) => x.id === id);
    if (!c) return 0;
    let s = c.saldoInicial || 0;
    const desde = c.fechaInicial || "0000-00-00";
    const dentro = (f) => f >= desde && (!hasta || f <= hasta);
    for (const m of d.movimientos) if (cuentaDe(d, m) === id && dentro(m.fecha)) s += m.tipo === "ingreso" ? m.importe : -m.importe;
    for (const t of d.transferencias) if (dentro(t.fecha)) { if (t.de === id) s -= t.importe; if (t.a === id) s += t.importe; }
    return s;
  }
  function saldos(d, hasta) {
    const lista = d.cuentas.map((c) => ({ cuenta: c, saldo: saldoCuenta(d, c.id, hasta) }));
    return { lista, total: lista.reduce((s, x) => s + x.saldo, 0) };
  }

  // ───────── Patrimonio: lo que tienes menos lo que debes ─────────
  function deudaA(d, hasta) {
    let total = 0;
    for (const p of d.prestamos) {
      if (hasta && p.inicio > hasta) continue;
      const copia = { ...p, pagos: (p.pagos || []).filter((x) => !hasta || x.fecha <= hasta) };
      const e = estadoPrestamo(copia);
      total += e.pendiente + (hasta ? 0 : e.acumulado); // hoy: también los intereses ya generados (como en Préstamos)
    }
    return total;
  }
  function patrimonio(d, hasta) {
    const s = saldos(d, hasta);
    const deuda = deudaA(d, hasta);
    const tc = hasta ? { meDeben: 0, debo: 0 } : totalesCompartidos(d);
    let apartado = 0;
    for (const o of d.objetivos) apartado += (o.aportaciones || []).filter((x) => !hasta || x.fecha <= hasta).reduce((t, x) => t + x.importe, 0);
    return { cuentas: s.total, detalle: s.lista, deuda, meDeben: tc.meDeben, debo: tc.debo, apartado, neto: s.total - deuda + tc.meDeben - tc.debo };
  }
  // Evolución al cierre de cada mes (los últimos n), desde que hay cuentas
  function historialPatrimonio(d, n = 12) {
    if (!d.cuentas.length) return [];
    const inicio = d.cuentas.map((c) => c.fechaInicial || "9999").sort()[0].slice(0, 7);
    const h = hoy();
    const r = [];
    let [a, m] = sumarMeses(h.getFullYear(), h.getMonth() + 1, -(n - 1));
    for (let i = 0; i < n; i++) {
      const clave = claveMes(a, m);
      if (clave >= inicio) {
        const fin = clave === claveMes(h.getFullYear(), h.getMonth() + 1) ? hoyISO() : fechaISO(a, m, 31);
        const p = patrimonio(d, fin);
        r.push({ a, m, clave, neto: p.neto, cuentas: p.cuentas, deuda: p.deuda });
      }
      [a, m] = sumarMeses(a, m, 1);
    }
    return r;
  }

  // ───────── Gasto medio mensual (para el colchón y el índice) ─────────
  function gastoMedioMensual(d, n = 6) {
    const h = hoy();
    let [a, m] = [h.getFullYear(), h.getMonth() + 1];
    let suma = 0, meses = 0;
    for (let i = 0; i < 24 && meses < n; i++) {
      [a, m] = sumarMeses(a, m, -1);
      const lista = movimientosMes(d, a, m);
      if (!lista.length) continue;
      suma += totales(lista).gastos; meses++;
    }
    return meses ? Math.round(suma / meses) : 0;
  }

  // ───────── Colchón de emergencia y huchas para gastos anuales ─────────
  // Son objetivos con un tipo especial:
  //   colchón: { tipo: "colchon", mesesColchon: 3..6 } → su meta = gasto medio mensual × meses (se recalcula)
  //   hucha:   { tipo: "hucha", meta: lo que cuesta al año, fecha: mes en que se paga } → al pagarlo, se renueva para el año siguiente
  function actualizarColchon(d) {
    const media = gastoMedioMensual(d);
    for (const o of d.objetivos) if (o.tipo === "colchon" && media > 0) o.meta = media * (o.mesesColchon || 3);
    return media;
  }
  function renovarHucha(o) {
    o.ciclos = o.ciclos || [];
    o.ciclos.push({ fecha: o.fecha, ahorrado: (o.aportaciones || []).reduce((s, x) => s + x.importe, 0) });
    o.aportaciones = [];
    const [a, m] = sumarMeses(+o.fecha.slice(0, 4), +o.fecha.slice(5, 7), 12);
    o.fecha = claveMes(a, m);
    o.creado = hoyISO();
  }
  // Lo que aún hay que apartar este mes para las huchas (cuenta en «te quedan»)
  function huchasPendientesMes(d) {
    const clave = claveMes(hoy().getFullYear(), hoy().getMonth() + 1);
    let total = 0; const detalle = [];
    for (const o of d.objetivos) {
      if (o.tipo !== "hucha") continue;
      const e = estadoObjetivo(o);
      if (e.completado || !(e.porMes > 0)) continue;
      const yaEsteMes = (o.aportaciones || []).filter((x) => x.fecha.startsWith(clave)).reduce((s, x) => s + x.importe, 0);
      const falta = Math.max(0, Math.min(e.porMes, e.falta) - yaEsteMes);
      if (falta > 0) { total += falta; detalle.push(o.nombre); }
    }
    return { total, detalle };
  }

  // ───────── Gastos inusuales ─────────
  // Si un gasto es 3 veces (o más) lo normal en su categoría y al menos 20 € más, se avisa.
  function gastoInusual(d, cat, importe, fecha, excluirId) {
    if (!(importe > 0) || !cat || !fecha) return null;
    const desde = (() => { const t = new Date(+fecha.slice(0, 4), +fecha.slice(5, 7) - 1, +fecha.slice(8) - 180); return iso(t); })();
    const previos = d.movimientos.filter((x) => x.tipo === "gasto" && x.categoria === cat && x.id !== excluirId && !x.fijo && !x.prestamo && x.fecha >= desde && x.fecha <= fecha)
      .map((x) => x.importe).sort((x, y) => x - y);
    if (previos.length < 4) return null;
    const mediana = previos.length % 2 ? previos[(previos.length - 1) / 2] : Math.round((previos[previos.length / 2 - 1] + previos[previos.length / 2]) / 2);
    if (mediana <= 0 || importe < mediana * 3 || importe - mediana < 2000) return null;
    return { mediana, veces: Math.round((importe / mediana) * 10) / 10 };
  }

  // ───────── Regla 50/30/20 ─────────
  // Necesidades (categorías esenciales) 50 % · deseos (importantes y prescindibles) 30 % · ahorro 20 %
  function regla503020(d, a, m) {
    const lista = movimientosMes(d, a, m);
    const t = totales(lista);
    let necesidades = 0, deseos = 0;
    for (const x of lista) if (x.tipo === "gasto") (prioridadDe(d, x.categoria) === "esencial" ? (necesidades += x.importe) : (deseos += x.importe));
    const ahorro = t.ingresos - t.gastos;
    const pct = (v) => (t.ingresos > 0 ? Math.round((v * 100) / t.ingresos) : null);
    const r = { ingresos: t.ingresos, necesidades, deseos, ahorro, pct: { necesidades: pct(necesidades), deseos: pct(deseos), ahorro: pct(ahorro) }, consejo: null };
    if (t.ingresos > 0) {
      if (r.pct.ahorro < 20) r.consejo = r.pct.deseos > 30 ? `Los caprichos se llevan el ${r.pct.deseos} %: recortarlos te acerca al 20 % de ahorro.`
        : r.pct.necesidades > 50 ? `Lo esencial se lleva el ${r.pct.necesidades} %: es difícil de recortar, pero revisa fijos y suscripciones.` : "Te falta poco para ahorrar el 20 %.";
      else r.consejo = `Ahorras el ${r.pct.ahorro} %: por encima del 20 % recomendado.`;
    }
    return r;
  }

  // ───────── Índice Sigma: tu salud financiera de 0 a 100 ─────────
  // Ahorro 30 · presupuesto 15 · topes 15 · colchón 25 · deuda 15
  function indiceSigma(d, a, m) {
    const lista = movimientosMes(d, a, m);
    const t = totales(lista);
    const partes = [];
    const lim = (x) => Math.max(0, Math.min(1, x));
    // 1. Ahorro: el 20 % de lo que ingresas da la puntuación completa
    const tasa = t.ingresos > 0 ? (t.ingresos - t.gastos) / t.ingresos : 0;
    partes.push({ clave: "ahorro", nombre: "Ahorro", max: 30, puntos: Math.round(lim(tasa / 0.2) * 30),
      texto: t.ingresos > 0 ? `Ahorras el ${Math.round(tasa * 100)} % de lo que ingresas (objetivo: 20 %).` : "Apunta tus ingresos para medir cuánto ahorras." });
    // 2. Presupuesto
    const pres = presupuestoDe(d, a, m);
    if (pres > 0) {
      const exceso = Math.max(0, t.gastos - pres);
      partes.push({ clave: "presupuesto", nombre: "Presupuesto", max: 15, puntos: Math.round(15 * lim(1 - (exceso / pres) * 2)),
        texto: exceso ? `Te pasaste ${euros(exceso)} del presupuesto.` : "Dentro del presupuesto." });
    } else partes.push({ clave: "presupuesto", nombre: "Presupuesto", max: 15, puntos: 7, texto: "Pon un presupuesto mensual para sumar puntos aquí." });
    // 3. Topes por categoría
    const topes = estadoTopes(d, a, m);
    if (topes.length) {
      const ok = topes.filter((x) => x.nivel !== "pasado").length;
      partes.push({ clave: "topes", nombre: "Topes", max: 15, puntos: Math.round((15 * ok) / topes.length), texto: `${ok} de ${topes.length} topes respetados.` });
    } else partes.push({ clave: "topes", nombre: "Topes", max: 15, puntos: 7, texto: "Pon topes a lo prescindible para sumar puntos aquí." });
    // 4. Colchón: 3 meses de gastos guardados da la puntuación completa
    const media = gastoMedioMensual(d) || t.gastos;
    const colchon = d.objetivos.find((o) => o.tipo === "colchon");
    const guardado = colchon ? estadoObjetivo(colchon).ahorrado : d.cuentas.length ? Math.max(0, saldos(d).total) : 0;
    const mesesColchon = media > 0 ? guardado / media : 0;
    partes.push({ clave: "colchon", nombre: "Colchón", max: 25, puntos: Math.round(lim(mesesColchon / 3) * 25),
      texto: guardado > 0 ? `Tienes ${String(Math.round(mesesColchon * 10) / 10).replace(".", ",")} meses de gastos guardados (objetivo: 3).` : colchon ? "Empieza a apartar dinero en tu colchón de emergencia." : "Crea un colchón de emergencia o añade tus cuentas." });
    // 5. Deuda: cuotas de préstamos frente a ingresos (≤ 10 % es perfecto; ≥ 40 % es demasiado)
    let cuotas = 0;
    for (const p of d.prestamos) { const e = estadoPrestamo(p); if (p.cuota > 0 && e.pendiente + e.acumulado > 0) cuotas += p.cuota; }
    const ratio = t.ingresos > 0 ? cuotas / t.ingresos : cuotas > 0 ? 1 : 0;
    partes.push({ clave: "deuda", nombre: "Deuda", max: 15, puntos: Math.round(15 * lim(1 - (ratio - 0.1) / 0.3)),
      texto: cuotas ? `Las cuotas se llevan el ${Math.round(ratio * 100)} % de tus ingresos.` : "Sin préstamos que pagar." });
    const total = partes.reduce((s, x) => s + x.puntos, 0);
    const nivel = total >= 80 ? "Excelente" : total >= 60 ? "Bien" : total >= 40 ? "Mejorable" : "En riesgo";
    const flojo = [...partes].sort((x, y) => x.puntos / x.max - y.puntos / y.max)[0];
    return { total, nivel, partes, mejorar: flojo };
  }

  // ───────── Cierre de mes: repartir lo que sobró entre tus objetivos ─────────
  function sobranteMes(d, a, m) {
    const t = totales(movimientosMes(d, a, m));
    const clave = claveMes(a, m);
    let aportado = 0;
    for (const o of d.objetivos) for (const x of o.aportaciones || []) if (x.fecha.startsWith(clave)) aportado += x.importe;
    return Math.max(0, t.ingresos - t.gastos - aportado);
  }
  // Propuesta: primero el colchón, luego las huchas y los objetivos que vencen antes; a cada uno lo que necesita al mes
  function repartoSobrante(d, sobrante) {
    const activos = d.objetivos.map((o) => ({ o, e: estadoObjetivo(o) })).filter((x) => !x.e.completado && x.e.falta > 0);
    const orden = (x) => (x.o.tipo === "colchon" ? 0 : x.o.tipo === "hucha" ? 1 : 2);
    activos.sort((x, y) => orden(x) - orden(y) || String(x.o.fecha || "9999").localeCompare(String(y.o.fecha || "9999")));
    const r = [];
    let queda = sobrante;
    for (const x of activos) {
      if (queda <= 0) break;
      const v = Math.min(queda, x.e.falta, x.e.porMes > 0 ? x.e.porMes : x.e.falta);
      if (v > 0) { r.push({ id: x.o.id, nombre: x.o.nombre, importe: v }); queda -= v; }
    }
    // lo que sobre, al primero que aún lo necesite
    for (const x of r) {
      if (queda <= 0) break;
      const ex = activos.find((y) => y.o.id === x.id);
      const extra = Math.min(queda, ex.e.falta - x.importe);
      if (extra > 0) { x.importe += extra; queda -= extra; }
    }
    return { reparto: r, sinAsignar: queda };
  }
  // Fijos manuales que se quedaron sin anotar en un mes
  const fijosSinAnotar = (d, a, m) => d.fijos.filter((f) => !f.auto && tocaEnMes(f, a, m) && (!f.desde || f.desde <= claveMes(a, m)) && !hecho(f, claveMes(a, m)));

  // ───────── Estado de cuentas mensual (informe) ─────────
  function estadoCuentas(d, a, m) {
    const lista = movimientosMes(d, a, m);
    const t = totales(lista);
    const clave = claveMes(a, m);
    const [pa, pm] = sumarMeses(a, m, -1);
    const finAnterior = fechaISO(pa, pm, 31), fin = fechaISO(a, m, 31);
    const conCuentas = d.cuentas.length > 0;
    const p = prevision(d, a, m);
    const porCat = gastosPorCategoria(lista);
    const cats = new Set([...Object.keys(porCat), ...Object.keys(d.topes || {}).filter((k) => d.topes[k] > 0)]);
    const filas = [...cats].map((c) => {
      const previsto = d.topes && d.topes[c] > 0 ? d.topes[c] : p.mediaCat[c] || 0;
      const real = porCat[c] || 0;
      return { categoria: c, previsto, real, diferencia: previsto - real, tope: !!(d.topes && d.topes[c] > 0) };
    }).sort((x, y) => y.real - x.real);
    const topes = estadoTopes(d, a, m);
    return {
      a, m, clave, numero: clave, ingresos: t.ingresos, gastos: t.gastos, ahorro: t.ingresos - t.gastos,
      tasa: t.ingresos > 0 ? Math.round(((t.ingresos - t.gastos) * 100) / t.ingresos) : null,
      saldoInicial: conCuentas ? saldos(d, finAnterior).total : null, saldoFinal: conCuentas ? saldos(d, fin).total : null,
      filas, presupuesto: presupuestoDe(d, a, m), cumplido: mesCumplido(d, a, m),
      topesCumplidos: topes.filter((x) => x.nivel !== "pasado").length, topesTotal: topes.length,
      indice: indiceSigma(d, a, m), movimientos: lista.length,
    };
  }

  // ───────── Notas y etiquetas (#viaje-roma) ─────────
  function etiquetasDe(x) {
    const r = new Set();
    for (const m of String((x.concepto || "") + " " + (x.nota || "")).matchAll(/#([\p{L}\p{N}_-]+)/gu)) r.add(m[1].toLowerCase());
    return [...r];
  }
  function resumenEtiquetas(d) {
    const r = {};
    for (const x of d.movimientos) for (const e of etiquetasDe(x)) {
      const v = (r[e] = r[e] || { etiqueta: e, gastos: 0, ingresos: 0, n: 0, desde: x.fecha, hasta: x.fecha });
      x.tipo === "ingreso" ? (v.ingresos += x.importe) : (v.gastos += x.importe);
      v.n++; if (x.fecha < v.desde) v.desde = x.fecha; if (x.fecha > v.hasta) v.hasta = x.fecha;
    }
    return Object.values(r).sort((x, y) => (y.hasta.localeCompare(x.hasta)) || y.gastos - x.gastos);
  }

  // ───────── Exportar a Excel (CSV con «;» y coma decimal, como lo abre Excel en español) ─────────
  function exportarCSV(d) {
    const q = (v) => { const s = String(v ?? ""); return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    // Textos: si empiezan por = + - @ (o tabulador/retorno), Excel los tomaría como fórmula («CSV injection»).
    // Se les antepone un apóstrofo, que Excel muestra como texto normal.
    const t = (v) => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
    const nombreCuenta = (x) => { const id = cuentaDe(d, x); const c = d.cuentas.find((y) => y.id === id); return c ? c.nombre : ""; };
    const filas = [["Fecha", "Concepto", "Categoría", "Tipo", "Importe", "Cuenta", "Nota"]];
    for (const x of [...d.movimientos].sort((a, b) => a.fecha.localeCompare(b.fecha)))
      filas.push([x.fecha, t(x.concepto), t(x.categoria), x.tipo === "ingreso" ? "Ingreso" : "Gasto", (x.tipo === "ingreso" ? "" : "-") + aTexto(x.importe), t(nombreCuenta(x)), t(x.nota || "")]);
    return "﻿" + filas.map((f) => f.map(q).join(";")).join("\r\n") + "\r\n";
  }

  // ───────── Código QR (para compartir la app), sin librerías ─────────
  // Modo byte, corrección de errores M, versiones 1 a 10. Devuelve una matriz de booleanos (true = negro).
  function codigoQR(texto) {
    const datos = Array.from(new TextEncoder().encode(texto));
    const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOQUES = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const modulosDatos = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
    const capacidad = (v) => Math.floor(modulosDatos(v) / 8) - ECC[v] * BLOQUES[v];
    let ver = 0;
    for (let v = 1; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + datos.length * 8 <= capacidad(v) * 8) { ver = v; break; }
    if (!ver) throw new Error("Texto demasiado largo para el QR");
    // bits: modo byte (0100), longitud, datos, terminador y relleno
    const bits = [];
    const poner = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    poner(4, 4); poner(datos.length, ver < 10 ? 8 : 16); for (const b of datos) poner(b, 8);
    const capBits = capacidad(ver) * 8;
    poner(0, Math.min(4, capBits - bits.length)); poner(0, (8 - (bits.length % 8)) % 8);
    for (let p = 0xec; bits.length < capBits; p ^= 0xec ^ 0x11) poner(p, 8);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    // Reed-Solomon en GF(256)
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z & 0xff; };
    const divisor = (g) => { const r = Array(g).fill(0); r[g - 1] = 1; let raiz = 1; for (let i = 0; i < g; i++) { for (let j = 0; j < g; j++) { r[j] = mul(r[j], raiz); if (j + 1 < g) r[j] ^= r[j + 1]; } raiz = mul(raiz, 2); } return r; };
    const resto = (dat, div) => { const r = Array(div.length).fill(0); for (const b of dat) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => (r[i] ^= mul(c, f))); } return r; };
    const nb = BLOQUES[ver], ecl = ECC[ver], crudos = Math.floor(modulosDatos(ver) / 8);
    const cortos = nb - (crudos % nb), largoCorto = Math.floor(crudos / nb), div = divisor(ecl);
    const bloques = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const dat = cw.slice(k, k + largoCorto - ecl + (i < cortos ? 0 : 1)); k += dat.length;
      const ec = resto(dat, div); if (i < cortos) dat.push(0); bloques.push(dat.concat(ec));
    }
    const final = [];
    for (let i = 0; i < bloques[0].length; i++) for (let j = 0; j < bloques.length; j++) if (i !== largoCorto - ecl || j >= cortos) final.push(bloques[j][i]);
    // dibujo
    const n = ver * 4 + 17;
    const mod = Array.from({ length: n }, () => Array(n).fill(false)), fun = Array.from({ length: n }, () => Array(n).fill(false));
    const fijar = (x, y, v) => { mod[y][x] = v; fun[y][x] = true; };
    const buscador = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) { const dist = Math.max(Math.abs(dx), Math.abs(dy)); fijar(x, y, dist !== 2 && dist !== 4); } } };
    for (let i = 0; i < n; i++) { fijar(6, i, i % 2 === 0); fijar(i, 6, i % 2 === 0); }
    buscador(3, 3); buscador(n - 4, 3); buscador(3, n - 4);
    if (ver > 1) {
      const na = Math.floor(ver / 7) + 2, paso = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (let p = n - 7; pos.length < na; p -= paso) pos.splice(1, 0, p);
      for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fijar(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
    const formato = (mask) => {
      const dat = (0 << 3) | mask; let r = dat; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((dat << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) fijar(8, i, bit(i));
      fijar(8, 7, bit(6)); fijar(8, 8, bit(7)); fijar(7, 8, bit(8));
      for (let i = 9; i < 15; i++) fijar(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) fijar(n - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) fijar(8, n - 15 + i, bit(i));
      fijar(8, n - 8, true);
    };
    formato(0);
    if (ver >= 7) {
      let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const b = (ver << 12) | r;
      for (let i = 0; i < 18; i++) { const v = ((b >>> i) & 1) !== 0, a = n - 11 + (i % 3), c = Math.floor(i / 3); fijar(a, c, v); fijar(c, a, v); }
    }
    for (let i = 0, der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const x = der - j, arriba = ((der + 1) & 2) === 0, y = arriba ? n - 1 - vert : vert;
        if (!fun[y][x] && i < final.length * 8) { mod[y][x] = ((final[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; }
      }
    }
    const MASCARAS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
    const aplicar = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fun[y][x] && MASCARAS[k](x, y)) mod[y][x] = !mod[y][x]; };
    const penal = () => {
      let p = 0, oscuros = 0;
      const lineas = [];
      for (let y = 0; y < n; y++) lineas.push(mod[y]);
      for (let x = 0; x < n; x++) lineas.push(mod.map((f) => f[x]));
      for (const l of lineas) {
        let run = 1;
        for (let i = 1; i <= n; i++) { if (i < n && l[i] === l[i - 1]) run++; else { if (run >= 5) p += 3 + run - 5; run = 1; } }
        const s = l.map((v) => (v ? 1 : 0)).join("");
        p += 40 * ((s.match(/(?=10111010000)/g) || []).length + (s.match(/(?=00001011101)/g) || []).length);
      }
      for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3; }
      for (const f of mod) for (const v of f) if (v) oscuros++;
      p += (Math.ceil(Math.abs(oscuros * 20 - n * n * 10) / (n * n)) - 1) * 10;
      return p;
    };
    let mejor = 0, minimo = Infinity;
    for (let k = 0; k < 8; k++) { aplicar(k); formato(k); const p = penal(); if (p < minimo) { minimo = p; mejor = k; } aplicar(k); }
    aplicar(mejor); formato(mejor);
    return mod;
  }

  // ───────── Comparar dos meses ─────────
  function compararMeses(d, a1, m1, a2, m2, hastaDia = 31) {
    const suma = (a, m) => {
      const r = { gastos: 0, ingresos: 0, cat: {} };
      for (const x of movimientosMes(d, a, m)) {
        if (+x.fecha.slice(8) > hastaDia) continue;
        if (x.tipo === "ingreso") r.ingresos += x.importe;
        else { r.gastos += x.importe; r.cat[x.categoria] = (r.cat[x.categoria] || 0) + x.importe; }
      }
      return r;
    };
    const A = suma(a1, m1), B = suma(a2, m2);
    const cats = [...new Set([...Object.keys(A.cat), ...Object.keys(B.cat)])]
      .map((c) => ({ categoria: c, a: A.cat[c] || 0, b: B.cat[c] || 0, dif: (A.cat[c] || 0) - (B.cat[c] || 0) }))
      .sort((x, y) => Math.abs(y.dif) - Math.abs(x.dif));
    return { a: A, b: B, dif: A.gastos - B.gastos, pct: B.gastos ? Math.round(((A.gastos - B.gastos) * 100) / B.gastos) : null, cats };
  }

  // ───────── ¿Ya lo habías apuntado? (mismo día, mismo importe y concepto parecido) ─────────
  function posibleRepetido(d, concepto, importe, fecha, tipo, excluirId) {
    if (!(importe > 0) || !fecha) return null;
    const c = normal(concepto || "");
    return d.movimientos.find((x) => x.id !== excluirId && x.fecha === fecha && x.importe === importe && x.tipo === tipo &&
      (!c || !normal(x.concepto) || normal(x.concepto).includes(c) || c.includes(normal(x.concepto)))) || null;
  }

  // ═════════════════════════ NOVEDADES SIGMA 4.1 ═════════════════════════
  // ───────── Aprender de lo que ya apuntaste: categoría y cuenta para «Añadir rápido» ─────────
  // 1) tus reglas y el mismo concepto exacto (como siempre); 2) si no, conceptos parecidos entre los últimos 400 movimientos
  // («café con Ana» ≈ «café», misma primera palabra…). Gana la categoría con más votos; los recientes pesan algo más.
  const HISTORIAL_APRENDER = 400;
  const parecidos = (c, x) => {
    if (!c || !x) return false;
    if (c === x) return true;
    if (c.length >= 3 && x.includes(c)) return true;
    if (x.length >= 3 && c.includes(x)) return true;
    const pc = c.split(" ")[0], px = x.split(" ")[0];
    return pc.length >= 4 && pc === px;
  };
  function votar(lista, clave) {
    const votos = new Map();
    lista.forEach((m, i) => { const k = clave(m); if (k) votos.set(k, (votos.get(k) || 0) + 1 + i / lista.length); });
    let mejor = null, max = 0;
    for (const [k, v] of votos) if (v > max) { mejor = k; max = v; }
    return mejor;
  }
  function sugerirCategoria(d, concepto, tipo) {
    const exacta = categorizar(d, concepto);
    if (exacta) return exacta;
    const c = normal(concepto);
    if (c.length < 3) return null;
    const ult = d.movimientos.slice(-HISTORIAL_APRENDER).filter((m) => (!tipo || m.tipo === tipo || (m.devolucion && tipo === "gasto")) && parecidos(c, normal(m.concepto)));
    return votar(ult, (m) => (d.categorias.includes(m.categoria) ? m.categoria : null));
  }
  // La cuenta: la del mismo concepto (o parecido) la última vez; si no, la que más usas en esa categoría; si no, la principal.
  function sugerirCuenta(d, concepto, categoria) {
    if (!d.cuentas.length) return null;
    const principal = d.cuentas[0].id;
    if (d.cuentas.length < 2) return principal;
    const c = normal(concepto);
    const ult = d.movimientos.slice(-HISTORIAL_APRENDER);
    for (let i = ult.length - 1; i >= 0; i--) if (c && normal(ult[i].concepto) === c) return cuentaDe(d, ult[i]);
    const par = c.length >= 3 ? ult.filter((m) => parecidos(c, normal(m.concepto))) : [];
    if (par.length) return votar(par, (m) => cuentaDe(d, m)) || principal;
    const deCat = categoria ? ult.filter((m) => m.categoria === categoria) : [];
    if (deCat.length >= 3) return votar(deCat, (m) => cuentaDe(d, m)) || principal;
    return principal;
  }

  // ───────── Modo demostración: datos inventados (nada se guarda) ─────────
  function datosDemo() {
    const d = datosNuevos();
    const h = hoy(), A = h.getFullYear(), M = h.getMonth() + 1;
    d.presupuesto = 120000;
    d.topes = { Ocio: 12000, Ropa: 8000 };
    d.cuentas = [{ id: "banco", nombre: "Banco", tipo: "banco", saldoInicial: 245000 }, { id: "efectivo", nombre: "Efectivo", tipo: "efectivo", saldoInicial: 52000 }];
    d.fijos = [
      { id: "f1", concepto: "Alquiler", categoria: "Casa", importe: 55000, tipo: "gasto", dia: 1, auto: true, hechos: [] },
      { id: "f2", concepto: "Nómina", categoria: "Ingresos", importe: 165000, tipo: "ingreso", dia: 1, auto: true, hechos: [] },
      { id: "f3", concepto: "Gimnasio", categoria: "Salud", importe: 3500, tipo: "gasto", dia: 5, auto: true, hechos: [] },
      { id: "f4", concepto: "Spotify", categoria: "Suscripciones", importe: 1099, tipo: "gasto", dia: 12, auto: true, hechos: [] },
    ];
    for (const f of d.fijos) f.desde = claveMes(...sumarMeses(A, M, -4));
    for (const c of d.cuentas) c.fechaInicial = fechaISO(...sumarMeses(A, M, -4), 1);
    const tipos = [["Mercadona", "Comida", 3200, 6500], ["Café", "Comida", 150, 320], ["Bus", "Transporte", 150, 150], ["Gasolina", "Transporte", 3500, 5500],
      ["Cine", "Ocio", 800, 1400], ["Cena con amigos", "Ocio", 1800, 3600], ["Farmacia", "Salud", 600, 1800], ["Libros", "Estudios", 1500, 3500], ["Zapatillas", "Ropa", 4500, 7900]];
    let semilla = 7;
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    for (let k = 4; k >= 0; k--) {
      const [a, m] = sumarMeses(A, M, -k);
      const tope = k === 0 ? h.getDate() : diasMes(a, m);
      for (const f of d.fijos) if (f.dia <= tope) anotarFijo(d, f, a, m);
      for (let dd = 1; dd <= tope; dd++) {
        const n = azar() < 0.55 ? 1 : azar() < 0.3 ? 2 : 0;
        for (let j = 0; j < n; j++) {
          const [con, cat, min, max] = tipos[Math.floor(azar() * tipos.length)];
          d.movimientos.push({ id: nuevoID(), fecha: fechaISO(a, m, dd), concepto: con, categoria: cat, importe: Math.round((min + azar() * (max - min)) / 5) * 5, tipo: "gasto", cuenta: azar() < 0.1 ? "efectivo" : undefined });
        }
      }
    }
    for (const x of d.movimientos) if (!x.cuenta) delete x.cuenta;
    d.objetivos = [
      { id: "o1", nombre: "Viaje a Roma", meta: 90000, fecha: claveMes(...sumarMeses(A, M, 6)), creado: fechaISO(...sumarMeses(A, M, -4), 1), aportaciones: [{ id: "a1", fecha: fechaISO(...sumarMeses(A, M, -3), 2), importe: 15000 }, { id: "a2", fecha: fechaISO(...sumarMeses(A, M, -1), 2), importe: 20000 }] },
      { id: "o2", nombre: "Ordenador nuevo", meta: 60000, fecha: claveMes(...sumarMeses(A, M, -1)), creado: fechaISO(...sumarMeses(A, M, -4), 1), aportaciones: [{ id: "a3", fecha: fechaISO(...sumarMeses(A, M, -2), 3), importe: 60000 }] },
    ];
    d.futuros = [{ id: "fu1", concepto: "Matrícula", categoria: "Estudios", importe: 45000, mes: claveMes(...sumarMeses(A, M, 2)), pagado: null }];
    d.cierres = [];
    for (let k = 1; k <= 4; k++) d.cierres.push(claveMes(...sumarMeses(A, M, -k)));
    d.resumenVisto = claveMes(...sumarMeses(A, M, -1));
    return normalizar(d);
  }

  return {
    fijarHoy, hoy, NUM_COLORES, CAT_PRESTAMOS, MESES, categoriasPorDefecto, datosNuevos, normalizar, nuevoID,
    aCentimos, aTexto, euros, eurosRedondo, conSigno, claveMes, diasMes, sumarMeses, iso, hoyISO, fechaISO, fechaES, fechaLarga,
    movimientosMes, totales, asegurarCategoria, renombrarCategoria, borrarCategoria, usosCategoria,
    hecho, marcar, anotarFijo, generarFijos, totalFijos, estadoPrestamo, prevision,
    PRIORIDADES, prioridadDe, estadoTopes, avisoGasto, disponible, mesCumplido, racha, resumenMes, estadoObjetivo,
    categorizar, palabraClave, leerCSV, importeBanco, fechaBanco, detectarColumnas, prepararImportacion, leerXLSX, combinar, logros, normal, aniosConDatos, balancePeriodos,
    repartir, saldosCompartidos, totalesCompartidos, historialPersona, calendarioICS, interpretarFrase,
    tocaEnMes, fijosDelMes, proximaFecha, esSuscripcion, suscripciones, TIPOS_CUENTA, cuentaDe, saldoCuenta, saldos, deudaA, patrimonio, historialPatrimonio,
    gastoMedioMensual, actualizarColchon, renovarHucha, huchasPendientesMes, gastoInusual, regla503020, indiceSigma, sobranteMes, repartoSobrante,
    fijosSinAnotar, estadoCuentas, etiquetasDe, resumenEtiquetas, exportarCSV, codigoQR, MAX_ARCHIVO, MAX_FILAS,
    calcular, contables, presupuestoDe, futurosMes, pagarFuturo, compararMeses, posibleRepetido, datosDemo,
    sugerirCategoria, sugerirCuenta,
  };
})();

if (typeof module !== "undefined") module.exports = L;
