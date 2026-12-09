// ABOUT LAB — experimental options for the Home About band, built only on the lab/about-options branch.
// Each option is a full Home page at /about-lab/<n>/ (real header, hero, Selected work, footer).
// Uses only real content: portrait, About text, stats, client names, Tags.
export function aboutLabOptions({ l, D, t, projects, url, a, esc, R, tagNames }) {
  const about = D.about[l];
  const P = a(D.portrait);
  const stats = [
    ['8', '+', t.yearsExp],
    [String(projects.length), '', t.projectsShown],
    [String(D.clients.length), '', t.brands],
    ['6', '+', t.langsSpoken],
  ];
  const clients = D.clients.map((c) => c.replace(/^©/, ''));
  const contact = url(l, R.contact);
  const aboutHref = url(l, R.about);
  const more = `<a class="al-link" href="${aboutHref}">${esc(t.about)} <span aria-hidden="true">→</span></a>`;
  const count = (v, s) => `<span class="al-count" data-to="${v}">0</span>${s}`;

  return [
    {
      name: 'Framed',
      idea: 'After Wildens: a dark rounded frame that unfolds as it scrolls in; your name huge with the role pushed right; portrait card with floating glass chips for the numbers.',
      html: `<section class="band dark al al1"><div class="wrap"><div class="al1-frame">
  <h2 class="al1-title"><span class="al1-line"><span>FADI PIERRE SAATI</span></span><span class="al1-line al1-off"><span>${esc(t.heroTitle)}</span></span></h2>
  <div class="al1-body">
    <div class="al1-text"><p class="al1-p">${esc(about[0])}</p><p class="al1-p al1-dim">${esc(about[1] || '')}</p>${more}</div>
    <div class="al1-photo"><img src="${P}" alt="Fadi Pierre Saati" loading="lazy" />
      ${stats.map(([v, s, lab], i) => `<span class="al1-chip al1-c${i + 1}"><b>${v}${s}</b> ${esc(lab)}</span>`).join('')}
    </div>
  </div>
</div></div></section>`,
    },
    {
      name: 'Bento',
      idea: 'After Spinza: a bento of tiles cascading in — portrait, intro, four counting-up numbers, the brands scrolling past, your approach, and an orange contact tile.',
      html: `<section class="band dark al al2"><div class="wrap">
  <h2 class="h3 al2-head">${esc(t.about)}</h2>
  <div class="al2-grid">
    <div class="al2-tile al2-photo" style="--d:0"><img src="${P}" alt="Fadi Pierre Saati" loading="lazy" /><span class="al2-name">Fadi Pierre Saati</span></div>
    <div class="al2-tile al2-intro" style="--d:1"><p>${esc(about[0])}</p>${more}</div>
    ${stats.map(([v, s, lab], i) => `<div class="al2-tile al2-stat" style="--d:${i + 2}"><span class="al2-n">${count(v, s)}</span><span class="al2-lab">${esc(lab)}</span></div>`).join('')}
    <div class="al2-tile al2-clients" style="--d:6"><span class="al2-lab">${esc(t.brands)}</span><div class="al2-marq"><div class="al2-track">${[...clients, ...clients].map((c) => `<span>${esc(c)}</span>`).join('<i>·</i>')}</div></div></div>
    <div class="al2-tile al2-quote" style="--d:7"><p>“${esc(about[1] || '')}”</p></div>
    <a class="al2-tile al2-cta" href="${contact}" style="--d:8"><span>${esc(t.cta)}</span><span class="al2-arrow" aria-hidden="true">→</span></a>
  </div>
</div></section>`,
    },
    {
      name: 'Statement',
      idea: 'After Taylor and Vertical: your About text set large as one statement with your portrait inline as a pill; the words light up one by one as you scroll.',
      html: (() => {
        const words = esc(about[0]).split(' ');
        const body = words.map((w, i) => `${i === 2 ? `<span class="al3-pill"><img src="${P}" alt="" loading="lazy" /></span> ` : ''}<span class="al3-w">${w}</span>`).join(' ');
        return `<section class="band dark al al3"><div class="wrap">
  <p class="al3-eyebrow small">${esc(t.about)}</p>
  <h2 class="al3-text" aria-label="${esc(about[0])}">${body}</h2>
  <div class="al3-stats">${stats.map(([v, s, lab]) => `<div><span class="al3-n">${count(v, s)}</span><span class="al3-lab">${esc(lab)}</span></div>`).join('')}</div>
  <div class="al3-foot">${more}</div>
</div></section>`;
      })(),
    },
    {
      name: 'Name window',
      idea: 'After Videsi: FADI and SAATI huge with your portrait in a rounded window between them that widens on hover; text and counting numbers underneath.',
      html: `<section class="band dark al al4"><div class="wrap">
  <div class="al4-row" aria-hidden="true"><span class="al4-word">FADI</span><span class="al4-win"><img src="${P}" alt="" loading="lazy" /></span><span class="al4-word">SAATI</span></div>
  <div class="al4-cols">
    <div><p class="al4-p">${esc(about[0])}</p><p class="al4-p al4-dim">${esc(about[1] || '')}</p>${more}</div>
    <div class="al4-stats">${stats.map(([v, s, lab]) => `<div class="al4-stat"><span class="al4-lab">${esc(lab)}</span><span class="al4-n">${count(v, s)}</span></div>`).join('')}</div>
  </div>
</div></section>`,
    },
    {
      name: 'Orbit',
      idea: 'After Caspia and Gen Studio: your portrait in the centre with your disciplines and brands floating around it at different depths, following the mouse.',
      html: (() => {
        const chips = [...tagNames.map((n) => ['tag', n]), ...clients.slice(0, 6).map((n) => ['client', n])];
        const spots = [[12, 18], [70, 12], [84, 46], [8, 58], [26, 84], [74, 80], [40, 6], [74, 28], [4, 36], [60, 92]];
        return `<section class="band dark al al5"><div class="al5-stage">
  ${chips
    .slice(0, spots.length)
    .map(([k, n], i) => `<span class="al5-chip al5-${k}" style="--x:${spots[i][0]}%;--y:${spots[i][1]}%;--z:${0.4 + (i % 4) * 0.25};--f:${5 + (i % 3)}s">${esc(n)}</span>`)
    .join('')}
  <div class="al5-center"><span class="al5-photo"><img src="${P}" alt="Fadi Pierre Saati" loading="lazy" /></span><h2 class="al5-name">Fadi Pierre Saati</h2><p class="al5-role">${esc(t.heroTitle)}</p></div>
</div>
<div class="wrap al5-foot"><p class="al5-p">${esc(about[0])}</p>${more}</div></section>`;
      })(),
    },
    {
      name: 'Odometer',
      idea: 'Numbers that roll up like an odometer when they scroll in, under the paragraph; the portrait turns from black-and-white orange duotone to full colour on hover; brands scroll along the bottom.',
      html: `<section class="band dark al al6"><div class="wrap">
  <div class="al6-top">
    <span class="al6-photo"><img src="${P}" alt="Fadi Pierre Saati" loading="lazy" /></span>
    <div class="al6-text"><h2 class="h3 al6-head">${esc(t.about)}</h2><p class="al6-p">${esc(about[0])}</p>
  <div class="al6-stats">${stats
    .map(
      ([v, s, lab]) => `<div class="al6-stat"><span class="al6-n">${[...v]
        .map((d) => `<span class="al6-roll" data-d="${d}"><span class="al6-reel">${'0123456789'.split('').map((x) => `<span>${x}</span>`).join('')}</span></span>`)
        .join('')}${s ? `<span class="al6-plus">${s}</span>` : ''}</span><span class="al6-lab">${esc(lab)}</span></div>`,
    )
    .join('')}</div>
  ${more}</div>
  </div>
</div>
<div class="al6-band"><div class="al6-track">${[...clients, ...clients, ...clients].map((c) => `<span>${esc(c)}</span>`).join('<i>✦</i>')}</div></div></section>`,
    },
  ];
}
