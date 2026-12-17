// HERO MOTION LAB — behaviour for the animated hero options (lab/hero-motion branch only).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Auto-play that pauses while the pointer or focus is inside. */
  function player(root, count, show) {
    const ms = Number(root.dataset.auto || 4500);
    let cur = 0, timer = null, hold = false;
    const go = (i) => { cur = (i + count) % count; show(cur); };
    const tick = () => { clearTimeout(timer); if (!reduce && !hold) timer = setTimeout(() => (go(cur + 1), tick()), ms); };
    root.addEventListener('mouseenter', () => ((hold = true), clearTimeout(timer)));
    root.addEventListener('mouseleave', () => ((hold = false), tick()));
    root.addEventListener('focusin', () => ((hold = true), clearTimeout(timer)));
    root.addEventListener('focusout', () => ((hold = false), tick()));
    show(0); tick();
    return { go: (i) => (go(i), tick()) };
  }
  const onlyOne = (els, i) => els.forEach((e, k) => e.classList.toggle('is-on', k === i));

  // 1 — Device: screens cycle, rig tilts with the mouse.
  const h1 = $('.hm1');
  if (h1) {
    const lap = $$('.hm1-screen .hm-slide', h1), ph = $$('.hm1-pscreen .hm-slide', h1);
    const caps = $$('.hm-cap', h1), dots = $$('.hm-dot', h1);
    const p = player(h1, lap.length, (i) => [lap, ph, caps, dots].forEach((g) => onlyOne(g, i)));
    dots.forEach((d) => d.addEventListener('click', () => p.go(Number(d.dataset.i))));
    const rig = $('.hm1-rig', h1);
    if (!reduce) h1.addEventListener('pointermove', (e) => {
      const r = h1.getBoundingClientRect();
      rig.style.setProperty('--rx', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
      rig.style.setProperty('--ry', `${-((e.clientY - r.top) / r.height - 0.5) * 10}deg`);
    });
  }

  // 2 — Orbit: satellites rotate continuously; click one to bring it to the centre.
  const h2 = $('.hm2');
  if (h2) {
    const mains = $$('.hm2-main', h2), sats = $$('.hm2-sat', h2), caps = $$('.hm-cap', h2);
    const p = player(h2, mains.length, (i) => [mains, sats, caps].forEach((g) => onlyOne(g, i)));
    sats.forEach((s) => s.addEventListener('click', () => p.go(Number(s.dataset.i))));
    const ring = $('.hm2-ring', h2);
    let a = 0, last = performance.now(), slow = false;
    h2.addEventListener('mouseenter', () => (slow = true));
    h2.addEventListener('mouseleave', () => (slow = false));
    const spin = (t) => {
      a += (t - last) * (slow ? 0.004 : 0.012); last = t;
      ring.style.setProperty('--a', `${a % 360}deg`);
      requestAnimationFrame(spin);
    };
    if (!reduce) requestAnimationFrame(spin);
  }

  // 3 — Counter: count-up numbers, images cycling in the window.
  const h3 = $('.hm3');
  if (h3) {
    const slides = $$('.hm-slide', h3), caps = $$('.hm-cap', h3);
    player(h3, slides.length, (i) => [slides, caps].forEach((g) => onlyOne(g, i)));
    $$('[data-to]', h3).forEach((el) => {
      const from = Number(el.textContent), to = Number(el.dataset.to), dur = 1800, t0 = performance.now();
      if (reduce) { el.textContent = to; return; }
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // 4 — Bento: big tile wipes to the next project; small tiles lean to the pointer.
  const h4 = $('.hm4');
  if (h4) {
    const slides = $$('.hm4-slide', h4);
    let prev = 0;
    player(h4, slides.length, (i) => {
      slides.forEach((s) => s.classList.remove('was'));
      slides[prev].classList.add('was');
      onlyOne(slides, i);
      prev = i;
    });
    if (!reduce) $$('.hm4-sm', h4).forEach((tile) => {
      tile.addEventListener('pointermove', (e) => {
        const r = tile.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tile.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      });
      tile.addEventListener('pointerleave', () => (tile.style.transform = ''));
    });
  }

  // 6 — Spread: fan-out linked to scroll position inside the tall section.
  const h6 = $('.hm6');
  if (h6) {
    const cards = $$('.hm6-card', h6);
    const upd = () => {
      const r = h6.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const k = reduce ? 1 : Math.max(0, Math.min(1, -r.top / (span * 0.7)));
      const e = 1 - Math.pow(1 - k, 3);
      cards.forEach((c) => c.style.setProperty('--p', e.toFixed(3)));
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  }
})();
