// Homepage content from the GyanPro admin (A2 hosting build only).
// The A2 build marks <html data-cms-api>; elsewhere (GitHub Pages, Netlify) the static content stays as it is.
(() => {
  const hero = document.querySelector('.hero-slides');
  const start = () => window.gpHeroStart && window.gpHeroStart();
  const api = document.documentElement.dataset.cmsApi;
  if (!api || !window.fetch) return start();
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 2500);
  fetch(api + '?feed=home', { signal: ctrl.signal, credentials: 'omit' })
    .then(r => (r.ok ? r.json() : null))
    .then(d => {
      if (!d || !d.ok) return;
      if (hero && d.slides && d.slides.length) {
        const dots = hero.querySelector('.dots');
        const ctl = hero.querySelector('.slide-ctrl');
        const labels = new Map([...hero.querySelectorAll('.slide')].map((s, k) => [s, (dots.children[k] && dots.children[k].getAttribute('aria-label')) || `Slide ${k + 1}`]));
        if (d.hideDefaultSlides) {
          // keep the page's <h1> for search engines and screen readers
          const h1 = hero.querySelector('h1');
          if (h1) { const k = document.createElement('h1'); k.className = 'visually-hidden'; k.textContent = h1.textContent; hero.prepend(k); }
          labels.forEach((_, s) => s.remove()); labels.clear();
        }
        const first = hero.querySelector('.slide') || ctl;
        d.slides.forEach(s => {
          const tmp = document.createElement('div'); tmp.innerHTML = s.html;
          const el = tmp.firstElementChild;
          hero.insertBefore(el, s.position === 'last' ? ctl : first);
          labels.set(el, s.label + ' slide');
        });
        const all = [...hero.querySelectorAll('.slide')];
        dots.innerHTML = '';
        all.forEach((s, k) => {
          s.classList.toggle('is-active', k === 0); s.setAttribute('aria-label', `${k + 1} of ${all.length}`);
          const b = document.createElement('button'); b.setAttribute('aria-label', labels.get(s)); b.setAttribute('aria-selected', k === 0); dots.append(b);
        });
        const img = all[0].querySelector('img'); if (img) img.loading = 'eager';
      }
      const grid = document.querySelector('.homeblog .hb-grid');
      if (grid && d.posts) grid.innerHTML = d.posts;
      const notes = document.querySelector('.fieldnews > div + div');
      if (notes && d.cases) notes.innerHTML = d.cases;
    })
    .catch(() => {})
    .finally(() => { clearTimeout(t); start(); });
})();
