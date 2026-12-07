// Maretich · Landing de la línea pre-diseñada. Se arma sobre linea.js (scroll suave, nav, footer y textos)
// cuando avisa que está listo.
(function () {
const { gsap, ScrollTrigger, SplitText } = window;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

document.addEventListener('linea:ready', () => {
  const M = window.MARETICH;
  const EASE_OUT = M.EASE_OUT;
  hero(M);
  cols(M);
  heads(M);
});

// ---------- Entrada: el título entra letra por letra; el video sube enmarcado y con el scroll ocupa la pantalla ----------
function hero(M) {
  const sec = $('.pd-hero');
  const stage = $('.pd-hero__stage', sec);
  const frame = $('.pd-hero__frame', sec);
  const copy = $('.pd-hero__copy', sec);
  if (M.reduce) { gsap.set(frame, { clipPath: 'none' }); sec.dataset.nav = 'light'; return; }
  const pad = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 120;
  const st = { p: 0, top: 100 };
  // el borde superior del marco queda justo debajo del título
  const topStart = () => {
    const t = $('.pd-hero__top', sec).getBoundingClientRect();
    return Math.min(70, ((t.bottom - stage.getBoundingClientRect().top + 28) / stage.offsetHeight) * 100);
  };
  const render = () => {
    const vw = window.innerWidth, vh = stage.offsetHeight;
    const k = 1 - st.p;
    const side = pad() * k, bottom = Math.max(20, Math.min(44, vw * 0.03)) * k;
    const top = (st.top / 100) * vh * k;
    const r = Math.max(12, Math.min(18, vw * 0.0125)) * k;
    frame.style.clipPath = `inset(${top}px ${side}px ${bottom}px ${side}px round ${r}px)`;
  };
  gsap.set(copy, { autoAlpha: 0, y: 30 });
  const title = new SplitText('.pd-hero__w', { type: 'chars' });
  gsap.set('.pd-hero__title', { overflow: 'hidden', paddingBottom: '.12em', marginBottom: '-.12em' });
  render();
  // al cargar
  gsap.timeline({ delay: 0.15 })
    .from(title.chars, { yPercent: 115, duration: 1.3, stagger: 0.035, ease: 'casa' })
    .from('.pd-hero__crumb', { autoAlpha: 0, y: 10, duration: 1, ease: M.EASE_OUT }, 0.3)
    .to(st, { top: topStart(), duration: 1.5, ease: 'casa', onUpdate: render }, 0.35)
    .from('.pd-hero__video', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, 0.35);
  // con el scroll
  gsap.timeline({
    scrollTrigger: {
      trigger: stage, start: 'top top', end: '+=120%', pin: true, scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (s) => { sec.dataset.nav = s.progress > 0.55 ? 'light' : 'dark'; },
      onRefresh: () => { if (st.p === 0) { st.top = topStart(); render(); } },
    },
  })
    .to(st, { p: 1, duration: 1, ease: 'power2.inOut', onUpdate: render }, 0)
    .to('.pd-hero__top', { yPercent: -60, autoAlpha: 0, duration: 0.55, ease: 'power1.in' }, 0)
    .to('.pd-hero__shade', { opacity: 1, duration: 0.5 }, 0.45)
    .to(copy, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.6)
    .from('.pd-hero__facts li', { autoAlpha: 0, y: 20, stagger: 0.06, duration: 0.3 }, 0.7);
  window.addEventListener('resize', render);
}

// ---------- Cuatro razones: cada tarjeta sube y tapa a la anterior, que se achica y se queda detrás ----------
function why(M) {
  const cards = $$('.pd-card');
  const dots = $$('.pd-why__dots li');
  const mark = (i) => dots.forEach((d, j) => d.classList.toggle('is-on', j === i));
  mark(0);
  if (M.reduce) return;
  gsap.set(cards.slice(1), { yPercent: 108 });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.pd-why__stage', start: 'top top', end: () => '+=' + window.innerHeight * (cards.length - 1) * 0.9,
      pin: true, scrub: 0.7, invalidateOnRefresh: true,
      onUpdate: (s) => mark(Math.min(cards.length - 1, Math.round(s.progress * (cards.length - 1)))),
    },
  });
  cards.slice(1).forEach((c, i) => {
    const prev = cards.slice(0, i + 1);
    tl.to(c, { yPercent: 0, duration: 1, ease: 'power2.inOut' }, i)
      .to(prev, { scale: (k) => 1 - (i + 1 - k) * 0.045, y: (k) => -(i + 1 - k) * 18, filter: 'brightness(.82)', duration: 1, ease: 'power2.inOut' }, i)
      .from($$('.pd-card__t, .pd-card__x', c), { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.5, ease: 'power2.out' }, i + 0.45);
  });
  // entrada del título
  const t = new SplitText('.pd-why__title', { type: 'lines', mask: 'lines' });
  gsap.from(t.lines, { yPercent: 140, duration: 1.3, stagger: 0.08, ease: M.EASE_OUT, scrollTrigger: { trigger: '.pd-why', start: 'top 75%' } });
  gsap.fromTo(cards[0], { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.4, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: '.pd-why', start: 'top 70%' } });
}

// ---------- Columnas: la señalada se abre (en celulares quedan todas abiertas, una debajo de otra) ----------
function cols(M) {
  const cs = $$('.pd-col');
  const on = (c) => cs.forEach((x) => x.classList.toggle('is-on', x === c));
  on(cs[0]);
  cs.forEach((c) => { c.addEventListener('mouseenter', () => on(c)); c.addEventListener('focus', () => on(c)); });
  if (M.reduce) return;
  gsap.fromTo(cs, { clipPath: 'inset(100% 0% 0% 0% round 18px)', y: 80 }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', y: 0, duration: 1.4, stagger: 0.1, ease: 'casa', clearProps: 'clipPath,transform', scrollTrigger: { trigger: '.pd-cols', start: 'top 80%' } });
}

// ---------- Cabeceras de sección ----------
function heads(M) {
  if (M.reduce) return;
  $$('.pd-sec-head').forEach((h) => {
    const t = new SplitText($('.pd-sec-head__title', h), { type: 'lines', mask: 'lines' });
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 82%' } })
      .from(t.lines, { yPercent: 140, duration: 1.3, stagger: 0.08, ease: M.EASE_OUT })
      .from([$('.pd-sec-head__n', h), $('.pd-sec-head__desc', h)], { autoAlpha: 0, y: 14, duration: 1, stagger: 0.06, ease: M.EASE_OUT }, 0.1);
  });
}

// ---------- Índice de modelos: cada fila entra y los nombres suben de a uno ----------
function models(M) {
  if (M.reduce) return;
  $$('.pd-row').forEach((r) => {
    const names = $$('.pd-name', r);
    gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 88%' } })
      .from([$('.pd-row__k', r), $('.pd-row__c', r)], { autoAlpha: 0, y: 16, duration: 1, stagger: 0.05, ease: M.EASE_OUT })
      .from(names, { yPercent: 110, autoAlpha: 0, duration: 1.1, stagger: 0.06, ease: M.EASE_OUT }, 0.05)
      .from([$('.pd-row__rest', r), $('.pd-row__cta', r)], { autoAlpha: 0, duration: 0.9, stagger: 0.05 }, 0.3);
  });
}

// ---------- Ficha: el 43 cuenta y las terminaciones aparecen de a una ----------
function spec(M) {
  const n = $('.pd-count');
  if (!M.reduce && n) {
    const o = { v: 0 };
    gsap.to(o, { v: +n.dataset.to, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: '.pd-spec', start: 'top 70%' }, onUpdate: () => { n.textContent = Math.round(o.v); } });
    gsap.from('.pd-spec__list div', { autoAlpha: 0, y: 24, duration: 1, stagger: 0.07, ease: M.EASE_OUT, scrollTrigger: { trigger: '.pd-spec__list', start: 'top 85%' } });
    gsap.set('.pd-sw', { autoAlpha: 0, y: 16 });
    ScrollTrigger.batch('.pd-sw', { start: 'top 94%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.04, ease: M.EASE_OUT, clearProps: 'transform' }) });
  }
}

// ---------- Para quién: la foto sigue al mouse en la fila ----------
function forList(M) {
  const rows = $$('.pd-for__row');
  if (!M.reduce) gsap.from(rows, { autoAlpha: 0, y: 30, duration: 1.1, stagger: 0.08, ease: M.EASE_OUT, scrollTrigger: { trigger: '.pd-for__list', start: 'top 85%' } });
  if (!M.finePointer) return;
  rows.forEach((r) => {
    const img = $('.pd-for__img', r);
    r.addEventListener('mousemove', (e) => {
      const b = r.getBoundingClientRect();
      img.style.left = `${e.clientX - b.left}px`;
    });
  });
}
})();
