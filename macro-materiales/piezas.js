// Piezas gráficas en canvas con la identidad del manual de marca.
const G = '#16181B', A = '#FFC20E', AC = '#5A6068', CE = '#F2F2F0', TEL = '350 720 1740';
const cop = n => '$' + Math.round(n).toLocaleString('es-CO');
const F = (peso, px, cond = true) => `${peso} ${px}px ${cond ? '"Barlow Condensed"' : 'Barlow'}, sans-serif`;
const fuentes = () => Promise.all([F(800, 40), F(700, 40), F(600, 40), F(500, 40, false), F(600, 40, false), F(700, 40, false)].map(f => document.fonts.load(f))).catch(() => {});
const imgs = {};
const foto = k => imgs[k] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = FOTOS[k]; });

function logo(c, x, y, s, claro) {
  c.save(); c.translate(x, y); c.scale(s / 120, s / 120);
  c.fillStyle = A; c.beginPath(); c.roundRect(0, 0, 120, 120, 16); c.fill();
  c.strokeStyle = G; c.lineWidth = 15; c.stroke(new Path2D('M30 94V30l30 36 30-36v64'));
  c.strokeStyle = A; c.lineWidth = 3; c.stroke(new Path2D('M22 46l16-6M22 60l16-6M22 74l16-6M22 88l16-6M82 46l16-6M82 60l16-6M82 74l16-6M82 88l16-6'));
  c.restore(); c.textAlign = 'left';
  txt(c, 'MACRO', x + s * 1.18, y + s * .56, F(800, s * .62), claro ? '#fff' : G);
  c.letterSpacing = s * .05 + 'px'; txt(c, 'MATERIALES', x + s * 1.18, y + s * .9, F(600, s * .27), claro ? A : AC); c.letterSpacing = '0px';
}
function txt(c, t, x, y, f, col, al = 'left') { c.font = f; c.fillStyle = col; c.textAlign = al; c.fillText(t, x, y); }
function parrafo(c, t, x, y, w, lh, max = 9) {
  const out = []; let l = '';
  for (const p of String(t).split(/\s+/)) { if (l && c.measureText(l + ' ' + p).width > w) { out.push(l); l = p; } else l = l ? l + ' ' + p : p; }
  if (l) out.push(l);
  out.slice(0, max).forEach((s, i) => c.fillText(s, x, y + i * lh));
  return y + Math.min(out.length, max) * lh;
}
function cubrir(c, i, x, y, w, h) { const e = Math.max(w / i.width, h / i.height), sw = w / e, sh = h / e; c.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, x, y, w, h); }

// Publicación (1080×1350) o estado/historia (1080×1920)
async function pieza(cv, o) {
  await fuentes(); const im = await foto(o.foto);
  const W = 1080, H = o.formato === 'estado' ? 1920 : 1350, m = 64, st = H > 1500 ? 130 : 0;
  cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = G; c.fillRect(0, 0, W, H);
  logo(c, m, m + st, 96, true);
  const fy = 200 + st, fh = H > 1500 ? 700 : 480; c.save(); c.beginPath(); c.rect(0, fy, W, fh); c.clip();
  const z = o.foto === 'varilla' ? 1.3 : 1; cubrir(c, im, W * (1 - z) / 2, fy + fh * (1 - z) / 2, W * z, fh * z); c.restore();
  c.fillStyle = A; c.fillRect(0, fy + fh, W, 12);
  let y = fy + fh + 128; const tam = o.titulo.length > 34 ? 88 : 116;
  c.font = F(800, tam); c.fillStyle = '#fff'; c.textAlign = 'left';
  y = parrafo(c, o.titulo.toUpperCase(), m, y, W - 2 * m, tam * .93, 3);
  c.font = F(500, 36, false); c.fillStyle = '#E4E6E8'; parrafo(c, o.sub, m, y - tam * .93 + 74, W - 2 * m, 46, 3);
  const by = H - 240 - st; c.fillStyle = A; c.beginPath(); c.roundRect(m, by, W - 2 * m, 176, 18); c.fill();
  txt(c, o.cta || 'Envíanos tu lista y te cotizamos', m + 34, by + 52, F(700, 30, false), G);
  txt(c, TEL, m + 34, by + 142, F(800, 96), G); txt(c, 'WhatsApp', W - m - 34, by + 120, F(700, 34, false), G, 'right');
  txt(c, 'Medellín, Antioquia', W - m - 34, by + 152, F(500, 24, false), G, 'right');
}

async function listaPrecios(cv, o) {
  await fuentes(); const W = 1080, H = 1350, m = 60; cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = G; c.fillRect(0, 0, W, 250);
  logo(c, m, 50, 96, true); txt(c, 'LISTA DE PRECIOS', W - m, 100, F(800, 56), '#fff', 'right');
  txt(c, 'Varilla corrugada · ' + o.fecha, W - m, 142, F(500, 27, false), '#C9CDD2', 'right');
  if (o.cliente) txt(c, 'Para: ' + o.cliente.slice(0, 48), m, 212, F(600, 30, false), A);
  const X = [m, 400, 660, W - m]; ['Referencia', 'Peso', 'Kilo + IVA', 'Varilla IVA incl.'].forEach((t, i) => txt(c, t, X[i], 310, F(600, 27, false), AC, i ? 'right' : 'left'));
  const h = Math.min(98, 760 / o.filas.length);
  o.filas.forEach((f, i) => {
    const y = 330 + i * h; c.fillStyle = i % 2 ? '#fff' : CE; c.fillRect(m - 20, y, W - 2 * m + 40, h); const b = y + h * .66;
    txt(c, f.ref, X[0], b, F(800, 52), G); txt(c, f.kg.toLocaleString('es-CO', { minimumFractionDigits: 2 }) + ' kg', X[1], b, F(500, 32, false), G, 'right');
    txt(c, cop(f.kilo), X[2], b, F(500, 32, false), G, 'right'); txt(c, cop(f.varilla), X[3], b, F(800, 56), G, 'right');
  });
  txt(c, 'Barras de 6 m · IVA incluido en el precio por varilla · Sujeto a disponibilidad en bodega', m, 1150, F(500, 23, false), AC);
  c.fillStyle = A; c.fillRect(0, 1190, W, 160); txt(c, 'WhatsApp ' + TEL, m, 1290, F(800, 72), G);
  txt(c, 'Entrega en obra', W - m, 1265, F(700, 30, false), G, 'right'); txt(c, 'Acero certificado NTC 2289', W - m, 1303, F(500, 25, false), G, 'right');
}

async function remision(cv, o) {
  await fuentes(); const W = 1240, H = Math.max(1500, 1130 + o.items.length * 58), m = 70; cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = G; c.fillRect(0, 0, W, 190); logo(c, m, 45, 96, true);
  txt(c, 'REMISIÓN DE TRANSPORTE', W - m, 88, F(700, 40), '#fff', 'right'); txt(c, 'N.° ' + o.num, W - m, 146, F(800, 58), A, 'right');
  const kv = (k, v, x, y, w = 520) => { txt(c, k, x, y, F(600, 21, false), AC); c.font = F(600, 29, false); c.fillStyle = G; c.textAlign = 'left'; parrafo(c, v || '—', x, y + 35, w, 34, 2); };
  kv('Cliente', o.cliente, m, 250); kv('Fecha', o.fecha, 680, 250); kv('NIT o C.C.', o.nitCli, 960, 250, 210);
  kv('Dirección de entrega', o.dir, m, 355); kv('Teléfono', o.tel, 680, 355); kv('Pedido', o.pedido, 960, 355, 210);
  kv('Conductor', [o.conductor, o.cc && 'C.C. ' + o.cc].filter(Boolean).join(' · '), m, 460); kv('Placa', o.placa, 680, 460); if (o.nit) kv('NIT Macro Materiales', o.nit, 960, 460, 210);
  let y = 560; c.fillStyle = CE; c.fillRect(m, y, W - 2 * m, 52); [['Producto', m + 18, 'left'], ['Cantidad', 760, 'right'], ['Kg unit.', 940, 'right'], ['Kg total', W - m - 18, 'right']].forEach(([t, x, a]) => txt(c, t, x, y + 35, F(700, 24, false), G, a));
  y += 52; let kg = 0;
  for (const i of o.items) { kg += i.cant * i.kg; txt(c, i.nombre.slice(0, 44), m + 18, y + 39, F(500, 28, false), G); txt(c, i.cant.toLocaleString('es-CO'), 760, y + 39, F(700, 28, false), G, 'right'); txt(c, i.kg ? i.kg.toLocaleString('es-CO', { minimumFractionDigits: 2 }) : '—', 940, y + 39, F(500, 28, false), G, 'right'); txt(c, i.kg ? (i.cant * i.kg).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—', W - m - 18, y + 39, F(700, 28, false), G, 'right'); y += 58; c.fillStyle = '#DADCDF'; c.fillRect(m, y, W - 2 * m, 1); }
  txt(c, 'Peso total aproximado', m + 18, y + 50, F(700, 28, false), G); txt(c, kg.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' kg', W - m - 18, y + 52, F(800, 44), G, 'right');
  if (o.nota) { c.font = F(500, 24, false); c.fillStyle = G; c.textAlign = 'left'; parrafo(c, 'Observaciones: ' + o.nota, m, y + 110, W - 2 * m, 32, 3); }
  const s = H - 250; ['Despachado por', 'Conductor', 'Recibido a satisfacción'].forEach((t, i) => { const x = m + i * 375; c.fillStyle = G; c.fillRect(x, s, 340, 2); txt(c, t, x, s + 32, F(700, 24, false), G); txt(c, i === 2 ? 'Nombre, C.C., fecha y hora' : 'Nombre y firma', x, s + 62, F(500, 21, false), AC); });
  txt(c, 'Peso calculado con masa nominal NTC 2289. Revisa cantidades y estado del material al recibir.', m, H - 100, F(500, 22, false), AC); txt(c, 'WhatsApp ' + TEL, m, H - 60, F(700, 26, false), G);
}
