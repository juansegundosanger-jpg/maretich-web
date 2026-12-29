// ===== Tu proyecto: viviendas, arquitectos, grandes obras y desarrollistas (antes js/obra.js) =====
// Maretich · Tu obra (Viviendas familiares, Arquitectos, Grandes obras, Inversores).
// La entrada, el scroll suave, la nav y el footer vienen de linea.js; acá se arman los módulos propios.
(function () {
const { gsap, ScrollTrigger, SplitText } = window;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const wide = window.matchMedia('(min-width: 901px)');

if (document.body.classList.contains('page-obra')) document.addEventListener('linea:ready', () => {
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
    return `Hola, quisiera realizar una consulta por las aberturas de ${tipo}${v.ciudad ? ' en ' + v.ciudad : ''}${cant}. ${etapa ? `Actualmente estamos ${etapa} y necesitamos` : 'Necesitamos'} ${nec} para evaluar las alternativas disponibles.`;
  },
  inversor: (v) => {
    const n = v.u, p = v.p, i = v.i;
    const tipo = { 'dúplex': `${n} dúplex`, 'conjunto de viviendas': `un conjunto de ${n} viviendas`, departamentos: `${n} departamentos` }[v.tipo] || `${n} ${n === 1 ? 'unidad' : 'unidades'}`;
    const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
    let puertas;
    if (v.pdef) puertas = i ? `Estimamos ${pl(i, 'puerta de ingreso', 'puertas de ingreso')} por unidad; las puertas de interior están a definir.` : 'Las puertas de interior están a definir.';
    else {
      const total = n * (p + i);
      const reparto = [p ? pl(p, 'puerta de interior', 'puertas de interior') : '', i ? `${i} de ingreso` : ''].filter(Boolean).join(' y ');
      puertas = total ? `Estimamos un total de ${total.toLocaleString('es-AR')} puertas, distribuidas en ${reparto} por unidad.` : '';
    }
    const etapa = { 'evaluación de factibilidad': 'El proyecto está en evaluación de factibilidad.', 'definición del proyecto': 'Estamos en la definición del proyecto.', 'análisis de presupuestos': 'Estamos analizando presupuestos.', 'en ejecución': 'El proyecto está en ejecución.' }[v.etapa] || '';
    const linea = { 'pre-diseñada': 'Nos interesa la línea pre-diseñada.', 'a medida': 'Nos interesa la línea a medida.', 'necesito asesoramiento': 'Necesitamos asesoramiento para elegir la línea.' }[v.linea] || '';
    return `Hola, estoy desarrollando un proyecto de ${tipo}${v.ciudad ? ' en ' + v.ciudad : ''} y quisiera recibir asesoramiento técnico y comercial sobre las aberturas. ${puertas} ${etapa} ${linea} Me gustaría evaluar las alternativas disponibles, costos y plazos de entrega.`;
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
      const text = build(read()).replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim();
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
        const def = $(`input[name="${key}def"]`, form);
        if (def) { def.checked = false; s.classList.remove('is-off'); }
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
    // "A definir" junto a un selector: lo apaga mientras está marcado
    $$('.ob-step-in', form).forEach((st) => {
      const def = $(`input[name="${st.dataset.key}def"]`, form);
      if (def) def.addEventListener('change', () => st.classList.toggle('is-off', def.checked));
    });
    form.addEventListener('change', render);
    form.addEventListener('input', render);
    render();
  });
}
})();


// ===== Línea pre-diseñada (antes js/pre.js): sólo corre en la página pre-disenada.html =====
// Maretich · Landing de la línea pre-diseñada. Se arma sobre linea.js (scroll suave, nav, footer y textos)
// cuando avisa que está listo.
(function () {
const { gsap, ScrollTrigger, SplitText } = window;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

if (document.body.classList.contains('page-pre')) document.addEventListener('linea:ready', () => {
  const M = window.MARETICH;
  const EASE_OUT = M.EASE_OUT;
  hero(M);
  cols(M);
  heads(M);
  medidas(M);
});

// ---------- Medidas estándar: el dibujo de la puerta toma las proporciones de la medida elegida.
// Al scrollear, la puerta crece de la más angosta a la más ancha; tocar una fila o mover el control lo deja en manos del usuario ----------
function medidas(M) {
  const sec = $('.pd-med');
  if (!sec) return;
  const svg = $('.pd-med__svg', sec), tabs = $$('.pd-med__tab', sec), range = $('.pd-med__range input', sec);
  const read = $('.pd-med__read-v', sec), readK = $('.pd-med__read-k', sec);
  const el = (c) => $(c, svg);
  const vano = el('.pd-med__vano'), marco = el('.pd-med__marco'), hojaA = el('.pd-med__hoja'), hojaB = el('.pd-med__hoja--b'), handle = el('.pd-med__handle'), wall = el('.pd-med__wall');
  const dims = { h: el('.pd-med__dim--h'), m: el('.pd-med__dim--m'), v: el('.pd-med__dim--v'), a: el('.pd-med__dim--alto') };
  const CX = 160, FLOOR = 340, MAXW = 260, MAXH = 300;
  const pair = (s) => s.split(',').map(Number);
  let panel = null, rows = [], unit = 'cm', scale = 1, cur = -1, manual = false;
  // estado dibujado: anchos y altos en unidades reales, y cuántas hojas
  const st = { hw: 0, hh: 0, mw: 0, mh: 0, vw: 0, vh: 0, lv: 1 };
  const set = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); };
  const dim = (g, x1, x2, y, label) => {
    $('path', g).setAttribute('d', `M${x1} ${y - 6}v12M${x2} ${y - 6}v12M${x1} ${y}h${x2 - x1}`);
    const t = $('text', g); t.setAttribute('x', (x1 + x2) / 2); t.setAttribute('y', y - 4); t.textContent = label;
  };
  const fmt = (w, h) => `${Math.round(w).toLocaleString('es-AR')} × ${Math.round(h).toLocaleString('es-AR')}`;
  const draw = () => {
    const k = scale;
    const vw = st.vw * k, vh = st.vh * k, mw = st.mw * k, mh = st.mh * k, hw = st.hw * k, hh = st.hh * k;
    const vx = CX - vw / 2, mx = CX - mw / 2, hx = CX - hw / 2;
    set(vano, { x: vx, y: FLOOR - vh, width: vw, height: vh });
    set(marco, { x: mx, y: FLOOR - mh, width: mw, height: mh });
    wall.setAttribute('d', `M${vx} ${FLOOR - vh - 18}V${FLOOR}M${vx + vw} ${FLOOR - vh - 18}V${FLOOR}M${vx - 40} ${FLOOR - vh}H${vx}M${vx + vw} ${FLOOR - vh}H${vx + vw + 40}`);
    const two = st.lv > 1.5, lw = two ? hw / 2 : hw;
    set(hojaA, { x: hx, y: FLOOR - hh, width: lw, height: hh });
    set(hojaB, { x: hx + lw, y: FLOOR - hh, width: two ? lw : 0, height: hh });
    const hdx = two ? hx + lw - 14 : hx + hw - 18;
    set(handle, { x: hdx, y: FLOOR - hh * 0.5, width: 12 });
    dim(dims.h, hx, hx + hw, 358, `Hoja ${fmt(st.hw, st.hh)}`);
    dim(dims.m, mx, mx + mw, 374, `Marco ${fmt(st.mw, st.mh)}`);
    dim(dims.v, vx, vx + vw, 390, `Vano ${fmt(st.vw, st.vh)}`);
    const ax = vx + vw + 22;
    $('path', dims.a).setAttribute('d', `M${ax - 6} ${FLOOR - vh}h12M${ax - 6} ${FLOOR}h12M${ax} ${FLOOR - vh}v${vh}`);
    const at = $('text', dims.a); at.setAttribute('x', ax + 8); at.setAttribute('y', FLOOR - vh / 2); at.textContent = `${Math.round(st.vh).toLocaleString('es-AR')}`;
  };
  const go = (i, instant) => {
    if (!rows.length) return;
    i = Math.max(0, Math.min(rows.length - 1, i));
    const r = rows[i];
    const [hw, hh] = pair(r.dataset.h), [mw, mh] = pair(r.dataset.m), [vw, vh] = pair(r.dataset.v);
    const to = { hw, hh, mw, mh, vw, vh, lv: +r.dataset.leaves };
    rows.forEach((x, j) => x.classList.toggle('is-on', j === i));
    if (range) range.value = rows.length - 1 - i;
    if (read) read.textContent = `${fmt(vw, vh)} ${unit}`;
    if (i === cur && !instant) return;
    cur = i;
    gsap.killTweensOf(st);
    if (instant || M.reduce) { Object.assign(st, to); draw(); }
    else gsap.to(st, { ...to, duration: 0.75, ease: 'power3.inOut', onUpdate: draw });
  };
  // escala de la pestaña: la medida más grande de la familia ocupa el dibujo entero
  const usePanel = (p) => {
    panel = p;
    // de la más ancha a la más angosta, sea cual sea el orden de la tabla (en exterior van primero las de una hoja)
    rows = $$('.pd-med__row', p).sort((a, b) => pair(b.dataset.v)[0] - pair(a.dataset.v)[0]);
    unit = p.id === 'med-ext' ? 'mm' : 'cm';
    const vs = rows.map((r) => pair(r.dataset.v));
    scale = Math.min(MAXW / Math.max(...vs.map((v) => v[0])), MAXH / Math.max(...vs.map((v) => v[1])));
    if (range) { range.max = rows.length - 1; }
    if (readK) readK.textContent = 'Vano a dejar en obra';
    cur = -1;
  };
  const show = (t, focus) => {
    tabs.forEach((b) => {
      const on = b === t;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      const p = document.getElementById(b.getAttribute('aria-controls'));
      p.hidden = !on;
      if (on) {
        usePanel(p);
        go(0);
        if (!M.reduce) gsap.fromTo($$('.pd-med__lead, tr, .pd-med__specs > div', p), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.025, ease: M.EASE_OUT });
      }
    });
    if (focus) t.focus();
    ScrollTrigger.refresh();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { manual = true; show(t); });
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); manual = true; show(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  // tocar una fila (o elegirla con el teclado) la muestra a escala
  $$('.pd-med__row', sec).forEach((r) => {
    const pick = () => { manual = true; go(rows.indexOf(r)); };
    r.addEventListener('click', pick);
    r.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); const dom = $$('.pd-med__row', r.closest('.pd-med__panel')); const n = dom[dom.indexOf(r) + d]; if (n) { n.focus(); manual = true; go(rows.indexOf(n)); } }
    });
    if (M.finePointer) r.addEventListener('mouseenter', () => { if (manual) go(rows.indexOf(r)); });
  });
  // el control deslizante va de la más angosta (izquierda) a la más ancha (derecha)
  if (range) range.addEventListener('input', () => { manual = true; go(rows.length - 1 - +range.value); });
  usePanel($('.pd-med__panel:not([hidden])', sec));
  go(rows.length - 1, true);
  if (M.reduce) return;
  // con el scroll, mientras nadie la tocó, la puerta crece medida por medida
  ScrollTrigger.create({
    trigger: '.pd-med__grid', start: 'top 70%', end: 'bottom 75%',
    onUpdate: (s) => { if (!manual) go(Math.round((1 - s.progress) * (rows.length - 1))); },
  });
  gsap.from($$('.pd-med__tabs, .pd-med__fig, .pd-med__panel:not([hidden]) .pd-med__lead, .pd-med__panel:not([hidden]) tr', sec), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.04, ease: M.EASE_OUT, scrollTrigger: { trigger: '.pd-med__grid', start: 'top 80%' } });
}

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
  gsap.set('.pd-hero__title', { overflow: 'hidden', paddingBottom: '.22em', marginBottom: '-.22em' });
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
    .to(copy, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.6);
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


// Maretich · Landing de línea (a medida) — GSAP + ScrollTrigger + ScrollSmoother + SplitText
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
const goTo = (t) => (smoother ? smoother.scrollTo(t, true, 'top 90px') : t.scrollIntoView({ behavior: 'smooth' }));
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
  // los catálogos completos de cada categoría son el próximo paso: por ahora no navegan
  $$('[data-catalog]').forEach((a) => a.addEventListener('click', (e) => { if (a.getAttribute('href') === '#') e.preventDefault(); }));
}

// ---------- Encabezado ----------
function initHero() {
  if (reduce) return;
  if (document.body.classList.contains('has-intro')) {
    gsap.from(['.lm-hero__lead', '.lm-index li'], { autoAlpha: 0, y: 16, duration: 1.1, stagger: 0.06, ease: EASE_OUT, scrollTrigger: { trigger: '.lm-hero', start: 'top 70%' } });
    return;
  }
  if (!$('.lm-hero__title')) return;
  const title = new SplitText('.lm-hero__title', { type: 'lines', mask: 'lines' });
  const tl = gsap.timeline({ delay: 0.15 });
  tl.from(title.lines, { yPercent: 140, duration: 1.4, ease: 'casa' })
    .from('.lm-hero__crumb', { autoAlpha: 0, y: 10, duration: 1, ease: EASE_OUT }, 0.3)
    .from(['.lm-hero__lead', '.lm-index li'], { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.06, ease: EASE_OUT }, 0.6);
}

// ---------- Filas: entrada, deriva horizontal con el scroll, arrastre y cursor ----------
function initCats() {
  $$('.cat').forEach((cat) => {
    const track = $('.cat__track', cat);
    const imgs = $$('.cat__img', cat);
    if (!reduce) {
      const t = new SplitText($('.cat__title a', cat), { type: 'lines', mask: 'lines' });
      gsap.timeline({ scrollTrigger: { trigger: cat, start: 'top 82%' } })
        .from(t.lines, { yPercent: 140, duration: 1.3, ease: EASE_OUT })
        .from([$('.cat__n', cat), $('.cat__desc', cat), $('.cat__link', cat)], { autoAlpha: 0, y: 14, duration: 1, stagger: 0.06, ease: EASE_OUT }, 0.1)
        .fromTo(imgs, { clipPath: 'inset(100% 0% 0% 0%)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.3, stagger: 0.07, ease: 'casa', clearProps: 'clipPath' }, 0.15);
      // la tira entra desde la derecha mientras la fila cruza la pantalla
      gsap.fromTo(track, { x: () => window.innerWidth * 0.12 }, { x: 0, ease: 'none', scrollTrigger: { trigger: cat, start: 'top bottom', end: 'center center', scrub: 0.8, invalidateOnRefresh: true } });
    }
    initDrag($('.cat__strip', cat));
  });
}

function initDrag(strip) {
  let down = false, moved = false, startX = 0, startL = 0, lastX = 0, lastT = 0, vel = 0;
  const glide = () => {
    if (Math.abs(vel) < 0.05) { gsap.ticker.remove(glide); return; }
    strip.scrollLeft -= vel * 16;
    vel *= 0.92;
  };
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = lastX = e.clientX; startL = strip.scrollLeft; lastT = performance.now(); vel = 0;
    gsap.ticker.remove(glide);
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) { moved = true; strip.classList.add('is-dragging'); }
    if (!moved) return;
    strip.scrollLeft = startL - dx;
    const now = performance.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX; lastT = now;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      gsap.ticker.add(glide);
      // el clic que cierra el arrastre no tiene que abrir la foto
      strip.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true });
      setTimeout(() => strip.classList.remove('is-dragging'), 0);
    }
  });
  strip.addEventListener('dragstart', (e) => e.preventDefault());
}

function initCursor() {
  const c = $('.drag-cursor');
  if (!c || !finePointer) return;
  // solo aparece sobre las fotos que se pueden arrastrar (no en toda la tira ni en el resto de la página)
  const SEL = '.cat__img, .feat:not(.is-open) .feat__media, [data-drag-cursor]';
  const xTo = gsap.quickTo(c, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3' });
  let px = -999, py = -999, shown = false, pressed = false;
  const check = () => {
    const el = px < 0 ? null : document.elementFromPoint(px, py);
    const hit = el && el.closest(SEL);
    // y solo si la tira de verdad tiene más contenido que el que entra en pantalla
    const strip = hit && hit.closest('[data-drag], .feat-strip, .cat__strip');
    const on = !!(hit && (!strip || strip.scrollWidth > strip.clientWidth + 4));
    if (on !== shown) { shown = on; gsap.to(c, { scale: on ? (pressed ? 0.82 : 1) : 0, duration: on ? 0.5 : 0.35, ease: EASE_OUT, overwrite: 'auto' }); }
  };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (px < 0) gsap.set(c, { x: e.clientX, y: e.clientY });
    px = e.clientX; py = e.clientY; xTo(px); yTo(py); check();
  });
  document.addEventListener('pointerleave', () => { px = -999; check(); });
  window.addEventListener('pointerdown', () => { pressed = true; if (shown) gsap.to(c, { scale: 0.82, duration: 0.3, ease: EASE_OUT }); });
  window.addEventListener('pointerup', () => { pressed = false; if (shown) gsap.to(c, { scale: 1, duration: 0.4, ease: EASE_OUT }); });
  // al scrollear, el contenido se mueve bajo el cursor quieto: hay que volver a mirar qué hay debajo
  ScrollTrigger.addEventListener('scrollEnd', check);
  gsap.ticker.add(() => { if (px >= 0) check(); });
}

// ---------- Catálogo de una categoría: entrada, destacadas, grilla y cambio de color ----------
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
    // el recorte se agranda hacia afuera para no comerse los trazos que bajan de la línea (la j de Herrajes, la g, la p)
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

function initFeatured() {
  // las posiciones de los disparadores se recalculan cuando terminó de cambiar el tamaño de la tarjeta
  let dc = null;
  const later = () => { if (dc) dc.kill(); dc = gsap.delayedCall(1.05, () => ScrollTrigger.refresh()); };
  $$('.feat').forEach((card) => {
    const strip = card.closest('.feat-strip');
    const media = $('.feat__media', card);
    const fd = $('.fd', card);
    const main = $('.fd__main', fd);
    const count = $('.fd__count b', fd);
    const thumbs = $$('.fd__thumb', fd);
    const show = (i) => {
      thumbs.forEach((t, j) => t.classList.toggle('is-on', j === i));
      count.textContent = i + 1;
      const src = $('img', thumbs[i]).getAttribute('src');
      gsap.to(main, { autoAlpha: 0, duration: 0.25, onComplete: () => { main.src = src; gsap.to(main, { autoAlpha: 1, duration: 0.5 }); } });
    };
    thumbs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    main.addEventListener('click', () => show((thumbs.findIndex((t) => t.classList.contains('is-on')) + 1) % thumbs.length));
    const DUR = 1.15, EASE = 'power3.inOut';
    const items = () => [$('.fd__stage', fd), ...$$('.fd__info > *', fd)];
    const close = (instant) => {
      if (!card.classList.contains('is-open')) return;
      const w1 = card.offsetWidth, h1 = card.offsetHeight;
      card.classList.remove('is-open'); fd.setAttribute('aria-hidden', 'true'); media.setAttribute('aria-expanded', 'false');
      if (instant === true) { gsap.set(card, { clearProps: 'width,height' }); return; }
      const w0 = card.offsetWidth, h0 = card.offsetHeight;
      gsap.fromTo(card, { width: w1, height: h1 }, { width: w0, height: h0, duration: 0.9, ease: EASE, clearProps: 'width,height', onComplete: later });
      gsap.from([media, $('.feat__name', card), $('.feat__txt', card), $('.feat__cta', card)], { autoAlpha: 0, duration: 0.6, delay: 0.3, ease: 'power2.out' });
    };
    const open = () => {
      // si había otra abierta, se cierra al instante para que las medidas sean las finales
      $$('.feat.is-open').forEach((o) => o !== card && o._close && o._close(true));
      gsap.killTweensOf([card, strip]);
      const w0 = card.offsetWidth, h0 = card.offsetHeight;
      card.classList.add('is-open'); fd.setAttribute('aria-hidden', 'false'); media.setAttribute('aria-expanded', 'true');
      const w1 = card.offsetWidth, h1 = card.offsetHeight;
      // destino horizontal: la tarjeta abierta queda centrada en la tira
      const maxL = strip.scrollWidth - strip.clientWidth;
      const left = Math.max(0, Math.min(maxL, card.offsetLeft + w1 / 2 - strip.clientWidth / 2));
      gsap.fromTo(card, { width: w0, height: h0 }, { width: w1, height: h1, duration: DUR, ease: EASE, clearProps: 'width,height', onComplete: later });
      gsap.to(strip, { scrollLeft: left, duration: DUR, ease: EASE });
      gsap.fromTo(items(), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05, ease: 'power3.out', delay: 0.35 });
      // destino vertical: la tarjeta queda al medio de la pantalla
      if (smoother) {
        const top = smoother.offset(card, 'top top') - Math.max(70, (window.innerHeight - h1) / 2);
        gsap.to(smoother, { scrollTop: Math.max(0, top), duration: DUR, ease: EASE });
      }
    };
    card._close = close;
    media.addEventListener('click', open);
    $('.fd__close', fd).addEventListener('click', () => close());
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.feat.is-open .fd__close').forEach((b) => b.click()); });
}

// cambia el color de todas las puertas de la materialidad. Cada puerta trae un mapa (assets/img/int/map) que dice
// qué parte es material (laca o madera) y cuánta sombra tiene cada punto: vidrios, herrajes y cerraduras no cambian.
// Las maderas usan una plancha del tamaño de una puerta (85 x 210 cm) con hojas de chapa o tablas y veta en escala real.
// Laca: las terminaciones oscuras llevan brillo satinado y las buñas se marcan con luz y sombra, como en la puerta real.
// Madera: se usa solo el relieve de la puerta (molduras y buñas), no la veta de la foto original, para que no se mezcle.
// data-grain="h" en la imagen pone la veta horizontal (las hojas de chapa corren a lo ancho).
function initTint() {
  const cache = new WeakMap();
  const sheets = {};
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const ctx2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const pixels = (img, w, h) => { const [, x] = ctx2d(w, h); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  // desenfoque de caja separable (3 pasadas ≈ gaussiano) sobre un Float32Array
  const blur = (a, w, h, r) => {
    const t = new Float32Array(a.length); let s = a.slice();
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < h; y++) { let acc = 0; const o = y * w; for (let x = -r; x <= r; x++) acc += s[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[o + x] = acc / (2 * r + 1); acc += s[o + Math.min(w - 1, x + r + 1)] - s[o + Math.max(0, x - r)]; } }
      for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { s[y * w + x] = acc / (2 * r + 1); acc += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    }
    return s;
  };
  const prep = async (img) => {
    if (cache.has(img)) return cache.get(img);
    if (!img.complete || !img.naturalWidth) await new Promise((r) => img.addEventListener('load', r, { once: true }));
    const w = img.naturalWidth, h = img.naturalHeight;
    const map = await loadImg(img.getAttribute('src').replace('/int/', '/int/map/') + '?v=2');
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    img.parentNode.appendChild(out);
    const src = pixels(img, w, h), mp = pixels(map, w, h);
    const n = w * h, sh = new Float32Array(n), m = new Float32Array(n);
    for (let i = 0; i < n; i++) { sh[i] = mp[i * 4] / 127.5; m[i] = mp[i * 4 + 1] / 255; }
    // relieve para madera: se normaliza por la mediana y se descarta la veta fina de la foto
    const hist = []; for (let i = 0; i < n; i += 7) if (m[i] > 0.5) hist.push(sh[i]);
    hist.sort((a, b) => a - b); const med = hist.length ? hist[hist.length >> 1] : 1;
    const sn = new Float32Array(n); for (let i = 0; i < n; i++) sn[i] = sh[i] / med;
    const low = blur(sn, w, h, 7);
    const wood = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const dv = sn[i] - low[i], dz = Math.sign(dv) * Math.max(Math.abs(dv) - 0.06, 0) * 1.3;
      wood[i] = 1 + Math.min(0.08, Math.max(-0.12, low[i] - 1)) + dz;
    }
    const d = { w, h, src, sh, m, wood, out, grain: img.dataset.grain };
    cache.set(img, d);
    return d;
  };
  const sheet = async (url, w, h, horiz) => {
    const key = url + w + 'x' + h + (horiz ? 'h' : '');
    if (!sheets[key]) sheets[key] = loadImg(url).then((t) => {
      if (!horiz) return pixels(t, w, h);
      // veta horizontal: la plancha (85 x 210 cm) se gira y se arma en tres franjas de 85 cm de alto
      const [, x] = ctx2d(w, h); const band = h * 85 / 210, tw = t.naturalWidth, th = t.naturalHeight;
      const sx = band / tw, sy = w / (th * 85 / 210);
      for (let k = 0; k * band < h; k++) {
        x.save(); x.beginPath(); x.rect(0, k * band, w, band + 1); x.clip();
        const off = (k * th * 0.38) % (th - th * 85 / 210);
        x.setTransform(0, sx, sy, 0, -sy * off, k * band); x.drawImage(t, 0, 0); x.restore();
      }
      return x.getImageData(0, 0, w, h).data;
    });
    return sheets[key];
  };
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const paint = async (img, opt) => {
    const { w, h, src, sh, m, wood, out, grain } = await prep(img);
    const tex = opt.tex ? await sheet(opt.tex, w, h, grain === 'h') : null;
    const col = opt.color ? hex(opt.color) : null;
    let lum;
    if (col) lum = (0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2]) / 255;
    else { let s = 0, n = 0; for (let i = 0; i < tex.length; i += 64) { s += 0.299 * tex[i] + 0.587 * tex[i + 1] + 0.114 * tex[i + 2]; n++; } lum = s / n / 255; }
    const dark = 1 - lum;
    const x = out.getContext('2d');
    const o = x.createImageData(w, h); const od = o.data;
    const gC = 1.1 + 1.6 * dark, K = 95 * Math.pow(dark, 1.2), sC = Math.pow(dark, 1.5);
    const gW = 0.9 + 0.8 * dark, sW = 0.5 + 0.5 * dark;
    for (let y = 0, i = 0; y < h; y++) {
      const yn = y / h;
      for (let xx = 0; xx < w; xx++, i++) {
        const p = i * 4, a = src[p + 3]; if (!a) continue;
        const mm = m[i], xn = xx / w;
        const glow = Math.exp(-((xn - 0.32) * (xn - 0.32)) / 0.05);
        let r, g, b;
        if (col) {
          // laca: sombra multiplicada, buñas marcadas y un brillo satinado suave hacia la izquierda
          const s = sh[i], f = Math.max(0.05, 1 + (s - 1) * gC);
          const add = (s - 1) * K + (26 * glow * (0.75 + 0.25 * (1 - yn)) + 8 * (1 - yn)) * sC + (s > 1 ? (s - 1) * 60 : 0);
          r = col[0] * f + add; g = col[1] * f + add; b = col[2] * f + add;
        } else {
          const f = Math.min(1.25, Math.max(0.05, 1 + (wood[i] - 1) * gW));
          const add = (10 * glow + 4 * (1 - yn)) * sW;
          r = tex[p] * f + add; g = tex[p + 1] * f + add; b = tex[p + 2] * f + add;
        }
        od[p] = src[p] * (1 - mm) + r * mm;
        od[p + 1] = src[p + 1] * (1 - mm) + g * mm;
        od[p + 2] = src[p + 2] * (1 - mm) + b * mm;
        od[p + 3] = a;
      }
    }
    x.putImageData(o, 0, 0);
    img.parentNode.classList.add('is-tinted');
  };
  $$('.mat').forEach((mat) => {
    const btns = $$('.sw__btn', mat);
    const imgs = $$('.door__img img', mat);
    btns.forEach((btn) => btn.addEventListener('click', async () => {
      const on = btn.getAttribute('aria-pressed') === 'true';
      btns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (on) { imgs.forEach((i) => i.parentNode.classList.remove('is-tinted')); return; }
      btn.setAttribute('aria-pressed', 'true');
      const opt = { color: btn.dataset.color, tex: btn.dataset.tex };
      for (let k = 0; k < imgs.length; k += 6) {
        if (btn.getAttribute('aria-pressed') !== 'true') return;
        await Promise.all(imgs.slice(k, k + 6).map((i) => paint(i, opt)));
        await new Promise((r) => requestAnimationFrame(r));
      }
    }));
  });
}

// "Ver los N modelos" y panel de terminaciones que acompaña el scroll al costado de la grilla
function initModelsGrid() {
  const wide = window.matchMedia('(min-width: 1101px)');
  $$('.mat__grid').forEach((grid) => {
    const doors = $('.doors', grid);
    const panel = $('.fin__panel', grid);
    const more = $('.doors__more', grid);
    if (more) more.addEventListener('click', () => {
      const all = doors.classList.toggle('is-all');
      more.setAttribute('aria-expanded', all);
      $('.doors__more-t', more).textContent = all ? 'Ver menos' : `Ver los ${doors.children.length} modelos`;
      if (all) gsap.fromTo($$('.door:nth-child(n+11)', doors), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.025, ease: EASE_OUT, clearProps: 'transform' });
      else if (smoother) smoother.scrollTo(grid, true, 'top 100px');
      ScrollTrigger.refresh();
    });
    // el panel queda fijo mientras se recorre la grilla (solo en pantallas anchas, con la grilla más alta que el panel)
    if (wide.matches) ScrollTrigger.create({
      trigger: grid, start: 'top 100px', end: () => '+=' + Math.max(0, grid.offsetHeight - panel.offsetHeight),
      pin: panel, pinSpacing: false, invalidateOnRefresh: true,
    });
  });
}

function initCatalog() {
  const mats = $$('.mat');
  if (!mats.length) return;
  $$('[data-drag]').forEach(initDrag);
  initFeatured();
  initTint();
  initModelsGrid();
  if (reduce) return;
  mats.forEach((m) => {
    const t = new SplitText($('.mat__title', m), { type: 'lines', mask: 'lines' });
    gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 82%' } })
      .from(t.lines, { yPercent: 140, duration: 1.3, ease: EASE_OUT })
      .from([$('.mat__n', m), $('.mat__desc', m), $('.mat__count', m)], { autoAlpha: 0, y: 14, duration: 1, stagger: 0.06, ease: EASE_OUT }, 0.1);
    const feats = $$('.feat', m);
    gsap.fromTo($$('.feat__media', m), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, stagger: 0.08, ease: 'casa', clearProps: 'clipPath', scrollTrigger: { trigger: $('.feat-strip', m), start: 'top 85%' } });
    gsap.from(feats.map((f) => [$('.feat__name', f), $('.feat__txt', f), $('.feat__cta', f)]).flat(), { autoAlpha: 0, y: 14, duration: 1, stagger: 0.03, ease: EASE_OUT, scrollTrigger: { trigger: $('.feat-strip', m), start: 'top 75%' } });
  });
  // la grilla entra de a filas a medida que aparece
  gsap.set('.door', { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch('.door', { start: 'top 92%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05, ease: EASE_OUT, clearProps: 'transform' }) });
  gsap.set('.sw', { autoAlpha: 0, y: 20 });
  ScrollTrigger.batch('.sw', { start: 'top 94%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.035, ease: EASE_OUT, clearProps: 'transform' }) });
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
  initHero();
  initCats();
  initIntro();
  initCatalog();
  initCursor();
  initTexts();
  initFooter();
  initNav();
  // las páginas que suman módulos propios (pre-diseñada, tu obra) los arman acá, antes del último refresh
  window.MARETICH = { smoother, goTo, initDrag, EASE_OUT, reduce, finePointer };
  document.dispatchEvent(new CustomEvent('linea:ready'));
  ScrollTrigger.refresh();
  // si se llega con #interior, #exterior, etc., ir directo a esa fila
  const t = location.hash && document.querySelector(location.hash);
  if (t) requestAnimationFrame(() => goTo(t));
})();
})();
