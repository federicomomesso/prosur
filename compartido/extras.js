/* Completa propiedades.js con el resto de lo que publica la web actual. Cargar después de propiedades.js. */
(() => {
  const P = window.PROSUR;
  P.facebook = 'https://www.facebook.com/InmobiliariaProsur';
  P.nosotros = ['Somos una empresa familiar con más de 20 años en el mercado inmobiliario. Vendemos, alquilamos y administramos propiedades.', 'Creemos en el trato cercano, la transparencia y las relaciones duraderas, basadas en la confianza.'];
  P.asuntos = ['Busco una propiedad', 'Quiero publicar mi propiedad', 'Quiero una tasación', 'Consulta por una propiedad', 'Pedido de información', 'Otra consulta'];
  P.destacadas = ['130', '131', '101', '116', '095', '019'];          // las mismas y en el mismo orden que la web actual
  const A = 'Agua corriente', E = 'Electricidad', C = 'Cloacas', G = 'Gas natural', V = 'Pavimento';
  // cod: [antigüedad en años, estado, servicios]. Solo lo publicado; los "1" de relleno de la web original se omiten.
  const D = { 134: [50, null, []], 132: [40, 'Bueno', [A, E, G, C]], 133: [20, 'Excelente', [A, G, C, V]], 124: [40, 'Excelente', [A, E, C, V]], 131: [50, 'Bueno', [A, E, G, C, V]], 130: [13, 'Excelente', [A, E, C]], 111: [30, 'Excelente', []], 109: [50, 'Muy bueno', [A, E, C, V]], 107: [50, 'Excelente', [A, E, C, V]], '095': [null, 'Excelente', []], 101: [null, 'Excelente', [A, C, V]], 116: [45, 'Bueno', [A, E, C, V]], '019': [null, 'Excelente', []], A10: [null, 'Excelente', []], A9: [null, 'Bueno', []], A8: [null, 'Bueno', []], A7: [null, 'Bueno', []], A6: [null, 'Bueno', []], A5: [null, 'Bueno', []], A4: [null, 'Bueno', []] };
  for (const p of P.propiedades) {
    [p.antiguedad, p.estado, p.servicios] = D[p.cod];
    p.destacada = P.destacadas.includes(p.cod);
    p.orden = P.propiedades.indexOf(p);
  }
  P.porCod = c => P.propiedades.find(p => p.cod.toLowerCase() === String(c).toLowerCase());
  const plano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  /* Búsqueda por código (124, 8585-124), calle, barrio o palabra ("quincho"). Ignora acentos; todas las palabras deben estar. */
  P.buscar = (texto, lista = P.propiedades) => {
    const q = plano(texto).replace(/8585-/g, '').trim().split(/\s+/).filter(Boolean);
    if (!q.length) return lista;
    if (q.length === 1) { const ex = lista.filter(p => plano(p.cod) === q[0]); if (ex.length) return ex; }
    return lista.filter(p => { const t = plano([p.cod, p.titulo, p.calle, p.barrio, p.tipo, p.desc, p.op, p.cochera || '', p.credito ? 'apto credito' : '', ...p.extras].join(' ')); return q.every(w => t.includes(w)); });
  };
  /* "También te puede interesar": misma operación, más cerca en precio, tipo y barrio. */
  P.parecidas = (p, n = 3) => P.propiedades.filter(o => o !== p && o.op === p.op)
    .map(o => [Math.abs(Math.log(o.precio / p.precio)) + (o.tipo === p.tipo ? 0 : .35) + (o.barrio === p.barrio ? 0 : .2) + Math.abs((o.dorm || 0) - (p.dorm || 0)) * .15, o])
    .sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  P.comoLlegar = p => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
  /* Mensaje de WhatsApp desde un formulario: { nombre, telefono, email, asunto, mensaje, propiedad } */
  P.mensaje = d => P.waLink([`Hola, soy ${d.nombre}.`, d.asunto && `Asunto: ${d.asunto}.`, d.propiedad && `Propiedad ${d.propiedad.cod}: ${d.propiedad.titulo}, ${d.propiedad.calle}, ${d.propiedad.barrio}.`, d.mensaje, d.telefono && `Teléfono: ${d.telefono}`, d.email && `Email: ${d.email}`].filter(Boolean).join('\n'));

  /* Mapa liviano con las calles reales, sin conexión. Carga Leaflet y mapa.js recién cuando hace falta.
     const { map, L } = await PROSUR.mapaEn(el, { centro:[lat,lng], zoom:16, colores:{fondo,calle,avenida,via,parque,texto}, fuente:'...', fijo:false }) */
  const base = document.currentScript.src.replace(/extras\.js.*$/, '');
  const cargar = src => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = base + src; s.onload = ok; s.onerror = mal; document.head.append(s); });
  let listo;
  const preparar = () => listo ||= (async () => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'leaflet/leaflet.css'; document.head.prepend(l);
    await Promise.all([window.L ? 0 : cargar('leaflet/leaflet.js'), window.MAPA ? 0 : cargar('mapa.js')]);
  })();
  const pares = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
  P.mapaEn = async (el, o = {}) => {
    await preparar();
    const L = window.L, M = window.MAPA, c = { fondo: '#e8efe5', calle: '#fff', avenida: '#fff', via: '#9aa89c', parque: '#bfe0c2', texto: '#22352a', ...o.colores };
    el.style.background = c.fondo;
    const map = L.map(el, { zoomControl: false, attributionControl: false, scrollWheelZoom: false, minZoom: 13, maxZoom: 18, zoomSnap: .25, maxBounds: [[-34.745, -58.565], [-34.675, -58.455]], ...(o.fijo ? { dragging: false, touchZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false } : {}) }).setView(o.centro || [-34.706, -58.517], o.zoom || 15);
    L.control.attribution({ prefix: false }).addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>').addTo(map);
    const r = L.canvas({ padding: .4 }), op = (color, weight) => ({ renderer: r, color, weight, interactive: false, lineCap: 'round', lineJoin: 'round' });
    L.polygon(M.parques.map(g => [pares(g)]), { renderer: r, stroke: false, fillColor: c.parque, fillOpacity: 1, interactive: false }).addTo(map);
    const capas = [3, 2, 1, 0].map(n => L.polyline(M.calles.filter(x => (x[0] === 4 ? 3 : x[0]) === n).map(x => pares(x[2])), op(n < 2 ? c.avenida : c.calle, 1)).addTo(map));
    L.polyline(M.vias.map(pares), { ...op(c.via, 2), dashArray: '1 5' }).addTo(map);
    const anchos = { 13: [1, 2, 3, 4], 14: [2, 3, 4.5, 6], 15: [4, 5, 7, 8], 16: [8, 9, 12, 13], 17: [13, 15, 18, 19], 18: [20, 23, 26, 27] };
    const nombres = L.layerGroup().addTo(map);
    const rotular = () => {
      const z = map.getZoom(), a = anchos[Math.floor(z)]; capas.forEach((k, i) => k.setStyle({ weight: a[i] })); nombres.clearLayers(); if (z < 15) return;
      const b = map.getBounds(), usados = [], px = z >= 16.5 ? 13 : 12;
      for (const [nivel, nombre, g] of M.calles) {
        if (!nombre || nivel === 4 || (z < 16 && nivel === 3)) continue;
        const pts = pares(g); let m = 0, A, B;
        for (let i = 1; i < pts.length; i++) { const d = map.latLngToContainerPoint(pts[i]).distanceTo(map.latLngToContainerPoint(pts[i - 1])); if (d > m) { m = d; A = pts[i - 1]; B = pts[i]; } }
        const medio = A && [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], largo = nombre.length * px * .56; if (!A || !b.contains(medio) || m < largo * .75) continue;
        const p = map.latLngToContainerPoint(medio);
        if (usados.some(u => Math.hypot(u.x - p.x, u.y - p.y) < (u.n === nombre ? 260 : (u.l + largo) / 2 + 4))) continue;
        usados.push({ x: p.x, y: p.y, l: largo, n: nombre });
        const q = map.latLngToContainerPoint(A), w = map.latLngToContainerPoint(B); let ang = Math.atan2(w.y - q.y, w.x - q.x) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
        const s = document.createElement('span'); s.textContent = nombre; s.style.cssText = `position:absolute;white-space:nowrap;transform:translate(-50%,-50%) rotate(${ang.toFixed(1)}deg);font:500 ${px}px/1 ${o.fuente || 'inherit'};color:${c.texto};text-shadow:0 0 3px ${c.calle},0 0 3px ${c.calle}`;
        L.marker(medio, { interactive: false, keyboard: false, zIndexOffset: -1000, icon: L.divIcon({ className: '', html: s, iconSize: [0, 0] }) }).addTo(nombres);
      }
    };
    map.on('moveend zoomend', rotular); rotular();
    const ro = new ResizeObserver(() => map.invalidateSize({ pan: false })); ro.observe(el); map.on('unload', () => ro.disconnect());
    return { map, L };
  };
})();

/* Formularios, compartir y carteles de precio sobre el mapa */
(() => {
  const P = window.PROSUR;
  const st = document.createElement('style');
  st.textContent = `.error:empty{display:none}
textarea{font:inherit}
.etiqueta-propuesta{position:fixed;z-index:17;left:var(--ep-x,16px);bottom:var(--ep-y,16px);top:var(--ep-t,auto);background:#fff;color:#111;font-size:14px;font-weight:600;line-height:1;padding:11px 13px;border-radius:4px;text-decoration:none;box-shadow:0 0 0 1px rgba(0,0,0,.18),0 3px 12px rgba(0,0,0,.18)}
.pin-casa,.pin-cartel{position:absolute;pointer-events:auto;white-space:nowrap}
.pin-hilo{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}`;
  document.head.prepend(st);

  /* Precio por tramos: los mismos en todas las demos */
  P.tramos = {
    venta: [['0-75000', 'Hasta U$S 75.000'], ['75000-120000', 'U$S 75.000 a 120.000'], ['120000-200000', 'U$S 120.000 a 200.000'], ['200000-', 'Más de U$S 200.000']],
    alquiler: [['0-500000', 'Hasta $ 500.000'], ['500000-700000', '$ 500.000 a 700.000'], ['700000-', 'Más de $ 700.000']]
  };
  P.enTramo = (p, t) => { if (!t) return true; const [a, b] = t.split('-'); return p.precio >= +a && (!b || p.precio <= +b); };
  P.ordenes = [['', 'Destacadas'], ['recientes', 'Más recientes'], ['antiguas', 'Más antiguas'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio']];
  P.ordenar = (lista, o) => [...lista].sort({
    recientes: (a, b) => b.id - a.id, antiguas: (a, b) => a.id - b.id, menor: (a, b) => a.precio - b.precio, mayor: (a, b) => b.precio - a.precio
  }[o] || ((a, b) => b.destacada - a.destacada || a.orden - b.orden));
  P.masDatos = p => [['Estado', p.estado], ['Antigüedad', p.antiguedad && `${p.antiguedad} años`], ['Servicios', p.servicios.length && p.servicios.join(', ')]].filter(x => x[1]);

  const campo = (t, n, attrs = '') => `<label class="campo">${t}<input name="${n}" ${attrs}><span class="error falta" role="alert"></span></label>`;
  P.campos = ({ asunto = false, mensaje = '' } = {}) => campo('Tu nombre', 'nombre', 'autocomplete="name" maxlength="60"')
    + `<div class="par">${campo('Teléfono', 'telefono', 'type="tel" autocomplete="tel" maxlength="30"')}${campo('Email', 'email', 'type="email" autocomplete="email" maxlength="80"')}</div>`
    + (asunto ? `<label class="campo">Asunto<select name="asunto">${P.asuntos.map(a => `<option>${a}</option>`).join('')}</select></label>` : '')
    + `<label class="campo">Mensaje<textarea name="mensaje" rows="3" maxlength="800">${mensaje}</textarea><span class="error falta" role="alert"></span></label>`;
  P.formulario = (f, propiedad) => {
    f.noValidate = true;
    const marca = (n, m) => { const c = f.elements[n]; m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); c.parentElement.querySelector('.error').textContent = m; return m ? c : null; };
    f.addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) marca(e.target.name, ''); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
      const malMail = d.email && !/^\S+@\S+\.\S+$/.test(d.email);
      const faltas = [marca('nombre', d.nombre ? '' : 'Escribí tu nombre.'), marca('telefono', d.telefono || d.email ? '' : 'Dejá un teléfono o un email.'),
        marca('email', malMail ? 'Revisá el email, falta algo.' : ''), marca('mensaje', d.mensaje ? '' : 'Escribí tu consulta.')].filter(Boolean);
      if (faltas.length) return faltas[0].focus();
      P.abrir(P.mensaje({ ...d, propiedad }));
    });
  };

  /* Abre WhatsApp con un link común: también funciona cuando la demo se ve dentro de otra página */
  P.abrir = url => { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; (document.querySelector('dialog[open]') || document.body).append(a); a.click(); a.remove(); };
  /* Aclara que es una propuesta. Sacar al publicar el sitio definitivo. */
  const et = document.createElement('span'); et.className = 'etiqueta-propuesta'; et.textContent = 'Propuesta de diseño';
  document.body.append(et);
  if (window.self !== window.top) document.documentElement.classList.add('enmarcada');

  /* Devuelve true si copió el link (para avisar), false si abrió el menú de compartir del teléfono */
  P.compartir = async (p, hash) => {
    const url = location.href.split('#')[0] + hash;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: p.titulo, url }); } catch { /* canceló */ } return false; }
    try { await navigator.clipboard.writeText(url); } catch { const t = document.createElement('textarea'); t.value = url; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); document.execCommand('copy'); t.remove(); }
    return true;
  };

  P.logo = P.foto(P.propiedades[0], 0).replace(/fotos\/.*$/, 'logo.png');

  /* Carteles con precio que no se pisan; el hilo marca la dirección */
  P.carteles = ({ map, L }, lista, { href, color = p => '#000' }) => {
    const capa = L.layerGroup().addTo(map), N = [];
    const chico = map.getSize().x < 600;
    const corto = p => chico ? `${p.precio / 1000} mil` : (p.moneda === 'USD' ? 'U$S ' : '$ ') + p.precio.toLocaleString('es-AR');
    for (const p of lista) {
      const marca = (html, z) => L.marker([p.lat, p.lng], { interactive: false, keyboard: false, zIndexOffset: z, icon: L.divIcon({ className: '', iconSize: [0, 0], html }) }).addTo(capa);
      const hilo = marca(`<svg class="pin-hilo"><line stroke="${color(p)}" stroke-width="3"/><circle r="5" fill="${color(p)}" stroke="#fff" stroke-width="2"/></svg>`, -20000), m = marca(`<a class="pin-cartel ${p.op}" href="${href(p)}" aria-label="${p.titulo}, ${P.precio(p)}">${corto(p)}</a>`, 0);
      N.push({ p, m, hilo });
    }
    const acomodar = () => {
      N.forEach(n => { const a = map.project([n.p.lat, n.p.lng]), e = n.m.getElement().querySelector('a'); Object.assign(n, { e, ax: a.x, ay: a.y, x: a.x, y: a.y - 34, w: e.offsetWidth + 6, h: e.offsetHeight + 6 }); });
      for (let t = 0; t < 240; t++) {
        if (t < 170) N.forEach(n => { n.x += (n.ax - n.x) * .03; n.y += (n.ay - 34 - n.y) * .03; });
        for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
          const a = N[i], b = N[j], dx = a.x - b.x, dy = a.y - b.y, sx = (a.w + b.w) / 2 - Math.abs(dx), sy = (a.h + b.h) / 2 - Math.abs(dy);
          if (sx <= 0 || sy <= 0) continue;
          if (sx < sy) { const s = (dx < 0 ? -1 : 1) * sx / 2; a.x += s; b.x -= s; } else { const s = (dy < 0 ? -1 : 1) * sy / 2; a.y += s; b.y -= s; }
        }
      }
      N.forEach(n => { const dx = Math.round(n.x - n.ax), dy = Math.round(n.y - n.ay), l = n.hilo.getElement().querySelector('line'); n.e.style.transform = `translate(calc(${dx}px - 50%),calc(${dy}px - 50%))`; l.setAttribute('x2', dx); l.setAttribute('y2', dy); });
    };
    /* En pantallas chicas arranca en el barrio con más propiedades; el resto queda a un dedo de distancia */
    const deBonzi = lista.filter(p => p.barrio === 'Aldo Bonzi'), foco = chico && deBonzi.length > 2 ? deBonzi : lista, px = chico ? 40 : 70;
    if (foco.length) map.fitBounds(L.latLngBounds(foco.map(p => [p.lat, p.lng])), { paddingTopLeft: [px, 90], paddingBottomRight: [px, 40], maxZoom: 16.5, animate: false });
    acomodar(); map.on('zoomend', acomodar);
    return { quitar() { map.off('zoomend', acomodar); capa.remove(); } };
  };
  /* Mapa de una sola propiedad, con su marca */
  P.mapaDe = async (el, p, o) => {
    const r = await P.mapaEn(el, { centro: [p.lat, p.lng], zoom: 16, ...o });
    r.L.marker([p.lat, p.lng], { interactive: false, keyboard: false, icon: r.L.divIcon({ className: '', iconSize: [0, 0], html: `<span class="pin-casa"></span>` }) }).addTo(r.map);
    return r;
  };
})();
