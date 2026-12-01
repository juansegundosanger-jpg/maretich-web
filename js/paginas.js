// Maretich · Contacto y Novedades — GSAP + ScrollTrigger + ScrollSmoother + SplitText
(function () {
const { gsap, ScrollTrigger, ScrollSmoother, SplitText, CustomEase } = window;
gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, CustomEase);
// en celulares la barra del navegador aparece y desaparece al scrollear: eso no debe recalcular todo (provocaba saltos)
ScrollTrigger.config({ ignoreMobileResize: true });
CustomEase.create('casa', 'M0,0 C0.8,0 0,1 1,1');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const EASE_OUT = 'expo.out';

async function inlineSvgs() {
  const cache = {};
  await Promise.all($$('[data-svg]').map(async (el) => {
    const url = el.dataset.svg;
    cache[url] = cache[url] || fetch(url).then((r) => r.text());
    el.innerHTML = await cache[url];
  }));
}

// ---------- Scroll suave y anclas internas ----------
let smoother = null;
const pjStart = new Map(); // inicio de cada proyecto en el scroll (están fijados, así que se calcula aparte)
const goTo = (t, smooth = true) => {
  const y = pjStart.has(t) ? pjStart.get(t)() : null;
  if (y !== null) return smoother ? smoother.scrollTo(y, smooth) : window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
  return smoother ? smoother.scrollTo(t, smooth, 'top 90px') : t.scrollIntoView({ behavior: 'smooth' });
};
function initSmooth() {
  if (!reduce) smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.1, smoothTouch: 0.1, effects: false });
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    $('.nav').classList.remove('is-open');
    goTo(t);
  }));
}

// ---------- Entradas simples: las filas y los bloques aparecen al llegar ----------
function initReveal() {
  if (reduce || !$('.ct-hero')) return;
  gsap.from($$('.ct-hero__foot > *'), { autoAlpha: 0, y: 24, duration: 1.1, stagger: 0.08, ease: EASE_OUT, delay: 0.35 });
  $$('.ct-row').forEach((r) => gsap.from(r, { autoAlpha: 0, y: 26, duration: 1, ease: EASE_OUT, scrollTrigger: { trigger: r, start: 'top 92%' } }));
  gsap.from('.ct-visit__img', { clipPath: 'inset(100% 0% 0% 0% round 18px)', duration: 1.4, ease: 'casa', scrollTrigger: { trigger: '.ct-visit', start: 'top 80%' } });
  gsap.from($$('.ct-visit__text > *, .ct-visit__data > div'), { autoAlpha: 0, y: 22, duration: 1, stagger: 0.07, ease: EASE_OUT, scrollTrigger: { trigger: '.ct-visit__text', start: 'top 85%' } });
}

// ---------- Entrada del listado: igual que la del catálogo ----------
function initIntro() {
  const intro = $('.lm-intro');
  const title = $('.has-intro .lm-hero__title');
  if (!intro || !title) return;
  if (reduce) { document.body.classList.remove('js-wait'); return; }
  // dos capas del mismo texto: blanca sobre la foto y marrón fuera de ella, cortadas justo en el borde de la imagen
  const txt = title.textContent.trim();
  title.innerHTML = `<span class="t-base">${txt}</span><span class="t-ghost" aria-hidden="true">${txt}</span>`;
  const base = $('.t-base', title), ghost = $('.t-ghost', title);
  const docTop = (el) => el.getBoundingClientRect().top + (smoother ? smoother.scrollTop() : window.scrollY);
  // la palabra queda quieta a media pantalla, con el tamaño y la posición del título, hasta que llega a su lugar
  let S = 0;
  const calc = () => { S = Math.max(0, docTop(title) - (window.innerHeight / 2 - title.offsetHeight / 2) - (gsap.getProperty(title, 'y') || 0)); };
  const split = () => {
    const edge = intro.getBoundingClientRect().bottom;
    const r = title.getBoundingClientRect();
    const white = Math.max(0, Math.min(r.height, edge - r.top));
    ghost.style.clipPath = `inset(0 0 ${r.height - white}px 0)`;
    base.style.clipPath = `inset(${white}px 0 0 0)`;
  };
  calc();
  gsap.set(title, { y: -S });
  document.body.classList.remove('js-wait');
  ScrollTrigger.create({
    start: 0, end: () => S, invalidateOnRefresh: true,
    onRefreshInit: () => { gsap.set(title, { y: 0 }); calc(); },
    onRefresh: (st) => { gsap.set(title, { y: Math.min(0, st.scroll() - S) }); split(); },
    onUpdate: (st) => { gsap.set(title, { y: Math.min(0, st.scroll() - S) }); split(); },
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: split });
  split();
  // la foto se queda atrás: se mueve más lento que la página
  gsap.fromTo($('img', intro), { yPercent: 0, scale: 1.04 }, { yPercent: 28, scale: 1.1, ease: 'none', scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } });
  // el camino de migas aparece recién cuando la palabra llegó, para que no se crucen
  gsap.fromTo('.lm-hero__crumb', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { start: () => S, end: () => S + 90, scrub: true, invalidateOnRefresh: true } });
  // entrada al cargar, como la del inicio: "Interior" aparece al medio sobre el nogal, se va hacia la izquierda
  // hasta su lugar y, en el hueco que deja, la foto se abre desde el centro
  const media = $('.lm-intro__media', intro);
  const r = title.getBoundingClientRect();
  const x0 = window.innerWidth / 2 - r.width / 2 - r.left;
  if (smoother) smoother.paused(true);
  gsap.set(title, { x: x0 });
  gsap.set(media, { scale: 0, borderRadius: 2000, opacity: 0 });
  gsap.set('.nav', { autoAlpha: 0 });
  gsap.timeline({ onComplete: () => { if (smoother) smoother.paused(false); ScrollTrigger.refresh(); } })
    .fromTo(title, { autoAlpha: 0, filter: 'blur(4px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 1.1, ease: 'power3.out', clearProps: 'filter' }, 0.1)
    .fromTo([base, ghost], { yPercent: 30 }, { yPercent: 0, duration: 1.1, ease: 'power3.out' }, 0.1)
    .to(title, { x: 0, duration: 1.6, ease: 'casa' }, 1.5)
    .to(media, { scale: 1, borderRadius: 0, opacity: 1, duration: 1.6, ease: 'casa' }, 1.5)
    .to('.nav', { autoAlpha: 1, duration: 0.9, ease: 'power2.out', clearProps: 'opacity,visibility' }, 2.8);
}

// ---------- Listado: filtros por tema y entradas de las tarjetas ----------
function initIndex() {
  const grid = $('.nv-grid');
  if (!grid || !$('.nv-filters')) return;
  const cards = $$('.nv-card', grid);
  const feat = $('.nv-feat');
  $$('.nv-filters button').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.f;
    $$('.nv-filters button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const show = cards.filter((c) => f === 'Todas' || c.dataset.tag === f);
    gsap.to(grid, { autoAlpha: 0, y: 14, duration: 0.3, ease: 'power2.in', onComplete: () => {
      cards.forEach((c) => c.classList.toggle('is-hidden', !show.includes(c)));
      if (feat) feat.style.display = f === 'Todas' || feat.dataset.tag === f ? '' : 'none';
      ScrollTrigger.refresh();
      gsap.to(grid, { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE_OUT });
      if (!reduce) gsap.fromTo(show, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06, ease: EASE_OUT });
    } });
  }));
  if (reduce) return;
  gsap.from($$('.nv-filters li'), { autoAlpha: 0, y: 16, duration: 1, stagger: 0.05, ease: EASE_OUT, scrollTrigger: { trigger: '.nv-filters', start: 'top 92%' } });
  if (feat) {
    const st = { trigger: feat, start: 'top 80%' };
    gsap.from($('.nv-feat__img', feat), { clipPath: 'inset(100% 0% 0% 0% round 18px)', duration: 1.5, ease: 'casa', scrollTrigger: st });
    gsap.from($('.nv-feat__img img', feat), { scale: 1.2, duration: 2, ease: 'expo.out', scrollTrigger: st });
    gsap.from($$('.nv-feat__text > *', feat), { autoAlpha: 0, y: 26, duration: 1.1, stagger: 0.08, ease: EASE_OUT, delay: 0.2, scrollTrigger: st });
  }
  revealCards(cards);
}
function revealCards(cards) {
  if (reduce) return;
  cards.forEach((c, i) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 88%' } });
    tl.from($('.nv-card__img', c), { clipPath: 'inset(100% 0% 0% 0% round 18px)', duration: 1.3, ease: 'casa', delay: (i % 3) * 0.08 })
      .from($('.nv-card__img img', c), { scale: 1.18, duration: 1.8, ease: 'expo.out' }, '<')
      .from($$(':scope > :not(.nv-card__img)', c), { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.06, ease: EASE_OUT }, '<0.3');
  });
}

// ---------- Nota: barra de lectura, foto principal con parallax, galerías que se arrastran ----------
function initPost() {
  const art = $('.nv-art');
  if (!art) return;
  const bar = document.createElement('div');
  bar.className = 'nv-progress'; bar.innerHTML = '<i></i>';
  document.body.appendChild(bar);
  ScrollTrigger.create({ trigger: $('.nv-text'), start: 'top 70%', end: 'bottom 70%', onUpdate: (s) => gsap.set($('i', bar), { scaleX: s.progress }) });
  // copiar enlace
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    const t = b.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(() => { b.textContent = 'Enlace copiado'; setTimeout(() => (b.textContent = t), 1800); }).catch(() => {});
  }));
  // galerías horizontales: se arrastran (y en celular, con el dedo)
  $$('.nv-row').forEach((row) => {
    const track = $('.nv-row__track', row);
    let x = 0, start = 0, sx = 0, drag = false, moved = 0;
    const max = () => Math.min(0, row.clientWidth - track.scrollWidth);
    const set = (v, anim) => { x = Math.max(max(), Math.min(0, v)); gsap.to(track, { x, duration: anim ? 0.9 : 0.35, ease: 'power3.out', overwrite: true }); };
    row.addEventListener('pointerdown', (e) => { drag = true; moved = 0; start = e.clientX; sx = x; row.classList.add('is-drag'); row.setPointerCapture(e.pointerId); });
    row.addEventListener('pointermove', (e) => { if (!drag) return; moved = e.clientX - start; set(sx + moved * 1.1); });
    const end = () => { if (!drag) return; drag = false; row.classList.remove('is-drag'); set(x + moved * 0.35, true); };
    row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end);
    row.style.touchAction = 'pan-y';
    if (!reduce) gsap.from($$('img', track), { autoAlpha: 0, x: 80, duration: 1.2, stagger: 0.06, ease: EASE_OUT, scrollTrigger: { trigger: row, start: 'top 85%' } });
  });
  if (reduce) return;
  gsap.from($$('.nv-art__head > :not(.nv-art__title)'), { autoAlpha: 0, y: 20, duration: 1, stagger: 0.07, ease: EASE_OUT, delay: 0.2 });
  const hero = $('.nv-art__hero');
  gsap.from(hero, { clipPath: 'inset(100% 0% 0% 0% round 18px)', duration: 1.6, ease: 'casa', delay: 0.45 });
  gsap.fromTo($('img', hero), { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from($$('.nv-aside__block'), { autoAlpha: 0, y: 18, duration: 1, stagger: 0.08, ease: EASE_OUT, scrollTrigger: { trigger: '.nv-body', start: 'top 80%' } });
  // el texto entra por bloques a medida que se lee
  $$('.nv-text > :not(.nv-row)').forEach((el) => {
    const media = el.matches('.nv-fig, .nv-duo');
    gsap.from(media ? $$('img', el) : el, media
      ? { clipPath: 'inset(100% 0% 0% 0% round 18px)', duration: 1.3, stagger: 0.1, ease: 'casa', scrollTrigger: { trigger: el, start: 'top 88%' } }
      : { autoAlpha: 0, y: 22, duration: 0.9, ease: EASE_OUT, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $$('.nv-quote').forEach((q) => {
    const sp = new SplitText(q, { type: 'words', wordsClass: 'w' });
    gsap.fromTo(sp.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: q, start: 'top 80%', end: 'bottom 50%', scrub: true } });
  });
  gsap.from($$('.nv-cta > *'), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08, ease: EASE_OUT, scrollTrigger: { trigger: '.nv-cta', start: 'top 85%' } });
  revealCards($$('.nv-rel .nv-card'));
}

// ---------- Textos y footer (iguales a la home) ----------
function initTexts() {
  if (!reduce) $$('[data-lines]').forEach((el) => {
    const s = new SplitText(el, { type: 'lines', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 140, duration: 1.3, stagger: 0.1, ease: EASE_OUT, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
}

// el logo del footer se dibuja como si se escribiera (igual que el de "Cada obra tiene su puerta"):
// una máscara recorre las líneas centrales de la hoja, de MARETICH y de "aberturas de madera"
function drawFooterLogo() {
  const svg = $('.footer__logo svg');
  const ST = window.LOGO_STROKES;
  if (!svg || !ST) return;
  const NS = 'http://www.w3.org/2000/svg';
  const paths = $$('path', svg);
  const vb = svg.viewBox.baseVal;
  const mask = document.createElementNS(NS, 'mask');
  mask.setAttribute('id', 'footDraw'); mask.setAttribute('maskUnits', 'userSpaceOnUse');
  mask.setAttribute('x', vb.x - 5); mask.setAttribute('y', vb.y - 5); mask.setAttribute('width', vb.width + 10); mask.setAttribute('height', vb.height + 10);
  const pens = ST.map(([d, w]) => {
    const m = document.createElementNS(NS, 'path');
    m.setAttribute('d', d); m.setAttribute('fill', 'none'); m.setAttribute('stroke', '#fff'); m.setAttribute('stroke-width', w);
    m.setAttribute('stroke-linecap', 'round'); m.setAttribute('stroke-linejoin', 'round');
    mask.appendChild(m); return m;
  });
  const fills = paths.map((p) => { const f = p.cloneNode(); f.removeAttribute('fill-opacity'); f.setAttribute('fill', '#fff'); f.setAttribute('opacity', '0'); mask.appendChild(f); return f; });
  let defs = $('defs', svg); if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.prepend(defs); }
  defs.appendChild(mask);
  const g = document.createElementNS(NS, 'g'); g.setAttribute('mask', 'url(#footDraw)');
  paths.forEach((p) => g.appendChild(p)); svg.appendChild(g);
  const lens = pens.map((m) => m.getTotalLength());
  const total = lens.reduce((s, l) => s + l, 0);
  const st = { p: 0 };
  const render = () => {
    let left = st.p * total;
    pens.forEach((m, i) => {
      const d = Math.max(0, Math.min(lens[i], left)); left -= lens[i];
      m.setAttribute('stroke-dasharray', `${d} ${lens[i] + 10}`);
      m.style.visibility = d > 0.01 ? 'visible' : 'hidden';
    });
  };
  render();
  // al llegar al fondo, la página se queda quieta tal como está (el footer en su tamaño, lo de arriba a la vista)
  // y en 3 scrolls más el logo se termina de dibujar. Un espacio extra al final da el recorrido; mientras se recorre,
  // todo el contenido baja exactamente lo que sube el scroll, así nada se mueve
  const spacer = document.createElement('div');
  spacer.className = 'end-spacer'; spacer.setAttribute('aria-hidden', 'true');
  $('.footer').after(spacer);
  const content = [$('main'), $('.footer')];
  gsap.fromTo(content, { y: 0 }, { y: () => spacer.offsetHeight, ease: 'none', scrollTrigger: { trigger: spacer, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: spacer, start: 'top bottom', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } })
    .to(st, { p: 1, duration: 1, onUpdate: render })
    .to(fills, { attr: { opacity: 1 }, duration: 0.05 }, 0.96);
}

function initFooter() {
  const f = $('.footer');
  if (!f) return;
  if (!reduce) {
    gsap.fromTo('.footer__inner', { yPercent: -28 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.fromTo('.footer__quick a, .footer__contact', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.07, ease: EASE_OUT, scrollTrigger: { trigger: f, start: 'top 70%', once: true } });
    drawFooterLogo();
  }
  const up = $('.footer__up');
  if (up) up.addEventListener('click', () => (smoother ? smoother.scrollTo(0, true) : window.scrollTo({ top: 0, behavior: 'smooth' })));
}

// ---------- Navegación: se esconde al bajar, aparece al subir, cambia de color según el fondo ----------
function initNav() {
  const nav = $('.nav');
  let last = 0, ticking = false;
  const theme = () => {
    ticking = false;
    const y = nav.offsetHeight / 2;
    for (const el of document.elementsFromPoint(window.innerWidth / 2, y)) {
      if (nav.contains(el)) continue;
      const sec = el.closest('[data-nav]');
      if (sec) { nav.dataset.theme = sec.dataset.nav; return; }
    }
  };
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      const y = s.scroll();
      if (!nav.classList.contains('is-open') && Math.abs(y - last) > 3) nav.classList.toggle('is-hidden', y > last && y > 60);
      last = y;
      if (!ticking) { ticking = true; requestAnimationFrame(theme); }
    },
  });
  theme();
  const burger = $('.nav__burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
}

(async function boot() {
  await inlineSvgs();
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (_) {}
  initSmooth();
  initReveal();
  initIntro();
  initIndex();
  initPost();
  initTexts();
  initFooter();
  initNav();
  ScrollTrigger.refresh();
  // si se llega desde la home con #proyecto, ir directo a ese proyecto
  const t = location.hash && document.querySelector(location.hash);
  if (t) requestAnimationFrame(() => goTo(t, false));
})();
})();
