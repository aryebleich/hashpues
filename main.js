(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Nav background on scroll
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });

  // Reveal on scroll, staggered within groups
  const els = document.querySelectorAll('.reveal');
  document.querySelectorAll('.bento, .steps, .trust').forEach((g) => {
    [...g.children].forEach((c, i) => c.style.setProperty('--d', `${i * 0.08}s`));
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('is-in'));
  }

  // Hero device: flatten the tilt as it scrolls into view
  const device = document.querySelector('.device');
  if (device && !reduce) {
    let ticking = false;
    const tilt = () => {
      ticking = false;
      if (window.innerWidth <= 820) { device.style.removeProperty('--tilt'); device.style.removeProperty('--sc'); return; }
      const r = device.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, 1 - (r.top - 80) / (window.innerHeight * 0.7)));
      device.style.setProperty('--tilt', `${(12 * (1 - p)).toFixed(2)}deg`);
      device.style.setProperty('--sc', (0.96 + 0.04 * p).toFixed(3));
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(tilt); } };
    tilt();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
  }

  // Card spotlight following the pointer
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Accessible tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const k = e.key;
      let n = null;
      if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === 'Home') n = tabs[0];
      else if (k === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
})();
