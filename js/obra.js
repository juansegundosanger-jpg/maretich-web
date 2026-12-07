// Maretich · Tu obra (Viviendas familiares, Arquitectos, Grandes obras, Inversores).
// La entrada, el scroll suave, la nav y el footer vienen de linea.js; acá se arman los módulos propios.
(function () {
const { gsap, ScrollTrigger, SplitText } = window;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const wide = window.matchMedia('(min-width: 901px)');

document.addEventListener('linea:ready', () => {
  const M = window.MARETICH;
  $$('.ob-strip').forEach(M.initDrag);
  calc();
  if (M.reduce) { $$('.ob-say__text .w').forEach((w) => (w.style.opacity = 1)); $$('.ob-rail').forEach((r) => r.classList.add('is-done')); return; }
  heads(M);
  say();
  rails(M);
  bring(M);
  strips(M);
  steps(M);
  lineCard();
  capacity(M);
  cases(M);
  reveals(M);
});

// ---------- Cabeceras ----------
function heads(M) {
  $$('.ob-head, .ob-calc__head').forEach((h) => {
    const t = new SplitText($('.ob-head__title, .ob-calc__title', h), { type: 'lines', mask: 'lines' });
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 82%' } })
      .from(t.lines, { yPercent: 140, duration: 1.3, stagger: 0.08, ease: M.EASE_OUT })
      .from($$('.ob-head__n, .ob-head__desc, .ob-head__link, .ob-calc__desc, .label', h), { autoAlpha: 0, y: 14, duration: 1, stagger: 0.06, ease: M.EASE_OUT }, 0.1);
  });
}

// ---------- La situación: la frase se tiñe palabra por palabra con el scroll ----------
function say() {
  $$('[data-ink]').forEach((el) => {
    const s = new SplitText(el, { type: 'words', wordsClass: 'w' });
    gsap.to(s.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: 0.6 } });
    const side = el.parentNode.querySelector('.ob-say__side');
    if (side) gsap.from(side, { autoAlpha: 0, y: 20, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: side, start: 'top 88%' } });
  });
}

// ---------- Cuándo consultar: la línea avanza hasta el mejor momento y lo marca ----------
function rails(M) {
  $$('.ob-when').forEach((sec) => {
    const rail = $('.ob-rail', sec);
    const line = $('.ob-rail__line i', rail);
    const stages = $$('.ob-stage', rail);
    const best = stages.findIndex((s) => s.classList.contains('is-best'));
    const vertical = !wide.matches;
    // hasta dónde llega la línea: el punto del mejor momento
    const to = () => {
      const r = rail.getBoundingClientRect(), d = $('.ob-stage__dot', stages[best]).getBoundingClientRect();
      return vertical ? (d.top - r.top + d.height / 2) / r.height : (d.left - r.left + d.width / 2) / r.width;
    };
    gsap.set(stages, { autoAlpha: 0, y: 24 });
    gsap.set($('.ob-stage__tag', stages[best]), { autoAlpha: 0, y: 8 });
    gsap.timeline({ scrollTrigger: { trigger: rail, start: 'top 78%' }, onComplete: () => rail.classList.add('is-done') })
      .to(stages, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12, ease: M.EASE_OUT })
      .fromTo(line, vertical ? { scaleY: 0 } : { scaleX: 0 }, { [vertical ? 'scaleY' : 'scaleX']: () => to(), duration: 1.4, ease: 'power3.inOut' }, 0.3)
      .fromTo($('.ob-stage__dot', stages[best]), { scale: 1 }, { scale: 1.25, duration: 0.6, ease: 'back.out(3)' }, '-=0.25')
      .to($('.ob-stage__tag', stages[best]), { autoAlpha: 1, y: 0, duration: 0.8, ease: M.EASE_OUT }, '-=0.3');
  });
}

// ---------- Qué traer ----------
function bring(M) {
  $$('.ob-bring').forEach((sec) => {
    const img = $('.ob-bring__img', sec);
    gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.4, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: img, start: 'top 80%' } });
    gsap.fromTo($('img', img), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($$('.ob-bring__list li', sec), { autoAlpha: 0, y: 26, duration: 1.1, stagger: 0.08, ease: M.EASE_OUT, scrollTrigger: { trigger: $('.ob-bring__list', sec), start: 'top 82%' } });
    gsap.from($('.ob-bring__cta', sec), { autoAlpha: 0, y: 16, duration: 1, ease: M.EASE_OUT, scrollTrigger: { trigger: $('.ob-bring__cta', sec), start: 'top 92%' } });
  });
}

// ---------- Tiras de obras: entran desde la derecha mientras la sección cruza la pantalla ----------
function strips() {
  $$('.ob-strip-sec').forEach((sec) => {
    const track = $('.ob-strip__track', sec);
    const cards = $$('.ob-card__img', sec);
    gsap.fromTo(cards, { clipPath: 'inset(100% 0% 0% 0%)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.3, stagger: 0.07, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: track, start: 'top 82%' } });
    gsap.from($$('.ob-card__name, .ob-card__meta', sec), { autoAlpha: 0, y: 10, duration: 1, stagger: 0.03, ease: 'expo.out', scrollTrigger: { trigger: track, start: 'top 70%' } });
    gsap.fromTo(track, { x: () => window.innerWidth * 0.12 }, { x: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'center center', scrub: 0.8, invalidateOnRefresh: true } });
  });
}

// ---------- Etapas: la pantalla queda fija y las tarjetas pasan de derecha a izquierda ----------
function steps(M) {
  $$('.ob-steps').forEach((sec) => {
    const track = $('.ob-steps__track', sec);
    const items = $$('.ob-step', sec);
    if (sec.classList.contains('ob-steps--grid') || !wide.matches) {
      gsap.from(items, { autoAlpha: 0, y: 40, duration: 1.2, stagger: 0.1, ease: M.EASE_OUT, scrollTrigger: { trigger: track, start: 'top 82%' } });
      return;
    }
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    gsap.from(items, { autoAlpha: 0, x: 80, duration: 1.2, stagger: 0.08, ease: M.EASE_OUT, scrollTrigger: { trigger: sec, start: 'top 70%' } });
    gsap.timeline({ scrollTrigger: { trigger: $('.ob-steps__stage', sec), start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true } })
      .to(track, { x: () => -dist(), ease: 'none' }, 0)
      .fromTo($('.ob-steps__bar i', sec), { scaleX: 0.08 }, { scaleX: 1, ease: 'none' }, 0);
  });
}

// ---------- La línea que conviene: la tarjeta se abre desde abajo y la foto se acomoda ----------
function lineCard() {
  $$('.ob-line__card').forEach((c) => {
    gsap.fromTo(c, { clipPath: 'inset(12% 6% 0% 6% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 35%', scrub: 0.6 } });
    gsap.from($$('.ob-line__body > *', c), { autoAlpha: 0, y: 24, duration: 1.1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 55%' } });
  });
}

// ---------- Grandes obras: los números cuentan ----------
function capacity(M) {
  const sec = $('.ob-cap');
  if (!sec) return;
  $$('.ob-count', sec).forEach((n) => {
    const to = +n.dataset.to, o = { v: 0 };
    const fmt = (v) => Math.round(v).toLocaleString('es-AR');
    n.textContent = fmt(0);
    gsap.to(o, { v: to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 85%' }, onUpdate: () => { n.textContent = fmt(o.v); } });
  });
  gsap.from($$('.ob-num', sec), { autoAlpha: 0, y: 30, duration: 1.1, stagger: 0.08, ease: M.EASE_OUT, scrollTrigger: { trigger: $('.ob-nums', sec), start: 'top 82%' } });
  const img = $('.ob-cap__img', sec);
  gsap.fromTo(img, { clipPath: 'inset(0% 0% 100% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.5, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: img, start: 'top 80%' } });
  gsap.fromTo($('img', img), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
}

// ---------- Grandes obras: condominios, tres fotos que entran a destiempo ----------
function cases(M) {
  $$('.ob-case').forEach((c) => {
    const imgs = $$('.ob-case__img', c);
    gsap.fromTo(imgs, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.4, stagger: 0.12, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 75%' } });
    imgs.forEach((im, i) => gsap.fromTo(im, { y: 30 * (i + 1) }, { y: -30 * (i + 1), ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } }));
    const t = new SplitText($('.ob-case__t', c), { type: 'lines', mask: 'lines' });
    gsap.timeline({ scrollTrigger: { trigger: $('.ob-case__info', c), start: 'top 80%' } })
      .from(t.lines, { yPercent: 140, duration: 1.3, ease: M.EASE_OUT })
      .from([$('.ob-case__n', c), $('.ob-case__x', c), ...$$('.ob-case__data div', c), $('.ob-case__link', c)], { autoAlpha: 0, y: 16, duration: 1, stagger: 0.05, ease: M.EASE_OUT }, 0.1);
  });
}

// ---------- Resto de las apariciones ----------
function reveals(M) {
  const up = (els, trigger, start = 'top 82%') => els.length && gsap.from(els, { autoAlpha: 0, y: 34, duration: 1.2, stagger: 0.08, ease: M.EASE_OUT, scrollTrigger: { trigger, start } });
  $$('.ob-spec__grid').forEach((g) => up($$('.ob-spec__col', g), g));
  $$('.ob-spec__col').forEach((c) => up($$('.ob-spec__list div', c), c, 'top 70%'));
  $$('.ob-reasons__grid').forEach((g) => up($$('.ob-reason', g), g));
  $$('.ob-calc__form').forEach((f) => up([...f.children], f));
  $$('.ob-calc__out').forEach((o) => up([o], o, 'top 88%'));
  $$('.ob-tu').forEach((s) => up($$('.ob-tu__item', s), s, 'top 75%'));
  $$('.ob-guar').forEach((g) => {
    const t = $$('.ob-guar__big', g);
    gsap.from(t, { yPercent: 60, autoAlpha: 0, duration: 1.4, stagger: 0.12, ease: M.EASE_OUT, scrollTrigger: { trigger: g, start: 'top 70%' } });
    up([...$$('.ob-guar__cap', g), $('.ob-guar__txt', g)], g, 'top 60%');
    gsap.from($('.ob-guar__sep', g), { scaleY: 0, duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: g, start: 'top 65%' } });
  });
}

// ---------- Inversores: arma el mensaje de WhatsApp con el proyecto (sin precios) ----------
function calc() {
  const box = $('.ob-calc');
  if (!box) return;
  const st = { tipo: 'dúplex', u: 4, p: 5, ing: true };
  const out = $('.ob-calc__n', box), sum = $('.ob-calc__sum', box), btn = $('.ob-calc__btn', box);
  const plural = (t, u) => (t === 'dúplex' ? 'dúplex' : t === 'casas en conjunto' ? (u === 1 ? 'casa en conjunto' : 'casas en conjunto') : (u === 1 ? 'departamento' : 'departamentos'));
  let shown = 24;
  const render = () => {
    const total = st.u * (st.p + (st.ing ? 1 : 0));
    const per = `${st.p} de interior${st.ing ? ' y 1 de ingreso' : ''} por unidad`;
    sum.textContent = `${st.u} ${plural(st.tipo, st.u)} · ${per}`;
    const o = { v: shown };
    gsap.to(o, { v: total, duration: 0.6, ease: 'power3.out', onUpdate: () => { out.textContent = Math.round(o.v); } });
    shown = total;
    const msg = `Hola. Inversor. Consulto por pre-diseñada para un proyecto de varias unidades: ${st.u} ${plural(st.tipo, st.u)}, unas ${total} puertas (${per}). Vengo de la página Inversores.`;
    btn.href = `https://wa.me/5493516505913?text=${encodeURIComponent(msg)}`;
  };
  $$('input[name="tipo"]', box).forEach((r) => r.addEventListener('change', () => { st.tipo = r.value; render(); }));
  $('input[name="ingreso"]', box).addEventListener('change', (e) => { st.ing = e.target.checked; render(); });
  $$('.ob-step-in', box).forEach((s) => {
    const key = s.dataset.key, min = +s.dataset.min, max = +s.dataset.max, v = $('.ob-step-in__v', s);
    $$('.ob-step-in__b', s).forEach((b) => b.addEventListener('click', () => {
      st[key] = Math.min(max, Math.max(min, st[key] + +b.dataset.d));
      v.textContent = st[key];
      gsap.fromTo(v, { y: b.dataset.d > 0 ? 10 : -10, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' });
      render();
    }));
  });
  render();
}
})();
