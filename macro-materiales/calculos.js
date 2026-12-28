// Cálculos de Macro Materiales. Sin interfaz: se prueban con `node --test`.
const VARILLA = [
  { ref: '1/4"', kg: 1.49 }, { ref: '8,5 mm', kg: 2.68 }, { ref: '9 mm', kg: 3.0 },
  { ref: '3/8"', kg: 3.36 }, { ref: '12 mm', kg: 5.33 }, { ref: '1/2"', kg: 5.96 },
  { ref: '5/8"', kg: 9.31 }, { ref: '3/4"', kg: 13.41 },
];
const OTROS = ['Malla electrosoldada', 'Estribos y flejes', 'Alambre quemado', 'Tubería estructural',
  'Perfil placa fácil', 'Metaldeck', 'Bloquelón', 'Teja arquitectónica', 'Caballetes', 'Tornillos capuchón', 'Otro'];
const kgDe = ref => VARILLA.find(v => v.ref === ref)?.kg ?? 0;
const num = v => (v === '' || v == null || !Number.isFinite(+v) ? null : +v);
// El redondeo tolera el error binario y redondea como Excel.
const red = n => Math.round(n + 1e-7);

// Precio y costo del kilo, sin IVA, para una referencia y un cliente.
const kiloVenta = (cfg, ref, cli) => {
  const base = num(cli?.kilo) ?? num(cfg.kiloVenta);
  return base == null ? null : base + (num(cfg.ajustes?.[ref]) ?? 0);
};
const kiloCosto = (cfg, ref) => num(cfg.costos?.[ref]) ?? num(cfg.kiloCosto);

// Una línea: it = {tipo:'varilla'|'otro', ref, cant, kg, precio, costo}
// En varilla, precio y costo son por kilo; en otros, por unidad. Siempre sin IVA.
function linea(it, iva) {
  const cant = num(it.cant) ?? 0, kg = num(it.kg) ?? 0, precio = num(it.precio) ?? 0, costo = num(it.costo);
  const f = it.tipo === 'varilla' ? kg : 1;
  const sub = cant * red(f * precio);
  const total = cant * red(f * precio * (1 + iva));
  return { kg: cant * kg, sub, iva: total - sub, total, costo: costo == null ? null : cant * f * costo };
}

function pedido(p, despachos = []) {
  const iva = num(p.iva) ?? 0.19;
  const r = { kg: 0, sub: 0, iva: 0, total: 0, costo: 0, sinCosto: 0 };
  for (const it of p.items || []) {
    const l = linea(it, iva);
    r.kg += l.kg; r.sub += l.sub; r.iva += l.iva; r.total += l.total;
    if (l.costo == null) r.sinCosto++; else r.costo += l.costo;
  }
  const d = despachos.filter(x => x.pedidoId === p.id);
  r.flete = d.reduce((s, x) => s + (num(x.flete) ?? 0), 0);
  r.sinFlete = d.filter(x => num(x.flete) == null).length;
  r.pagado = (p.pagos || []).reduce((s, x) => s + (num(x.valor) ?? 0), 0);
  r.saldo = r.total - r.pagado;
  // Si falta algún costo, la utilidad no se calcula: mostrarla sería inflarla.
  r.bruta = r.sinCosto ? null : r.sub - r.costo;
  r.util = r.sinCosto ? null : r.bruta - r.flete;
  r.margen = r.util == null || !r.sub ? null : r.util / r.sub;
  r.pend = (p.items || []).map(it => ({ ...it, desp: despachado(p.id, it.id, d) }))
    .map(it => ({ ...it, falta: (num(it.cant) ?? 0) - it.desp }));
  r.estado = estado(p, d, r.pend);
  return r;
}
const despachado = (pid, iid, desp, salvo) => desp.filter(d => d.pedidoId === pid && d.id !== salvo)
  .reduce((s, d) => s + (num(d.cants?.[iid]) ?? 0), 0);

function estado(p, d, pend) {
  if (p.estado === 'Cotización' || p.estado === 'Cancelado') return p.estado;
  if (!d.length) return 'Por despachar';
  if (pend.some(i => i.falta > 0)) return 'Parcial';
  return d.some(x => x.estado !== 'Entregado') ? 'En ruta' : 'Entregado';
}
const esVenta = p => p.estado !== 'Cotización' && p.estado !== 'Cancelado';

// Resultado de un periodo ('2026-12'). Ventas por fecha de pedido; los fletes siguen a su pedido.
function resultado(periodo, pedidos, despachos, gastos) {
  const r = { n: 0, kg: 0, sub: 0, iva: 0, total: 0, costo: 0, flete: 0, sinCosto: 0, sinFlete: 0, gastos: 0, porCat: {}, porRef: {} };
  for (const p of pedidos) {
    if (!esVenta(p) || !(p.fecha || '').startsWith(periodo)) continue;
    const t = pedido(p, despachos);
    r.n++; r.kg += t.kg; r.sub += t.sub; r.iva += t.iva; r.total += t.total; r.costo += t.costo; r.flete += t.flete; r.sinFlete += t.sinFlete;
    if (t.sinCosto) r.sinCosto++;
    for (const it of p.items) {
      const l = linea(it, num(p.iva) ?? 0.19), k = it.ref;
      const x = r.porRef[k] ||= { ref: k, kg: 0, sub: 0, costo: 0, falta: false };
      x.kg += l.kg; x.sub += l.sub; if (l.costo == null) x.falta = true; else x.costo += l.costo;
    }
  }
  for (const g of gastos) if ((g.fecha || '').startsWith(periodo)) {
    r.gastos += num(g.valor) ?? 0; r.porCat[g.cat] = (r.porCat[g.cat] || 0) + (num(g.valor) ?? 0);
  }
  r.bruta = r.sinCosto ? null : r.sub - r.costo;
  r.util = r.sinCosto ? null : r.bruta - r.flete - r.gastos;
  r.margen = r.util == null || !r.sub ? null : r.util / r.sub;
  return r;
}

// Precio del kilo que deja un margen dado sobre la venta (0,08 = 8 %).
const precioPorMargen = (costo, flete, margen) => margen >= 1 ? null : Math.ceil((costo + flete) / (1 - margen));

// Frases que el manual de marca prohíbe por no poder demostrarse (Ley 1480 de 2011).
const PROHIBIDO = [/mejor(es)? precios?/i, /mejor(es)? marcas?/i, /leg[ií]tim/i, /m[aá]s barat/i, /n[uú]mero (uno|1)\b/i, /garantizad/i, /precios? imbatible/i];
const frasesRiesgo = t => PROHIBIDO.map(r => t.match(r)?.[0]).filter(Boolean);

if (typeof module !== 'undefined') module.exports = { VARILLA, kgDe, red, kiloVenta, kiloCosto, linea, pedido, despachado, resultado, precioPorMargen, frasesRiesgo, esVenta };
