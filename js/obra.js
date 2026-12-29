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
  safe(M);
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
    // puede haber más de un momento marcado (asesorarte y cotizar): la línea llega hasta el último y los marca de a uno
    const bests = stages.filter((s) => s.classList.contains('is-best'));
    const last = bests[bests.length - 1] || stages[stages.length - 1];
    const vertical = !wide.matches;
    const to = () => {
      const r = rail.getBoundingClientRect(), d = $('.ob-stage__dot', last).getBoundingClientRect();
      return vertical ? (d.top - r.top + d.height / 2) / r.height : (d.left - r.left + d.width / 2) / r.width;
    };
    const dots = bests.map((b) => $('.ob-stage__dot', b)), tags = bests.map((b) => $('.ob-stage__tag', b)).filter(Boolean);
    gsap.set(stages, { autoAlpha: 0, y: 24 });
    gsap.set(tags, { autoAlpha: 0, y: 8 });
    gsap.timeline({ scrollTrigger: { trigger: rail, start: 'top 78%' }, onComplete: () => rail.classList.add('is-done') })
      .to(stages, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12, ease: M.EASE_OUT })
      .fromTo(line, vertical ? { scaleY: 0 } : { scaleX: 0 }, { [vertical ? 'scaleY' : 'scaleX']: () => to(), duration: 1.4, ease: 'power3.inOut' }, 0.3)
      .fromTo(dots, { scale: 1 }, { scale: 1.25, duration: 0.6, stagger: 0.25, ease: 'back.out(3)' }, '-=0.25')
      .to(tags, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.25, ease: M.EASE_OUT }, '-=0.5');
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
    if (dist() < 160) {
      gsap.from(items, { autoAlpha: 0, y: 40, duration: 1.2, stagger: 0.1, ease: M.EASE_OUT, scrollTrigger: { trigger: track, start: 'top 82%' } });
      $('.ob-steps__bar', sec).style.display = 'none';
      return;
    }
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

// ---------- Inversores: una decisión segura ----------
// La pantalla queda fija y las doce unidades cuentan las tres ideas: una puerta (costo por unidad),
// la línea de tiempo (plazo conocido) y las doce iguales a la vez (una sola decisión).
function safe(M) {
  const sec = $('.ob-safe');
  if (!sec) return;
  const items = $$('.ob-safe__item', sec);
  const doors = $$('.sd', sec), fills = $$('.sd__fill', sec);
  const caps = $$('.ob-safe__cap > span', sec);
  const mark = (i) => items.forEach((it, j) => it.classList.toggle('is-on', j === i));
  // en SVG el origen lo maneja GSAP: la madera crece desde el piso de cada puerta
  gsap.set(fills, { scaleY: 0, transformOrigin: '50% 100%' });
  if (!wide.matches) {
    gsap.set(fills, { scaleY: 1 }); gsap.set(caps[2], { opacity: 1 });
    gsap.set($('.ob-safe__line i', sec), { scaleX: 1 }); gsap.set($('.ob-safe__mark', sec), { left: '100%' });
    return;
  }
  mark(0);
  // entrada: los marcos se dibujan de a uno y el título sube
  const strokes = $$('.sd__frame, .sd__leaf', sec);
  strokes.forEach((el) => { const L = el.getTotalLength ? el.getTotalLength() : 400; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; });
  const t = new SplitText($('.ob-safe__title', sec), { type: 'lines', mask: 'lines' });
  gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 70%' } })
    .from(t.lines, { yPercent: 140, duration: 1.3, stagger: 0.08, ease: M.EASE_OUT })
    .from([$('.ob-safe__k', sec), ...items], { autoAlpha: 0, y: 16, duration: 1, stagger: 0.07, ease: M.EASE_OUT, clearProps: 'opacity,visibility,transform' }, 0.1)
    .to(strokes, { strokeDashoffset: 0, duration: 1.4, stagger: 0.03, ease: 'power2.inOut' }, 0.2)
    .from($$('.sd__handle, .sd__floor', sec), { opacity: 0, duration: 0.6, stagger: 0.02 }, 0.9)
    .from($('.ob-safe__time', sec), { autoAlpha: 0, duration: 0.8 }, 1);
  const others = doors.slice(1);
  gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: $('.ob-safe__stage', sec), start: 'top top', end: () => '+=' + window.innerHeight * 2.2,
      pin: true, scrub: 0.7, invalidateOnRefresh: true,
      onUpdate: (st) => mark(st.progress < 0.36 ? 0 : st.progress < 0.68 ? 1 : 2),
    },
  })
    // 01 · costo por unidad: una puerta se llena, las demás esperan; después se multiplica
    .to(others, { opacity: 0.28, duration: 0.3 }, 0)
    .to(fills[0], { scaleY: 1, duration: 0.5 }, 0.1)
    .to(caps[0], { opacity: 1, duration: 0.25 }, 0.2)
    .to(caps[0], { opacity: 0, duration: 0.2 }, 0.75)
    .to(caps[1], { opacity: 1, duration: 0.25 }, 0.85)
    .to(others, { opacity: 1, duration: 0.4, stagger: 0.025 }, 0.8)
    // 02 · plazo conocido: la línea va del pedido a la entrega
    .to(caps[1], { opacity: 0, duration: 0.2 }, 1.35)
    .to($('.ob-safe__line i', sec), { scaleX: 1, duration: 0.8, ease: 'none' }, 1.4)
    .to($('.ob-safe__mark', sec), { left: '100%', duration: 0.8, ease: 'none' }, 1.4)
    // 03 · una sola decisión: las doce se llenan con la misma madera
    .to(fills.slice(1), { scaleY: 1, duration: 0.6, stagger: { each: 0.04, from: 'start' } }, 2.3)
    .to(caps[2], { opacity: 1, duration: 0.3 }, 2.5)
    .to({}, { duration: 0.3 });
}

// ---------- Grandes obras: condominios, tres fotos que entran a destiempo ----------
function cases(M) {
  $$('.ob-case').forEach((c) => {
    const imgs = $$('.ob-case__img', c);
    gsap.fromTo(imgs, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.4, stagger: 0.12, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 75%' } });
    imgs.forEach((im, i) => gsap.fromTo(im, { y: 12 * (i + 1) }, { y: -12 * (i + 1), ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } }));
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
  $$('.ob-reasons__list').forEach((g) => up($$('.ob-reason', g), g));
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

// ---------- Tu consulta: arma el mensaje de WhatsApp con lo que se eligió (sin precios) ----------
const join = (arr) => (arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1]);
// Mensajes escritos como los escribiría una persona; el cierre dice desde qué página llega, para derivarlo bien.
const MSG = {
  vivienda: (v) => {
    const etapa = { 'etapa de diseño': 'El proyecto está en etapa de diseño.', 'con plano o planillas': 'Ya tengo el plano o las planillas.', 'obra gris': 'La obra está en gris.', 'terminaciones': 'Estamos en terminaciones.' }[v.etapa] || '';
    const que = v.puertas.length ? `por ${join(v.puertas)}` : 'por las aberturas';
    return `Hola, estoy haciendo mi casa${v.ciudad ? ' en ' + v.ciudad : ''} y quiero consultar ${que}. ${etapa} Te escribo desde la web, en Viviendas familiares.`;
  },
  arquitecto: (v) => {
    const etapa = { anteproyecto: 'en etapa de anteproyecto', 'proyecto ejecutivo': 'en etapa de proyecto ejecutivo', 'en ejecución': 'en ejecución' }[v.etapa] || '';
    const tipo = v.tipo && v.tipo !== 'otros' ? ` de ${v.tipo}` : '';
    const n = { 'asesoramiento técnico': 'asesoramiento técnico', 'documentación técnica': 'documentación técnica', 'muestras de materiales': 'muestras de materiales', presupuesto: 'un presupuesto' };
    const nec = v.necesito.length ? join(v.necesito.map((x) => n[x] || x)) : 'asesoramiento técnico';
    const linea = { 'a medida': ' Me interesa la línea a medida.', 'prediseñada': ' Me interesa la línea prediseñada.' }[v.linea] || '';
    return `Hola, soy profesional de la arquitectura y quisiera realizar una consulta por un proyecto${tipo}${v.ciudad ? ' en ' + v.ciudad : ''} ${etapa}. Me interesa recibir ${nec} para definir las aberturas y evaluar las alternativas disponibles.${linea}`;
  },
  obra: (v) => {
    const tipo = { edificio: 'un edificio', condominio: 'un condominio', 'barrio o conjunto habitacional': 'un barrio o conjunto habitacional', hotel: 'un hotel', 'otro desarrollo': 'un desarrollo' }[v.tipo] || 'un desarrollo';
    const n = parseInt(v.cant, 10);
    const cant = !v.adefinir && n > 0 ? `, de aproximadamente ${n.toLocaleString('es-AR')} aberturas` : ', con la cantidad de aberturas a definir';
    const etapa = { factibilidad: 'en la etapa de factibilidad', 'definición del pliego': 'en la etapa de definición del pliego', 'análisis y comparación de presupuestos': 'en la etapa de análisis y comparación de presupuestos', 'en ejecución': 'en ejecución' }[v.etapa] || '';
    const m = { 'asesoramiento técnico': 'asesoramiento técnico y comercial', presupuesto: 'un presupuesto', 'información técnica': 'información técnica', 'planificación de entregas': 'planificar las entregas' };
    const nec = v.necesito.length ? join(v.necesito.map((x) => m[x] || x)) : 'asesoramiento técnico y comercial';
    return `Hola, quisiera realizar una consulta por las aberturas de ${tipo}${v.ciudad ? ' en ' + v.ciudad : ''}${cant}. Actualmente estamos ${etapa} y necesitamos ${nec} para evaluar las alternativas disponibles.`;
  },
  inversor: (v) => {
    const total = v.u * (v.p + (v.ingreso ? 1 : 0));
    return `Hola, estoy invirtiendo en un proyecto de ${v.u} ${v.tipo} y quiero consultar por la línea pre-diseñada. Serían unas ${total} puertas: ${v.p} de interior${v.ingreso ? ' y 1 de ingreso' : ''} por unidad. Te escribo desde la web, en Desarrollistas.`;
  },
};
function calc() {
  $$('.ob-calc').forEach((box) => {
    const build = MSG[box.dataset.kind];
    if (!build) return;
    const form = $('.ob-calc__form', box), msg = $('.ob-calc__msg', box), btn = $('.ob-calc__btn', box);
    const steps = {};
    const read = () => {
      const v = { ...steps };
      $$('input[type=radio]:checked', form).forEach((r) => { v[r.name] = r.value; });
      const names = [...new Set($$('input[type=checkbox]', form).map((c) => c.name))];
      names.forEach((n) => { const cs = $$(`input[name="${n}"]`, form); v[n] = cs.length === 1 ? cs[0].checked : cs.filter((c) => c.checked).map((c) => c.value); });
      $$('input[type=number]', form).forEach((i) => { v[i.name] = i.value; });
      const c = $('input[name=ciudad]', form);
      v.ciudad = c ? c.value.trim().replace(/\s+/g, ' ').slice(0, 60) : '';
      return v;
    };
    let last = '';
    const render = () => {
      const text = build(read());
      btn.href = `https://wa.me/5493516505913?text=${encodeURIComponent(text)}`;
      if (text === last) return;
      last = text;
      msg.textContent = text;
      gsap.fromTo(msg, { opacity: 0.45 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
    };
    $$('.ob-step-in', form).forEach((s) => {
      const key = s.dataset.key, min = +s.dataset.min, max = +s.dataset.max, out = $('.ob-step-in__v', s);
      steps[key] = +s.dataset.val;
      $$('.ob-step-in__b', s).forEach((b) => b.addEventListener('click', () => {
        const nv = Math.min(max, Math.max(min, steps[key] + +b.dataset.d));
        if (nv === steps[key]) return;
        steps[key] = nv;
        out.textContent = nv;
        gsap.fromTo(out, { y: b.dataset.d > 0 ? 8 : -8, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
        render();
      }));
    });
    // cantidad: escribir un número saca "A definir"; marcar "A definir" borra el número
    const qn = $('.ob-qty__n', form), qd = $('input[name=adefinir]', form);
    if (qn && qd) {
      qn.addEventListener('input', () => { if (qn.value) qd.checked = false; });
      qd.addEventListener('change', () => { if (qd.checked) qn.value = ''; });
    }
    form.addEventListener('change', render);
    form.addEventListener('input', render);
    render();
  });
}
})();
