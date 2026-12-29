// Maretich · Empresa — GSAP + ScrollTrigger + ScrollSmoother + SplitText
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

// ---------- Un gesto = un paso: mientras una sección está fija, la rueda, el dedo y las flechas no desplazan
// la página, sólo piden el paso anterior o el siguiente. Desde el primero y el último, el gesto hacia afuera sale ----------
let glide = null;
const scrollToY = (y, dur = 1.1) => {
  if (glide) glide.kill();
  if (!smoother) { window.scrollTo({ top: y, behavior: 'smooth' }); return; }
  const o = { y: smoother.scrollTop() };
  glide = gsap.to(o, { y, duration: dur, ease: 'power3.inOut', onUpdate: () => smoother.scrollTop(o.y), onComplete: () => { glide = null; } });
};
function gestureGate() {
  // la rueda manda un chorro de eventos por gesto (y el trackpad sigue por inercia): cuenta sólo el primero
  let last = 0, trough = 1e4, armed = true;
  return {
    block() { armed = false; last = performance.now(); trough = 1e4; },
    test(d) {
      const now = performance.now(), a = Math.abs(d), gap = now - last;
      last = now;
      if (gap > 1200) armed = true;
      else {
        if (gap > 320 && a > 12) armed = true;
        trough = Math.min(trough, a);
        if (a > Math.max(12, trough * 3)) armed = true;
      }
      if (!armed || a < 1) return false;
      armed = false; trough = a;
      return true;
    },
  };
}
const pagers = [];
// st: el ScrollTrigger fijado; stops(): posiciones de scroll de cada paso, en orden
function pager(st, rawStops) {
  if (reduce) return;
  // los pasos quedan siempre un poco adentro del tramo fijo: en el borde exacto la sección cuenta como inactiva
  const stops = () => rawStops().map((v) => Math.max(st.start + 2, Math.min(st.end - 2, v)));
  const gate = gestureGate();
  let busy = false, busyEnd = 0, pending = 0, swiped = false;
  const vh = () => window.innerHeight;
  const nearest = () => { const y = smoother ? smoother.scrollTop() : window.scrollY, s = stops(); let k = 0; s.forEach((v, i) => { if (Math.abs(v - y) < Math.abs(s[k] - y)) k = i; }); return k; };
  const hold = (t) => { busy = true; busyEnd = performance.now() + t * 1000; gsap.delayedCall(t, () => { busy = false; if (pending && obs.isEnabled) { const q = pending; pending = 0; step(q); } else pending = 0; }); };
  const dur = (y) => { const cur = smoother ? smoother.scrollTop() : window.scrollY; return Math.min(1.5, Math.max(0.95, 0.75 + Math.abs(y - cur) / vh() * 0.25)); };
  const go = (i) => { const y = stops()[i], d = dur(y); scrollToY(y, d); hold(d); };
  function step(dir) {
    if (busy) { if (busyEnd - performance.now() < 380) pending = dir; return; }
    const s = stops(), nx = nearest() + dir;
    if (nx < 0 || nx > s.length - 1) {
      // fuera del primero o del último paso: vuelve el scroll normal y sale de la sección
      obs.disable(); pending = 0;
      const y = nx < 0 ? Math.max(0, st.start - vh() * 0.75) : Math.min(ScrollTrigger.maxScroll(window), st.end + vh() * 0.75);
      const d = 1.1; scrollToY(y, d); hold(d);
      return;
    }
    go(nx);
  }
  const obs = ScrollTrigger.observe({
    target: window, type: 'wheel,touch', tolerance: 8, preventDefault: true,
    onPress: () => { swiped = false; },
    onChange: (self) => {
      const e = self.event, dy = self.deltaY;
      if (!e.type.startsWith('wheel')) {
        if (swiped || Math.abs(dy) < 8 || Math.abs(self.deltaX) > Math.abs(dy) * 1.2) return;
        swiped = true; step(dy < 0 ? 1 : -1); return;
      }
      if (!gate.test(dy)) return;
      if (Math.abs(dy) >= 1) step(dy > 0 ? 1 : -1);
    },
  });
  obs.disable();
  const enter = (to) => {
    if (obs.isEnabled) return;
    const s = stops(), i = to === undefined ? nearest() : to;
    const y = smoother ? smoother.scrollTop() : window.scrollY;
    if (Math.abs(y - s[i]) > 2) go(i);
    gate.block(); // el gesto que trajo hasta acá no cuenta como pedido del paso siguiente
    obs.enable();
  };
  ScrollTrigger.create({
    trigger: st.trigger, start: () => st.start, end: () => st.end,
    onToggle: (t) => { if (t.isActive) { if (!busy) enter(t.direction > 0 ? 0 : stops().length - 1); } else obs.disable(); },
    onUpdate: (t) => { if (!obs.isEnabled && !busy && t.progress > 0.003 && t.progress < 0.997) enter(); },
  });
  pagers.push({ obs, step });
}
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  const d = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key];
  const p = pagers.find((q) => q.obs.isEnabled);
  if (d && p) { e.preventDefault(); p.step(d); }
});

// ---------- Apertura (igual que Novedades): "Empresa" al medio sobre el nogal, se corre a la izquierda y en el hueco
// se abre la portada. Con el scroll la palabra queda quieta a media pantalla y baja sola hasta su lugar, arriba del
// collage de obras, que ya espera abajo ----------
function initIntro() {
  const intro = $('.lm-intro');
  const title = $('.has-intro .lm-hero__title');
  if (!intro || !title) { document.body.classList.remove('js-wait'); return; }
  if (reduce) { document.body.classList.remove('js-wait'); return; }
  // dos capas del mismo texto: blanca sobre la foto y marrón fuera de ella, cortadas justo en el borde de la imagen
  const txt = title.textContent.trim();
  title.innerHTML = `<span class="t-base">${txt}</span><span class="t-ghost" aria-hidden="true">${txt}</span>`;
  const base = $('.t-base', title), ghost = $('.t-ghost', title);
  const docTop = (el) => el.getBoundingClientRect().top + (smoother ? smoother.scrollTop() : window.scrollY);
  let S = 0;
  const calc = () => { S = Math.max(0, docTop(title) - (window.innerHeight / 2 - title.offsetHeight / 2) - (gsap.getProperty(title, 'y') || 0)); };
  const split = () => {
    const edge = intro.getBoundingClientRect().bottom;
    const r = title.getBoundingClientRect();
    // el recorte se agranda hacia afuera para no comerse los trazos que bajan de la línea (la p, la g, la j)
    const pad = parseFloat(getComputedStyle(title).fontSize) * 0.35;
    const cut = Math.max(-pad, Math.min(r.height + pad, edge - r.top));
    ghost.style.clipPath = `inset(${-pad}px ${-pad}px ${r.height - cut}px ${-pad}px)`;
    base.style.clipPath = `inset(${cut}px ${-pad}px ${-pad}px ${-pad}px)`;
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
  // la portada se queda atrás: se mueve más lento que la página
  gsap.fromTo($('img', intro), { yPercent: 0, scale: 1.04 }, { yPercent: 28, scale: 1.1, ease: 'none', scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.em-head .lm-hero__crumb', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { start: () => S, end: () => S + 90, scrub: true, invalidateOnRefresh: true } });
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

// ---------- Collage: al pasar el mouse cada obra se acerca y muestra su nombre (CSS). Con el scroll el collage se abre
// desde el centro: cada foto se aleja en su propia dirección y, como sólo crecen las distancias, nunca se pisan ----------
function initTiles() {
  const hero = $('.em-hero');
  if (!hero || reduce) return;
  const tiles = $$('.em-tile', hero);
  const K = 0.42; // cuánto se abre
  const vec = (t) => {
    const hr = hero.getBoundingClientRect(), r = t.getBoundingClientRect();
    const gx = gsap.getProperty(t, 'x'), gy = gsap.getProperty(t, 'y');
    const cx = r.left - gx + r.width / 2 - (hr.left + hr.width / 2);
    const cy = r.top - gy + r.height / 2 - (hr.top + Math.min(hr.height, window.innerHeight * 1.1) / 2);
    return [cx * K, cy * K - window.innerHeight * 0.22]; // todas suben un poco igual: se separan sin pisar la sección siguiente
  };
  tiles.forEach((t) => {
    gsap.to(t, { x: () => vec(t)[0], y: () => vec(t)[1], ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
  });
}

// ---------- Números: aparecen de a uno y cuentan a medida que se scrollea ----------
function initStats() {
  const sec = $('.em-stats');
  if (!sec) return;
  const stats = $$('.stat', sec);
  if (reduce) return;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'center center', end: '+=' + Math.round(window.innerHeight * 1.4), pin: true, scrub: 0.6, anticipatePin: 1 } });
  stats.forEach((st, i) => {
    const at = i * 1;
    tl.fromTo(st, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }, at);
    const c = $('.count', st);
    if (c) {
      const to = +c.dataset.to, o = { v: 0 };
      c.textContent = '0';
      tl.to(o, { v: to, duration: 0.85, ease: 'power1.out', onUpdate: () => (c.textContent = Math.round(o.v)) }, at + 0.05);
    } else {
      tl.fromTo($('.stat__words', st), { yPercent: 40 }, { yPercent: 0, duration: 0.6, ease: 'power2.out' }, at);
    }
  });
  tl.to({}, { duration: 0.4 });
}

// ---------- Historia: el título trae el video del tamaño de una letra; con el scroll el video crece hasta ocupar
// la pantalla, aparece la frase abajo a la izquierda y después sube la historia en cuatro tarjetas, de a una ----------
function initStory() {
  const sec = $('.em-story');
  if (!sec) return;
  const stage = $('.em-story__stage', sec);
  const title = $('.em-story__title', sec);
  const chip = $('.em-story__chip', sec);
  const media = $('.em-story__media', sec);
  const v = $('video', media);
  const lead = $('.em-story__lead', sec);
  const panel = $('.em-story__panel', sec);
  const cards = $$('.em-card', sec);
  const mob = window.matchMedia('(max-width: 800px)').matches;
  // el video corre mientras la sección está a la vista (también mientras la pantalla queda fija)
  const play = () => { if (v.paused) { v.preload = 'auto'; v.play().catch(() => {}); } };
  // el video arranca exactamente sobre el hueco que deja en el título
  // medida del hueco en el título, relativa al escenario y sin la escala que le pone la animación
  const head = $('.em-story__head', sec);
  const chipBox = () => {
    const sc = gsap.getProperty(head, 'scale');
    gsap.set(head, { scale: 1 });
    const r = chip.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    gsap.set(head, { scale: sc });
    return { left: r.left - sr.left, top: r.top - sr.top, width: r.width, height: r.height, borderRadius: 10 };
  };
  gsap.set(media, chipBox());
  const chunks = $$('.em-chunk', lead);
  if (reduce) {
    gsap.set(media, { left: 0, top: 0, width: '100%', height: '100%', borderRadius: 0 });
    gsap.set([lead, panel], { autoAlpha: 1 }); gsap.set(chunks, { opacity: 1 });
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.addLabel('inicio')
    .fromTo(media, { left: () => chipBox().left, top: () => chipBox().top, width: () => chipBox().width, height: () => chipBox().height, borderRadius: 10 }, { left: 0, top: 0, width: () => stage.offsetWidth, height: () => stage.offsetHeight, borderRadius: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
    .to(head, { scale: 0.9, autoAlpha: 0, duration: 0.8, ease: 'power1.in' }, 0.35)
    .to($('.em-story__shade', sec), { opacity: 1, duration: 0.6 }, 1.0)
    .set(lead, { autoAlpha: 1 }, 1.3)
    .fromTo(lead, { y: 30 }, { y: 0, duration: 0.5, ease: 'power2.out' }, 1.3);
  // la frase, en tres partes: está toda atrás en baja opacidad y cada tramo de scroll enciende una
  chunks.forEach((c, i) => tl.to(c, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 1.45 + i * 0.75).addLabel('k' + i, 1.45 + i * 0.75 + 0.3));
  tl.addLabel('video', 1.45 + chunks.length * 0.75 + 0.1)
    // la historia sube y el video queda atrás
    .set(panel, { autoAlpha: 1 }, 'video')
    .fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 1, ease: 'power2.inOut' }, 'video')
    .to(media, { yPercent: -18, duration: 1, ease: 'power2.inOut' }, 'video');
  cards.forEach((c, i) => {
    const at = i === 0 ? 'video+=0.7' : '>';
    tl.fromTo(c, mob ? { y: () => window.innerHeight } : { autoAlpha: 0, y: 70 }, mob ? { y: 0, duration: 0.8, ease: 'power3.out' } : { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, at)
      .fromTo([$('.em-card__t', c), $('.em-card__x', c)], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' }, '<0.25')
      .addLabel('c' + i)
      .to({}, { duration: 0.6 }); // pausa: la siguiente tarjeta recién empieza en el próximo tramo de scroll
  });
  tl.to({}, { duration: 0.3 });
  const per = () => window.innerHeight * 0.55;
  const st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: () => '+=' + tl.duration() * per(), pin: stage, scrub: 0.5, animation: tl,
    invalidateOnRefresh: true, anticipatePin: 1,
    onUpdate: play,
  });
  // cada gesto lleva al momento siguiente: el video abierto, cada parte de la frase y cada tarjeta
  const keys = ['inicio', ...chunks.map((_, i) => 'k' + i), ...cards.map((_, i) => 'c' + i)];
  pager(st, () => keys.map((k) => st.start + (tl.labels[k] / tl.duration()) * (st.end - st.start)));
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top',
    onToggle: (st) => { if (st.isActive) play(); else v.pause(); } });
}

// ---------- Texto que se va entintando palabra por palabra con el scroll ----------
function initInk() {
  $$('[data-ink]').forEach((el) => {
    if (reduce) return;
    const s = new SplitText(el, { type: 'words', wordsClass: 'w' });
    gsap.to(s.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  });
}

// ---------- Historia en cuatro momentos: pantalla fija, el número grande cambia y la barra de cada momento se llena ----------
function initTimeline() {
  const sec = $('.em-time');
  if (!sec) return;
  const stage = $('.em-time__stage', sec);
  const items = $$('.em-time__list li', sec);
  const bars = $$('.em-time__list b', sec);
  const nums = $$('.em-time__num span', sec);
  const steps = $$('.em-step', sec);
  const N = steps.length;
  let cur = -1;
  gsap.set(nums, { yPercent: 110 });
  const show = (k) => {
    if (k === cur) return;
    const prev = cur, dir = k > prev ? 1 : -1;
    cur = k;
    items.forEach((li, i) => li.classList.toggle('is-on', i === k));
    if (prev >= 0) {
      gsap.to(nums[prev], { yPercent: -110 * dir, duration: 0.9, ease: 'casa', overwrite: true });
      gsap.to(steps[prev], { autoAlpha: 0, duration: 0.5, ease: 'power2.in', overwrite: true });
    }
    gsap.fromTo(nums[k], { yPercent: 110 * dir }, { yPercent: 0, duration: 0.9, ease: 'casa', overwrite: true });
    const st = steps[k];
    gsap.set(st, { autoAlpha: 1 });
    if (!reduce) {
      gsap.fromTo($('.em-step__img', st), { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.1, ease: 'casa', overwrite: true });
      gsap.fromTo($('.em-step__img img', st), { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
      gsap.fromTo([$('h3', st), $('p', st)], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06, ease: EASE_OUT, delay: 0.2 });
    }
  };
  // una pantalla por etapa: en la etapa k están llenas las barras hasta la k y se ve su número y su foto
  const st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: () => '+=' + window.innerHeight * (N - 1), pin: stage, scrub: true, anticipatePin: 1,
    onUpdate: (s) => {
      const p = s.progress * (N - 1);
      bars.forEach((b, i) => gsap.set(b, { scaleX: Math.max(0, Math.min(1, p - i + 1)) }));
      show(Math.max(0, Math.min(N - 1, Math.round(p))));
    },
  });
  gsap.set(bars[0], { scaleX: 1 });
  show(0);
  pager(st, () => steps.map((_, i) => st.start + i * window.innerHeight));
}

// ---------- Video de la fábrica: corre sólo mientras se ve ----------
function initVideo() {
  // sobre la foto de los socios, el cursor se convierte en el isologo
  const img = $('.em-team__img');
  if (img && window.matchMedia('(hover: hover)').matches) {
    const cur = document.createElement('div');
    cur.className = 'em-cursor';
    document.body.appendChild(cur);
    fetch('assets/isologo.svg').then((r) => r.text()).then((t) => { cur.innerHTML = t; }).catch(() => {});
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    img.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    img.addEventListener('pointerenter', (e) => { gsap.set(cur, { x: e.clientX, y: e.clientY }); gsap.to(cur, { scale: 1, duration: 0.45, ease: 'back.out(2)' }); });
    img.addEventListener('pointerleave', () => gsap.to(cur, { scale: 0, duration: 0.3, ease: 'power2.in' }));
  }
  if (reduce) return;
  gsap.from('.em-team__img', { clipPath: 'inset(100% 0% 0% 0% round 18px)', duration: 1.4, ease: 'casa', scrollTrigger: { trigger: '.em-team__img', start: 'top 80%' } });
  gsap.fromTo('.em-team__img img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.em-team__img', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from($$('.em-team__cap > *'), { autoAlpha: 0, y: 14, duration: 0.9, stagger: 0.08, ease: EASE_OUT, scrollTrigger: { trigger: '.em-team__cap', start: 'top 92%' } });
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
      if (!nav.classList.contains('is-open') && Math.abs(y - last) > 3) nav.classList.toggle('is-hidden', y > last && y > 60);
      nav.classList.toggle('is-float', y > window.innerHeight * 0.9); // pasada la portada, el nav lleva fondo para no pisar el contenido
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
  initIntro();
  initTiles();
  initStats();
  initStory();
  initVideo();
  initInk();
  initTimeline();
  initTexts();
  initFooter();
  initNav();
  ScrollTrigger.refresh();
  // si se llega desde la home con #proyecto, ir directo a ese proyecto
  const t = location.hash && document.querySelector(location.hash);
  if (t) requestAnimationFrame(() => goTo(t, false));
})();
})();
