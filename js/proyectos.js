// Maretich · Proyectos — GSAP + ScrollTrigger + ScrollSmoother + SplitText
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
let glide = null;
// lleva el scroll a y con una curva propia (sale despacio, viaja y frena suave), igual al subir y al bajar
const scrollToY = (y, dur = 1.05) => {
  if (glide) glide.kill();
  if (!smoother) { window.scrollTo({ top: y, behavior: 'smooth' }); return; }
  const o = { y: smoother.scrollTop() };
  glide = gsap.to(o, { y, duration: dur, ease: 'power3.inOut', onUpdate: () => smoother.scrollTop(o.y), onComplete: () => { glide = null; } });
};
const goTo = (t, smooth = true) => {
  const y = pjStart.has(t) ? pjStart.get(t)() : null;
  if (y !== null) { if (!smooth) { if (smoother) smoother.scrollTop(y); window.scrollTo(0, y); return; } return scrollToY(y); }
  return smoother ? smoother.scrollTo(t, smooth, 'top 90px') : t.scrollIntoView({ behavior: 'smooth' });
};
function initSmooth() {
  if (!reduce) smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 0.9, smoothTouch: 0.1, effects: false });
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

// ---------- Proyectos: la pantalla queda fija y cada scroll pasa a la obra siguiente ----------
// p va de 0 a N-1: la parte entera es la obra, la fracción es el paso a la siguiente
function initProjects() {
  const sec = $('.pjx');
  if (!sec) return;
  const stage = $('.pjx__stage', sec);
  const bgs = $$('.pjx__bg', sec);
  const rows = $$('.pjx__names li', sec);
  const texts = $$('.pjx__text', sec);
  const N = texts.length;
  const mob = window.matchMedia('(max-width: 900px)');
  const clamp = gsap.utils.clamp(0, 1);
  const cK = $('.pjx__k', sec), cT = $('.pjx__t', sec);
  const counter = (i, n) => { cK.textContent = i + 1; cT.textContent = n; };
  const shows = bgs.map((b, i) => slideshow(b, (k, n) => { if (i === active) counter(k, n); }));
  const arrows = $('.pjx__ctrl', sec);
  $$('.pjx__arrow', sec).forEach((b) => b.addEventListener('click', () => { if (active >= 0) shows[active].go(+b.dataset.dir); }));
  const vh = () => window.innerHeight;
  let active = -1, seen = false, st = null, busy = false, obs = null, swiped = false, pending = 0;
  const gate = gestureGate();
  const hold = (t) => { busy = true; gsap.delayedCall(t, () => { busy = false; if (pending && obs && obs.isEnabled) { const q = pending; pending = 0; step(q); } else pending = 0; }); };

  // nombres: el activo bien grande; el resto, más chico y casi transparente
  const render = (p) => {
    const k = Math.max(0.62, Math.min(1, window.innerWidth / 1440)) * (mob.matches ? 0.78 : 1);
    const big = mob.matches ? 1.2 : 1.75;
    const lim = mob.matches ? 1 : 2;
    rows.forEach((r, i) => {
      const d = i - p, a = Math.abs(d), sg = Math.sign(d);
      const y = sg * (Math.min(a, 1) * 74 + Math.max(a - 1, 0) * 54) * k;
      const sc = big - (big - 1) * Math.min(a, 1);
      const op = a <= 1 ? 1 - 0.78 * a : a <= lim ? 0.22 : Math.max(0, 0.22 * (lim + 0.6 - a) / 0.6);
      r.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      r.style.opacity = op.toFixed(3);
      r.style.pointerEvents = op > 0.15 ? '' : 'none';
    });
    // fondos: la obra siguiente sube desde abajo y se asienta
    bgs.forEach((b, i) => {
      if (!i) return;
      const r = clamp(p - (i - 1));
      b.style.clipPath = `inset(${((1 - r) * 100).toFixed(2)}% 0 0 0)`;
      b.style.transform = `scale(${(1.12 - 0.12 * r).toFixed(4)})`;
      b.style.visibility = r > 0 ? 'visible' : 'hidden';
    });
    setActive(Math.round(p));
  };

  function playActive() {
    if (active < 0 || !seen) return;
    bgs.forEach((b, i) => { const v = $('video', b); if (!v) return; if (i === active) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
    shows.forEach((s, i) => s[i === active ? 'play' : 'pause']());
  }
  function pauseAll() { bgs.forEach((b) => { const v = $('video', b); if (v) v.pause(); }); shows.forEach((s) => s.pause()); }
  function setActive(k) {
    if (k === active) return;
    const prev = active;
    active = k;
    const nb = $('video', bgs[k + 1] || bgs[k]); if (nb) nb.preload = 'auto';
    $$('img[loading="lazy"]', bgs[k + 1] || bgs[k]).slice(0, 2).forEach((im) => (im.loading = 'eager'));
    if (prev >= 0) {
      const o = texts[prev];
      gsap.to(o, { autoAlpha: 0, y: -14, duration: 0.4, ease: 'power2.in', overwrite: true, onComplete: () => o.classList.remove('is-on') });
      shows[prev].pause();
    }
    const t = texts[k];
    t.classList.add('is-on');
    gsap.killTweensOf(t);
    gsap.set(t, { autoAlpha: 1, y: 0 });
    if (!reduce && prev >= 0) gsap.fromTo(t.children, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.07, ease: EASE_OUT, delay: 0.25, overwrite: true });
    shows[k].reset();
    arrows.classList.toggle('is-off', shows[k].n < 2);
    counter(0, shows[k].n);
    playActive();
  }

  st = ScrollTrigger.create({
    trigger: sec, start: 'top top+=2', end: () => '+=' + ((N - 1) * vh() + 3), pin: stage, anticipatePin: 1,
    onUpdate: (s) => { render(Math.min(N - 1, (s.scroll() - s.start) / vh())); if (!reduce && obs && !obs.isEnabled && !busy && s.progress > 0.003 && s.progress < 0.997) enter(); },
    onToggle: (s) => { if (!obs) return; if (s.isActive) enter(s.direction > 0 ? 0 : N - 1); else obs.disable(); },
  });
  texts.forEach((t, i) => pjStart.set(t, () => Math.max(0, st.start + 3) + i * vh())); // +1: dentro del tramo fijo, también en la primera
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => { seen = s.isActive; if (seen) playActive(); else pauseAll(); } });

  // un gesto = una obra: mientras la pantalla está fija, la rueda y el dedo no desplazan la página,
  // sólo piden la obra anterior o la siguiente. En la primera y la última, el gesto hacia afuera sale de la sección
  let busyEnd = 0;
  const go = (i) => {
    busy = true;
    goTo(texts[i]);
    busyEnd = performance.now() + 1050;
    hold(1.05);
  };
  function step(dir) {
    // mientras pasa a la obra siguiente, sólo se guarda un pedido nuevo si llega cerca del final (no la inercia del mismo gesto)
    if (busy) { if (busyEnd - performance.now() < 380) pending = dir; return; }
    const cur = Math.round(st.progress * (N - 1));
    const nx = cur + dir;
    if (nx < 0) return; // arriba de la primera obra no hay nada: queda en su lugar
    if (nx > N - 1) {
      // en la última obra, el gesto hacia abajo devuelve el scroll normal y baja hasta ver el footer entero
      obs.disable();
      pending = 0; hold(0.8);
      const y = Math.min(ScrollTrigger.maxScroll(window), st.end + $('.footer').offsetHeight); // abajo de la última: el footer entero a la vista
      scrollToY(y, 1.2);
      return;
    }
    go(nx);
  }
  // la rueda manda un chorro de eventos por gesto (y el trackpad sigue por inercia): sólo cuenta el primero
  // de cada gesto, es decir, el que llega después de un silencio. Con el dedo, uno por toque
  obs = ScrollTrigger.observe({
    target: window, type: 'wheel,touch', tolerance: 8, preventDefault: true,
    onPress: () => { swiped = false; },
    onChange: (self) => {
      const e = self.event;
      const touch = !e.type.startsWith('wheel');
      const dx = self.deltaX, dy = self.deltaY;
      const horiz = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (touch) {
        if (swiped || Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        swiped = true;
        if (horiz) shows[active].go(dx < 0 ? 1 : -1); else step(dy < 0 ? 1 : -1);
        return;
      }
      // la rueda manda un chorro de eventos por gesto (y el trackpad sigue por inercia): cuenta sólo el primero
      if (!gate.test(horiz ? dx : dy)) return;
      if (horiz) shows[active].go(dx > 0 ? 1 : -1); else if (Math.abs(dy) >= 1) step(dy > 0 ? 1 : -1);
    },
  });
  // con el teclado: ↑ ↓ cambian de obra, ← → pasan las fotos
  window.addEventListener('keydown', (e) => {
    if (!obs.isEnabled || e.target.closest('input, textarea')) return;
    const d = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (d) { e.preventDefault(); step(d); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); shows[active].go(e.key === 'ArrowRight' ? 1 : -1); }
  });
  obs.disable();
  gsap.delayedCall(0.05, () => { if (st.isActive) enter(); }); // la página arranca dentro del tramo fijo
  // al entrar a la sección (desde arriba o desde abajo), se acomoda en la obra más cercana y toma el control
  function enter(to) {
    if (reduce || !obs) return;
    const i = to === undefined ? Math.round(st.progress * (N - 1)) : to;
    // con el scroll suave, la página puede venir con inercia más allá: se compara contra el destino real (scrollY)
    if (Math.abs(window.scrollY - pjStart.get(texts[i])()) > 2) { busy = true; requestAnimationFrame(() => go(i)); }
    gate.block(); // el gesto que trajo hasta acá no cuenta como pedido de la siguiente obra
    obs.enable();
  }

  render(0);
  sec.classList.add('is-ready'); // hasta acá los nombres no tienen lugar y quedarían encimados
  initViewer(sec, texts, bgs, () => active, (on) => {
    if (on) { if (obs) obs.disable(); if (smoother) smoother.paused(true); pauseAll(); }
    else { if (smoother) smoother.paused(false); if (obs && st.isActive && !reduce) { gate.block(); obs.enable(); } playActive(); }
  });
  if (!reduce) {
    gsap.timeline({ delay: 0.2 })
      .from($('.pjx__names ol', sec), { autoAlpha: 0, x: -24, duration: 1.1, ease: EASE_OUT }, 0)
      .from(texts[0].children, { autoAlpha: 0, y: 24, duration: 1.1, stagger: 0.07, ease: EASE_OUT }, 0.25);
  }
  mob.addEventListener('change', () => render(st.progress * (N - 1)));
  window.addEventListener('resize', () => render(st.progress * (N - 1)));
}

// fotos de fondo de cada obra: se funden una en otra y, mientras están, se acercan y se corren apenas,
// ---------- Gestos: un gesto = un paso, en mouse, trackpad (Mac incluido) y pantallas táctiles ----------
// La rueda del mouse manda varios eventos por vuelta y el trackpad sigue mandando por inercia hasta un segundo después.
// Cuenta como gesto nuevo el que llega después de un silencio o el que sube de golpe (la inercia sólo decrece).
function gestureGate() {
  // trough = lo más bajo que llegó la señal desde el último paso: la inercia sólo baja; un gesto nuevo la hace subir
  let last = 0, trough = 1e4, armed = true;
  return {
    block() { armed = false; last = performance.now(); trough = 1e4; },
    test(d) {
      const now = performance.now(), a = Math.abs(d), gap = now - last;
      last = now;
      if (gap > 1200) armed = true;                       // pausa larga: seguro es un gesto nuevo
      else {
        if (gap > 320 && a > 12) armed = true;            // pausa corta y un empujón claro (rueda del mouse)
        trough = Math.min(trough, a);
        if (a > Math.max(12, trough * 3)) armed = true;   // la señal vuelve a subir: otro gesto sobre la inercia
      }
      if (!armed || a < 1) return false;
      armed = false; trough = a;
      return true;
    },
  };
}

// como una toma de cámara lenta. Pasan solas y también con las flechas (o deslizando, o con ← →)
function slideshow(bg, onShow) {
  const slides = $$('.pjx__ph', bg);
  const HOLD = 5.2, FADE = 1.6;
  let i = 0, timer = null, running = false, drift = null;
  const eager = (img) => { if (img && img.loading === 'lazy') img.loading = 'eager'; };
  const move = (el, n) => {
    if (drift) drift.kill();
    if (el.tagName === 'VIDEO') { drift = null; gsap.set(el, { scale: 1, xPercent: 0 }); return; }
    const dx = n % 2 ? -2.2 : 2.2;
    drift = gsap.fromTo(el, { scale: 1.06, xPercent: -dx / 2 }, { scale: 1, xPercent: dx / 2, duration: HOLD + FADE + 1.5, ease: 'sine.out', force3D: true });
  };
  const schedule = () => {
    if (timer) timer.kill();
    timer = running ? gsap.delayedCall(HOLD + FADE, () => show(i + 1)) : null;
  };
  const show = (n) => {
    const prev = slides[i];
    i = (n + slides.length) % slides.length;
    const cur = slides[i];
    if (cur === prev) return;
    eager(cur); eager(slides[(i + 1) % slides.length]);
    slides.forEach((s) => (s.style.zIndex = s === cur ? 3 : s === prev ? 2 : 1));
    gsap.killTweensOf(cur, 'opacity');
    gsap.fromTo(cur, { opacity: 0 }, { opacity: 1, duration: FADE, ease: 'power2.inOut',
      onComplete: () => slides.forEach((s) => { if (s !== cur) gsap.set(s, { opacity: 0 }); }) });
    move(cur, i);
    if (onShow) onShow(i, slides.length);
    schedule();
  };
  return {
    n: slides.length,
    go(d) { if (slides.length > 1) show(i + d); },
    play() { if (slides.length < 2 || reduce || running) return; running = true; eager(slides[1]); if (drift) drift.play(); else move(slides[i], i); schedule(); },
    pause() { running = false; if (timer) timer.kill(); timer = null; if (drift) drift.pause(); },
    reset() {
      if (timer) timer.kill(); timer = null; i = 0;
      slides.forEach((s, j) => { gsap.killTweensOf(s); gsap.set(s, { opacity: j ? 0 : 1, scale: s.tagName === 'VIDEO' ? 1 : 1.06, xPercent: 0, zIndex: j ? 1 : 3, force3D: true }); });
      if (drift) drift.kill(); drift = null;
      eager(slides[0]); eager(slides[1]);
      if (running) { move(slides[0], 0); schedule(); }
    },
  };
}

// ---------- Ver proyecto: visor de fotos a pantalla completa, sin textos encima ----------
// toma las fotos del fondo de la obra activa; flechas, miniaturas, deslizar con el dedo, ← → y Esc
function initViewer(sec, texts, bgs, getActive, onToggle) {
  const v = $('.pjv'), btn = $('.pjx__open', sec);
  if (!v || !btn) return;
  const track = $('.pjv__track', v), thumbs = $('.pjv__thumbs', v), nm = $('.pjv__name', v);
  const cK = $('.pjv__count b', v), cT = $('.pjv__count span', v);
  let figs = [], i = 0, open = false, last = null;
  const show = (n, dir = 0) => {
    const prev = figs[i];
    i = (n + figs.length) % figs.length;
    const cur = figs[i];
    cK.textContent = i + 1;
    $$('.pjv__thumb', thumbs).forEach((t, k) => t.setAttribute('aria-selected', k === i));
    const th = thumbs.children[i]; if (th) thumbs.scrollTo({ left: th.offsetLeft - thumbs.clientWidth / 2 + th.offsetWidth / 2, behavior: 'smooth' });
    [cur, figs[(i + 1) % figs.length], figs[(i - 1 + figs.length) % figs.length]].forEach((f) => { const im = $('img', f); if (im && im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
    if (prev === cur) { gsap.set(cur, { autoAlpha: 1, x: 0 }); cur.classList.add('is-on'); return; }
    if (prev) { prev.classList.remove('is-on'); gsap.to(prev, { autoAlpha: 0, x: -dir * 40, duration: 0.5, ease: 'power2.in', overwrite: true }); }
    cur.classList.add('is-on');
    gsap.fromTo(cur, { autoAlpha: 0, x: dir * 60 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: EASE_OUT, delay: prev ? 0.12 : 0, overwrite: true });
  };
  const openV = () => {
    const k = Math.max(0, getActive());
    const srcs = $$('img.pjx__ph', bgs[k]).map((im) => im.currentSrc || im.getAttribute('src'));
    nm.textContent = texts[k].getAttribute('aria-label');
    track.innerHTML = ''; thumbs.innerHTML = '';
    figs = srcs.map((src, n) => {
      const f = document.createElement('figure'); f.className = 'pjv__fig';
      const im = document.createElement('img'); im.alt = `${nm.textContent}, foto ${n + 1} de ${srcs.length}`; im.decoding = 'async'; im.dataset.src = src;
      f.appendChild(im); track.appendChild(f);
      const t = document.createElement('button'); t.type = 'button'; t.className = 'pjv__thumb'; t.setAttribute('role', 'tab'); t.setAttribute('aria-label', `Foto ${n + 1}`);
      t.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
      t.addEventListener('click', () => show(n, n > i ? 1 : -1));
      thumbs.appendChild(t);
      return f;
    });
    cT.textContent = figs.length;
    $$('.pjv__arrow', v).forEach((a) => (a.hidden = figs.length < 2));
    last = document.activeElement;
    open = true; v.hidden = false; onToggle(true);
    document.documentElement.style.overflow = 'hidden';
    i = 0; show(0);
    gsap.fromTo(v, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' });
    gsap.fromTo([$('.pjv__top', v), thumbs], { y: (n) => (n ? 20 : -20), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE_OUT, delay: 0.15 });
    $('.pjv__close', v).focus({ preventScroll: true });
  };
  const closeV = () => {
    if (!open) return;
    open = false;
    gsap.to(v, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', onComplete: () => { v.hidden = true; track.innerHTML = ''; thumbs.innerHTML = ''; } });
    document.documentElement.style.overflow = '';
    onToggle(false);
    if (last) last.focus({ preventScroll: true });
  };
  btn.addEventListener('click', openV);
  $('.pjv__close', v).addEventListener('click', closeV);
  $$('.pjv__arrow', v).forEach((a) => a.addEventListener('click', () => show(i + +a.dataset.dir, +a.dataset.dir)));
  window.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeV(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1, 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1, -1); }
    e.stopPropagation();
  }, true);
  // deslizar con el dedo o arrastrar con el mouse
  let x0 = null;
  const stage = $('.pjv__stage', v);
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('.pjv__arrow')) return; x0 = e.clientX; });
  stage.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  stage.addEventListener('click', (e) => { if (e.target === stage || e.target.classList.contains('pjv__fig')) closeV(); });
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
  // el logo se dibuja mientras el footer va entrando en pantalla: arranca apenas asoma y queda completo
  // (dibujado y relleno) justo antes de llegar al final de la página
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.footer__logo', start: 'top bottom', end: 'max', scrub: 0.3, invalidateOnRefresh: true } })
    .to(st, { p: 1, duration: 0.88, onUpdate: render })
    .to(fills, { attr: { opacity: 1 }, duration: 0.07 }, 0.86)
    .to({}, { duration: 0.05 });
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
      // en Proyectos el menú queda siempre a la vista: la página es una sola pantalla fija y no debe quedar encerrada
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
  initProjects();
  initTexts();
  initFooter();
  initNav();
  ScrollTrigger.refresh();
  // si se llega desde la home con #proyecto, ir directo a ese proyecto
  const t = location.hash && document.querySelector(location.hash);
  if (t) requestAnimationFrame(() => goTo(t, false));
})();
})();
