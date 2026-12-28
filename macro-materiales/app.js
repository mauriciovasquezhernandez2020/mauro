{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = (n, d = 0) => (n ?? 0).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
const $c = n => n == null ? 'Falta costo' : (n < 0 ? '−' : '') + '$' + nf(Math.abs(Math.round(n)));
const ton = kg => nf(kg / 1000, 2) + ' t', pc = n => n == null ? '—' : nf(n * 100, 1) + ' %';
const p2 = n => String(n).padStart(2, '0');
const hoy = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const fch = f => f ? f.split('-').reverse().join('/') : '—';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const nomMes = m => MES[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const tel57 = t => { const d = String(t || '').replace(/\D/g, ''); return d.length === 10 ? '57' + d : d; };
const wa = (t, m) => `https://wa.me/${tel57(t)}?text=${encodeURIComponent(m)}`;
const opt = (l, v, vacio) => (vacio != null ? `<option value="">${e(vacio)}</option>` : '') + l.map(x => { const [k, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${e(k)}"${k === v ? ' selected' : ''}>${e(t)}</option>`; }).join('');

const COLS = ['clientes', 'pedidos', 'despachos', 'gastos', 'publicaciones'];
const CANAL = ['WhatsApp', 'Facebook', 'Instagram', 'TikTok', 'Referido', 'Visita', 'Cliente antiguo', 'Otro'];
const CATG = ['Publicidad', 'Cargue y descargue', 'Combustible', 'Comisiones', 'Arriendo', 'Nómina', 'Servicios', 'Impuestos y bancos', 'Otros'];
const TIPOC = ['Constructora', 'Ferretería', 'Contratista', 'Maestro de obra', 'Particular'];
const BASE = { iva: 0.19, kiloVenta: null, kiloCosto: null, ajustes: {}, costos: {}, mulaTon: 34, remision: 1, nit: '' };
const D = { cfg: { ...BASE }, clientes: [], pedidos: [], despachos: [], gastos: [], publicaciones: [] };
const S = { tab: 'inicio', mes: hoy().slice(0, 7), q: '', f: 'Activos', sim: { costo: '', flete: '', margen: '8' }, pub: { plan: 'obra', formato: 'post', foto: 'varilla', titulo: '', sub: '', texto: '', cli: '' } };
let ed = null, listo = false, db = null, bajar = null, armado = null;

/* Datos: base del artefacto en Claude, o este navegador si la página se abre por fuera. */
const local = {
  lee: () => { try { return JSON.parse(localStorage.getItem('macro') || '{}'); } catch { return {}; } },
  pon(c, i, v) { const t = this.lee(); (t[c] ||= {})[i] = v; if (!v) delete t[c][i]; localStorage.setItem('macro', JSON.stringify(t)); this.carga(); },
  carga() { const t = this.lee(); D.cfg = { ...BASE, ...t.config?.general }; for (const c of COLS) D[c] = Object.entries(t[c] || {}).map(([i, v]) => ({ ...v, id: i })); },
};
const limpio = o => { const x = JSON.parse(JSON.stringify(o)); delete x.id; return x; };
async function guarda(col, o) {
  if (!listo) { aviso('Los datos aún no cargan: espera un momento antes de guardar.'); return false; }
  try { if (db) await db.doc(`${col}/${o.id}`).set(limpio(o)); else local.pon(col, o.id, limpio(o)); if (!db) pinta(); return true; }
  catch (x) { toast(x.code === 'quota_exceeded' ? 'La base está llena: no se guardó.' : 'No se pudo guardar. Revisa la conexión e intenta de nuevo.'); return false; }
}
async function borra(col, i) { try { if (db) await db.doc(`${col}/${i}`).delete(); else { local.pon(col, i, null); pinta(); } return true; } catch { toast('No se pudo borrar. Intenta de nuevo.'); return false; } }
const guardaCfg = c => guarda('config', { ...c, id: 'general' });
function aviso(t) { const a = $('#aviso'); a.hidden = !t; a.textContent = t || ''; }
let tt; function toast(t) { const x = $('#toast'); x.textContent = t; x.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => x.classList.remove('on'), 3200); }

async function conecta() {
  if (!window.claude?.use) { local.carga(); listo = true; aviso('Modo de prueba: los datos se guardan solo en este navegador.'); return pinta(); }
  claude.use('downloads').then(d => { bajar = d; pinta(); }).catch(() => {});
  const reloj = setTimeout(() => aviso('Los datos están tardando en cargar. Revisa tu conexión.'), 10000);
  db = await claude.use('db').catch(() => null);
  if (!db) { clearTimeout(reloj); aviso('No se pudo abrir la base de datos. Entra con tu cuenta de Claude.'); $('#vista').innerHTML = '<p class="vacio">Sin conexión a los datos.</p>'; return; }
  const ok = new Set(), total = COLS.length + 1;
  const llega = (n, cache) => { if (!cache) ok.add(n); if (ok.size === total) { clearTimeout(reloj); if (!listo) aviso(''); listo = true; } if (listo || ok.size === total) pinta(); };
  const falla = () => { clearTimeout(reloj); listo = false; aviso('Se perdió la conexión con los datos. Cierra y vuelve a abrir la página.'); };
  db.doc('config/general').onSnapshot(s => { D.cfg = { ...BASE, ...(s.data() || {}) }; llega('cfg', s.metadata.fromCache); }, falla);
  for (const c of COLS) db.collection(c).onSnapshot(s => { D[c] = s.docs.map(d => ({ ...d.data(), id: d.id })); llega(c, s.metadata.fromCache); }, falla);
}

/* Vistas */
const calc = p => pedido(p, D.despachos);
const cli = i => D.clientes.find(c => c.id === i);
const porFecha = (a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.num || '').localeCompare(a.num || '');
const EC = { 'Por despachar': 'e0', Parcial: 'e0', 'En ruta': 'e1', Entregado: 'e2' };
const est = s => `<span class="est ${EC[s] || 'e3'}">${e(s)}</span>`;
const kp = (l, c = '') => `<dl class="kp ${c}">${l.map(([k, v, x]) => `<div><dt>${k}</dt><dd class="num ${x || ''}">${v}</dd></div>`).join('')}</dl>`;
const mesSel = i => { const s = new Set([hoy().slice(0, 7), S.mes, ...D.pedidos.map(p => (p.fecha || '').slice(0, 7)), ...D.gastos.map(g => (g.fecha || '').slice(0, 7))]); s.delete(''); return `<label>Mes<select id="${i}" data-s="mes">${opt([...s].sort().reverse().map(m => [m, nomMes(m)]), S.mes)}</select></label>`; };
const filaPed = p => { const t = calc(p); return `<li><div class="r"><span class="t">${e(p.cliente)}</span>${est(t.estado)}</div><div class="r"><span class="mut">${e(p.num)} · ${fch(p.fecha)} · ${ton(t.kg)}</span><b class="num">${$c(t.total)}</b></div>
 <div class="r"><span class="mut">${t.saldo > 0 && esVenta(p) ? `Debe <b class="mal num">${$c(t.saldo)}</b>` : esVenta(p) ? '<span class="bien">Pagado</span>' : ''}</span><span class="mut num">Utilidad: ${t.util == null ? 'falta costo' : $c(t.util) + ' (' + pc(t.margen) + ')'}</span></div>
 <div class="fila"><button class="btn" data-a="pedido:${p.id}">Abrir</button>${p.estado === 'Cotización' ? `<button class="btn p" data-a="confirmar:${p.id}">Confirmar</button>` : t.pend.some(i => i.falta > 0) && esVenta(p) ? `<button class="btn p" data-a="despachar:${p.id}">Despachar</button>` : ''}${t.saldo > 0 && esVenta(p) ? `<button class="btn" data-a="pago:${p.id}">Registrar pago</button>` : ''}<a class="btn" target="_blank" rel="noopener" href="${e(wa(p.tel, msgPedido(p)))}">WhatsApp</a></div></li>`; };
function msgPedido(p) {
  const t = calc(p), l = p.items.map(i => `• ${nf(+i.cant)} ${i.tipo === 'varilla' ? 'varillas ' + i.ref + ' x 6 m' : i.ref}: ${$c(linea(i, p.iva).total)}`);
  return `Hola, ${p.cliente}. ${p.estado === 'Cotización' ? 'Esta es tu cotización' : 'Este es el resumen de tu pedido'} ${p.num} con Macro Materiales:\n${l.join('\n')}\nPeso: ${nf(t.kg, 2)} kg\nSubtotal: ${$c(t.sub)}\nIVA: ${$c(t.iva)}\nTotal: ${$c(t.total)}${p.dir ? '\nEntrega: ' + p.dir : ''}\n${p.estado === 'Cotización' ? 'Precio sujeto a disponibilidad en bodega.' : 'Estado: ' + t.estado}`;
}

const V = {
  inicio() {
    const m = hoy().slice(0, 7), r = resultado(m, D.pedidos, D.despachos, D.gastos), act = D.pedidos.filter(esVenta).map(p => ({ p, t: calc(p) }));
    const cart = act.filter(x => x.t.saldo > 0).sort((a, b) => b.t.saldo - a.t.saldo), pend = act.filter(x => x.t.pend.some(i => i.falta > 0)).sort((a, b) => (a.p.entrega || a.p.fecha).localeCompare(b.p.entrega || b.p.fecha));
    const ruta = D.despachos.filter(d => d.estado !== 'Entregado').length, c = D.cfg;
    const falta = [c.kiloVenta == null && ['Pon el precio de venta del kilo', 'precios'], c.kiloCosto == null && ['Pon cuánto te cuesta el kilo: sin ese dato no hay utilidad', 'precios'], !D.clientes.length && ['Crea tu primer cliente', 'clientes']].filter(Boolean);
    const ms = [...Array(6)].map((_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return hoy(d).slice(0, 7); }).map(k => [k, resultado(k, D.pedidos, D.despachos, D.gastos)]), mx = Math.max(1, ...ms.flatMap(([, x]) => [x.sub, x.util || 0]));
    const dormidos = D.clientes.map(k => [k, act.filter(x => x.p.clienteId === k.id).map(x => x.p.fecha).sort().pop()]).filter(([, f]) => f && (Date.now() - new Date(f + 'T12:00')) / 864e5 > 30);
    return `<section class="heroe"><div class="cab"><div><h1>${r.n ? 'Utilidad de ' + nomMes(m) : 'Listo para el primer pedido'}</h1><p class="mut">${r.n ? 'Ventas sin IVA, menos material, fletes y gastos' : 'Toma el pedido, despáchalo y la utilidad se calcula sola.'}</p></div><button class="btn p" data-a="pedido:">Nuevo pedido</button></div>
     ${r.n ? `<div class="g num">${r.util == null ? 'Falta costo' : $c(r.util)}</div>${r.util == null ? `<p>${r.sinCosto} pedido(s) no tienen el costo del material. <a href="#utilidad">Completar costos</a></p>` : ''}` : ''}
     ${kp([['Ventas sin IVA', $c(r.sub)], ['Toneladas', ton(r.kg)], ['Margen', pc(r.margen)], ['Por cobrar', $c(cart.reduce((s, x) => s + x.t.saldo, 0))]], 'k4')}</section>
     ${falta.length ? `<section class="card"><h2>Falta para empezar</h2><ul class="li">${falta.map(([t, h]) => `<li><div class="r"><span>${t}</span><a class="btn" href="#${h}">Ir</a></div></li>`).join('')}</ul></section>` : ''}
     <div class="dos"><section class="card"><div class="cab"><h2>Por despachar: ${pend.length}</h2><a href="#despachos">${ruta} en ruta</a></div>${pend.length ? `<ul class="li">${pend.slice(0, 5).map(({ p, t }) => `<li><div class="r"><span class="t">${e(p.cliente)}</span><span class="num">${ton(t.pend.reduce((s, i) => s + i.falta * (+i.kg || 0), 0))}</span></div><div class="r"><span class="mut">${e(p.num)}${p.entrega ? ' · entregar ' + fch(p.entrega) : ''}${p.entrega && p.entrega < hoy() ? ' <b class="mal">Atrasado</b>' : ''}</span><button class="btn p" data-a="despachar:${p.id}">Despachar</button></div></li>`).join('')}</ul>` : '<p class="vacio">No hay entregas pendientes.</p>'}</section>
     <section class="card"><h2>Por cobrar: ${cart.length}</h2>${cart.length ? `<ul class="li">${cart.slice(0, 5).map(({ p, t }) => `<li><div class="r"><span class="t">${e(p.cliente)}</span><b class="num">${$c(t.saldo)}</b></div><div class="r"><span class="mut">${e(p.num)} · ${fch(p.fecha)}</span><button class="btn" data-a="pago:${p.id}">Registrar pago</button></div></li>`).join('')}</ul>` : '<p class="vacio">Nadie te debe.</p>'}</section></div>
     ${ms.some(x => x[1].n) ? `<section class="card"><div class="cab"><h2>Últimos seis meses</h2><p class="ley"><span>Ventas</span><span>Utilidad</span></p></div><div class="mes">${ms.map(([k, x]) => `<div><b class="num">${x.sub ? nf(x.sub / 1e6, 1) + ' M' : '—'}</b><span><i style="height:${x.sub / mx * 100}%"></i><i class="a" style="height:${Math.max(0, x.util || 0) / mx * 100}%"></i></span><em style="font-style:normal">${MES[+k.slice(5) - 1]}</em></div>`).join('')}</div></section>` : ''}
     ${dormidos.length ? `<section class="card"><h2>Más de 30 días sin comprar</h2><ul class="li">${dormidos.slice(0, 6).map(([k, f]) => `<li><div class="r"><span><span class="t">${e(k.nombre)}</span> <span class="mut">última compra ${fch(f)}</span></span><a class="btn" target="_blank" rel="noopener" href="${e(wa(k.tel, `Hola, ${k.nombre}. Te escribimos de Macro Materiales. ¿Qué varilla necesitas esta semana? Envíame tu lista y te cotizo.`))}">Escribir</a></div></li>`).join('')}</ul></section>` : ''}`;
  },
  pedidos() {
    const FS = ['Activos', 'Cotización', 'Por despachar', 'Por cobrar', 'Entregado', 'Todos'], q = S.q.toLowerCase();
    const l = D.pedidos.filter(p => { const t = calc(p); return (!q || (p.cliente + p.num + (p.dir || '')).toLowerCase().includes(q)) && (S.f === 'Todos' || (S.f === 'Activos' ? p.estado !== 'Cancelado' && !(t.estado === 'Entregado' && t.saldo <= 0) : S.f === 'Por cobrar' ? esVenta(p) && t.saldo > 0 : S.f === 'Por despachar' ? ['Por despachar', 'Parcial'].includes(t.estado) : t.estado === S.f)); }).sort(porFecha);
    return `<div class="cab"><h1>Pedidos</h1><button class="btn p" data-a="pedido:">Nuevo pedido</button></div><label>Buscar por cliente, número o dirección<input id="q" type="search" data-s="q" value="${e(S.q)}"></label><div class="chips">${FS.map(f => `<button class="btn" data-a="filtro:${f}" aria-pressed="${S.f === f}">${f}</button>`).join('')}</div>
     <section class="card">${l.length ? `<ul class="li">${l.slice(0, 100).map(filaPed).join('')}</ul>${l.length > 100 ? '<p class="mut">Se muestran los 100 más recientes. Usa el buscador para ver otros.</p>' : ''}` : '<p class="vacio">No hay pedidos con este filtro.</p>'}</section>${bajar && D.pedidos.length ? '<button class="btn" data-a="csv">Descargar pedidos para contabilidad (CSV)</button>' : ''}`;
  },
  despachos() {
    const pend = D.pedidos.filter(esVenta).filter(p => calc(p).pend.some(i => i.falta > 0)).sort(porFecha), l = [...D.despachos].sort((a, b) => (a.estado === 'Entregado') - (b.estado === 'Entregado') || b.num - a.num);
    return `<h1>Despachos</h1><section class="card"><h2>Pendientes de cargue</h2>${pend.length ? `<ul class="li">${pend.map(p => { const t = calc(p); return `<li><div class="r"><span class="t">${e(p.cliente)}</span>${est(t.estado)}</div><p class="mut">${t.pend.filter(i => i.falta > 0).map(i => `${nf(i.falta)} de ${e(i.ref)}`).join(' · ')}</p><div class="r"><span class="mut">${e(p.dir || 'Sin dirección')}</span><button class="btn p" data-a="despachar:${p.id}">Despachar</button></div></li>`; }).join('')}</ul>` : '<p class="vacio">Todo lo confirmado ya salió.</p>'}</section>
     <section class="card"><h2>Remisiones</h2>${l.length ? `<ul class="li">${l.slice(0, 100).map(d => { const p = D.pedidos.find(x => x.id === d.pedidoId); return `<li><div class="r"><span class="t">N.° ${e(d.num)} · ${e(p?.cliente)}</span>${est(d.estado)}</div><p class="mut">${fch(d.fecha)} · ${ton(kgDesp(d, p))} · ${e(d.placa || 'sin placa')} · ${e(d.conductor || 'sin conductor')} · flete ${d.flete == null || d.flete === '' ? '<b class="mal">sin registrar</b>' : $c(+d.flete)}</p><div class="fila">${d.estado !== 'Entregado' ? `<button class="btn p" data-a="entregado:${d.id}">Marcar entregado</button>` : ''}<button class="btn" data-a="remision:${d.id}">Ver remisión</button><button class="btn" data-a="despacho:${d.id}">Editar</button>${p ? `<a class="btn" target="_blank" rel="noopener" href="${e(wa(p.tel, d.estado === 'Entregado' ? `Hola, ${p.cliente}. Tu pedido ${p.num} fue entregado (remisión ${d.num}). Gracias por comprar en Macro Materiales.` : `Hola, ${p.cliente}. Tu pedido ${p.num} va en camino. Remisión ${d.num}, vehículo ${d.placa || 'por confirmar'}, conductor ${d.conductor || 'por confirmar'}.`))}">Avisar al cliente</a>` : ''}</div></li>`; }).join('')}</ul>` : '<p class="vacio">Aquí verás cada remisión con su vehículo, conductor y flete.</p>'}</section>`;
  },
  utilidad() {
    const r = resultado(S.mes, D.pedidos, D.despachos, D.gastos), gs = D.gastos.filter(g => (g.fecha || '').startsWith(S.mes)).sort(porFecha), b = Math.max(1, r.sub);
    const cas = [['Ventas sin IVA', r.sub, 'a'], ['Costo del material', r.costo], ['Fletes', r.flete], ...Object.entries(r.porCat).sort((x, y) => y[1] - x[1]).map(([k, v]) => [e(k), v])];
    const sim = S.sim, pr = sim.costo ? precioPorMargen(+sim.costo, +sim.flete || 0, (+sim.margen || 0) / 100) : null;
    return `<div class="cab"><h1>Costos y utilidad</h1>${mesSel('mesu')}</div>
     ${r.sinCosto ? `<section class="card"><h2>${r.sinCosto} pedido(s) sin costo</h2><p>La utilidad no se muestra hasta completarlos, para no enseñarte una ganancia que no existe.</p>${D.cfg.kiloCosto == null ? '<a class="btn p" href="#precios">Poner el costo del kilo</a>' : '<button class="btn p" data-a="costear">Usar el costo actual del kilo en esos pedidos</button>'}</section>` : ''}
     <div class="dos"><section class="card"><h2>Resultado de ${nomMes(S.mes)}</h2><div class="cas">${cas.map(([k, v, a], i) => `<div class="l"><div><span>${i ? 'Menos ' + k.toLowerCase() : k}</span><b class="num">${$c(v)}</b></div><div class="bar"><i class="${a || ''}" style="width:${Math.min(100, v / b * 100)}%"></i></div></div>`).join('')}</div>
      <div class="tot"><b>Utilidad antes de impuestos</b><b class="num ${r.util < 0 ? 'mal' : ''}">${$c(r.util)}</b><span class="mut">Margen sobre ventas</span><span class="num">${pc(r.margen)}</span><span class="mut">Utilidad por tonelada</span><span class="num">${r.util == null || !r.kg ? '—' : $c(r.util / r.kg * 1000)}</span><span class="mut">IVA facturado (no es ganancia)</span><span class="num">${$c(r.iva)}</span></div>${r.sinFlete ? `<p class="mal">${r.sinFlete} despacho(s) sin flete registrado: la utilidad real puede ser menor.</p>` : ''}</section>
     <section class="card"><h2>¿A cuánto vender el kilo?</h2><div class="g2"><label>Costo del kilo sin IVA<input id="sc" type="number" inputmode="decimal" data-sim="costo" value="${e(sim.costo)}"></label><label>Flete por kilo<input id="sf" type="number" inputmode="decimal" data-sim="flete" value="${e(sim.flete)}"></label><label class="full">Margen que quieres ganar (%)<input id="sm" type="number" inputmode="decimal" data-sim="margen" value="${e(sim.margen)}"></label></div><div class="tot" id="simr">${simHtml(pr)}</div><p class="mut">Margen sobre el precio de venta, antes de gastos fijos.</p></section></div>
     <section class="card"><div class="cab"><h2>Gastos del mes</h2><button class="btn p" data-a="gasto:">Agregar gasto</button></div>${gs.length ? `<ul class="li">${gs.map(g => `<li><div class="r"><span><span class="t">${e(g.concepto || g.cat)}</span> <span class="mut">${fch(g.fecha)}${g.concepto ? " · " + e(g.cat) : ""}${g.canal ? ' · ' + e(g.canal) : ''}</span></span><b class="num">${$c(+g.valor)}</b></div><button class="btn" style="justify-self:start" data-a="gasto:${g.id}">Editar</button></li>`).join('')}</ul>` : '<p class="vacio">Registra publicidad, cargue, comisiones y demás gastos. El costo del material y los fletes ya se suman desde los pedidos.</p>'}</section>
     ${r.n ? `<section class="card"><h2>Qué producto deja más</h2><div class="scroll"><table><thead><tr><th>Producto</th><th>Peso</th><th>Venta</th><th>Ganancia</th></tr></thead><tbody>${Object.values(r.porRef).sort((x, y) => y.sub - x.sub).map(x => `<tr><td>${e(x.ref)}</td><td class="num">${x.kg ? ton(x.kg) : '—'}</td><td class="num">${$c(x.sub)}</td><td class="num">${x.falta ? 'Falta costo' : $c(x.sub - x.costo)}</td></tr>`).join('')}</tbody></table></div><p class="mut">Ganancia bruta, antes de fletes y gastos.</p></section>` : ''}
     <p class="mut">Costos sin IVA, porque el IVA de compra normalmente se descuenta. Si no eres responsable de IVA, escribe el costo con IVA incluido. Este control no reemplaza la contabilidad.</p>`;
  },
  publicidad() {
    const p = S.pub, vs = D.pedidos.filter(x => esVenta(x) && (x.fecha || '').startsWith(S.mes)), gc = D.gastos.filter(g => g.cat === 'Publicidad' && (g.fecha || '').startsWith(S.mes));
    const can = CANAL.map(c => { const v = vs.filter(x => x.canal === c); return [c, v.length, v.reduce((s, x) => s + calc(x).sub, 0), gc.filter(g => g.canal === c).reduce((s, g) => s + (+g.valor || 0), 0)]; }).filter(x => x[1] || x[3]);
    const l = [...D.publicaciones].sort((a, b) => (a.estado === 'Publicado') - (b.estado === 'Publicado') || (a.fecha || '').localeCompare(b.fecha || ''));
    return `<h1>Publicidad</h1><div class="dos est2"><section class="card"><h2>Crear pieza</h2><div class="chips">${Object.entries(PLAN).map(([k, x]) => `<button class="btn" data-a="plan:${k}" aria-pressed="${p.plan === k}">${x.n}</button>`).join('')}</div>
      ${p.plan === 'lista' ? `<label>Cliente que la recibe<select id="pcli" data-p="cli">${opt(D.clientes.map(c => [c.id, c.nombre]), p.cli, 'Precio general')}</select></label><p class="mut">Tus precios no son públicos: envía esta lista en un chat directo, no la publiques.</p>` : `<div class="g2"><label>Formato<select id="pfor" data-p="formato">${opt([['post', 'Publicación 4:5'], ['estado', 'Estado o historia 9:16']], p.formato)}</select></label><label>Foto<select id="pfot" data-p="foto">${opt([['varilla', 'Varilla'], ['malla', 'Malla'], ['tuberia', 'Tubería'], ['metaldeck', 'Metaldeck']], p.foto)}</select></label><label class="full">Título de la imagen<input id="ptit" maxlength="60" data-p="titulo" value="${e(p.titulo)}"></label><label class="full">Frase de apoyo<input id="psub" maxlength="120" data-p="sub" value="${e(p.sub)}"></label></div>`}
      <label>Texto para publicar<textarea id="ptex" rows="7" data-p="texto">${e(p.texto)}</textarea></label><p id="riesgo" class="mal" role="status"></p>
      <div class="fila">${bajar ? '<button class="btn p" data-a="bajapieza">Guardar imagen</button>' : ''}<button class="btn" data-a="copiar">Copiar texto</button><a class="btn" id="pwa" target="_blank" rel="noopener" href="#">Enviar texto por WhatsApp</a><a class="btn" target="_blank" rel="noopener" href="https://business.facebook.com/latest/composer">Abrir Facebook e Instagram para publicar</a></div><button class="btn" data-a="agendar">Agregar al calendario</button></section>
      <section class="lienzo"><canvas id="cv" role="img" aria-label="Vista previa de la pieza"></canvas></section></div>
     <section class="card"><h2>Calendario</h2>${l.length ? `<ul class="li">${l.slice(0, 60).map(x => `<li><div class="r"><span class="t">${e(x.titulo)}</span><span class="est ${x.estado === 'Publicado' ? 'e2' : x.fecha <= hoy() ? 'e0' : 'e3'}">${x.estado === 'Publicado' ? 'Publicado' : x.fecha <= hoy() ? 'Publicar ya' : 'Programado'}</span></div><div class="r"><span class="mut">${fch(x.fecha)} · ${e((x.redes || []).join(', '))}</span></div><div class="fila">${x.estado !== 'Publicado' ? `<button class="btn p" data-a="publicado:${x.id}">Ya la publiqué</button>` : ''}<button class="btn" data-a="usar:${x.id}">Abrir pieza</button><button class="btn" data-a="publi:${x.id}">Editar</button></div></li>`).join('')}</ul>` : '<p class="vacio">Agenda tus piezas y aquí verás cuál toca cada día.</p><button class="btn p" data-a="semana">Armar un plan de una semana</button>'}</section>
     <section class="card"><div class="cab"><h2>Qué canal vende</h2>${mesSel('mesp')}</div>${can.length ? `<div class="scroll"><table><thead><tr><th>Canal</th><th>Pedidos</th><th>Ventas</th><th>Pauta</th></tr></thead><tbody>${can.map(([c, n, v, g]) => `<tr><td>${c}</td><td>${n}</td><td class="num">${$c(v)}</td><td class="num">${$c(g)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Marca en cada pedido por dónde llegó el cliente y verás qué red te trae ventas.</p>'}<button class="btn" data-a="pauta">Registrar gasto de pauta</button></section>`;
  },
  clientes() {
    const l = [...D.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    return `<div class="cab"><h1>Clientes</h1><button class="btn p" data-a="cliente:">Nuevo cliente</button></div><section class="card">${l.length ? `<ul class="li">${l.map(c => { const v = D.pedidos.filter(p => p.clienteId === c.id && esVenta(p)).map(calc), s = v.reduce((a, t) => a + Math.max(0, t.saldo), 0); return `<li><div class="r"><span class="t">${e(c.nombre)}</span>${s ? `<span>Debe <b class="mal num">${$c(s)}</b></span>` : ''}</div><p class="mut">${e([c.tipo, c.ciudad, c.tel].filter(Boolean).join(' · '))} · ${v.length} pedido(s) · ${ton(v.reduce((a, t) => a + t.kg, 0))}${c.kilo ? ' · kilo ' + $c(+c.kilo) : ''}</p><div class="fila"><button class="btn p" data-a="pedidode:${c.id}">Nuevo pedido</button><button class="btn" data-a="cliente:${c.id}">Editar</button><a class="btn" target="_blank" rel="noopener" href="${e(wa(c.tel, `Hola, ${c.nombre}. Te escribimos de Macro Materiales.`))}">WhatsApp</a></div></li>`; }).join('')}</ul>` : '<p class="vacio">Crea tus clientes una vez y el pedido sale en segundos, con su precio y su dirección.</p>'}</section>`;
  },
  precios() {
    const c = D.cfg;
    return `<div class="cab"><h1>Precios y costos</h1><button class="btn p" data-a="config">Cambiar</button></div><section class="card">${kp([['Venta del kilo', c.kiloVenta == null ? 'Sin definir' : $c(+c.kiloVenta)], ['Costo del kilo', c.kiloCosto == null ? 'Sin definir' : $c(+c.kiloCosto), c.kiloCosto == null ? 'mal' : ''], ['IVA', pc(c.iva)], ['Carga de una mula', nf(+c.mulaTon) + ' t']], 'k4')}<p class="mut">Valores sin IVA. Cambiar un precio no altera los pedidos ya tomados.</p></section>
     <section class="card"><h2>Varilla corrugada de 6 m</h2><div class="scroll"><table><thead><tr><th>Ref.</th><th>Peso</th><th>Venta con IVA</th><th>Ganancia sin IVA</th></tr></thead><tbody>${VARILLA.map(v => { const k = kiloVenta(c, v.ref), x = kiloCosto(c, v.ref); return `<tr><td><b>${e(v.ref)}</b></td><td class="num">${nf(v.kg, 2)} kg</td><td class="num">${k == null ? '—' : $c(red(v.kg * k * (1 + c.iva)))}</td><td class="num">${k == null || x == null ? '—' : $c(v.kg * (k - x))}</td></tr>`; }).join('')}</tbody></table></div><p class="mut">9 mm no equivale a 3/8", ni 12 mm a 1/2": pesan cerca de 10,7 % menos.</p></section>`;
  },
};
const simHtml = pr => `<b>Vende el kilo sin IVA a</b><b class="num">${pr ? $c(pr) : '—'}</b><span class="mut">Con IVA</span><span class="num">${pr ? $c(pr * (1 + D.cfg.iva)) : '—'}</span>`;
const kgDesp = (d, p) => (p?.items || []).reduce((s, i) => s + (+d.cants?.[i.id] || 0) * (+i.kg || 0), 0);

const PLAN = {
  obra: { n: 'Todo para tu obra', f: 'varilla', t: 'Todo el hierro para tu obra', s: 'Varilla, malla, tubería, teja y más. Te lo llevamos a la obra.', x: '¿Vas a construir?\n\nEn Macro Materiales tienes varilla corrugada, malla, tubería, metaldeck y teja en un solo pedido, con entrega en tu obra.\n\nEnvíanos tu lista por WhatsApp y te respondemos con la cotización completa.\n\nWhatsApp 350 720 1740\nMedellín, Antioquia\n\n#HierroMedellín #MaterialesDeConstrucción #Varilla #Construcción' },
  varilla: { n: 'Varilla 6 m', f: 'varilla', t: 'Varilla corrugada de 6 m', s: 'De 1/4" a 3/4". Acero certificado NTC 2289.', x: 'Varilla corrugada de 6 metros, de 1/4" a 3/4".\n\nAcero certificado NTC 2289 y marcas nacionales. Te cotizamos por varilla, con el IVA incluido, para que sepas cuánto pagas.\n\n¿Cuántas necesitas? Escríbenos al WhatsApp 350 720 1740.\n\n#VarillaCorrugada #NTC2289 #Medellín #Contratistas' },
  dato: { n: 'Consejo de obra', f: 'varilla', t: '9 mm no es lo mismo que 3/8"', s: 'Pesa cerca de 10,7 % menos. Revisa siempre qué pide tu plano.', x: '¿Te ofrecieron varilla de 9 mm en lugar de 3/8"?\n\nNo son equivalentes: la de 9 mm pesa cerca de 10,7 % menos por metro. Tampoco lo son la de 12 mm y la de 1/2".\n\nAntes de comprar, revisa la referencia del plano y consulta a tu ingeniero.\n\nSi tienes dudas con tu lista, escríbenos: 350 720 1740.\n\n#ConsejoDeObra #Varilla #Construcción' },
  malla: { n: 'Malla', f: 'malla', t: 'Malla electrosoldada', s: 'Plana y en rollo, para placas y pisos.', x: 'Malla electrosoldada plana y en rollo para tus placas y pisos.\n\nDinos las medidas de tu placa y te ayudamos a calcular cuántas necesitas.\n\nWhatsApp 350 720 1740 · Entrega en obra\n\n#MallaElectrosoldada #Medellín #Construcción' },
  losa: { n: 'Metaldeck', f: 'metaldeck', t: 'Metaldeck para tu losa', s: 'Largos de 4, 5 y 6 metros.', x: 'Metaldeck en largos de 4, 5 y 6 metros para tu losa.\n\nPide en el mismo despacho la malla y la varilla.\n\nCotiza por WhatsApp: 350 720 1740.\n\n#Metaldeck #Losa #Construcción #Medellín' },
  lista: { n: 'Lista de precios', x: 'Te comparto la lista de precios de varilla corrugada de 6 m. Precio por varilla con IVA incluido, sujeto a disponibilidad en bodega.\n\n¿Qué cantidad necesitas? Te confirmo peso total y entrega.' },
};
function ponPlan(k) { const x = PLAN[k]; Object.assign(S.pub, { plan: k, titulo: x.t || '', sub: x.s || '', texto: x.x, foto: x.f || 'varilla' }); }
ponPlan('obra');
let tp; function dibuja() {
  const cv = $('#cv'), p = S.pub; if (!cv) return;
  $('#riesgo').textContent = (r => r.length ? `Cambia «${r.join('», «')}»: tu manual de marca lo prohíbe porque no se puede demostrar (Ley 1480 de 2011).` : '')(frasesRiesgo([p.titulo, p.sub, p.texto].join(' ')));
  $('#pwa').href = `https://wa.me/${p.plan === 'lista' ? tel57(cli(p.cli)?.tel) : ''}?text=${encodeURIComponent(p.texto)}`;
  clearTimeout(tp); tp = setTimeout(() => {
    if (p.plan !== 'lista') return pieza(cv, p);
    const c = cli(p.cli), filas = VARILLA.map(v => ({ ...v, k: kiloVenta(D.cfg, v.ref, c) })).filter(v => v.k != null).map(v => ({ ref: v.ref, kg: v.kg, kilo: v.k, varilla: red(v.kg * v.k * (1 + D.cfg.iva)) }));
    if (filas.length) listaPrecios(cv, { filas, cliente: c?.nombre, fecha: fch(hoy()) });
  }, 150);
}
let firma = '';
function pinta() {
  if (!listo) return;
  const h = V[S.tab](); $$('nav a').forEach(a => a.getAttribute('href') === '#' + S.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (h === firma) return; firma = h;
  const a = document.activeElement, f = a?.id && $('#vista').contains(a) ? [a.id, a.type !== 'number' && a.selectionStart] : null;
  $('#vista').innerHTML = h; if (f) { const x = document.getElementById(f[0]); x?.focus(); if (Number.isInteger(f[1])) try { x.setSelectionRange(f[1], f[1]); } catch {} }
  if (S.tab === 'publicidad') dibuja();
}
const ruta = () => { const t = location.hash.slice(1); S.tab = V[t] ? t : 'inicio'; firma = ''; pinta(); scrollTo(0, 0); };

/* Formularios: ed = {k: tipo, o: copia de trabajo}. Se guardan al recargar la página. */
const inp = (n, t, x = '', c = '') => `<label class="${c}">${t}<input id="f-${n}" data-n="${n}" value="${e(ed.o[n])}" ${x}></label>`;
const sel = (n, t, l, v, c = '') => `<label class="${c}">${t}<select id="f-${n}" data-n="${n}">${opt(l, ed.o[n], v)}</select></label>`;
const NUM = 'type="number" inputmode="decimal" min="0" step="any"';
const pie = (txt, borrar) => `<div class="pie"><div class="fila">${borrar ? '<button type="button" class="btn x" data-a="borrar">Borrar</button>' : ''}<button type="button" class="btn" data-a="cerrar" style="margin-left:auto">Cerrar</button><button class="btn p" type="submit">${txt}</button></div></div>`;
const FORM = {
  pedido: () => { const o = ed.o; return [`Pedido ${o.num || 'nuevo'}`, `
    <div class="g2">${sel('clienteId', 'Cliente', D.clientes.map(c => [c.id, c.nombre]).sort((a, b) => a[1].localeCompare(b[1])), 'Cliente nuevo o de paso', 'full')}${o.clienteId ? '' : inp('cliente', 'Nombre', 'autocomplete="off"')}${o.clienteId ? '' : inp('tel', 'WhatsApp', 'type="tel" autocomplete="off"')}${inp('dir', 'Dirección de la obra', 'autocomplete="off"', 'full')}${inp('fecha', 'Fecha', 'type="date"')}${inp('entrega', 'Entregar el', 'type="date"')}${sel('canal', '¿Cómo llegó?', CANAL, 'Sin definir')}${sel('estado', 'Estado', ['Cotización', 'Confirmado', 'Cancelado'])}</div>
    <h3>Toca la varilla para agregarla</h3><div class="chips">${VARILLA.map(v => `<button type="button" class="btn" data-a="mas:${e(v.ref)}">${e(v.ref)}</button>`).join('')}<button type="button" class="btn" data-a="masotro">Otro producto</button></div>
    ${o.items.map((i, n) => `<div class="it"><div class="cab">${i.tipo === 'varilla' ? `<b class="t">Varilla ${e(i.ref)} x 6 m</b>` : `<label style="flex:1">Producto<select id="i${n}ref" data-i="${n}.ref">${opt(OTROS, i.ref)}</select></label>`}<button type="button" class="btn x" data-a="menos:${n}">Quitar</button></div><div class="g2"><label>Cantidad<input id="i${n}cant" data-i="${n}.cant" type="number" inputmode="numeric" min="0" step="${i.tipo === 'varilla' ? 1 : 'any'}" value="${e(i.cant)}"></label><label>${i.tipo === 'varilla' ? 'Precio del kilo' : 'Precio unidad'}<input id="i${n}pre" data-i="${n}.precio" ${NUM} value="${e(i.precio)}"></label><label>${i.tipo === 'varilla' ? 'Costo del kilo' : 'Costo unidad'}<input id="i${n}cos" data-i="${n}.costo" ${NUM} value="${e(i.costo)}"></label>${i.tipo === 'varilla' ? '' : `<label>Peso unidad (kg)<input id="i${n}kg" data-i="${n}.kg" ${NUM} value="${e(i.kg)}"></label>`}<div class="num" id="i${n}t" style="align-self:end;padding-bottom:9px"></div></div></div>`).join('') || '<p class="vacio">Aún no hay productos.</p>'}
    ${o.items.length ? '<p class="mut">Precios y costos sin IVA. El costo solo lo ves tú.</p>' : ''}
    <label>Notas<textarea id="f-nota" data-n="nota" style="min-height:70px">${e(o.nota)}</textarea></label>
    ${(o.pagos || []).length ? `<h3>Pagos</h3><ul class="li">${o.pagos.map(x => `<li><div class="r"><span>${fch(x.fecha)} · ${e(x.medio)}</span><b class="num">${$c(+x.valor)}</b></div></li>`).join('')}</ul>` : ''}`,
    `<div class="pie"><div class="tot" id="ptot"></div><div class="fila">${o.id ? '<button type="button" class="btn x" data-a="borrar">Borrar</button>' : ''}<button type="button" class="btn" data-a="cerrar" style="margin-left:auto">Cerrar</button><button class="btn p" type="submit">Guardar pedido</button></div></div>`]; },
  cliente: () => [ed.o.id ? 'Editar cliente' : 'Nuevo cliente', `<div class="g2">${inp('nombre', 'Nombre o empresa', 'autocomplete="off"', 'full')}${sel('tipo', 'Tipo', TIPOC, 'Sin definir')}${inp('tel', 'WhatsApp', 'type="tel"')}${inp('nit', 'NIT o C.C.')}${inp('ciudad', 'Ciudad')}${inp('dir', 'Dirección de la obra', '', 'full')}${inp('kilo', 'Precio especial del kilo, sin IVA', NUM + ' placeholder="Usa el general"', 'full')}<label class="full">Notas<textarea id="f-nota" data-n="nota" style="min-height:70px">${e(ed.o.nota)}</textarea></label><label class="full ch"><input id="f-datos" type="checkbox" data-n="datos" ${ed.o.datos ? 'checked' : ''}><span>Autorizó el tratamiento de sus datos (Ley 1581 de 2012)</span></label></div>`, pie('Guardar cliente', ed.o.id)],
  despacho: () => { const o = ed.o, p = D.pedidos.find(x => x.id === o.pedidoId); return [`${o.id ? 'Remisión' : 'Nuevo despacho, remisión'} ${o.num}`, `<p><b>${e(p.cliente)}</b> · ${e(p.num)}<br><span class="mut">${e(p.dir || 'Sin dirección')}</span></p>
    ${p.items.map((i, n) => { const m = +i.cant - despachado(p.id, i.id, D.despachos, o.id); return m > 0 ? `<label>${i.tipo === 'varilla' ? 'Varilla ' : ''}${e(i.ref)}: faltan ${nf(m)}<input id="d${n}" data-d="${e(i.id)}" type="number" inputmode="numeric" min="0" max="${m}" step="any" value="${e(o.cants[i.id])}"></label>` : ''; }).join('')}<p id="dkg"></p>
    <div class="g2">${inp('conductor', 'Conductor', 'list="cond" autocomplete="off"')}<datalist id="cond">${[...new Set(D.despachos.map(d => d.conductor).filter(Boolean))].map(x => `<option value="${e(x)}">`).join('')}</datalist>${inp('cc', 'C.C. del conductor', 'inputmode="numeric" autocomplete="off"')}${inp('placa', 'Placa', 'autocapitalize="characters" autocomplete="off"')}${inp('flete', 'Costo del flete', NUM)}${inp('fecha', 'Fecha', 'type="date"')}${sel('estado', 'Estado', ['En ruta', 'Entregado'])}${inp('recibio', 'Quién recibió', 'autocomplete="off"')}${inp('nota', 'Observaciones', 'autocomplete="off"')}</div>`, pie('Guardar despacho', o.id)]; },
  pago: () => { const p = D.pedidos.find(x => x.id === ed.o.pid), t = calc(p); return ['Registrar pago', `<p><b>${e(p.cliente)}</b> · ${e(p.num)}<br>Saldo: <b class="num">${$c(t.saldo)}</b></p><div class="g2">${inp('valor', 'Valor recibido', NUM, 'full')}${inp('fecha', 'Fecha', 'type="date"')}${sel('medio', 'Medio', ['Transferencia', 'Efectivo', 'Consignación', 'Nequi', 'Cheque', 'Otro'])}</div>`, pie('Guardar pago')]; },
  gasto: () => [ed.o.id ? 'Editar gasto' : 'Nuevo gasto', `<div class="g2">${sel('cat', 'Categoría', CATG, null, 'full')}${ed.o.cat === 'Publicidad' ? sel('canal', 'Red o canal', CANAL.slice(0, 4).concat('Otro'), 'Sin definir', 'full') : ''}${inp('valor', 'Valor', NUM)}${inp('fecha', 'Fecha', 'type="date"')}${inp('concepto', 'Concepto', 'autocomplete="off"', 'full')}</div><p class="mut">No registres aquí el material ni los fletes de pedidos: ya se cuentan aparte.</p>`, pie('Guardar gasto', ed.o.id)],
  publi: () => ['Agendar publicación', `<div class="g2">${inp('titulo', 'Nombre', '', 'full')}${inp('fecha', 'Fecha', 'type="date"', 'full')}</div><div>${['Estado de WhatsApp', 'Grupo o difusión de WhatsApp', 'Facebook', 'Instagram', 'TikTok'].map((r, i) => `<label class="ch"><input id="r${i}" type="checkbox" data-r="${r}" ${ed.o.redes.includes(r) ? 'checked' : ''}><span>${r}</span></label>`).join('')}</div>`, pie('Guardar', ed.o.id)],
  config: () => ['Precios y costos', `<div class="g2">${inp('kiloVenta', 'Venta del kilo, sin IVA', NUM)}${inp('kiloCosto', 'Costo del kilo, sin IVA', NUM)}${inp('ivap', 'IVA (%)', NUM)}${inp('mulaTon', 'Carga de una mula (t)', NUM)}${inp('remision', 'Próxima remisión', 'type="number" min="1"')}${inp('nit', 'NIT de la empresa')}</div><h3>Diferencias por referencia</h3><p class="mut">El ajuste se suma al precio de venta del kilo. El costo propio reemplaza al general.</p><table><thead><tr><th>Ref.</th><th>Ajuste $/kg</th><th>Costo $/kg</th></tr></thead><tbody>${VARILLA.map((v, i) => `<tr><td><b>${e(v.ref)}</b></td><td><input id="aj${i}" aria-label="Ajuste ${e(v.ref)}" type="number" step="any" data-m="ajustes" data-k="${e(v.ref)}" value="${e(ed.o.ajustes[v.ref])}"></td><td><input id="co${i}" aria-label="Costo ${e(v.ref)}" ${NUM} placeholder="general" data-m="costos" data-k="${e(v.ref)}" value="${e(ed.o.costos[v.ref])}"></td></tr>`).join('')}</tbody></table>`, pie('Guardar precios')],
  remision: () => ['Remisión ' + ed.o.num, '<img class="pz" id="rimg" alt="Remisión de transporte">', `<div class="pie"><p class="mut">Mantén presionada la imagen para compartirla.</p><div class="fila"><button type="button" class="btn" data-a="cerrar" style="margin-left:auto">Cerrar</button>${bajar ? '<button type="button" class="btn p" data-a="bajarem">Guardar imagen</button>' : ''}</div></div>`],
};
let rem = null;
function abre(k, o) { ed = { k, o: JSON.parse(JSON.stringify(o)) }; form(); if (!$('#dlg').open) $('#dlg').showModal(); $('#dlg').scrollTop = 0; }
function form(foco) {
  const [t, c, p] = FORM[ed.k](), y = $('#dlg').scrollTop; $('#frm').innerHTML = `<h2 id="dlgt">${e(t)}</h2><div class="cu">${c}</div>${p}`; armado = null; vivo(); $('#dlg').scrollTop = y;
  if (foco) { const f = document.getElementById(foco); f?.focus(); f?.scrollIntoView({ block: 'center' }); }
  if (ed.k === 'remision') { rem = document.createElement('canvas'); remision(rem, ed.o).then(() => { const i = $('#rimg'); if (i) i.src = rem.toDataURL('image/png'); }); }
}
function vivo() {
  if (ed.k === 'pedido') {
    const t = pedido({ ...ed.o, estado: 'Confirmado' }, D.despachos), mula = (+D.cfg.mulaTon || 34) * 1000;
    ed.o.items.forEach((i, n) => { const x = $(`#i${n}t`); if (x) x.innerHTML = `<b>${$c(linea(i, ed.o.iva).total)}</b><br><span class="mut">con IVA</span>`; });
    $('#ptot').innerHTML = `<span class="mut">${nf(t.kg, 2)} kg${t.kg ? ` · ${nf(t.kg / mula * 100)} % de una mula` : ''}</span><span class="mut num">IVA ${$c(t.iva)}</span><span class="mut">${ed.o.items.length ? (t.util == null ? 'Falta costo para ver tu ganancia' : `Tu ganancia ${$c(t.util)} (${pc(t.margen)})`) : 'Total'}</span><b class="num">${$c(t.total)}</b>`;
  }
  if (ed.k === 'despacho') { const p = D.pedidos.find(x => x.id === ed.o.pedidoId), k = kgDesp(ed.o, p), m = +D.cfg.mulaTon || 34; $('#dkg').innerHTML = `Carga: <b>${nf(k, 2)} kg</b>${k / 1000 > m * 1.005 ? ` <span class="mal">Supera la mula de ${nf(m)} t: divide el despacho.</span>` : ''}`; }
}
const err = (t, f) => { toast(t); document.getElementById(f)?.focus(); return false; };
const sig = (l, pre) => pre + String(Math.max(0, ...l.map(p => +String(p.num || '').replace(/\D/g, '') || 0)) + 1).padStart(4, '0');
const GUARDA = {
  async pedido(o) {
    const c = cli(o.clienteId); if (c) { o.cliente = c.nombre; o.tel = c.tel; o.nitCli = c.nit; }
    if (!o.cliente?.trim()) return err('Escribe el nombre del cliente.', 'f-cliente');
    if (!o.fecha) return err('Pon la fecha del pedido.', 'f-fecha');
    if (!o.items.length) return err('Agrega al menos un producto.');
    for (const [n, i] of o.items.entries()) {
      if (!(+i.cant > 0)) return err('Falta la cantidad de ' + i.ref + '.', `i${n}cant`); if (!(+i.precio > 0)) return err('Falta el precio de ' + i.ref + '.', `i${n}pre`);
      const d = o.id ? despachado(o.id, i.id, D.despachos) : 0; if (+i.cant < d) return err(`Ya despachaste ${nf(d)} de ${i.ref}: no puede ser menos.`, `i${n}cant`);
    }
    if (o.id && o.estado !== 'Confirmado' && D.despachos.some(d => d.pedidoId === o.id)) return err('Ya tiene despachos. Bórralos antes de cambiar el estado.', 'f-estado');
    o.id ||= id(); o.num ||= sig(D.pedidos, 'P-'); return guarda('pedidos', o);
  },
  cliente(o) { if (!o.nombre?.trim()) return err('Escribe el nombre.', 'f-nombre'); o.id ||= id(); return guarda('clientes', o); },
  async despacho(o) {
    const p = D.pedidos.find(x => x.id === o.pedidoId); let s = 0;
    for (const [n, i] of p.items.entries()) { const m = +i.cant - despachado(p.id, i.id, D.despachos, o.id), v = +o.cants[i.id] || 0; if (v < 0 || v > m) return err(`De ${i.ref} solo faltan ${nf(m)}.`, 'd' + n); s += v; }
    if (!s) return err('Pon al menos una cantidad.'); if (!o.fecha) return err('Pon la fecha.', 'f-fecha');
    const nuevo = !o.id; o.id ||= id(); o.placa = (o.placa || '').toUpperCase();
    if (!await guarda('despachos', o)) return false; if (nuevo) await guardaCfg({ ...D.cfg, remision: Math.max(+D.cfg.remision || 1, +o.num + 1) }); return true;
  },
  pago(o) { if (!(+o.valor > 0)) return err('Escribe el valor recibido.', 'f-valor'); const p = D.pedidos.find(x => x.id === o.pid), t = calc(p); if (+o.valor > t.saldo + 1) return err('El pago es mayor que el saldo.', 'f-valor'); return guarda('pedidos', { ...p, pagos: [...(p.pagos || []), { valor: +o.valor, fecha: o.fecha, medio: o.medio }] }); },
  gasto(o) { if (!(+o.valor > 0)) return err('Escribe el valor.', 'f-valor'); if (!o.fecha) return err('Pon la fecha.', 'f-fecha'); if (o.cat !== 'Publicidad') o.canal = ''; o.id ||= id(); return guarda('gastos', o); },
  publi(o) { if (!o.fecha) return err('Pon la fecha.', 'f-fecha'); if (!o.redes.length) return err('Elige al menos una red.'); o.id ||= id(); return guarda('publicaciones', o); },
  config(o) { if (!(+o.ivap >= 0 && +o.ivap < 100 && o.ivap !== '')) return err('Revisa el IVA.', 'f-ivap'); const c = { ...o, iva: +o.ivap / 100 }; delete c.ivap; for (const k of ['kiloVenta', 'kiloCosto']) c[k] = num(c[k]); c.actualizado = hoy(); return guardaCfg(c); },
};
const COLDE = { pedido: 'pedidos', cliente: 'clientes', despacho: 'despachos', gasto: 'gastos', publi: 'publicaciones' };
const blob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
async function baja(nombre, data) { try { await bajar.save({ filename: nombre, data }); toast('Archivo guardado.'); } catch (x) { if (x.code !== 'declined') toast('No se pudo guardar el archivo en este dispositivo.'); } }
const pubActual = () => { const { plan, formato, foto, titulo, sub, texto } = S.pub; return { plan, formato, foto, titulo: titulo || PLAN[plan].n, sub, texto }; };
const nuevoPed = c => ({ clienteId: c?.id || '', cliente: '', tel: '', dir: c?.dir || '', fecha: hoy(), entrega: '', canal: '', estado: 'Confirmado', iva: D.cfg.iva, items: [], pagos: [], nota: '' });
const celda = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s) && !/^-?[\d.,]+$/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };

const ACC = {
  pedido: i => abre('pedido', D.pedidos.find(p => p.id === i) || nuevoPed()),
  pedidode: i => abre('pedido', nuevoPed(cli(i))),
  confirmar: async i => { if (await guarda('pedidos', { ...D.pedidos.find(p => p.id === i), estado: 'Confirmado' })) toast('Pedido confirmado.'); },
  cliente: i => abre('cliente', cli(i) || { nombre: '', tipo: '', tel: '', nit: '', ciudad: 'Medellín', dir: '', kilo: '', nota: '', datos: false }),
  despachar: i => { const p = D.pedidos.find(x => x.id === i); abre('despacho', { pedidoId: i, num: +D.cfg.remision || 1, fecha: hoy(), estado: 'En ruta', placa: '', conductor: '', cc: '', flete: '', recibio: '', nota: '', cants: Object.fromEntries(calc(p).pend.map(x => [x.id, x.falta])) }); },
  despacho: i => abre('despacho', D.despachos.find(d => d.id === i)),
  entregado: async i => { if (await guarda('despachos', { ...D.despachos.find(d => d.id === i), estado: 'Entregado', entregado: hoy() })) toast('Marcado como entregado.'); },
  remision: i => { const d = D.despachos.find(x => x.id === i), p = D.pedidos.find(x => x.id === d.pedidoId); abre('remision', { num: d.num, cliente: p.cliente, nitCli: p.nitCli, tel: p.tel, dir: p.dir, pedido: p.num, fecha: fch(d.fecha), conductor: d.conductor, cc: d.cc, placa: d.placa, nota: d.nota, nit: D.cfg.nit, items: p.items.filter(x => +d.cants[x.id] > 0).map(x => ({ nombre: x.tipo === 'varilla' ? `Varilla corrugada ${x.ref} x 6 m` : x.ref, cant: +d.cants[x.id], kg: +x.kg || 0 })) }); },
  pago: i => { const t = calc(D.pedidos.find(p => p.id === i)); abre('pago', { pid: i, valor: t.saldo, fecha: hoy(), medio: 'Transferencia' }); },
  gasto: i => abre('gasto', D.gastos.find(g => g.id === i) || { cat: 'Cargue y descargue', valor: '', fecha: hoy(), concepto: '', canal: '' }),
  pauta: () => abre('gasto', { cat: 'Publicidad', valor: '', fecha: hoy(), concepto: 'Pauta', canal: 'Facebook' }),
  config: () => abre('config', { ...D.cfg, ivap: +(D.cfg.iva * 100).toFixed(2) }),
  filtro: f => { S.f = f; pinta(); },
  mas: r => { const k = ed.o.items.findIndex(i => i.tipo === 'varilla' && i.ref === r); if (k >= 0) return document.getElementById(`i${k}cant`).focus(); ed.o.items.push({ id: id(), tipo: 'varilla', ref: r, kg: kgDe(r), cant: '', precio: kiloVenta(D.cfg, r, cli(ed.o.clienteId)), costo: kiloCosto(D.cfg, r) }); form(`i${ed.o.items.length - 1}cant`); },
  masotro: () => { ed.o.items.push({ id: id(), tipo: 'otro', ref: OTROS[0], kg: '', cant: '', precio: '', costo: '' }); form(`i${ed.o.items.length - 1}cant`); },
  menos: n => { const i = ed.o.items[n]; if (ed.o.id && despachado(ed.o.id, i.id, D.despachos)) return toast('Ya se despachó: no se puede quitar.'); ed.o.items.splice(n, 1); form(); },
  cerrar: () => $('#dlg').close(),
  borrar: async (_, b) => {
    if (ed.k === 'pedido' && D.despachos.some(d => d.pedidoId === ed.o.id)) return toast('Tiene despachos. Bórralos primero.');
    if (ed.k === 'pedido' && ed.o.pagos?.length) return toast('Tiene pagos registrados. Cambia el estado a Cancelado.');
    if (armado !== b) { armado = b; b.textContent = 'Toca otra vez para borrar'; return; }
    if (await borra(COLDE[ed.k], ed.o.id)) { $('#dlg').close(); toast('Borrado.'); }
  },
  costear: async () => { for (const p of D.pedidos.filter(p => esVenta(p) && p.items.some(i => num(i.costo) == null && i.tipo === 'varilla'))) if (!await guarda('pedidos', { ...p, items: p.items.map(i => i.tipo === 'varilla' && num(i.costo) == null ? { ...i, costo: kiloCosto(D.cfg, i.ref) } : i) })) return; toast('Costos aplicados. Los otros productos se completan dentro de cada pedido.'); },
  plan: k => { ponPlan(k); pinta(); },
  copiar: async () => { try { await navigator.clipboard.writeText(S.pub.texto); toast('Texto copiado.'); } catch { $('#ptex').select(); toast('Mantén presionado el texto y elige Copiar.'); } },
  bajapieza: async () => { if (frasesRiesgo([S.pub.titulo, S.pub.sub, S.pub.texto].join(' ')).length) return toast('Corrige primero la frase marcada en rojo.'); baja(`macro-${S.pub.plan}-${hoy()}.png`, await blob($('#cv'))); },
  bajarem: async () => baja(`remision-${ed.o.num}.png`, await blob(rem)),
  agendar: () => S.pub.plan === 'lista' ? toast('La lista de precios es para chats directos, no para publicar.') : abre('publi', { ...pubActual(), fecha: hoy(), estado: 'Programado', redes: ['Estado de WhatsApp', 'Facebook'] }),
  publi: i => abre('publi', D.publicaciones.find(x => x.id === i)),
  publicado: async i => { if (await guarda('publicaciones', { ...D.publicaciones.find(x => x.id === i), estado: 'Publicado', publicado: hoy() })) toast('Marcada como publicada.'); },
  usar: i => { const x = D.publicaciones.find(y => y.id === i); Object.assign(S.pub, { plan: x.plan, formato: x.formato, foto: x.foto, titulo: x.titulo, sub: x.sub, texto: x.texto }); firma = ''; pinta(); scrollTo(0, 0); },
  semana: async () => { const k = ['obra', 'dato', 'varilla', 'malla', 'losa']; for (const [n, x] of k.entries()) { const d = new Date(); d.setDate(d.getDate() + n + (n > 0 ? 1 : 0)); if (!await guarda('publicaciones', { id: id() + n, plan: x, formato: n % 2 ? 'estado' : 'post', foto: PLAN[x].f, titulo: PLAN[x].t, sub: PLAN[x].s, texto: PLAN[x].x, fecha: hoy(d), estado: 'Programado', redes: n % 2 ? ['Estado de WhatsApp', 'Instagram'] : ['Facebook', 'Instagram', 'Estado de WhatsApp'] })) return; } toast('Plan de cinco publicaciones creado.'); },
  csv: () => { const f = [['Número', 'Fecha', 'Cliente', 'NIT', 'Estado', 'Kg', 'Subtotal', 'IVA', 'Total', 'Pagado', 'Saldo', 'Costo material', 'Fletes', 'Utilidad', 'Canal']]; for (const p of [...D.pedidos].sort(porFecha)) { const t = calc(p); f.push([p.num, p.fecha, p.cliente, p.nitCli, t.estado, nf(t.kg, 2).replace(/\./g, ''), t.sub, t.iva, t.total, t.pagado, t.saldo, t.sinCosto ? '' : Math.round(t.costo), t.flete, t.util == null ? '' : Math.round(t.util), p.canal]); } baja(`pedidos-${hoy()}.csv`, '\ufeff' + f.map(r => r.map(celda).join(';')).join('\r\n')); },
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const [a, ...r] = b.dataset.a.split(':'); if (!listo) return toast('Espera a que carguen los datos.'); ACC[a](r.join(':'), b); });
$('#frm').addEventListener('input', ev => {
  const t = ev.target, d = t.dataset, v = t.type === 'checkbox' ? t.checked : t.value, o = ed.o;
  if (d.n) o[d.n] = v; if (d.i) { const [n, k] = d.i.split('.'); o.items[n][k] = v; } if (d.d) o.cants[d.d] = v;
  if (d.m) { if (v === '') delete o[d.m][d.k]; else o[d.m][d.k] = +v; }
  if (d.r) o.redes = v ? [...o.redes, d.r] : o.redes.filter(x => x !== d.r); vivo();
});
$('#frm').addEventListener('change', ev => {
  if (ev.target.dataset.n === 'clienteId') { const c = cli(ed.o.clienteId); if (c) { ed.o.dir = c.dir || ed.o.dir; } if (!ed.o.id) for (const i of ed.o.items) if (i.tipo === 'varilla') i.precio = kiloVenta(D.cfg, i.ref, c); form('f-clienteId'); }
  if (ev.target.dataset.n === 'cat') form('f-cat');
});
$('#frm').addEventListener('submit', async ev => { ev.preventDefault(); const b = $('[type=submit]', ev.target); if (!b || b.disabled) return; b.disabled = true; const ok = await GUARDA[ed.k](ed.o); if (ok) { $('#dlg').close(); toast('Guardado.'); firma = ''; pinta(); } else b.disabled = false; });
$('#dlg').addEventListener('close', () => { ed = null; });
$('#vista').addEventListener('input', ev => {
  const d = ev.target.dataset, v = ev.target.value;
  if (d.s) { S[d.s] = v; pinta(); }
  if (d.sim) { S.sim[d.sim] = v; $('#simr').innerHTML = simHtml(S.sim.costo ? precioPorMargen(+S.sim.costo, +S.sim.flete || 0, (+S.sim.margen || 0) / 100) : null); }
  if (d.p) { S.pub[d.p] = v; dibuja(); }
});
addEventListener('hashchange', ruta);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, ed: ed && ed.k !== 'remision' ? ed : null }));
const arranca = d => { if (d?.S) Object.assign(S, d.S); ruta(); conecta().then(() => { if (!d?.ed) return; const t = setInterval(() => { if (!listo) return; clearInterval(t); try { abre(d.ed.k, d.ed.o); } catch {} }, 200); }); };
hot?.ready ? hot.ready(arranca) : arranca(hot?.data);
}
