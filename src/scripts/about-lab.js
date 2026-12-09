// ABOUT LAB — behaviour for the experimental About options (lab branch only).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('.al');
  if (!sec) return;

  // Count-up numbers (data-to) once visible.
  const countUp = () =>
    $$('.al-count', sec).forEach((el) => {
      const to = Number(el.dataset.to);
      if (reduce) return (el.textContent = String(to));
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 1400);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

  // Odometer reels roll to their digit.
  // Each reel is as wide as its own final digit (a "1" is narrower than a "0").
  $$('.al6-roll', sec).forEach((r) => {
    const probe = document.createElement('span');
    probe.textContent = r.dataset.d;
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    r.parentNode.appendChild(probe);
    r.style.width = `${probe.getBoundingClientRect().width}px`;
    probe.remove();
  });
  const roll = () => $$('.al6-roll', sec).forEach((r, i) => {
    const reel = $('.al6-reel', r);
    reel.style.transitionDelay = `${i * 120}ms`;
    reel.style.transform = `translateY(-${Number(r.dataset.d)}em)`;
  });

  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        sec.classList.add('in');
        countUp();
        roll();
        io.disconnect();
      }),
    { threshold: 0.2 },
  );
  io.observe(sec);

  // Statement: words light up with scroll progress through the section.
  const words = $$('.al3-w', sec);
  if (words.length) {
    const update = () => {
      const r = $('.al3-text', sec).getBoundingClientRect();
      const vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = reduce ? words.length : Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  // Orbit: chips follow the mouse by depth.
  const stage = $('.al5-stage', sec);
  if (stage && !reduce)
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
})();
