// Maretich · Submenús del navbar (Catálogo y Tu obra): se abren con un clic y se cierran al tocar afuera o con Escape.
// En computadora también se abren al pasar el mouse (eso lo resuelve el CSS).
(function () {
  const groups = [...document.querySelectorAll('.nav__group')];
  if (!groups.length) return;
  const close = (except) => groups.forEach((g) => {
    if (g === except) return;
    g.classList.remove('is-drop');
    const b = g.querySelector('.nav__drop');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
  groups.forEach((g) => {
    const b = g.querySelector('.nav__drop');
    if (!b) return;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !g.classList.contains('is-drop');
      close(g);
      g.classList.toggle('is-drop', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__group')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
