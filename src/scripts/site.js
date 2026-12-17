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

  // ----- Hero coverflow: 3D cards turning to the centre (auto-plays; pauses on hover/focus) -----
  const cf = $('.cf');
  if (cf) {
    const cards = $$('.cf-card', cf);
    const caps = $$('.cf-cap', cf);
    const n = cards.length;
    const ms = Number(cf.dataset.auto || 4000);
    let cur = 0;
    let timer = null;
    let hold = false;
    const show = (i) => {
      cur = (i + n) % n;
      cards.forEach((c, k) => {
        let o = k - cur;
        if (o > n / 2) o -= n;
        if (o < -n / 2) o += n;
        c.style.setProperty('--o', o);
        c.style.setProperty('--a', Math.abs(o));
        c.toggleAttribute('data-hidden', Math.abs(o) > 2);
        c.tabIndex = o === 0 ? 0 : -1;
        c.setAttribute('aria-hidden', String(o !== 0));
      });
      caps.forEach((x, k) => {
        x.classList.toggle('is-on', k === cur);
        x.tabIndex = k === cur ? 0 : -1;
        x.setAttribute('aria-hidden', String(k !== cur));
      });
    };
    const tick = () => {
      clearTimeout(timer);
      if (!reduceMotion && !hold && !document.hidden) timer = setTimeout(() => (show(cur + 1), tick()), ms);
    };
    const go = (i) => (show(i), tick());
    cards.forEach((c, k) =>
      c.addEventListener('click', (e) => {
        if (k !== cur) {
          e.preventDefault();
          go(k);
        }
      }),
    );
    $$('.cf-arrow', cf).forEach((b) => b.addEventListener('click', () => go(cur + Number(b.dataset.dir))));
    cf.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });
    // Swipe on touch screens.
    let x0 = null;
    cf.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    cf.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    const pause = (v) => () => ((hold = v), v ? clearTimeout(timer) : tick());
    cf.addEventListener('mouseenter', pause(true));
    cf.addEventListener('mouseleave', pause(false));
    cf.addEventListener('focusin', pause(true));
    cf.addEventListener('focusout', pause(false));
    document.addEventListener('visibilitychange', tick);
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

  // ----- About page: "The professional" / "Meet the human" switch -----
  const sws = $$('.ab-sw');
  if (sws.length) {
    const sides = $$('.ab-side');
    sws.forEach((b) =>
      b.addEventListener('click', () => {
        sws.forEach((o) => {
          const on = o === b;
          o.classList.toggle('is-on', on);
          o.setAttribute('aria-pressed', String(on));
        });
        sides.forEach((sd) => {
          sd.hidden = sd.dataset.side !== b.dataset.side;
          if (!sd.hidden && !reduceMotion) sd.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
        });
      }),
    );
  }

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
