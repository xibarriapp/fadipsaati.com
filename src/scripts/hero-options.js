// HERO OPTIONS LAB (lab/hero-more branch only).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;

  /** Slides that wipe in: .is-on (current) / .was (previous, stays under the wipe). Pauses on hover. */
  function slider(root, groups, { caps = [], bars = [], num = null } = {}) {
    const n = groups[0].length;
    const ms = Number(root.dataset.auto || 5000);
    root.style.setProperty('--dur', `${ms}ms`);
    let cur = 0, timer = null, hold = false;
    const show = (i) => {
      const prev = cur;
      cur = (i + n) % n;
      groups.forEach((g) => g.forEach((el, k) => {
        el.classList.toggle('was', k === prev && k !== cur);
        el.classList.toggle('is-on', k === cur);
      }));
      caps.forEach((c, k) => c.classList.toggle('is-on', k === cur));
      bars.forEach((b, k) => { b.classList.remove('is-on'); b.classList.toggle('done', k < cur); });
      void root.offsetWidth;
      bars[cur] && bars[cur].classList.add('is-on');
      if (num) num.textContent = String(cur + 1).padStart(2, '0');
    };
    const tick = () => { clearTimeout(timer); if (!reduce && !hold) timer = setTimeout(() => (show(cur + 1), tick()), ms); };
    bars.forEach((b, k) => b.addEventListener('click', () => (show(k), tick())));
    root.addEventListener('mouseenter', () => { hold = true; clearTimeout(timer); });
    root.addEventListener('mouseleave', () => { hold = false; tick(); });
    show(0); tick();
  }
  const onScroll = (fn) => { let raf = 0; const ask = () => raf || (raf = requestAnimationFrame(() => { raf = 0; fn(); })); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask(); };

  // A — Cinematic
  const A = $('.hxA');
  if (A) slider(A, [$$('.hx-slide', A)], { caps: $$('.hx-cap', A), bars: $$('.hx-bar', A), num: $('.hx-num', A) });

  // B — Statement: words light up with scroll progress; pills grow as their turn comes.
  const B = $('.hxB');
  if (B) {
    const words = $$('.hxB-w', B);
    const pills = $$('.hxB-pill', B);
    // Each pill follows the word before it.
    const pillAt = pills.map((p) => { let e = p.previousElementSibling; while (e && !e.classList.contains('hxB-w')) e = e.previousElementSibling; return e ? Number(e.dataset.k) : 0; });
    onScroll(() => {
      const r = B.getBoundingClientRect();
      const span = r.height - innerHeight;
      const k = reduce ? 1 : Math.max(0, Math.min(1, (-r.top + innerHeight * 0.15) / (span * 0.8)));
      const lit = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
      pills.forEach((p, i) => p.style.setProperty('--s', lit > pillAt[i] ? 1 : 0));
      B.style.setProperty('--done', k > 0.95 ? 1 : 0);
    });
  }

  // C — Bands: endless marquee, opposite directions; page scroll adds speed.
  const C = $('.hxC');
  if (C && !reduce) {
    const tracks = $$('.hxC-track', C);
    const pos = tracks.map(() => 0);
    let boost = 0, lastY = scrollY, hover = false;
    C.addEventListener('mouseenter', () => (hover = true));
    C.addEventListener('mouseleave', () => (hover = false));
    addEventListener('scroll', () => { boost = Math.min(18, boost + Math.abs(scrollY - lastY) * 0.12); lastY = scrollY; }, { passive: true });
    const loop = () => {
      boost *= 0.94;
      const v = (hover ? 0.25 : 1) * (0.6 + boost);
      tracks.forEach((tr, i) => {
        const w = tr.scrollWidth / 2;
        pos[i] = (pos[i] + v * (i ? 1 : -1) + w) % w;
        tr.style.transform = `translateX(${i ? pos[i] - w : -pos[i]}px)`;
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // D — Torch: the light follows the pointer (eased); drifts on its own without a mouse.
  const D = $('.hxD');
  if (D) {
    let tx = 0.5, ty = 0.55, x = 0.5, y = 0.55, idle = true, t0 = performance.now();
    if (fine) D.addEventListener('pointermove', (e) => { const r = D.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; idle = false; });
    D.addEventListener('pointerleave', () => (idle = true));
    const loop = (t) => {
      if (idle) { const s = (t - t0) / 1000; tx = 0.5 + Math.sin(s * 0.45) * 0.32; ty = 0.58 + Math.sin(s * 0.7) * 0.22; }
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      D.style.setProperty('--x', `${(x * 100).toFixed(2)}%`);
      D.style.setProperty('--y', `${(y * 100).toFixed(2)}%`);
      requestAnimationFrame(loop);
    };
    if (reduce) { D.style.setProperty('--x', '50%'); D.style.setProperty('--y', '60%'); } else requestAnimationFrame(loop);
  }

  // E — Split: two columns swap (offset), drift with scroll and pointer.
  const E = $('.hxE');
  if (E) {
    const L = $$('.hxE-left .hxE-img', E), Rt = $$('.hxE-right .hxE-img', E);
    const n = Math.min(L.length, Rt.length);
    slider(E, [L.slice(0, n), Rt.slice(0, n)], { caps: $$('.hx-cap', E).filter((_, i) => i % 2 === 0).slice(0, n) });
    const stage = $('.hxE-stage', E);
    if (!reduce) {
      if (fine) E.addEventListener('pointermove', (e) => { const r = E.getBoundingClientRect(); stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); });
      onScroll(() => { const r = E.getBoundingClientRect(); stage.style.setProperty('--sp', Math.max(0, Math.min(1, -r.top / r.height)).toFixed(3)); });
    }
  }
})();
