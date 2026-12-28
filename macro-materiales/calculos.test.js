const t = require('node:test'), a = require('node:assert/strict'), C = require('./calculos.js');
// Precios de ejemplo: los reales no van en el código porque el repositorio es público.
const cfg = { iva: .19, kiloVenta: 3000, ajustes: { '1/4"': 40 }, kiloCosto: 2500, costos: { '3/4"': 2600 } };
const it = (ref, cant, costo = C.kiloCosto(cfg, ref)) => ({ id: ref, tipo: 'varilla', ref, cant, kg: C.kgDe(ref), precio: C.kiloVenta(cfg, ref), costo });

t('precio por varilla con ajuste e IVA', () => {
  a.equal(C.linea(it('1/4"', 1), .19).total, Math.round(1.49 * 3040 * 1.19));
  a.equal(C.linea(it('1/2"', 1), .19).total, Math.round(5.96 * 3000 * 1.19));
});
t('precio especial del cliente y costo por referencia', () => {
  a.equal(C.kiloVenta(cfg, '1/4"', { kilo: 2900 }), 2940);
  a.equal(C.kiloVenta(cfg, '1/2"', { kilo: '' }), 3000);
  a.equal(C.kiloCosto(cfg, '3/4"'), 2600);
});
t('sin costo no hay utilidad', () => {
  const r = C.pedido({ id: 'p', estado: 'Confirmado', items: [it('1/2"', 10, null)] });
  a.equal(r.util, null); a.equal(r.sinCosto, 1);
});
t('despachos parciales, flete y estado', () => {
  const p = { id: 'p', estado: 'Confirmado', items: [it('1/2"', 100)], pagos: [{ valor: 1000 }] };
  const d = (cant, estado) => ({ id: cant + estado, pedidoId: 'p', cants: { '1/2"': cant }, flete: 50000, estado });
  a.equal(C.pedido(p, []).estado, 'Por despachar');
  a.equal(C.pedido(p, [d(40, 'En ruta')]).estado, 'Parcial');
  a.equal(C.pedido(p, [d(40, 'Entregado'), d(60, 'En ruta')]).estado, 'En ruta');
  const r = C.pedido(p, [d(40, 'Entregado'), d(60, 'Entregado')]);
  a.equal(r.estado, 'Entregado'); a.equal(r.flete, 100000);
  a.equal(r.util, r.sub - 100 * 5.96 * 2500 - 100000); a.equal(r.saldo, r.total - 1000);
});
t('resultado del mes excluye cotizaciones, cancelados y otros meses', () => {
  const p = (id, estado, fecha) => ({ id, estado, fecha, items: [it('1/2"', 10)] });
  const r = C.resultado('2026-12', [p('a', 'Confirmado', '2026-12-01'), p('b', 'Cotización', '2026-12-01'), p('c', 'Cancelado', '2026-12-01'), p('d', 'Confirmado', '2026-11-30')], [], [{ fecha: '2026-12-02', cat: 'Publicidad', valor: 5000 }]);
  a.equal(r.n, 1); a.equal(r.util, 10 * 17880 - 10 * 5.96 * 2500 - 5000);
});
t('margen objetivo', () => { const p = C.precioPorMargen(2500, 100, .1); a.ok((p - 2600) / p >= .1); });
t('frases prohibidas', () => { a.equal(C.frasesRiesgo('Los mejores precios').length, 1); a.equal(C.frasesRiesgo('Entrega en obra').length, 0); });
