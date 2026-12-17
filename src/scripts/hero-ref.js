// HERO REFERENCE LAB (lab/hero-ref branch only).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const onScroll = (fn) => {
    let raf = 0;
    const ask = () => raf || (raf = requestAnimationFrame(() => ((raf = 0), fn())));
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    ask();
  };
  const clamp = (v) => Math.max(0, Math.min(1, v));

  // 1 — Logotype: logo shrinks on scroll; curved strip drifts; statement words fill with scroll.
  const h1 = $('.hr1');
  if (h1) {
    const track = $('.hr1-track', h1);
    const strip = $('.hr1-strip', h1);
    const cards = $$('.hr1-card', h1);
    const words = $$('.hr-fw', h1);
    let x = 0, boost = 0, lastY = scrollY, hover = false;
    strip.addEventListener('mouseenter', () => (hover = true));
    strip.addEventListener('mouseleave', () => (hover = false));
    const curve = () => {
      const sw = strip.clientWidth;
      const mid = sw / 2;
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        const sr = strip.getBoundingClientRect();
        const d = (r.left - sr.left + r.width / 2 - mid) / mid; // -1 … 1 across the strip
        const ad = Math.min(1.4, Math.abs(d));
        c.style.transform = `translateY(-50%) translateZ(${-ad * ad * 160}px) rotateY(${d * -28}deg)`;
      });
    };
    const loop = () => {
      boost *= 0.93;
      const half = track.scrollWidth / 2;
      x = (x + (hover ? 0.15 : 0.55) + boost) % half;
      track.style.transform = `translate3d(${-x}px,-0%,0)`;
      curve();
      requestAnimationFrame(loop);
    };
    if (reduce) curve(); else requestAnimationFrame(loop);
    addEventListener('scroll', () => { boost = Math.min(14, boost + Math.abs(scrollY - lastY) * 0.08); lastY = scrollY; }, { passive: true });
    onScroll(() => {
      const r = h1.getBoundingClientRect();
      h1.style.setProperty('--lp', clamp(-r.top / 420).toFixed(3));
      const t = $('.hr1-text', h1).getBoundingClientRect();
      const k = reduce ? 1 : clamp((innerHeight * 0.92 - t.top) / (t.height + innerHeight * 0.45));
      const lit = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    });
  }

  // Count-up numbers (Studio)
  $$('.hr-count').forEach((el) => {
    const raw = el.dataset.to;
    const plus = raw.startsWith('+');
    const to = Number(raw.replace('+', ''));
    if (reduce) { el.textContent = raw; return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1600);
        el.textContent = (plus ? '+' : '') + Math.round(to * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 700);
    });
    io.observe(el);
  });

  // 2 — Studio: showreel cycles; "View" cursor follows the pointer.
  const reel = $('.hr2-reel');
  if (reel) {
    const shots = $$('.hr2-shot', reel);
    let i = 0;
    if (!reduce) setInterval(() => { shots[i].classList.remove('is-on'); i = (i + 1) % shots.length; shots[i].classList.add('is-on'); }, Number(reel.dataset.auto || 2600));
    if (fine) reel.addEventListener('pointermove', (e) => {
      const r = reel.getBoundingClientRect();
      reel.style.setProperty('--cx', `${e.clientX - r.left}px`);
      reel.style.setProperty('--cy', `${e.clientY - r.top}px`);
    });
  }

  // 3 — Roller: words roll; matching card swaps; dot field glows around the pointer.
  const h3 = $('.hr3');
  if (h3) {
    const roll = $('.hr3-roll', h3);
    const words = $$('.hr3-w', h3);
    const cards = $$('.hr3-card', h3);
    let cur = 0;
    const show = (n) => {
      cur = (n + words.length) % words.length;
      roll.style.setProperty('--cur', cur);
      words.forEach((w, k) => {
        // wrap neighbours so the list loops without a jump
        let d = k - cur;
        if (d > words.length / 2) d -= words.length;
        if (d < -words.length / 2) d += words.length;
        w.style.setProperty('--n', cur + d);
        w.classList.toggle('is-on', d === 0);
      });
      cards.forEach((c, k) => c.classList.toggle('is-on', k === cur));
    };
    show(0);
    if (!reduce) setInterval(() => show(cur + 1), 2200);

    const cv = $('.hr3-dots', h3);
    const ctx = cv.getContext('2d');
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f28c28';
    let W = 0, H = 0, dpr = 1, mx = -999, my = -999, tx = -999, ty = -999;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = h3.clientWidth; H = h3.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    if (fine) h3.addEventListener('pointermove', (e) => { const r = h3.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    h3.addEventListener('pointerleave', () => { tx = -999; ty = -999; });
    const gap = 14;
    const draw = (t) => {
      if (tx < -900) { const s = t / 1000; tx = W / 2 + Math.cos(s * 0.4) * W * 0.3; ty = H / 2 + Math.sin(s * 0.6) * H * 0.25; mx = mx < -900 ? tx : mx; my = my < -900 ? ty : my; }
      mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
      if (!fine) { tx = -999; }
      ctx.clearRect(0, 0, W, H);
      for (let y = gap / 2; y < H; y += gap) {
        for (let x = gap / 2; x < W; x += gap) {
          const d = Math.hypot(x - mx, y - my);
          const g = Math.max(0, 1 - d / 260);
          const wave = 0.5 + 0.5 * Math.sin(x * 0.02 + y * 0.015 + t / 900);
          const r = 0.9 + g * 2.1;
          ctx.globalAlpha = 0.08 + wave * 0.05 + g * 0.75;
          ctx.fillStyle = g > 0.05 ? accent : '#ffffff';
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
})();
