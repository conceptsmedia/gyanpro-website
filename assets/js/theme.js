// GyanPro theme interactions: hero slideshow, count-up numbers, scroll reveal.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero slideshow
  // With data-cms, cms.js first adds admin announcement slides, then calls window.gpHeroStart().
  const hero = document.querySelector('.hero-slides');
  const startHero = () => {
    if (!hero || hero.dataset.started) return;
    hero.dataset.started = '1';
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
  };
  if (hero && 'cms' in hero.dataset) { window.gpHeroStart = startHero; setTimeout(startHero, 3000); } else startHero();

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

// Liveliness layer: scroll progress, tilt cards, back-to-top rocket, confetti
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = document.getElementById('progress');
  const top = document.getElementById('totop');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement, max = h.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      if (top) top.classList.toggle('show', scrollY > 900);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (top) top.onclick = () => {
    if (!reduce) { top.classList.add('launch'); setTimeout(() => top.classList.remove('launch'), 900); }
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.paths>a,.iconcards>div,.hb-grid>a,.steps>div,.postgrid a,.statgrid>div,[data-tilt]').forEach(card => {
      card.classList.add('tilt');
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      const shine = document.createElement('span'); shine.className = 'shine'; card.append(shine);
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
        card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  window.gpConfetti = (n = 90) => {
    if (reduce) return;
    const colors = ['#f15a3f', '#ffc83d', '#1fbf9f', '#2fb4e9', '#7b5cd6', '#2b3990'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2.2 + Math.random() * 2 + 's'; c.style.animationDelay = Math.random() * .6 + 's';
      c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
      document.body.append(c); setTimeout(() => c.remove(), 5000);
    }
  };
  if (document.querySelector('.thanks-burst')) setTimeout(() => window.gpConfetti(), 300);
})();

// In-site video player: YouTube links open in a lightbox instead of leaving the site
(() => {
  const idOf = href => {
    try {
      const u = new URL(href, location.href);
      if (/youtu\.be$/.test(u.hostname)) return { id: u.pathname.slice(1), t: u.searchParams.get('t') };
      if (/youtube\.com$/.test(u.hostname.replace(/^www\.|^m\./, ''))) {
        if (u.pathname === '/watch') return { id: u.searchParams.get('v'), t: u.searchParams.get('t') };
        const m = u.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/); if (m) return { id: m[1], t: u.searchParams.get('t') };
      }
    } catch (e) {}
    return null;
  };
  let dlg;
  const open = v => {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'vplayer';
      dlg.innerHTML = '<button type="button" aria-label="Close video">×</button><iframe title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      document.body.appendChild(dlg);
      const close = () => { dlg.querySelector('iframe').src = 'about:blank'; dlg.close(); };
      dlg.querySelector('button').addEventListener('click', close);
      dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
      dlg.addEventListener('cancel', () => { dlg.querySelector('iframe').src = 'about:blank'; });
    }
    const start = v.t ? '&start=' + parseInt(v.t, 10) : '';
    dlg.querySelector('iframe').src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '?autoplay=1&rel=0&playsinline=1' + start;
    dlg.showModal();
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const v = idOf(a.getAttribute('href'));
    if (v && v.id && typeof HTMLDialogElement === 'function') { e.preventDefault(); open(v); }
  });
})();
