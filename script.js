(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  /* ── Scroll reveal (staggered per group) ── */
  document.querySelectorAll('.section-label, .section-title, .contact-inner > *')
    .forEach(el => el.classList.add('reveal'));

  const groups = new Map();
  document.querySelectorAll('.reveal').forEach(el => {
    const n = groups.get(el.parentElement) || 0;
    el.style.setProperty('--d', Math.min(n, 5) * 90 + 'ms');
    groups.set(el.parentElement, n + 1);
    el.querySelectorAll('.skill-tag').forEach((t, i) => t.style.setProperty('--t', i));
  });

  const settle = el => setTimeout(() => {
    // once the entrance is done, drop the reveal state so hover effects run without delay
    el.classList.remove('reveal', 'visible');
    el.style.removeProperty('--d');
  }, 2200);

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
      settle(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* timeline line draws itself in */
  const timeline = document.querySelector('.timeline');
  if (timeline) {
    const tlObserver = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { timeline.classList.add('drawn'); tlObserver.disconnect(); }
    }, { threshold: 0.05 });
    tlObserver.observe(timeline);
  }

  /* ── Nav: compact on scroll, scroll progress ── */
  const nav = document.querySelector('nav');
  const bar = document.querySelector('.scroll-progress');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(scrollY / max, 1) : 0);
      nav.classList.toggle('scrolled', scrollY > 24);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Nav: highlight the section in view ── */
  const links = [...document.querySelectorAll('.nav-links a')];
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.removeAttribute('aria-current'));
      const a = byId.get(entry.target.id);
      if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* ── Mobile menu ── */
  const toggle = document.querySelector('.nav-toggle');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ── Certifications: show all / fewer ── */
  const certBtn = document.getElementById('certs-toggle');
  const certMore = document.getElementById('certs-more');
  if (certBtn && certMore) {
    certBtn.addEventListener('click', () => {
      const open = certMore.hasAttribute('hidden');
      certMore.toggleAttribute('hidden', !open);
      certBtn.setAttribute('aria-expanded', String(open));
      certBtn.textContent = open ? 'Show fewer certifications' : 'Show all certifications (+4)';
    });
  }

  /* ── Contact form: opens the visitor's email app with the message filled in ── */
  const form = document.getElementById('contact-form');
  if (form) {
    const note = document.getElementById('cf-note');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = form.elements;
      let ok = true;
      ['name', 'email', 'message'].forEach(k => {
        const bad = !f[k].value.trim() || (k === 'email' && !f[k].checkValidity());
        f[k].setAttribute('aria-invalid', String(bad));
        if (bad) ok = false;
      });
      if (!ok) { note.textContent = 'Please fill in your name, a valid email and a message.'; return; }
      const subject = encodeURIComponent('Portfolio enquiry from ' + f.name.value.trim());
      const body = encodeURIComponent(f.message.value.trim() + '\n\n— ' + f.name.value.trim() + ' (' + f.email.value.trim() + ')');
      location.href = 'mailto:renusaraswat473@gmail.com?subject=' + subject + '&body=' + body;
      note.textContent = 'Opening your email app… if nothing opens, write to renusaraswat473@gmail.com.';
    });
  }

  /* ── Pointer effects (skipped on touch / reduced motion) ── */
  if (!canHover || reduceMotion) return;

  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--hx', (e.clientX - r.left) + 'px');
    hero.style.setProperty('--hy', (e.clientY - r.top) + 'px');
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--px', 0);
    hero.style.setProperty('--py', 0);
  });

  const spotSelector = '.skill-card, .project-card, .edu-card, .cert-item, .contact-link';
  document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest(spotSelector);
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
})();
