// HERO LAB — behaviour for the experimental hero options (lab branch only).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Shared auto-play: calls show(i) on a timer; pauses while the pointer or focus is inside. */
  function player(root, count, show) {
    const ms = Number(root.dataset.auto || 5000);
    root.style.setProperty('--dur', `${ms}ms`);
    let cur = 0;
    let timer = null;
    let hold = false;
    const go = (i) => {
      cur = (i + count) % count;
      show(cur);
    };
    const tick = () => {
      clearTimeout(timer);
      if (!reduce && !hold) timer = setTimeout(() => (go(cur + 1), tick()), ms);
    };
    root.addEventListener('mouseenter', () => ((hold = true), clearTimeout(timer)));
    root.addEventListener('mouseleave', () => ((hold = false), tick()));
    root.addEventListener('focusin', () => ((hold = true), clearTimeout(timer)));
    root.addEventListener('focusout', () => ((hold = false), tick()));
    show(0);
    tick();
    return { go: (i) => (go(i), tick()), get cur() { return cur; } };
  }
  const restart = (el, cls = 'run') => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };

  // 1 — Index
  const h1 = $('.hl1');
  if (h1) {
    const items = $$('.hl1-item', h1);
    const imgs = $$('.hl1-img', h1);
    const bar = $('.hl1-bar span', h1);
    let prev = 0;
    const p = player(h1, items.length, (i) => {
      items.forEach((x, k) => x.classList.toggle('is-on', k === i));
      imgs.forEach((x, k) => {
        x.classList.toggle('was', k === prev && k !== i);
        x.classList.toggle('is-on', k === i);
      });
      prev = i;
      restart(bar);
    });
    items.forEach((x, k) => {
      x.addEventListener('mouseenter', () => p.go(k));
      x.addEventListener('focus', () => p.go(k));
    });
  }

  // 2 — Cinema
  const h2 = $('.hl2');
  if (h2) {
    const imgs = $$('.hl2-img', h2);
    const names = $$('.hl2-name', h2);
    const segs = $$('.hl2-seg', h2);
    const c = $('.hl2-c', h2);
    const p = player(h2, imgs.length, (i) => {
      imgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
      names.forEach((x, k) => x.classList.toggle('is-on', k === i));
      segs.forEach((x, k) => {
        x.classList.toggle('done', k < i);
        x.classList.remove('run');
      });
      restart(segs[i]);
      c.textContent = String(i + 1).padStart(2, '0');
    });
    segs.forEach((s, k) => s.addEventListener('click', () => p.go(k)));
  }

  // 4 — Type mask
  const h4 = $('.hl4');
  if (h4) {
    const words = $$('.hl4-word', h4);
    const caps = $$('.hl4-cap', h4);
    const p = player(h4, words.length, (i) => {
      words.forEach((x, k) => x.classList.toggle('is-on', k === i));
      caps.forEach((x, k) => x.classList.toggle('is-on', k === i));
    });
    caps.forEach((x, k) => x.addEventListener('mouseenter', () => p.go(k)));
  }

  // 5 — Deck
  const h5 = $('.hl5');
  if (h5) {
    const cards = $$('.hl5-card', h5);
    const caps = $$('.hl5-cap', h5);
    const n = cards.length;
    let order = cards.map((_, k) => k); // order[0] = top card
    const lay = () =>
      order.forEach((ci, pos) => {
        const c = cards[ci];
        c.style.zIndex = String(n - pos);
        c.style.setProperty('--r', `${[-2, 5, -7, 9, -11][pos] || 0}deg`);
        c.style.setProperty('--x', `${pos * 4}%`);
        c.style.setProperty('--y', `${pos * 1.5}%`);
      });
    lay();
    const p = player(h5, n, (i) => {
      caps.forEach((x, k) => x.classList.toggle('is-on', k === i));
      if (order[0] === i) return;
      const top = cards[order[0]];
      top.classList.add('out');
      setTimeout(() => {
        order = order.slice(1).concat(order[0]);
        while (order[0] !== i) order = order.slice(1).concat(order[0]);
        top.classList.remove('out');
        lay();
      }, 450);
    });
    $('.hl5-deck', h5).addEventListener('click', () => p.go(p.cur + 1));
  }

  // 6 — Panels
  const h6 = $('.hl6');
  if (h6) {
    const panels = $$('.hl6-panel', h6);
    const p = player(h6, panels.length, (i) => panels.forEach((x, k) => x.classList.toggle('is-on', k === i)));
    panels.forEach((x, k) => {
      x.addEventListener('mouseenter', () => p.go(k));
      x.addEventListener('focus', () => p.go(k));
    });
  }

  // ===== Round 2 =====
  const onView = (el, fn) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (fn(), io.disconnect())), { threshold: 0.15 });
    io.observe(el);
  };

  // 7 — Framed
  const h7 = $('.hl7');
  if (h7) {
    requestAnimationFrame(() => setTimeout(() => h7.classList.add('in'), 120));
    const imgs = $$('.hl7-img', h7);
    const cards = $$('.hl7-card', h7);
    player(h7, imgs.length, (i) => {
      imgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
      cards.forEach((x, k) => x.classList.toggle('is-on', k === i));
    });
  }

  // 8 — Bento
  const h8 = $('.hl8');
  if (h8) onView(h8, () => h8.classList.add('in'));

  // 9 — Collage: entrance + parallax that follows the mouse
  const h9 = $('.hl9');
  if (h9) {
    setTimeout(() => h9.classList.add('in'), 100);
    const stage = $('.hl9-stage', h9);
    if (!reduce)
      stage.addEventListener('mousemove', (e) => {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
  }

  // 10 — Split type
  const h10 = $('.hl10');
  if (h10) {
    const pics = $$('.hl10-pic', h10);
    const caps = $$('.hl10-cap', h10);
    let prev = 0;
    player(h10, pics.length, (i) => {
      pics.forEach((x, k) => {
        x.classList.toggle('was', k === prev && k !== i);
        x.classList.toggle('is-on', k === i);
        x.tabIndex = k === i ? 0 : -1;
      });
      caps.forEach((x, k) => x.classList.toggle('is-on', k === i));
      prev = i;
    });
  }

  // 11 — Word window
  const h11 = $('.hl11');
  if (h11) {
    const imgs = $$('.hl11-img', h11);
    const caps = $$('.hl11-cap', h11);
    const win = $('.hl11-win', h11);
    player(h11, imgs.length, (i) => {
      imgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
      caps.forEach((x, k) => x.classList.toggle('is-on', k === i));
      win.href = imgs[i].dataset.href;
    });
  }

  // 12 — Coverflow
  const h12 = $('.hl12');
  if (h12) {
    const cards = $$('.hl12-card', h12);
    const caps = $$('.hl12-cap', h12);
    const n = cards.length;
    const p = player(h12, n, (i) => {
      cards.forEach((c, k) => {
        let o = k - i;
        if (o > n / 2) o -= n;
        if (o < -n / 2) o += n;
        c.style.setProperty('--o', o);
        c.style.setProperty('--a', Math.abs(o));
        if (Math.abs(o) > 2) c.setAttribute('data-hidden', '');
        else c.removeAttribute('data-hidden');
        c.tabIndex = o === 0 ? 0 : -1;
      });
      caps.forEach((x, k) => x.classList.toggle('is-on', k === i));
    });
    cards.forEach((c, k) =>
      c.addEventListener('click', (e) => {
        if (k !== p.cur) {
          e.preventDefault();
          p.go(k);
        }
      }),
    );
    $('.hl12-prev', h12).addEventListener('click', () => p.go(p.cur - 1));
    $('.hl12-next', h12).addEventListener('click', () => p.go(p.cur + 1));
  }
})();
