// HERO OPTIONS LAB (lab/hero-more branch only — never merged).
// More animated Home hero directions derived from Dribbble web-animation shots
// (Nixtio, Kumo, Collusion, Phenomenon "AI Energy", cyber-security 3D). Each is a full Home page.
export function heroOptions({ l, t, projects, slides, url, a, esc, R, kindLabel }) {
  const href = (p) => url(l, R.project(p.slug));
  const big = (p) => a(p.hero || p.cover);
  const bigPos = (p) => (p.hero ? p.heroFocus || '50% 50%' : p.focus || '50% 50%');
  const cov = (p) => a(p.cover);
  const covPos = (p) => p.focus || '50% 50%';
  const bySlug = (s) => projects.find((p) => p.slug === s);
  const n2 = (i) => String(i + 1).padStart(2, '0');
  const view = esc(t.view);
  const blur = (text, from = 0) =>
    String(text)
      .split(' ')
      .map((w, i) => `<span class="hx-w" style="--i:${i + from}">${esc(w)}</span>`)
      .join(' ');
  const nT = String(t.heroTitle).split(' ').length;
  const title = (cls = '') =>
    `<h1 class="hx-title ${cls}"><span class="hx-l1">${blur(t.heroTitle)}</span><span class="hx-l2">${blur(t.heroSub, nT)}</span></h1>`;
  const capsHtml = slides
    .map(
      (p, i) =>
        `<a class="hx-cap${i === 0 ? ' is-on' : ''}" href="${href(p)}"><span class="hx-cap-n">${esc(p.title)}</span><span class="hx-cap-k">${esc(kindLabel(l, p))} — ${view} →</span></a>`,
    )
    .join('');
  const bars = slides.map((p, i) => `<button type="button" class="hx-bar${i === 0 ? ' is-on' : ''}" data-i="${i}" aria-label="${esc(p.title)}"><i></i></button>`).join('');
  const glow = `<div class="hx-glow" aria-hidden="true"><i></i><i></i></div>`;

  // ---------- A. Cinematic (Phenomenon "AI-Enhanced High-Energy"): full-bleed image, headline bottom-left ----------
  const A = `<section class="band dark hx hxA" data-auto="5200">
  <div class="hxA-media">${slides.map((p, i) => `<img class="hx-slide${i === 0 ? ' is-on' : ''}" src="${big(p)}" alt="" style="object-position:${bigPos(p)}" />`).join('')}</div>
  <div class="hxA-shade" aria-hidden="true"></div>
  <div class="wrap hxA-in">
    ${title()}
    <div class="hxA-side">
      <p class="hxA-count"><span class="hx-num">01</span> / ${n2(slides.length - 1)}</p>
      <div class="hx-caps">${capsHtml}</div>
      <div class="hx-bars">${bars}</div>
    </div>
  </div>
</section>`;

  // ---------- B. Statement (Nixtio): words fill in as you scroll, project images inline as pills ----------
  const pill = (slug) => {
    const p = bySlug(slug);
    return p ? `<a class="hxB-pill" href="${href(p)}" aria-label="${esc(p.title)}"><img src="${cov(p)}" alt="" style="object-position:${covPos(p)}" /></a>` : '';
  };
  const statement = [
    ['I', 'design', 'brands'], pill('exwalt-branding'),
    [',', 'interfaces'], pill('xibarri-uxui-case-study'),
    ['and', 'illustrations'], pill('topspin-2k25-illustration'),
    ['that', 'people', 'recognise', 'in', 'a', 'few', 'seconds', '—', 'for', 'startups,', 'games', 'and', 'football', 'clubs'], pill('la-union-femenina-manises-football-club-rebranding'),
    ['from', 'Barcelona.'],
  ];
  let wi = 0;
  const stHtml = statement
    .map((part) => (Array.isArray(part) ? part.map((w) => `<span class="hxB-w" data-k="${wi++}">${esc(w)}</span>`).join(' ') : part))
    .join(' ')
    .replace(/ <span class="hxB-w" data-k="(\d+)">,<\/span>/, '<span class="hxB-w" data-k="$1">,</span>');
  const B = `<section class="band dark hx hxB"><div class="hxB-pin"><div class="wrap">
  <p class="hxB-eyebrow">${blur(t.heroTitle)} · ${esc(t.heroSub)}</p>
  <h1 class="hxB-text">${stHtml}</h1>
  <a class="hxB-cta" href="${url(l, R.projects)}">${'See all projects'} <span aria-hidden="true">→</span></a>
</div></div></section>`;

  // ---------- C. Bands (Collusion): crossing marquee bands of work over an oversized wordmark ----------
  const bandItems = (list) =>
    list
      .map((p) => `<a class="hxC-item" href="${href(p)}"><img src="${cov(p)}" alt="" style="object-position:${covPos(p)}" /><span>${esc(p.title)}</span></a><span class="hxC-star" aria-hidden="true">✱</span>`)
      .join('');
  const half = Math.ceil(projects.length / 2);
  const rowA = bandItems(projects.slice(0, half));
  const rowB = bandItems(projects.slice(half));
  const C = `<section class="band dark hx hxC">
  ${glow}
  <p class="hxC-mark" aria-hidden="true">Fadi&nbsp;Pierre&nbsp;Saati</p>
  <div class="wrap hxC-head">${title()}</div>
  <div class="hxC-bands">
    <div class="hxC-band hxC-b1"><div class="hxC-track">${rowA}${rowA}</div></div>
    <div class="hxC-band hxC-b2"><div class="hxC-track">${rowB}${rowB}</div></div>
  </div>
</section>`;

  // ---------- D. Torch (cyber-security 3D, orange lights in the dark): a light follows the cursor and reveals the work ----------
  const grid = projects
    .slice(0, 12)
    .map((p) => `<a class="hxD-tile" href="${href(p)}"><img src="${cov(p)}" alt="${esc(p.title)}" style="object-position:${covPos(p)}" /><span class="hxD-name">${esc(p.title)}</span></a>`)
    .join('');
  const D = `<section class="band dark hx hxD">
  <div class="hxD-grid" aria-hidden="true">${grid}</div>
  <div class="hxD-grid hxD-lit">${grid}</div>
  <div class="hxD-veil" aria-hidden="true"></div>
  <div class="wrap hxD-head">${title()}<p class="hxD-hint">Move the light over the work</p></div>
</section>`;

  // ---------- E. Split (Nixtio hero): centred headline between two tall images that swap and drift ----------
  const left = slides.filter((_, i) => i % 2 === 0);
  const right = slides.filter((_, i) => i % 2 === 1).concat(slides.length % 2 ? [slides[0]] : []);
  const col = (list, cls) =>
    `<div class="hxE-col ${cls}">${list.map((p, i) => `<a class="hxE-img${i === 0 ? ' is-on' : ''}" href="${href(p)}" aria-label="${esc(p.title)}"><img src="${cov(p)}" alt="" style="object-position:${covPos(p)}" /></a>`).join('')}</div>`;
  const E = `<section class="band dark hx hxE" data-auto="3800">
  ${glow}
  <div class="hxE-stage">
    ${col(left, 'hxE-left')}
    <div class="hxE-mid">${title()}
      <div class="hx-caps hxE-caps">${capsHtml}</div>
      <div class="hxE-btns"><a class="btn" href="${url(l, R.projects)}">${'See all projects'}</a></div>
    </div>
    ${col(right, 'hxE-right')}
  </div>
</section>`;

  return [
    { name: 'Spotlight', idea: 'The one in the open preview: lit centre frame, floating project tiles, scroll depth. (Kumo)', html: null },
    { name: 'Cinematic', idea: 'Your work full-bleed behind everything, slow zoom and wipe between projects; big headline bottom-left, counter and progress bottom-right. (Phenomenon “AI Energy”)', html: A },
    { name: 'Statement', idea: 'A big sentence about what you do; the words light up as you scroll, with small project images inline between them. (Nixtio)', html: B },
    { name: 'Bands', idea: 'Two crossing bands of your projects scroll in opposite directions over a giant outlined name; scrolling the page speeds them up. (Collusion)', html: C },
    { name: 'Torch', idea: 'All your projects in a dark grid; an orange light follows the cursor and reveals them in colour. Drifts by itself on phones. (orange-lit 3D shots)', html: D },
    { name: 'Split', idea: 'Headline in the centre between two tall project images that swap with a vertical wipe and drift on scroll and mouse. (Nixtio hero)', html: E },
  ];
}
