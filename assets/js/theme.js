// GyanPro theme interactions: hero slideshow, count-up numbers, scroll reveal.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero slideshow
  const hero = document.querySelector('.hero-slides');
  if (hero) {
    const slides = [...hero.querySelectorAll('.slide')], dots = [...hero.querySelectorAll('.dots button')];
    let i = 0, timer = null, paused = reduce;
    const show = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k !== i); s.querySelectorAll('a,button').forEach(el => el.tabIndex = k === i ? 0 : -1); });
      dots.forEach((d, k) => d.setAttribute('aria-selected', k === i));
      hero.dataset.theme = slides[i].dataset.theme;
      slides[i].querySelectorAll('img[loading=lazy]').forEach(img => img.loading = 'eager');
    };
    const play = () => { clearInterval(timer); if (!paused) timer = setInterval(() => show(i + 1), 6500); };
    hero.querySelector('.next').onclick = () => { show(i + 1); play(); };
    hero.querySelector('.prev').onclick = () => { show(i - 1); play(); };
    dots.forEach((d, k) => d.onclick = () => { show(k); play(); });
    const pause = hero.querySelector('.pause');
    const setPause = p => { paused = p; pause.textContent = p ? '▶' : '❚❚'; pause.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow'); play(); };
    pause.onclick = () => setPause(!paused);
    hero.addEventListener('mouseenter', () => clearInterval(timer));
    hero.addEventListener('mouseleave', play);
    hero.addEventListener('focusin', () => clearInterval(timer));
    let x0 = null;
    hero.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
    hero.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    show(0); setPause(reduce);
  }

  // Count-up numbers: <b data-count="1450" data-suffix="+" data-decimals="0">
  const fmt = (v, d) => v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const countUp = el => {
    const end = +el.dataset.count, d = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
    if (reduce) return;
    const t0 = performance.now(), dur = 1600;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = pre + fmt(end * e, d) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  // Scroll reveal for main sections and common blocks
  const targets = document.querySelectorAll('main section:not(.hero-slides), main .piece, main .steps>div, main .iconcards>div, main .statgrid>div, main .paths>a, main .shelf>a, main .note, main .matrix, main .reach .wrap>div');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; el.classList.add('in'); io.unobserve(el);
      el.querySelectorAll?.('[data-count]').forEach(countUp);
      if (el.matches('[data-count]')) countUp(el);
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((el, k) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); el.style.transitionDelay = (k % 4) * 60 + 'ms'; } io.observe(el); });
    document.querySelectorAll('[data-count]').forEach(el => { if (!el.closest('.reveal')) io.observe(el); });
  }
})();
