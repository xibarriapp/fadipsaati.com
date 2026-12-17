// fadipsaati.com client script: theme, language menu, hero slider, tag filter, contact form (mailto).
// Plain JS, no dependencies. Every feature checks that its markup exists first.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----- Theme (dark by default, choice remembered) -----
  const themeBtn = $('.theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const root = document.documentElement;
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        /* storage unavailable: theme still switches for this page */
      }
    });
  }

  // ----- Language menu (choice remembered in the `lang` cookie, read by the language script on "/") -----
  const langBtn = $('.lang-btn');
  const langMenu = $('#lang-menu');
  const scrim = $('.lang-scrim');
  if (langBtn && langMenu && scrim) {
    const setOpen = (open) => {
      langBtn.setAttribute('aria-expanded', String(open));
      langMenu.hidden = !open;
      scrim.hidden = !open;
      if (open) ($('[aria-selected="true"]', langMenu) || $('a', langMenu)).focus();
    };
    langBtn.addEventListener('click', () => setOpen(langBtn.getAttribute('aria-expanded') !== 'true'));
    scrim.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !langMenu.hidden) {
        setOpen(false);
        langBtn.focus();
      }
    });
    langMenu.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const items = $$('a', langMenu);
      const i = items.indexOf(document.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    });
    $$('a[data-lang]', langMenu).forEach((a) =>
      a.addEventListener('click', () => {
        document.cookie = `lang=${a.dataset.lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
      }),
    );
  }

  // ----- Back to projects: return to where the Visitor was (scroll, filter) when they came from this site -----
  $$('[data-back]').forEach((a) =>
    a.addEventListener('click', (e) => {
      try {
        if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) {
          e.preventDefault();
          history.back();
        }
      } catch (err) {
        /* fall back to the link */
      }
    }),
  );

  // ----- Hero "Spotlight": auto-playing slides (pause on hover/focus), pointer parallax, scroll depth -----
  const sp = $('.sp');
  if (sp) {
    const slides = $$('.sp-slide', sp);
    const caps = $$('.sp-cap', sp);
    const bars = $$('.sp-bar', sp);
    const n = slides.length;
    const ms = Number(sp.dataset.auto || 4500);
    sp.style.setProperty('--dur', `${ms}ms`);
    let cur = 0;
    let timer = null;
    let hold = false;
    const show = (i) => {
      const prev = cur;
      cur = (i + n) % n;
      slides.forEach((s, k) => {
        s.classList.toggle('was', k === prev && k !== cur);
        s.classList.toggle('is-on', k === cur);
        s.tabIndex = k === cur ? 0 : -1;
        s.setAttribute('aria-hidden', String(k !== cur));
      });
      caps.forEach((x, k) => {
        x.classList.toggle('is-on', k === cur);
        x.tabIndex = k === cur ? 0 : -1;
        x.setAttribute('aria-hidden', String(k !== cur));
      });
      bars.forEach((b, k) => {
        b.classList.remove('is-on');
        b.classList.toggle('done', k < cur);
      });
      void sp.offsetWidth; // restart the progress fill
      bars[cur]?.classList.add('is-on');
    };
    const tick = () => {
      clearTimeout(timer);
      if (!reduceMotion && !hold && !document.hidden) timer = setTimeout(() => (show(cur + 1), tick()), ms);
    };
    const go = (i) => (show(i), tick());
    $$('.sp-arrow', sp).forEach((b) => b.addEventListener('click', () => go(cur + Number(b.dataset.dir))));
    bars.forEach((b, k) => b.addEventListener('click', () => go(k)));
    const stage = $('.sp-stage', sp);
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });
    let x0 = null;
    stage.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    const pause = (v) => () => {
      hold = v;
      sp.classList.toggle('hold', v);
      v ? clearTimeout(timer) : tick();
    };
    stage.addEventListener('mouseenter', pause(true));
    stage.addEventListener('mouseleave', pause(false));
    sp.addEventListener('focusin', pause(true));
    sp.addEventListener('focusout', pause(false));
    document.addEventListener('visibilitychange', tick);
    if (!reduceMotion) {
      // Pointer parallax (fine pointers only) and scroll-linked depth, batched per frame.
      let raf = 0;
      let mx = 0;
      let my = 0;
      const paint = () => {
        raf = 0;
        const r = sp.getBoundingClientRect();
        const k = Math.max(0, Math.min(1, -r.top / (r.height * 0.75)));
        sp.style.setProperty('--sp', k.toFixed(3));
        sp.style.setProperty('--mx', mx.toFixed(3));
        sp.style.setProperty('--my', my.toFixed(3));
      };
      const ask = () => raf || (raf = requestAnimationFrame(paint));
      if (window.matchMedia('(pointer: fine)').matches)
        sp.addEventListener('pointermove', (e) => {
          const r = sp.getBoundingClientRect();
          mx = (e.clientX - r.left) / r.width - 0.5;
          my = (e.clientY - r.top) / r.height - 0.5;
          ask();
        });
      sp.addEventListener('pointerleave', () => ((mx = 0), (my = 0), ask()));
      addEventListener('scroll', ask, { passive: true });
      ask();
    }
    show(0);
    tick();
  }

  // ----- Scroll motion: [data-rv] elements get .in when they scroll into view (styles in site.css) -----
  const rv = $$('[data-rv]');
  if (document.documentElement.classList.contains('motion') && 'IntersectionObserver' in window) {
    // Stagger containers: observe each child; its delay is its position in its row (same top).
    const targets = [];
    rv.forEach((el) => {
      if (el.dataset.rv !== 'stagger') return targets.push(el);
      const kids = Array.from(el.children);
      let row = null;
      let k = 0;
      kids.forEach((c) => {
        const top = c.offsetTop;
        k = top === row ? k + 1 : 0;
        row = top;
        c.style.setProperty('--i', String(k));
        targets.push(c);
      });
    });
    const io = new IntersectionObserver(
      (es) => {
        // Elements that come into view together play one after another, top to bottom (--seq).
        // Children of one stagger container share a step; their own --i spaces them out.
        let n = -1;
        let group = null;
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          const parent = el.parentElement && el.parentElement.dataset.rv === 'stagger' ? el.parentElement : el;
          if (parent !== group || parent === el) n += 1;
          group = parent;
          const seq = n * 180;
          el.style.setProperty('--seq', `${seq}ms`);
          el.classList.add('in');
          el.dispatchEvent(new CustomEvent('rv:in', { detail: { delay: seq + Number(getComputedStyle(el).getPropertyValue('--i') || 0) * 90 } }));
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    targets.forEach((el) => io.observe(el));
  } else rv.forEach((el) => el.classList.add('in'));

  // ----- Home About: odometer numbers roll to their value once their stat has appeared -----
  const ab = $('.ab');
  if (ab) {
    const rolls = $$('.ab-roll', ab);
    // Each reel is as wide as its own final digit (a "1" is narrower than a "0"). Measured in em
    // once the web font is ready, so it stays right when the font loads late or the window resizes.
    const size = () =>
      rolls.forEach((r) => {
        const probe = document.createElement('span');
        probe.textContent = r.dataset.d;
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
        r.parentNode.appendChild(probe);
        const fs = parseFloat(getComputedStyle(r).fontSize) || 16;
        r.style.width = `${(probe.getBoundingClientRect().width / fs + 0.02).toFixed(3)}em`;
        probe.remove();
      });
    size();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    const roll = (stat, delay) =>
      $$('.ab-reel', stat).forEach((reel, k) => {
        reel.style.transitionDelay = reduceMotion ? '0s' : `${delay + 350 + k * 120}ms`;
        reel.style.transform = `translateY(-${Number(reel.parentNode.dataset.d)}em)`;
      });
    const stats = $$('.ab-stat', ab);
    if (document.documentElement.classList.contains('motion') && 'IntersectionObserver' in window)
      stats.forEach((st) => st.addEventListener('rv:in', (e) => roll(st, e.detail.delay), { once: true }));
    else stats.forEach((st) => roll(st, 0));
  }

  // ----- Instagram embeds report their height; size each iframe to fit (no inner scrollbar) -----
  const igs = $$('.ig-post iframe');
  if (igs.length)
    window.addEventListener('message', (e) => {
      if (e.origin !== 'https://www.instagram.com') return;
      let m = e.data;
      try {
        if (typeof m === 'string') m = JSON.parse(m);
      } catch (err) {
        return;
      }
      const h = m && m.type === 'MEASURE' && m.details && Number(m.details.height);
      if (!h) return;
      const f = igs.find((x) => x.contentWindow === e.source);
      if (f) f.style.height = `${Math.ceil(h)}px`;
    });

  // ----- Project page videos: starting one pauses the others -----
  const vids = $$('.flow-videos video');
  vids.forEach((v) =>
    v.addEventListener('play', () => vids.forEach((o) => o !== v && !o.paused && o.pause())),
  );

  // ----- Tag filter on the Projects page -----
  const tagbar = $('.tagbar');
  if (tagbar) {
    const cards = $$('.project-grid .card');
    $$('.tagbtn', tagbar).forEach((btn) =>
      btn.addEventListener('click', () => {
        const tag = btn.dataset.tag;
        $$('.tagbtn', tagbar).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        cards.forEach((c) => {
          c.hidden = tag !== 'All' && !JSON.parse(c.dataset.tags || '[]').includes(tag);
        });
      }),
    );
  }

  // ----- Contact form: GitHub Pages has no server, so it opens the Visitor's email app -----
  const form = $('form.form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = new FormData(form);
      const name = String(f.get('name') || '').trim();
      const email = String(f.get('email') || '').trim();
      const body = `${String(f.get('message') || '').trim()}\n\n— ${name} <${email}>`;
      const subject = `${form.dataset.subject} — ${name}`;
      window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      $('.form-msg', form).textContent = form.dataset.opened;
    });
  }
})();
