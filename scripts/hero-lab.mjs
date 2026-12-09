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
    // ---------- Round 2 (from Fadi's references: Wildens, Spinza, Framer designer templates) ----------
    {
      name: 'Framed',
      idea: 'After Wildens: the hero sits in a rounded frame that unfolds on load; huge two-line uppercase title, second line pushed right; a small card in the corner cycles the projects; quick proof row.',
      html: (() => {
        const words = String(t.heroTitle).split(' ');
        const half = Math.ceil(words.length / 2);
        const l1 = words.slice(0, half).join(' ');
        const l2 = words.slice(half).join(' ');
        return `<section class="hl hl7" data-auto="4500"><div class="hl7-frame">
  ${slides.map((p, i) => `<img class="hl7-img${i === 0 ? ' is-on' : ''}" src="${img(p)}" alt="" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} />`).join('')}
  <div class="hl7-shade"></div>
  <h1 class="hl7-title"><span class="hl7-line"><span>${esc(l1)}</span></span><span class="hl7-line hl7-off"><span>${esc(l2)}</span></span></h1>
  <p class="hl7-proof"><span class="hl7-dot"></span>${esc(t.heroSub)}<br /><span class="hl7-dim">8+ ${esc(t.yearsExp.toLowerCase())} · ${projects.length} ${esc(t.projectsShown.toLowerCase())}</span></p>
  <div class="hl7-cards">${slides
    .map((p, i) => `<a class="hl7-card${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl7-chip">${esc(kindLabel(l, p))} <span aria-hidden="true">→</span></span><img src="${a(p.cover)}" alt="" loading="lazy" /><span class="hl7-cname">${esc(p.title)}</span></a>`)
    .join('')}</div>
  <div class="hl7-mark">Fadi Pierre Saati<sup>®</sup></div>
</div></section>`;
      })(),
    },
    {
      name: 'Bento',
      idea: 'After Spinza: a bento grid of the five projects that cascades in on load; hovering a tile dims it, traces the orange line and shows a View project pill.',
      html: `<section class="band dark hl hl8"><div class="wrap">
  <div class="hl8-head"><h1 class="hl8-title">${title}</h1><p class="small hl8-lede">${esc(t.workLede)}</p></div>
  <div class="hl8-grid">${slides
    .map(
      (p, i) => `<a class="hl8-tile hl8-t${i + 1}" href="${href(p)}" style="--d:${i}"><img src="${img(p)}" alt="" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : ''} /><span class="hl8-shade"></span>${i === 0 ? `<span class="hl8-badge"><b>${n2(0)}</b> ${esc(t.caseStudy)}</span>` : ''}<span class="hl8-pill">${view} →</span><span class="hl8-cap"><span class="hl8-name">${esc(p.title)}</span><span class="hl8-kind">${esc(kindLabel(l, p))}</span></span></a>`,
    )
    .join('')}</div>
</div></section>`,
    },
    {
      name: 'Collage',
      idea: 'After Caspia and Gen Studio: the title sits centred while project covers float around it at different depths, drifting and following the mouse; hover one to bring it forward.',
      html: (() => {
        const spots = [
          [6, 8, 1.0, -6], [20, 64, 0.85, 5], [72, 6, 0.9, 7], [84, 58, 1.0, -5], [4, 62, 0.7, 4],
          [58, 70, 0.8, -7], [40, 4, 0.6, -3], [90, 26, 0.6, 6], [36, 82, 0.55, 3], [70, 84, 0.55, -4],
        ];
        const picks = projects.slice(0, spots.length);
        return `<section class="band dark hl hl9"><div class="hl9-stage">
  ${picks
    .map((p, i) => {
      const [x, y, s, r] = spots[i];
      return `<a class="hl9-item" href="${href(p)}" style="--x:${x}%;--y:${y}%;--s:${s};--r:${r}deg;--z:${s};--f:${6 + (i % 4)}s"><span class="hl9-img"><img src="${a(p.cover)}" alt="${esc(p.title)}" loading="lazy" /></span><span class="hl9-name">${esc(p.title)}</span></a>`;
    })
    .join('')}
  <div class="hl9-center"><h1 class="hl9-title">${title}</h1></div>
</div></section>`;
      })(),
    },
    {
      name: 'Split type',
      idea: 'After Vertical and Miko Miller: your name broken into three giant lines; the project picture sits in the middle and the letters invert where they cross it.',
      html: `<section class="band dark hl hl10" data-auto="4200"><div class="wrap hl10-in">
  <div class="hl10-pics">${slides
    .map((p, i) => `<a class="hl10-pic${i === 0 ? ' is-on' : ''}" href="${href(p)}" tabindex="${i === 0 ? 0 : -1}"><img src="${img(p)}" alt="${esc(p.title)}" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : ''} /></a>`)
    .join('')}</div>
  <h1 class="hl10-type" aria-label="Fadi Pierre Saati — ${esc(t.heroTitle)}"><span>FADI</span><span class="hl10-in2">PIERRE</span><span>SAATI</span></h1>
  <div class="hl10-side">
    <p class="hl10-role">${esc(t.heroTitle)}<br /><span>${esc(t.heroSub)}</span></p>
    <div class="hl10-caps">${slides
      .map((p, i) => `<a class="hl10-cap${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl10-n">${n2(i)} / ${n2(slides.length - 1)}</span><span class="hl10-name">${esc(p.title)}</span><span class="hl10-kind">${esc(kindLabel(l, p))} — ${view} →</span></a>`)
      .join('')}</div>
  </div>
</div></section>`,
    },
    {
      name: 'Word window',
      idea: 'After Videsi: FADI and SAATI set huge with a rounded picture window between them that cycles the projects and widens when you hover it.',
      html: `<section class="band dark hl hl11" data-auto="3800"><div class="wrap">
  <div class="hl11-row" aria-hidden="true"><span class="hl11-word">FADI</span><a class="hl11-win" href="${href(slides[0])}" tabindex="-1">${slides
    .map((p, i) => `<img class="hl11-img${i === 0 ? ' is-on' : ''}" src="${img(p)}" alt="" style="object-position:${p.heroFocus || '50% 50%'}" ${i ? 'loading="lazy"' : ''} data-href="${href(p)}" />`)
    .join('')}</a><span class="hl11-word">SAATI</span></div>
  <div class="hl11-foot">
    <h1 class="hl11-title">${title}</h1>
    <div class="hl11-caps">${slides
      .map((p, i) => `<a class="hl11-cap${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl11-n">${n2(i)}</span><span class="hl11-name">${esc(p.title)}</span><span class="hl11-kind">${esc(kindLabel(l, p))} — ${view} →</span></a>`)
      .join('')}</div>
  </div>
</div></section>`,
    },
    {
      name: 'Coverflow',
      idea: 'After Titarvl and Leporello: the five projects as large cards in 3D, fanned in perspective and rotating to the centre; click a side card or the arrows to turn.',
      html: `<section class="band dark hl hl12" data-auto="4000">
  <div class="wrap"><h1 class="hl12-title">${title}</h1></div>
  <div class="hl12-stage">${slides
    .map((p, i) => `<a class="hl12-card" href="${href(p)}" data-i="${i}"><img src="${img(p)}" alt="${esc(p.title)}" style="object-position:${p.heroFocus || '50% 50%'}" ${i > 1 ? 'loading="lazy"' : ''} /></a>`)
    .join('')}</div>
  <div class="wrap hl12-foot">
    <button type="button" class="arrow-btn hl12-prev" aria-label="${esc(t.prevSlideLbl)}">←</button>
    <div class="hl12-caps">${slides
      .map((p, i) => `<a class="hl12-cap${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hl12-name">${esc(p.title)}</span><span class="hl12-kind">${esc(kindLabel(l, p))} — ${view} →</span></a>`)
      .join('')}</div>
    <button type="button" class="arrow-btn hl12-next" aria-label="${esc(t.nextSlideLbl)}">→</button>
  </div>
</section>`,
    },
  ];
}
