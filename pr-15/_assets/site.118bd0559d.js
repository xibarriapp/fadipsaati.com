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

  // ----- Hero slider -----
  const slider = $('.slider');
  if (slider) {
    const slides = $$('.slide', slider);
    const bars = $$('.bar', slider);
    const fills = $$('.bar-fill', slider);
    const counter = $('.counter-n', slider);
    let cur = 0;
    const go = (to) => {
      to = (to + slides.length) % slides.length;
      if (to === cur) return;
      slides.forEach((s, i) => {
        s.classList.toggle('is-active', i === to);
        s.classList.toggle('is-prev', i === cur);
        s.setAttribute('aria-hidden', String(i !== to));
        const cta = $('.slide-cta', s);
        if (cta) cta.tabIndex = i === to ? 0 : -1;
      });
      fills.forEach((f, i) => {
        f.classList.remove('run', 'full');
        if (i < to) f.classList.add('full');
      });
      // Restart the progress animation on the new bar.
      void fills[to].offsetWidth;
      if (!reduceMotion) fills[to].classList.add('run');
      else fills[to].classList.add('full');
      bars.forEach((b, i) => b.setAttribute('aria-current', String(i === to)));
      if (counter) counter.textContent = `0${to + 1}`;
      cur = to;
    };
    fills.forEach((f) => f.addEventListener('animationend', () => go(cur + 1)));
    bars.forEach((b, i) => b.addEventListener('click', () => go(i)));
    $$('.arrow-btn', slider).forEach((b) => b.addEventListener('click', () => go(cur + Number(b.dataset.dir))));
    slider.addEventListener('mouseenter', () => slider.classList.add('paused'));
    slider.addEventListener('mouseleave', () => slider.classList.remove('paused'));
    slider.addEventListener('focusin', () => slider.classList.add('paused'));
    slider.addEventListener('focusout', () => slider.classList.remove('paused'));
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });
    if (reduceMotion) fills[0].classList.replace('run', 'full');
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
