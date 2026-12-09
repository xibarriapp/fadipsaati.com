// HERO LAB — experimental Home hero options, built only on the lab/hero-options branch.
// Each option is a full Home page at /hero-lab/<n>/ with the real header, content and footer,
// so it can be judged in context on the Preview. Not for production.
export function heroLabOptions({ l, D, t, projects, slides, url, a, esc, R, kindLabel }) {
  const view = esc(t.view);
  const href = (p) => url(l, R.project(p.slug));
  const img = (p) => a(p.hero || p.cover);
  const n2 = (i) => String(i + 1).padStart(2, '0');
  const title = `<span class="hl-l1">${esc(t.heroTitle)}</span><span class="hl-l2">${esc(t.heroSub)}</span>`;

  return [
    {
      name: 'Index',
      idea: 'A numbered project index on the left; the picture on the right changes as you hover or as it auto-plays, revealed with a wipe.',
      html: `<section class="band dark hl hl1" data-auto="5000"><div class="wrap hl1-in">
  <div class="hl1-left">
    <h1 class="hl1-title">${title}</h1>
    <ol class="hl1-list">${slides
      .map(
        (p, i) => `<li><a class="hl1-item${i === 0 ? ' is-on' : ''}" href="${href(p)}" data-i="${i}"><span class="hl1-n">${n2(i)}</span><span class="hl1-name">${esc(p.title)}</span><span class="hl1-kind">${esc(kindLabel(l, p))}</span><span class="hl1-go" aria-hidden="true">→</span></a></li>`,
      )
      .join('')}</ol>
  </div>
  <div class="hl1-media">${slides
    .map((p, i) => `<img class="hl1-img${i === 0 ? ' is-on' : ''}" src="${img(p)}" alt="" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} />`)
    .join('')}<span class="hl1-bar"><span></span></span></div>
</div></section>`,
    },
    {
      name: 'Cinema',
      idea: 'Full-screen, edge-to-edge picture with crossfades; the project name is set huge and slides up word by word; a full-width progress line.',
      html: `<section class="hl hl2" data-auto="6000">
  ${slides.map((p, i) => `<img class="hl2-img${i === 0 ? ' is-on' : ''}" src="${img(p)}" alt="" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} />`).join('')}
  <div class="hl2-shade"></div>
  <div class="wrap hl2-top"><h1 class="hl2-title">${title}</h1></div>
  <div class="wrap hl2-bottom">
    <div class="hl2-names">${slides
      .map((p, i) => `<a class="hl2-name${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl2-mask"><span class="hl2-big">${esc(p.title)}</span></span><span class="hl2-kind">${esc(kindLabel(l, p))} — ${view} →</span></a>`)
      .join('')}</div>
    <div class="hl2-count"><span class="hl2-c">01</span> / ${n2(slides.length - 1)}</div>
  </div>
  <div class="hl2-progress">${slides.map((p, i) => `<button type="button" class="hl2-seg" data-i="${i}" aria-label="${esc(p.title)}"><span></span></button>`).join('')}</div>
</section>`,
    },
    {
      name: 'Marquee',
      idea: 'Big statement title; underneath, two endless rows of all 14 project covers gliding in opposite directions. Pauses on hover; covers keep the line-trace hover.',
      html: (() => {
        const row = (list) =>
          list
            .map((p) => `<a class="hl3-card" href="${href(p)}"><span class="hl3-img"><img src="${a(p.cover)}" alt="${esc(p.title)}" loading="lazy" /></span><span class="hl3-name">${esc(p.title)}</span></a>`)
            .join('');
        const r1 = projects.slice(0, 7);
        const r2 = projects.slice(7);
        return `<section class="band dark hl hl3"><div class="wrap"><h1 class="hl3-title">${title}</h1></div>
  <div class="hl3-rows">
    <div class="hl3-row"><div class="hl3-track">${row(r1)}${row(r1)}</div></div>
    <div class="hl3-row hl3-rev"><div class="hl3-track">${row(r2)}${row(r2)}</div></div>
  </div>
</section>`;
      })(),
    },
    {
      name: 'Type mask',
      idea: 'Your name set huge, edge to edge, with the project pictures playing inside the letters. Project caption and link underneath.',
      html: `<section class="band dark hl hl4" data-auto="4500"><div class="wrap">
  <h1 class="hl4-sr">${esc(t.heroTitle)} — ${esc(t.heroSub)}</h1>
  <div class="hl4-mask" aria-hidden="true">${slides
    .map((p, i) => `<span class="hl4-word${i === 0 ? ' is-on' : ''}" style="background-image:url('${img(p)}');background-position:${p.heroFocus || '50% 50%'}">FADI PIERRE SAATI</span>`)
    .join('')}</div>
  <div class="hl4-foot"><p class="hl4-sub">${esc(t.heroTitle)} · ${esc(t.heroSub)}</p>
    <div class="hl4-caps">${slides.map((p, i) => `<a class="hl4-cap${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl4-n">${n2(i)}</span>${esc(p.title)} <span aria-hidden="true">→</span></a>`).join('')}</div>
  </div>
</div></section>`,
    },
    {
      name: 'Deck',
      idea: 'A fanned stack of project cards that deals itself: every few seconds the top card flies off and slides to the back. Click to deal.',
      html: `<section class="band dark hl hl5" data-auto="3800"><div class="wrap hl5-in">
  <div class="hl5-left">
    <h1 class="hl5-title">${title}</h1>
    <div class="hl5-caps">${slides
      .map((p, i) => `<a class="hl5-cap${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl5-n">${n2(i)} / ${n2(slides.length - 1)}</span><span class="hl5-name">${esc(p.title)}</span><span class="hl5-kind">${esc(kindLabel(l, p))}</span><span class="hl5-go">${view} →</span></a>`)
      .join('')}</div>
  </div>
  <button type="button" class="hl5-deck" aria-label="${esc(t.nextSlideLbl)}">${slides
    .map((p, i) => `<span class="hl5-card" data-i="${i}"><img src="${a(p.cover)}" alt="" ${i ? 'loading="lazy"' : ''} /></span>`)
    .join('')}</button>
</div></section>`,
    },
    {
      name: 'Panels',
      idea: 'Five tall panels side by side; the one you hover (or the auto-play) opens wide and reveals its title. On phones they stack.',
      html: `<section class="band dark hl hl6" data-auto="4200"><div class="wrap">
  <h1 class="hl6-title">${title}</h1>
  <div class="hl6-panels">${slides
    .map(
      (p, i) => `<a class="hl6-panel${i === 0 ? ' is-on' : ''}" href="${href(p)}" data-i="${i}"><img src="${img(p)}" alt="" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : ''} /><span class="hl6-shade"></span><span class="hl6-n">${n2(i)}</span><span class="hl6-cap"><span class="hl6-name">${esc(p.title)}</span><span class="hl6-kind">${esc(kindLabel(l, p))} — ${view} →</span></span></a>`,
    )
    .join('')}</div>
</div></section>`,
    },
  ];
}
