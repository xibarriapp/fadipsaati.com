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
})();
