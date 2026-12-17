// HERO MOTION LAB — animated Home hero options from Fadi's Dribbble "web animation" references.
// Built only on the lab/hero-motion branch: each option is a full Home page at /hero-motion/<n>/.
// Not for production.
export function heroMotionOptions({ l, t, projects, slides, url, a, esc, R, kindLabel }) {
  const href = (p) => url(l, R.project(p.slug));
  const img = (p) => a(p.hero || p.cover);
  const pos = (p) => p.heroFocus || '50% 50%';
  const n2 = (i) => String(i + 1).padStart(2, '0');
  const view = esc(t.view);
  const title = `<span class="hm-l1">${esc(t.heroTitle)}</span><span class="hm-l2">${esc(t.heroSub)}</span>`;
  const caption = (p, i, cls) =>
    `<a class="${cls}${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hm-cap-name">${esc(p.title)}</span><span class="hm-cap-kind">${esc(kindLabel(l, p))} — ${view} →</span></a>`;

  return [
    {
      name: 'Device',
      idea: 'A laptop and a phone float in 3D and tilt with your mouse; their screens play your projects. (Reference: device mock-up landing pages.)',
      html: `<section class="band dark hm hm1" data-auto="4200"><div class="wrap hm1-in">
  <div class="hm1-copy"><h1 class="hm-title">${title}</h1>
    <div class="hm-caps">${slides.map((p, i) => caption(p, i, 'hm-cap')).join('')}</div>
    <div class="hm-dots">${slides.map((p, i) => `<button type="button" class="hm-dot${i === 0 ? ' is-on' : ''}" data-i="${i}" aria-label="${esc(p.title)}"></button>`).join('')}</div>
  </div>
  <div class="hm1-scene" aria-hidden="true">
    <div class="hm1-rig">
      <div class="hm1-laptop"><div class="hm1-lid"><div class="hm1-screen">${slides.map((p, i) => `<img class="hm-slide${i === 0 ? ' is-on' : ''}" src="${img(p)}" alt="" style="object-position:${pos(p)}" />`).join('')}</div></div><div class="hm1-base"></div></div>
      <div class="hm1-phone"><div class="hm1-pscreen">${slides.map((p, i) => `<img class="hm-slide${i === 0 ? ' is-on' : ''}" src="${a(p.cover)}" alt="" style="object-position:${p.focus || '50% 50%'}" />`).join('')}</div></div>
    </div>
  </div>
</div></section>`,
    },
    {
      name: 'Orbit',
      idea: 'One project in the centre, the others orbiting around it on a slow ellipse. Click an orbiting card and it takes the centre. (Reference: Kumo matcha landing.)',
      html: `<section class="band dark hm hm2" data-auto="5000"><div class="wrap">
  <h1 class="hm-title hm2-title">${title}</h1>
  <div class="hm2-stage">
    <div class="hm2-center">${slides.map((p, i) => `<a class="hm2-main${i === 0 ? ' is-on' : ''}" href="${href(p)}"><img src="${img(p)}" alt="${esc(p.title)}" style="object-position:${pos(p)}" /></a>`).join('')}</div>
    <div class="hm2-ring">${slides.map((p, i) => `<button type="button" class="hm2-sat" data-i="${i}" style="--k:${i}" aria-label="${esc(p.title)}"><img src="${a(p.cover)}" alt="" style="object-position:${p.focus || '50% 50%'}" /></button>`).join('')}</div>
  </div>
  <div class="hm-caps hm2-caps">${slides.map((p, i) => caption(p, i, 'hm-cap')).join('')}</div>
</div></section>`,
    },
    {
      name: 'Counter',
      idea: 'A giant count-up headline, “15 projects since 2015”, with your projects playing in a rounded window between the words. (Reference: “150+ brands since 2021”.)',
      html: `<section class="band dark hm hm3" data-auto="3200"><div class="wrap">
  <h1 class="hm-sr">${esc(t.heroTitle)} — ${esc(t.heroSub)}</h1>
  <p class="hm3-big" aria-hidden="true"><span class="hm3-num" data-to="${projects.length}">0</span> <span class="hm3-word">projects</span> <span class="hm3-win">${slides.map((p, i) => `<img class="hm-slide${i === 0 ? ' is-on' : ''}" src="${img(p)}" alt="" style="object-position:${pos(p)}" />`).join('')}</span><br /><span class="hm3-word">since</span> <span class="hm3-year" data-to="2015">2000</span></p>
  <div class="hm3-foot"><p class="hm3-sub">${esc(t.heroTitle)} · ${esc(t.heroSub)}</p><div class="hm-caps">${slides.map((p, i) => caption(p, i, 'hm-cap')).join('')}</div></div>
</div></section>`,
    },
    {
      name: 'Bento',
      idea: 'A bento grid: title tile, a big project tile that cycles with a wipe, and smaller tiles that rise one by one and lean towards your mouse. (Reference: bento grid animations.)',
      html: `<section class="band dark hm hm4" data-auto="4000"><div class="wrap">
  <div class="hm4-grid">
    <div class="hm4-tile hm4-t" style="--d:0"><h1 class="hm-title">${title}</h1><p class="hm4-count"><b>${projects.length}</b> projects</p></div>
    <div class="hm4-tile hm4-big" style="--d:1">${slides.map((p, i) => `<a class="hm4-slide${i === 0 ? ' is-on' : ''}" href="${href(p)}"><img src="${img(p)}" alt="${esc(p.title)}" style="object-position:${pos(p)}" /><span class="hm4-label">${esc(p.title)} <i>→</i></span></a>`).join('')}</div>
    ${slides.slice(1, 4).map((p, i) => `<a class="hm4-tile hm4-sm" style="--d:${i + 2}" href="${href(p)}"><img src="${a(p.cover)}" alt="${esc(p.title)}" style="object-position:${p.focus || '50% 50%'}" /><span class="hm4-label">${esc(p.title)}</span></a>`).join('')}
  </div>
</div></section>`,
    },
    {
      name: 'Castell',
      idea: 'Project cards drop in one by one and stack into a tower in isometric 3D, like a castell, then gently sway. Hover a floor to lift it. (Reference: isometric 3D block animations.)',
      html: `<section class="band dark hm hm5"><div class="wrap hm5-in">
  <div class="hm5-copy"><h1 class="hm-title">${title}</h1><p class="hm5-note">Força, equilibri, valor i seny.</p></div>
  <div class="hm5-scene"><div class="hm5-tower">${slides.map((p, i) => `<a class="hm5-floor" href="${href(p)}" style="--k:${i}"><img src="${img(p)}" alt="${esc(p.title)}" style="object-position:${pos(p)}" /><span class="hm5-name">${esc(p.title)}</span></a>`).join('')}</div></div>
</div></section>`,
    },
    {
      name: 'Spread',
      idea: 'A neat stack of project cards that fans out across the screen as you scroll; the title sits above. Scroll-linked. (Reference: fanned image cards.)',
      html: `<section class="band dark hm hm6"><div class="hm6-pin"><div class="wrap">
  <h1 class="hm-title hm6-title">${title}</h1>
  <div class="hm6-deck">${slides.map((p, i) => `<a class="hm6-card" href="${href(p)}" style="--k:${i - (slides.length - 1) / 2}"><img src="${a(p.cover)}" alt="${esc(p.title)}" style="object-position:${p.focus || '50% 50%'}" /><span class="hm6-name">${n2(i)} ${esc(p.title)}</span></a>`).join('')}</div>
  <p class="hm6-hint">Scroll ↓</p>
</div></div></section>`,
    },
  ];
}
