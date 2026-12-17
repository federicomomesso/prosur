/* Fotos de las tres propuestas: tarjeta que se desliza, miniaturas por ambiente, mosaico y visor a pantalla completa. Cargar después de extras.js. */
(() => {
  const P = window.PROSUR, base = document.currentScript.src.replace(/fotos\.js.*$/, '');
  const quieto = matchMedia('(prefers-reduced-motion:reduce)');
  const VERTICALES = new Set(['2618233-6', '2608213-8', '2608213-10', '2619513-1', '2619513-2', '2619513-3', '2619513-4', '2619513-7', '2619513-6', '2619513-5', '2619513-9', '2619513-8', '2619513-10', '2598622-0', '2598622-3', '2598622-5', '2598622-4', '2598622-6', '209504-3', '2619417-0', '2619417-1', '2619417-2', '2619417-5', '2619417-6', '2619417-4', '2619417-3', '2619417-7', '2619428-0', '2619428-1', '2619428-2', '2619398-0', '2619398-1', '2619398-2', '2619398-4', '2619398-3', '2619420-0', '2619420-2', '2619420-1', '2619420-3']);
  const flecha = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
  const rotulo = (p, i) => `${p.fotos[i][1]}${p.fotos.length > 1 ? `, ${i + 1} de ${p.fotos.length}` : ''}`;
  P.vertical = (p, k) => VERTICALES.has(`${p.id}-${p.fotos[k][0]}`);

  const st = document.createElement('style');
  st.textContent = `.mini{display:block;aspect-ratio:4/3;background-color:#C9DCC8;background-repeat:no-repeat}
.tf{position:relative;overflow:hidden;background:#C9DCC8}
.tf-cinta{display:flex;aspect-ratio:var(--tf,4/3);overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.tf-cinta::-webkit-scrollbar,.visor-cinta::-webkit-scrollbar,.visor-tiras::-webkit-scrollbar{display:none}
.tf-cinta img{flex:0 0 100%;width:100%;height:100%;max-width:none;object-fit:cover;scroll-snap-align:center;scroll-snap-stop:always}
.tf-b{position:absolute;top:calc(50% - 22px);width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#fff;color:#12352A;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity 160ms ease,transform 160ms cubic-bezier(.23,1,.32,1)}
.tf-b svg,.visor svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tf-b.a{left:12px}.tf-b.s{right:12px}
.tf-b:active{transform:scale(.95)}.tf-b:disabled{opacity:0!important;pointer-events:none}
.tf-b:focus-visible{opacity:1}
.tf-r{position:absolute;left:12px;bottom:12px;padding:6px 10px;border-radius:4px;background:#fff;color:#12352A;font-size:14px;font-weight:500;line-height:1.2;pointer-events:none;transition:opacity 160ms ease}
@media(hover:hover) and (pointer:fine){.tf:hover .tf-b{opacity:1}.tf:not(:hover,:focus-within) .tf-r{opacity:0}}
@media(hover:none){.tf-b{display:none}}
.mosaico{display:grid;gap:var(--mz,12px)}
.mz-fila{display:flex;gap:var(--mz,12px)}
.mz-fila button{position:relative;flex:var(--r) 1 0;min-width:0;aspect-ratio:var(--r);padding:0;border:0;overflow:hidden;background:#C9DCC8;cursor:zoom-in}
.mz-fila img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;transition:transform 500ms cubic-bezier(.23,1,.32,1)}
.mz-fila span{position:absolute;left:12px;bottom:12px;padding:7px 11px;border-radius:4px;background:#fff;color:#12352A;font-size:15px;font-weight:500;line-height:1.2}
.mz-fila button:focus-visible{outline:3px solid #12352A;outline-offset:-6px}
@media(hover:hover) and (pointer:fine){.mz-fila button:hover img{transform:scale(1.02)}}
@media(max-width:640px){.mz-fila{flex-wrap:wrap}.mz-fila button{flex:1 1 100%}.mz-fila .v{flex-basis:calc(50% - var(--mz,12px))}.mz-fila .v:last-child:nth-child(odd){aspect-ratio:1}}
.visor{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0B241C;color:#fff;overflow:hidden;opacity:1;transition:opacity 180ms ease}
.visor[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
@starting-style{.visor[open]{opacity:0}}
.visor::backdrop{background:#0B241C}
.visor-cab{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px clamp(16px,3vw,40px);font-size:17px}
.visor-cab p{margin:0;font-weight:500}
.visor button{font:inherit;cursor:pointer;border:0;color:inherit}
.visor-x{min-height:44px;padding:8px 18px;border-radius:4px;background:#fff;color:#12352A!important;font-weight:500!important}
.visor-medio{position:relative;min-height:0}
.visor-cinta{height:100%;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior:contain}
.visor-cinta img{flex:0 0 100%;width:100%;height:100%;max-width:none;object-fit:contain;scroll-snap-align:center;scroll-snap-stop:always}
.visor-f{position:absolute;top:calc(50% - 26px);width:52px;height:52px;padding:0;border-radius:50%;background:#fff;color:#12352A!important;display:grid;place-items:center;transition:transform 160ms cubic-bezier(.23,1,.32,1),opacity 160ms ease}
.visor-f.a{left:clamp(12px,2vw,32px)}.visor-f.s{right:clamp(12px,2vw,32px)}
.visor-f:disabled{opacity:0;pointer-events:none}.visor-f:active,.visor-x:active{transform:scale(.97)}
.visor-tiras{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:14px clamp(16px,3vw,40px) calc(16px + env(safe-area-inset-bottom))}
.visor-tiras button{flex:0 0 104px;padding:0;background:none;opacity:.55;border-radius:3px;overflow:hidden;transition:opacity 160ms ease}
.visor-tiras button:first-child{margin-left:auto}.visor-tiras button:last-child{margin-right:auto}
.visor-tiras button[aria-current=true]{opacity:1;box-shadow:0 0 0 2px #0B241C,0 0 0 4px #fff}
.visor :focus-visible{outline:3px solid #fff;outline-offset:3px}
@media(hover:hover) and (pointer:fine){.visor-tiras button:hover{opacity:1}}
@media(hover:none) and (max-width:860px){.visor-f{display:none}.visor-tiras button{flex-basis:76px}}
@media(prefers-reduced-motion:reduce){.mz-fila img{transition:none}}`;
  document.head.prepend(st);

  /* Miniatura de la foto k: todas las de una propiedad vienen en una sola imagen */
  P.mini = (p, k) => { const n = p.fotos.length; return `<i class="mini" style="background-image:url('${base}tiras/${p.id}.webp');background-size:${n * 100}% 100%;background-position:${n > 1 ? k / (n - 1) * 100 : 0}% 0"></i>`; };

  /* Foto de tarjeta: se desliza con el dedo o con flechas, sin entrar a la ficha */
  P.tarjetaFoto = (p, href, sizes = '(max-width:700px) 92vw, 33vw') => { const f = p.fotos[0][0];
    return `<div class="tf" data-tf="${p.cod}"><a class="tf-cinta" href="${href}" tabindex="-1" aria-hidden="true"><img src="${P.foto(p, f, true)}" srcset="${P.foto(p, f, true)} 640w, ${P.foto(p, f)} 1400w" sizes="${sizes}" alt="" loading="lazy" draggable="false"></a>${p.fotos.length > 1 ? `<button type="button" class="tf-b a" aria-label="Foto anterior de ${p.calle}" disabled>${flecha(-1)}</button><button type="button" class="tf-b s" aria-label="Foto siguiente de ${p.calle}">${flecha(1)}</button>` : ''}<span class="tf-r">${rotulo(p, 0)}</span></div>`; };
  const donde = c => Math.round(c.scrollLeft / c.clientWidth);
  const pedir = (c, p, i) => [i, i + 1].forEach(k => { const im = c.children[k]; if (im?.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } });
  const VACIA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const llenar = tf => { if (tf.p) return; const p = tf.p = P.porCod(tf.dataset.tf), c = tf.firstElementChild;
    p.fotos.slice(1).forEach(([n]) => { const im = new Image(); im.alt = ''; im.draggable = false; im.src = VACIA; im.dataset.src = P.foto(p, n); c.append(im); });
    pedir(c, p, 0);
    c.addEventListener('scroll', () => { const i = donde(c); if (i === tf.i) return; tf.i = i; pedir(c, p, i); tf.querySelector('.tf-r').textContent = rotulo(p, i);
      const [a, s] = tf.querySelectorAll('.tf-b'); if (a) { a.disabled = i === 0; s.disabled = i === p.fotos.length - 1; } }, { passive: true }); };
  ['pointerover', 'touchstart', 'focusin'].forEach(n => document.addEventListener(n, e => { const tf = e.target.closest?.('.tf'); if (tf) llenar(tf); }, { passive: true }));
  document.addEventListener('click', e => { const b = e.target.closest('.tf-b'); if (!b) return; const tf = b.parentElement, c = tf.firstElementChild; llenar(tf);
    const i = donde(c) + (b.classList.contains('a') ? -1 : 1); pedir(c, tf.p, i); c.scrollTo({ left: i * c.clientWidth, behavior: quieto.matches ? 'auto' : 'smooth' }); });

  /* Todas las fotos enteras, en filas que completan el ancho. meta: suma de proporciones por fila (2 = dos apaisadas) */
  P.mosaico = (p, meta = 2) => {
    const filas = [[]]; let s = 0;
    p.fotos.forEach((_, k) => { const r = P.vertical(p, k) ? .75 : 4 / 3; if (s >= meta - .1) { filas.push([]); s = 0; } filas.at(-1).push([k, r]); s += r; });
    if (filas.length > 1 && s < meta - .1) { const sobra = filas.pop(); filas.at(-1).push(...sobra); }
    return `<div class="mosaico">${filas.map(f => `<div class="mz-fila">${f.map(([k, r]) => `<button type="button" data-foto="${k}" class="${r < 1 ? 'v' : ''}" style="--r:${r.toFixed(4)}" aria-label="Ampliar: ${p.fotos[k][1]}"><img src="${P.foto(p, p.fotos[k][0])}" alt="" loading="lazy"><span>${p.fotos[k][1]}</span></button>`).join('')}</div>`).join('')}</div>`;
  };

  /* Visor a pantalla completa, con la foto entera */
  P.visor = (p, i = 0) => {
    const d = document.createElement('dialog'), n = p.fotos.length; d.className = 'visor'; d.setAttribute('aria-label', `Fotos de ${p.calle}`);
    d.innerHTML = `<div class="visor-cab"><p aria-live="polite"></p><button type="button" class="visor-x">Cerrar</button></div>
      <div class="visor-medio"><div class="visor-cinta">${p.fotos.map(([f, a]) => `<img src="${VACIA}" data-src="${P.foto(p, f)}" alt="${a}, ${p.calle}" draggable="false">`).join('')}</div>${n > 1 ? `<button type="button" class="visor-f a" aria-label="Foto anterior">${flecha(-1)}</button><button type="button" class="visor-f s" aria-label="Foto siguiente">${flecha(1)}</button>` : ''}</div>
      <div class="visor-tiras"${n > 1 ? '' : ' hidden'}>${p.fotos.map(([, a], k) => `<button type="button" aria-label="${a}">${P.mini(p, k)}</button>`).join('')}</div>`;
    document.body.append(d);
    const c = d.querySelector('.visor-cinta'), tiras = d.querySelector('.visor-tiras'), T = [...tiras.children], [a, s] = d.querySelectorAll('.visor-f'); let act = -1;
    const marcar = k => { if (k === act) return; act = k; pedir(c, p, k); if (k) pedir(c, p, k - 1);
      d.querySelector('p').textContent = rotulo(p, k); T.forEach((b, j) => b.setAttribute('aria-current', j === k));
      if (a) { a.disabled = k === 0; s.disabled = k === n - 1; }
      tiras.scrollTo({ left: T[k].offsetLeft - tiras.clientWidth / 2 + T[k].offsetWidth / 2, behavior: quieto.matches ? 'auto' : 'smooth' }); };
    const ir = (k, ya) => { if (k < 0 || k >= n) return; pedir(c, p, k); c.scrollTo({ left: k * c.clientWidth, behavior: ya || quieto.matches || Math.abs(k - act) > 1 ? 'instant' : 'smooth' }); if (ya) marcar(k); };
    c.addEventListener('scroll', () => marcar(donde(c)), { passive: true });
    if (a) { a.onclick = () => ir(act - 1); s.onclick = () => ir(act + 1); }
    T.forEach((b, k) => { b.onclick = () => ir(k); });
    d.querySelector('.visor-x').onclick = () => d.close();
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'ArrowRight') { e.preventDefault(); ir(act + 1, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(act - 1, true); } });
    const giro = new ResizeObserver(() => c.scrollTo({ left: act * c.clientWidth, behavior: 'instant' }));
    d.addEventListener('close', () => { giro.disconnect(); d.remove(); });
    d.showModal(); ir(i, true); giro.observe(c);
  };
})();
