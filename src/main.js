/* ============================================================
   Do Grão à Xícara — progressive enhancement
   1. Pausa loops decorativos fora da viewport (IO)
   2. Fallback de scroll para browsers sem CSS scroll-driven
      animations: IO + requestAnimationFrame escrevem --p
   ============================================================ */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SUPPORTS_SDA =
  typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

/* ---------- Loops decorativos: rodam só quando visíveis ---------- */
const chapters = document.querySelectorAll('.ch');
const visibilityIO = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-off', !entry.isIntersecting);
    }
  },
  { rootMargin: '20% 0px' }
);
chapters.forEach((chapter) => {
  chapter.classList.add('is-off');
  visibilityIO.observe(chapter);
});

/* ---------- Fallback: driver de --p via scroll + rAF ---------- */
if (!SUPPORTS_SDA && !REDUCED) {
  document.documentElement.classList.add('no-sda');

  const scenes = [...document.querySelectorAll('[data-scene]')];
  const active = new Set();
  let rafId = 0;

  const setRoast = (value) =>
    document.body.style.setProperty('--roast', value);

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight;
    const doc = document.documentElement;
    const total = doc.scrollHeight - vh;
    doc.style.setProperty(
      '--page-p',
      total > 0 ? Math.min(1, window.scrollY / total).toFixed(4) : '1'
    );

    for (const scene of active) {
      const rect = scene.getBoundingClientRect();
      const span = scene.offsetHeight - vh;
      let p = span > 0 ? -rect.top / span : rect.top <= 0 ? 1 : 0;
      p = Math.min(1, Math.max(0, p));
      const value = p.toFixed(4);
      scene.style.setProperty('--p', value);
      if (scene.id === 'torra') setRoast(value);
    }
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  // Só calcula progresso das cenas próximas da viewport
  const sceneIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          active.add(entry.target);
        } else {
          active.delete(entry.target);
          // fixa no estado inicial ou final ao sair da área de cálculo
          const settled = entry.boundingClientRect.top < 0 ? '1' : '0';
          entry.target.style.setProperty('--p', settled);
          if (entry.target.id === 'torra') setRoast(settled);
        }
      }
      schedule();
    },
    { rootMargin: '15% 0px' }
  );

  scenes.forEach((scene) => {
    scene.style.setProperty('--p', '0');
    sceneIO.observe(scene);
  });

  // Entradas do capítulo final (substitui animation-range: entry)
  const revealIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.25 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();
}
