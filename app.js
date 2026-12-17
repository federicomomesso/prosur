(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = PROSUR.propiedades, porCod = c => P.find(p => p.cod === c);
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const plural = (n, u, v) => `${n}\u00a0${n === 1 ? u : v}`;
const dorm = p => p.dorm ? plural(p.dorm, 'dormitorio', 'dormitorios') : 'Local comercial';
const flecha = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'}"/></svg>`;

/* Datos de contacto */
$$('[data-wa]').forEach(a => { a.href = PROSUR.waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
$('#tel').textContent = PROSUR.telefono; $('#tel').href = PROSUR.telHref;
$('#waNum').textContent = 'WhatsApp ' + PROSUR.whatsapp;
$('#mapa').href = PROSUR.mapa; $('#ig').href = PROSUR.instagram; $('#fb').href = PROSUR.facebook;
$('#consulta').innerHTML = PROSUR.campos({ asunto: true }) + '<button class="boton boton-verde" type="submit">Enviar por WhatsApp</button>';
PROSUR.formulario($('#consulta'));
$('#horarios').innerHTML = PROSUR.horarios.map(h => `<div><dt>${h[0]}</dt><dd>${h[1]}</dd></div>`).join('');

/* Portada: la puerta se abre una vez, cuando la foto está lista */
const heroImg = $('.hero-foto img');
Promise.race([heroImg.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))])
  .then(() => requestAnimationFrame(() => $('#sitio').classList.add('abierta')));

/* Cabecera y menú */
const cab = $('#cabecera'), menu = $('#menu'), mb = $('#menuBoton');
let yAnt = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; if (Math.abs(y - yAnt) < 6) return;
  cab.classList.toggle('oculta', y > yAnt && y > 200 && menu.hidden);
  cab.classList.toggle('llena', y > innerHeight * .8); yAnt = y;
}, { passive: true });
const verMenu = v => {
  menu.hidden = !v; mb.setAttribute('aria-expanded', v); mb.textContent = v ? 'Cerrar' : 'Menú';
  document.body.classList.toggle('fija', v); $('main').inert = v; $('.pie').inert = v;
};
mb.onclick = () => verMenu(menu.hidden);
menu.addEventListener('click', e => { if (e.target.closest('a')) verMenu(false); });
matchMedia('(min-width:1061px)').addEventListener('change', e => { if (e.matches && !menu.hidden) verMenu(false); });

/* ---------- Paseo: caminar de un ambiente a otro ---------- */
const facil = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // al hacer clic
const suelta = t => 1 - Math.pow(1 - t, 4);                                     // al soltar el dedo

class Paseo {
  constructor(p, caja, info, { todo = false, ya = false, desde = 0 } = {}) {
    this.p = p; this.caja = caja; this.i = 0; this.cache = new Map();
    const g = [];
    p.fotos.forEach(([n, amb]) => {
      if (!todo && amb === 'Más fotos') return;
      let o = g.find(x => x.amb === amb); if (!o) g.push(o = { amb, n: [] }); o.n.push(n);
    });
    this.pasos = g.flatMap((o, r) => o.n.map((n, k) => ({ n, r, k, de: o.n.length, amb: o.amb })));
    this.i = Math.max(0, this.pasos.findIndex(s => s.n === desde));
    caja.classList.add('paseo');
    this.actual = this.capa(this.i, ya); caja.append(this.actual);
    caja.insertAdjacentHTML('beforeend', '<button type="button" class="ampliar">Ver grande</button>');
    this.ampliar = () => PROSUR.visor(p, p.fotos.findIndex(f => f[0] === this.pasos[this.i].n)); $('.ampliar', caja).onclick = this.ampliar;
    if (this.pasos.length > 1) {
      caja.insertAdjacentHTML('beforeend', `<button type="button" class="paso ant" aria-label="Ambiente anterior">${flecha(-1)}</button><button type="button" class="paso sig" aria-label="Ambiente siguiente">${flecha(1)}</button>`);
      $('.ant', caja).onclick = () => this.ir(this.i - 1); $('.sig', caja).onclick = () => this.ir(this.i + 1);
    } else caja.classList.add('unico');
    this.pas = document.createElement('div'); this.pas.className = 'pasillo';
    this.pas.setAttribute('role', 'group'); this.pas.setAttribute('aria-label', 'Ambientes');
    this.pas.innerHTML = '<i class="marcador"></i>' + g.map(o => `<button type="button">${PROSUR.mini(p, p.fotos.findIndex(f => f[0] === o.n[0]))}<span>${o.amb}<small></small></span></button>`).join('');
    this.vivo = document.createElement('p'); this.vivo.className = 'solo-voz'; this.vivo.setAttribute('aria-live', 'polite');
    info.append(this.pas, this.vivo);
    this.bot = $$('button', this.pas);
    this.bot.forEach((b, r) => b.onclick = () => this.ir(this.pasos.findIndex(s => s.r === r)));
    this.arrastre(); this.marcar(true);
    this.ro = new ResizeObserver(() => this.marcar(true)); this.ro.observe(this.pas);
    document.fonts?.ready.then(() => this.marcar(true));
  }
  img(i) {
    if (!this.pasos[i]) return;
    if (!this.cache.has(i)) { const im = new Image(); im.src = PROSUR.foto(this.p, this.pasos[i].n); this.cache.set(i, im.decode().catch(() => {})); }
    return this.cache.get(i);
  }
  vecinos() { this.img(this.i + 1); this.img(this.i - 1); }
  capa(i, ya = true) {
    const c = document.createElement('div'), im = document.createElement('img'); c.className = 'cuarto';
    if (!ya) im.loading = 'lazy';
    im.alt = `${this.pasos[i].amb}, ${this.p.calle}`; im.draggable = false;
    const ver = () => c.classList.toggle('vertical', im.naturalHeight > im.naturalWidth);
    im.onload = ver; im.src = PROSUR.foto(this.p, this.pasos[i].n); if (im.complete && im.naturalWidth) ver();
    c.append(im); return c;
  }
  /* e va de 0 (puerta cerrada) a 1 (ya entraste) */
  pintar(e) {
    const { nueva, vieja, dir } = this.t, x = dir > 0 ? 64 : 36, k = 1 - e;
    if (calmo.matches) { nueva.style.opacity = e; return; }
    nueva.style.clipPath = `inset(${20 * k}% ${(100 - x) * k}% ${5 * k}% ${x * k}%)`;
    const a = nueva.firstChild, b = vieja.firstChild;
    a.style.transformOrigin = b.style.transformOrigin = `${x}% 60%`;
    a.style.transform = `scale(${1 + .16 * k})`; b.style.transform = `scale(${1 + .3 * e})`;
    vieja.style.opacity = 1 - .55 * e;
  }
  preparar(j) {
    this.terminar();
    const nueva = this.capa(j); this.t = { j, dir: j > this.i ? 1 : -1, nueva, vieja: this.actual, e: 0 };
    this.pintar(0); this.actual.after(nueva);
  }
  terminar(volver) {
    const t = this.t; if (!t) return; cancelAnimationFrame(this.raf); this.t = null;
    const [queda, sale] = volver ? [t.vieja, t.nueva] : [t.nueva, t.vieja];
    sale.remove(); queda.removeAttribute('style'); queda.firstChild.removeAttribute('style'); this.actual = queda;
  }
  animar(hasta, ms, curva) {
    const t = this.t, de = t.e, t0 = performance.now();
    const cuadro = ahora => {
      if (this.t !== t) return; const q = Math.max(0, Math.min(1, (ahora - t0) / ms));
      this.pintar(t.e = de + (hasta - de) * curva(q));
      if (q < 1) this.raf = requestAnimationFrame(cuadro); else this.terminar(hasta === 0);
    };
    this.raf = requestAnimationFrame(cuadro);
  }
  async ir(j, rapido) {
    if (j < 0 || j >= this.pasos.length || j === this.i) return;
    const turno = this.turno = Symbol();
    await Promise.race([this.img(j), new Promise(r => setTimeout(r, 700))]);
    if (turno !== this.turno || j === this.i) return;
    this.preparar(j); this.i = j; this.marcar(); this.vecinos();
    this.animar(1, calmo.matches ? 180 : rapido ? 320 : 820, rapido ? suelta : facil);
  }
  marcar(quieto) {
    const s = this.pasos[this.i], b = this.bot[s.r], m = $('.marcador', this.pas);
    this.bot.forEach((x, r) => { x.setAttribute('aria-current', r === s.r); $('small', x).textContent = r === s.r && s.de > 1 ? `${s.k + 1} de ${s.de}` : ''; });
    if (quieto) m.style.transition = 'none';
    m.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth})`;
    if (quieto) { m.offsetWidth; m.style.transition = ''; }
    else {
      this.pas.scrollTo({ left: b.offsetLeft - this.pas.clientWidth / 2 + b.offsetWidth / 2, behavior: calmo.matches ? 'auto' : 'smooth' });
      this.vivo.textContent = `${s.amb}, foto ${this.i + 1} de ${this.pasos.length}`;
    }
    const a = $('.ant', this.caja), g = $('.sig', this.caja);
    if (a) { a.disabled = this.i === 0; g.disabled = this.i === this.pasos.length - 1; }
  }
  /* Arrastrar abre la puerta con el dedo; al soltar, entrás o volvés */
  arrastre() {
    let x0, y0, t0, id = null, activo = false; const c = this.caja;
    c.addEventListener('pointerdown', e => {
      if (id !== null || e.button || e.target.closest('button')) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; activo = false; this.vecinos();
    });
    c.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return; const dx = e.clientX - x0;
      if (!activo) {
        if (Math.abs(dx) < 9) return;
        const j = this.i + (dx < 0 ? 1 : -1); if (!this.pasos[j]) return;
        activo = true; c.setPointerCapture(id); c.classList.add('arrastra'); this.turno = null; this.preparar(j);
      }
      if (this.t) this.pintar(this.t.e = Math.max(0, Math.min(1, -dx * this.t.dir / (c.clientWidth * .62))));
    });
    const fin = e => {
      if (e.pointerId !== id) return; id = null; c.classList.remove('arrastra'); if (!activo) { if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) this.ampliar(); return; } if (!this.t) return; activo = false;
      const v = -(e.clientX - x0) * this.t.dir / (e.timeStamp - t0);
      if (e.type === 'pointerup' && (this.t.e > .38 || v > .35)) { this.i = this.t.j; this.marcar(); this.vecinos(); this.animar(1, 460, suelta); }
      else this.animar(0, 260, suelta);
    };
    ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, fin));
    addEventListener('pointerup', e => { if (e.pointerId === id && !activo) id = null; });
  }
  fuera() { this.turno = null; cancelAnimationFrame(this.raf); this.t = null; this.ro.disconnect(); }
}

/* ---------- Escenas ---------- */
/* Cada recorrido empieza en la mejor foto de la casa: [código, número de foto] */
const escenas = [['124', 3], ['130', 2], ['107', 0]].map(([cod, desde]) => {
  const p = porCod(cod), s = document.createElement('article'); s.className = 'escena'; s.setAttribute('aria-label', p.titulo);
  s.innerHTML = `<div class="foto"></div><div class="escena-info"><div class="escena-fila"><div><h3>${p.titulo}</h3><p class="escena-dir">${p.calle}, ${p.barrio}</p></div>
    <div class="escena-datos"><strong>${PROSUR.precio(p)}</strong><span>${dorm(p)}, ${plural(p.banos, 'baño', 'baños')}, ${p.sup} m² en total</span><a class="enlace" href="#/casa/${p.cod}">Ver la casa completa</a></div></div></div>`;
  $('#escenas').append(s);
  return { s, paseo: new Paseo(p, $('.foto', s), $('.escena-info', s), { desde }), r: 0 };
});
const ojo = new IntersectionObserver(es => es.forEach(e => {
  const x = escenas.find(k => k.s === e.target); x.r = e.intersectionRatio; if (e.isIntersecting) x.paseo.vecinos();
}), { threshold: [0, .25, .5, .75, 1] });
escenas.forEach(x => ojo.observe(x.s));

/* ---------- Guardadas: quedan en este navegador ---------- */
const CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15.300 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15.300 12 20 12 20z"/></svg>';
let guardadas = []; try { guardadas = JSON.parse(localStorage.getItem('prosur-guardadas') || '[]').filter(porCod); } catch { /* sin almacenamiento */ }
const corazon = p => `<button type="button" class="corazon" data-guardar="${p.cod}" aria-pressed="${guardadas.includes(p.cod)}" aria-label="Guardar ${p.calle}">${CORAZON}</button>`;
const dg = $('#guardadas');
function pintarGuardadas() {
  const l = guardadas.map(porCod), n = l.length;
  $$('[data-n]').forEach(x => { x.hidden = !n; x.textContent = n; });
  dg.innerHTML = `<div class="gua-cab"><h2 id="t-gua">Guardadas</h2><button type="button" class="boton boton-linea-v" data-cerrar>Cerrar</button></div>` + (n
    ? `<ul>${l.map(p => `<li><a href="#/casa/${p.cod}">${PROSUR.mini(p, 0)}<span><b>${PROSUR.precio(p)}</b>${p.calle}, ${p.barrio}</span></a><button type="button" class="enlace" data-guardar="${p.cod}" aria-label="Quitar ${p.calle}">Quitar</button></li>`).join('')}</ul><a class="boton boton-verde" target="_blank" rel="noopener" href="${PROSUR.waLink('Hola, me interesan estas propiedades:\n' + l.map(p => `${p.cod}: ${p.titulo}, ${p.calle}. ${PROSUR.precio(p)}`).join('\n') + '\n¿Cuándo las puedo visitar?')}">${n === 1 ? 'Consultar por WhatsApp' : 'Consultar por las ' + n + ' juntas'}</a>`
    : '<p>Tocá el corazón de las propiedades que te gusten. Quedan acá y las consultás todas en un solo mensaje.</p>');
}
pintarGuardadas();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-guardar]');
  if (b) {
    const c = b.dataset.guardar; guardadas = guardadas.includes(c) ? guardadas.filter(x => x !== c) : [...guardadas, c];
    try { localStorage.setItem('prosur-guardadas', JSON.stringify(guardadas)); } catch { /* dura lo que dure la página */ }
    $$(`.corazon[data-guardar="${c}"]`).forEach(x => x.setAttribute('aria-pressed', guardadas.includes(c)));
    pintarGuardadas(); if (dg.open) $('[data-cerrar]', dg).focus();
  }
  if (e.target.closest('[data-guardadas]')) dg.showModal();
  if (e.target === dg || e.target.closest('[data-cerrar]') || (dg.open && e.target.closest('#guardadas a[href^="#"]'))) dg.close();
}, true);
dg.addEventListener('keydown', e => e.stopPropagation());

/* ---------- Índice ---------- */
let op = 'venta', modo = 'lista', plano = null, pines = null;
const filas = $('#filas'), B = $('#buscar'), E = B.elements;
const opciones = (todas, l) => `<option value="">${todas}</option>` + l.map(x => Array.isArray(x) ? `<option value="${x[0]}">${x[1]}</option>` : `<option>${x}</option>`).join('');
const llenar = () => {
  const t = E.tipo.value, tipos = [...new Set(P.filter(p => p.op === op).map(p => p.tipo))];
  E.tipo.innerHTML = opciones('Todos', tipos); E.tipo.value = tipos.includes(t) ? t : ''; E.tramo.innerHTML = opciones('Todos', PROSUR.tramos[op]);
};
E.barrio.innerHTML = opciones('Todos', [...new Set(P.map(p => p.barrio))].sort());
E.orden.innerHTML = PROSUR.ordenes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
const COLORES = { fondo: '#C9DCC8', calle: '#EEF5EC', avenida: '#fff', via: '#12352A', parque: '#9DC6A0', texto: '#12352A' };
async function pintarPlano(l) {
  plano ||= PROSUR.mapaEn($('#plano'), { colores: COLORES, fuente: '"Hanken Grotesk"' });
  const r = await plano;
  if (!$('.zoom', $('#plano'))) {
    $('#plano').insertAdjacentHTML('beforeend', '<div class="zoom"><button type="button" aria-label="Acercar">+</button><button type="button" aria-label="Alejar">−</button></div>');
    const [a, b] = $$('.zoom button'); a.onclick = () => r.map.zoomIn(1); b.onclick = () => r.map.zoomOut(1);
  }
  pines?.quitar(); r.map.invalidateSize(); pines = PROSUR.carteles(r, l, { href: p => '#/casa/' + p.cod, color: () => '#12352A' });
}
const listar = () => {
  const dentro = o => p => p.op === o && (!E.tipo.value || p.tipo === E.tipo.value) && (!E.barrio.value || p.barrio === E.barrio.value) && (!E.dorm.value || p.dorm === +E.dorm.value) && PROSUR.enTramo(p, E.tramo.value);
  const l = PROSUR.ordenar(PROSUR.buscar(E.texto.value, P.filter(dentro(op))), E.orden.value), otra = op === 'venta' ? 'alquiler' : 'venta';
  const enOtra = !l.length && E.texto.value.trim() ? PROSUR.buscar(E.texto.value, P.filter(p => p.op === otra)).length : 0;
  $('#quitar').hidden = !['texto', 'tipo', 'barrio', 'dorm', 'tramo'].some(n => E[n].value);
  if (modo === 'mapa') pintarPlano(l);
  filas.innerHTML = l.map(p => `<li class="tarjeta">${PROSUR.tarjetaFoto(p, '#/casa/' + p.cod)}${corazon(p)}<a class="tarjeta-txt" href="#/casa/${p.cod}"><span class="precio">${PROSUR.precio(p)}</span><b>${p.calle}</b><span>${p.barrio}, ${dorm(p).toLowerCase()}${p.sup ? `, ${p.sup} m²` : ''}</span></a></li>`).join('');
  $('#nota').textContent = l.length ? `${plural(l.length, 'propiedad', 'propiedades')} en ${op}.${op === 'alquiler' ? ' Contratos por 2 años, con aumentos cuatrimestrales.' : ''}`
    : enOtra ? `No hay en ${op}, pero sí ${plural(enOtra, 'resultado', 'resultados')} en ${otra}.` : `No hay propiedades en ${op} con esos filtros.`;
  if (!l.length) filas.innerHTML = enOtra ? `<li class="vacia"><button type="button" class="boton boton-verde" data-otra="${otra}">Ver en ${otra}</button></li>`
    : `<li class="vacia"><a class="boton boton-verde" target="_blank" rel="noopener" href="${PROSUR.waLink(`Hola, busco una propiedad en ${op}. ¿Me avisan si entra algo?`)}">Contanos qué buscás</a></li>`;
};
const marcarOp = o => { op = o; $$('[data-op]').forEach(x => x.setAttribute('aria-pressed', x.dataset.op === o)); llenar(); listar(); };
$$('[data-op]').forEach(b => b.onclick = () => marcarOp(b.dataset.op));
$$('[data-modo]').forEach(b => b.onclick = () => { modo = b.dataset.modo; $$('[data-modo]').forEach(x => x.setAttribute('aria-pressed', x === b)); filas.hidden = modo === 'mapa'; $('#plano').hidden = modo !== 'mapa'; listar(); });
B.addEventListener('input', listar); B.addEventListener('submit', e => { e.preventDefault(); listar(); });
$('#quitar').onclick = () => { const o = E.orden.value; B.reset(); E.orden.value = o; listar(); E.texto.focus(); };
filas.addEventListener('click', e => { const b = e.target.closest('[data-otra]'); if (b) marcarOp(b.dataset.otra); });
llenar(); listar();
$('#heroBusca').addEventListener('submit', e => {
  e.preventDefault(); const t = e.target.elements.texto.value.trim(); B.reset(); E.texto.value = t; marcarOp(e.target.elements.op.value);
  if (t && !PROSUR.buscar(t, P.filter(p => p.op === op)).length && PROSUR.buscar(t).length) marcarOp(op === 'venta' ? 'alquiler' : 'venta');
  $('#propiedades').scrollIntoView();
});

/* Tasación */
const T = $('#tasacion'), tc = T.elements, falta = (c, m) => { m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); $('.error', c.parentElement).textContent = m; };
T.addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) falta(e.target, ''); });
T.addEventListener('submit', e => {
  e.preventDefault(); falta(tc.dir, tc.dir.value.trim() ? '' : 'Escribí la dirección.'); falta(tc.nombre, tc.nombre.value.trim() ? '' : 'Escribí tu nombre.');
  const mal = $('[aria-invalid]', T); if (mal) return mal.focus();
  PROSUR.abrir(PROSUR.waLink(`Hola, soy ${tc.nombre.value.trim()}. Quiero ${tc.que.value} mi propiedad de ${tc.dir.value.trim()}.${tc.que.value === 'administrar' ? '' : ' ¿Coordinamos una visita para tasarla?'}`));
});

/* ---------- Casa completa (#/casa/124) ---------- */
const casa = $('#casa'), sitio = $('#sitio'), titulo = document.title;
let mapaCasa = null, paseoCasa = null, volverA = null, yCasa = 0, cierre;
const metros = (p, a, b) => Math.hypot((p.lat - a) * 111320, (p.lng - b) * 111320 * Math.cos(a * Math.PI / 180));
const tren = p => { const l = (window.MAPA?.estaciones || []).filter(e => e[0] !== 'Kilómetro 12').map(e => [metros(p, e[1], e[2]), e[0]]).sort((a, b) => a[0] - b[0])[0]; return l ? `Estación ${l[1]} a ${l[0] < 1000 ? Math.round(l[0] / 10) * 10 + ' metros' : (l[0] / 1000).toFixed(1).replace('.', ',') + ' km'} en línea recta.` : ''; };
const datos = p => [
  ['Dormitorios', p.dorm], ['Baños', p.banos], ['Superficie total', p.sup && p.sup + ' m²'], ['Cochera', p.cochera],
  ['Crédito', p.credito && 'Apto crédito'], ['Expensas', p.expensas && '$ ' + p.expensas.toLocaleString('es-AR') + ' por mes'],
  ['Mascotas', p.mascotas === false && 'No se aceptan'], ['Contrato', p.op === 'alquiler' && '2 años'], ['Aumentos', p.op === 'alquiler' && 'Cuatrimestrales'],
  ...PROSUR.masDatos(p)
].filter(x => x[1]).map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');

function abrirCasa(p) {
  clearTimeout(cierre);
  if (!casa.classList.contains('abierta-casa')) { volverA = document.activeElement; yCasa = scrollY; }
  paseoCasa?.fuera();
  const l = P.filter(q => q.op === p.op), n = l[(l.indexOf(p) + 1) % l.length];
  casa.innerHTML = `<button type="button" class="cerrar">Salir</button>
    <div class="casa-paseo"><div class="foto"></div><div class="escena-info"><div class="escena-fila"><div><h2 id="casaTitulo" tabindex="-1">${p.titulo}</h2><p class="escena-dir">${p.calle}, ${p.barrio}</p></div><p class="casa-precio">${PROSUR.precio(p)}</p></div></div></div>
    <div class="casa-cuerpo"><div><p class="casa-desc">${p.desc}</p><ul class="casa-extras">${p.extras.map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div><dl class="datos">${datos(p)}</dl><a class="boton boton-claro" href="${PROSUR.consulta(p)}" target="_blank" rel="noopener">Consultar por WhatsApp</a><p class="casa-cod">${p.tipo} en ${p.op}, código ${p.cod}</p><div class="casa-links">${corazon(p)}<button type="button" class="enlace" data-compartir>Compartir</button></div></div></div>
    <div class="casa-fotos"><h3>Todos los ambientes</h3>${PROSUR.mosaico(p)}</div>
    <div class="casa-mas"><div class="casa-donde"><h3>Dónde queda</h3><p class="casa-tren"></p><div class="casa-mapa" role="img" aria-label="Mapa con la ubicación de ${p.calle}"></div><a class="enlace" target="_blank" rel="noopener" href="${PROSUR.comoLlegar(p)}">Cómo llegar</a></div>
    <div class="casa-consulta"><h3>Consultá por esta propiedad</h3><form>${PROSUR.campos({ mensaje: 'Me interesa esta propiedad. ¿Cuándo la puedo visitar?' })}<button class="boton boton-verde" type="submit">Enviar por WhatsApp</button></form></div></div>
    <div class="parecidas"><h3>También te puede interesar</h3><ul>${PROSUR.parecidas(p).map(o => `<li><a href="#/casa/${o.cod}"><span class="marco"><img src="${PROSUR.foto(o, o.fotos[0][0], true)}" alt="" loading="lazy" width="640" height="480"></span><b>${PROSUR.precio(o)}</b>${o.titulo}, ${o.barrio}</a></li>`).join('')}</ul></div>
    <a class="proxima" href="#/casa/${n.cod}"><img src="${PROSUR.foto(n, n.fotos[0][0])}" alt="" loading="lazy"><span>Seguí con la próxima<b>${n.calle}</b></span></a>`;
  casa.hidden = false; casa.scrollTop = 0; document.title = `${p.titulo}, ${p.barrio} | Prosur`;
  paseoCasa = new Paseo(p, $('.foto', casa), $('.escena-info', casa), { todo: true, ya: true }); paseoCasa.vecinos();
  $('.cerrar', casa).onclick = salir;
  $('.mosaico', casa).onclick = e => { const b = e.target.closest('[data-foto]'); if (b) PROSUR.visor(p, +b.dataset.foto); };
  PROSUR.formulario($('form', casa), p);
  $('[data-compartir]', casa).onclick = async e => { const b = e.currentTarget; if (await PROSUR.compartir(p, '#/casa/' + p.cod)) { b.textContent = 'Link copiado'; setTimeout(() => { b.textContent = 'Compartir'; }, 2000); } };
  mapaCasa?.then(r => r.map.remove()); mapaCasa = null;
  const cajaMapa = $('.casa-mapa', casa);
  new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting) && cajaMapa.isConnected) { o.disconnect(); mapaCasa = PROSUR.mapaDe(cajaMapa, p, { fijo: true, colores: COLORES, fuente: '"Hanken Grotesk"' }); mapaCasa.then(() => { $('.casa-tren', casa).textContent = tren(p); }); } }, { root: casa, rootMargin: '400px' }).observe(cajaMapa);
  sitio.inert = true; document.body.classList.add('fija'); casa.offsetWidth; casa.classList.add('abierta-casa');
  $('#casaTitulo').focus({ preventScroll: true });
}
function cerrarCasa() {
  if (!casa.classList.contains('abierta-casa')) return;
  casa.classList.remove('abierta-casa'); sitio.inert = false; document.body.classList.remove('fija'); document.title = titulo;
  scrollTo({ top: yCasa, behavior: 'instant' }); volverA?.focus?.({ preventScroll: true });
  cierre = setTimeout(() => { casa.hidden = true; paseoCasa?.fuera(); paseoCasa = null; casa.innerHTML = ''; }, 240);
}
const ruta = () => { const m = location.hash.match(/^#\/casa\/(\w+)$/), p = m && porCod(m[1]); p ? abrirCasa(p) : cerrarCasa(); };
let cAnt = 0;
casa.addEventListener('scroll', () => {
  const y = casa.scrollTop; if (Math.abs(y - cAnt) < 6) return;
  $('.cerrar', casa)?.classList.toggle('oculta', y > cAnt && y > 80); cAnt = y;
}, { passive: true });
/* Entrar suma un paso al historial; pasar a la próxima lo reemplaza, así "atrás" siempre vuelve al sitio */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/casa/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (casa.classList.contains('abierta-casa')) history.replaceState(history.state, '', a.hash); else history.pushState({ casa: 1 }, '', a.hash);
  ruta();
});
function salir() {
  if (history.state?.casa) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); cerrarCasa(); }
}
addEventListener('popstate', ruta); ruta();

/* ---------- Teclado ---------- */
addEventListener('keydown', e => {
  const abierta = casa.classList.contains('abierta-casa');
  if (e.key === 'Escape') { if (abierta) salir(); else if (!menu.hidden) { verMenu(false); mb.focus(); } return; }
  if (e.key === 'Tab' && abierta) {
    const f = $$('a,button:not(:disabled),input,textarea', casa).filter(x => x.offsetParent || x.classList.contains('cerrar')), z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); f[0].focus(); }
    return;
  }
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey || !menu.hidden || e.target.matches('input,textarea,select')) return;
  const w = abierta ? paseoCasa : escenas.filter(x => x.r >= .5).sort((a, b) => b.r - a.r)[0]?.paseo;
  if (w) { e.preventDefault(); w.ir(w.i + (e.key === 'ArrowRight' ? 1 : -1), true); }
});
})();
