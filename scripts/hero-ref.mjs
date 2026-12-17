// HERO REFERENCE LAB (lab/hero-ref branch only — never merged).
// Hero examples derived from two references the user picked:
//  • Kris Anfalova, "Design Studio Portfolio" (Dribbble 27820202): giant logotype that shrinks into the
//    header, a curved strip of project thumbnails, a statement with one italic-serif accent word in colour
//    that fills in on scroll, a rolling "Idea / Conception* / Launch" word stack over a dot-matrix field.
//  • Phenomenon Studio (phenomenonstudio.com): mono uppercase eyebrow + badge, left headline, orange + dark
//    pill buttons, a showreel card beside an intro and a numbers grid, results-first case cards, and the
//    next section sliding over with a notched top edge.
export function heroRefOptions({ l, t, projects, slides, url, a, esc, R }) {
  const href = (p) => url(l, R.project(p.slug));
  const bySlug = (s) => projects.find((p) => p.slug === s);
  const cov = (p) => a(p.cover);
  const pos = (p) => p.focus || '50% 50%';
  const big = (p) => a(p.hero || p.cover);
  const bigPos = (p) => (p.hero ? p.heroFocus || '50% 50%' : p.focus || '50% 50%');
  const lines = (arr) => arr.map((x, i) => `<span class="hr-line"><span style="--i:${i}">${x}</span></span>`).join(' ');
  const em = (w) => `<em class="hr-em">${esc(w)}</em>`;
  const notch = `<div class="hr-notch" aria-hidden="true"><i></i><b></b><i></i></div>`;

  // ---------- 1. Logotype (Anfalova hero) ----------
  const strip = projects.map((p) => `<a class="hr1-card" href="${href(p)}"><img src="${cov(p)}" alt="${esc(p.title)}" style="object-position:${pos(p)}" loading="lazy" /></a>`).join('');
  const st1 = 'Brand identities, * interfaces and illustration — one designer, from the first sketch to launch.';
  let k = 0;
  const statement1 = st1
    .split(' ')
    .map((w) => (w === '*' ? '' : w === 'interfaces' ? `<span class="hr-fw" data-k="${k++}">${em('interfaces')}</span>` : `<span class="hr-fw" data-k="${k++}">${esc(w)}</span>`))
    .filter(Boolean)
    .join(' ');
  const O1 = `<section class="band dark hr hr1">
  <div class="wrap hr1-top">
    <p class="hr1-logo" aria-hidden="true"><span>Fadi Pierre</span> ${em('Saati')}</p>
    <p class="hr1-meta"><span class="hr1-dot"></span>${esc(t.heroTitle)}<br /><span class="hr-muted">10+ years · ${projects.length} projects</span></p>
  </div>
  <div class="hr1-strip" aria-label="Projects"><div class="hr1-track">${strip}${strip}</div></div>
  <div class="wrap"><h1 class="hr1-text">${statement1}</h1></div>
</section>`;

  // ---------- 2. Studio (Phenomenon hero) ----------
  const reel = slides.map((p, i) => `<img class="hr2-shot${i === 0 ? ' is-on' : ''}" src="${big(p)}" alt="" style="object-position:${bigPos(p)}" />`).join('');
  const nums = [
    ['22', '%', 'conversion on landing pages I designed and coded for OQtima'],
    ['+30', '%', 'online bookings for MoveWash after my booking-flow redesign'],
    ['+18', '%', 'followers for Cheeer under my social media direction'],
    ['40', '+', 'banners and social assets a month, in 4 language markets'],
  ];
  const O2 = `<section class="band dark hr hr2">
  <div class="wrap">
    <p class="hr-eyebrow"><span>${esc(t.heroTitle)} · Barcelona</span><span class="hr-badge"><i aria-hidden="true">✱</i> TopSpin 2K25 cover artist</span></p>
    <h1 class="hr2-title">${lines(['Brand, interface and illustration', 'design that people recognise', `in a few ${em('seconds')}.`])}</h1>
    <div class="hr2-btns"><a class="hr-btn hr-btn-o" href="${url(l, R.contact)}">${esc(t.contact)} <span aria-hidden="true">→</span></a><a class="hr-btn hr-btn-d" href="${url(l, R.projects)}">See all projects <span aria-hidden="true">→</span></a></div>
    <div class="hr2-grid">
      <a class="hr2-reel" href="${url(l, R.projects)}" data-auto="2600">${reel}<span class="hr2-tag">Showreel 2015—26 <i aria-hidden="true">▸</i></span><span class="hr2-cursor" aria-hidden="true">View</span></a>
      <div class="hr2-side">
        <p class="hr2-intro">I work with startups, game studios, fintech and football clubs that need a brand, a product or a campaign to look right in every language and on every screen.</p>
        <p class="hr-eyebrow hr2-small"><span>In numbers</span></p>
        <dl class="hr2-nums">${nums.map(([n, u, d]) => `<div><dt><span class="hr-count" data-to="${n}">${n.startsWith('+') ? '+0' : '0'}</span>${u}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
      </div>
    </div>
  </div>
  ${notch}
</section>`;

  // ---------- 3. Roller (Anfalova "Idea / Conception* / Launch") ----------
  const roll = [
    ['Brand identity', 'exwalt-branding'],
    ['Interfaces', 'xibarri-uxui-case-study'],
    ['Illustration', 'topspin-2k25-illustration'],
    ['Posters', 'xxxiii-diada-castellers-de-sants-poster-design'],
    ['Social media', 'social-media'],
    ['Mascots', 'oquro-mascot-design'],
  ];
  const O3 = `<section class="band dark hr hr3">
  <canvas class="hr3-dots" aria-hidden="true"></canvas>
  <div class="wrap hr3-in">
    <p class="hr-eyebrow hr3-eye"><span>Fadi Pierre Saati</span><span class="hr-muted">${esc(t.heroTitle)}</span></p>
    <h1 class="hr-sr">${esc(t.heroTitle)} — ${roll.map((r) => r[0]).join(', ')}</h1>
    <div class="hr3-stage" aria-hidden="true">
      <ul class="hr3-roll">${roll.map(([w], i) => `<li class="hr3-w" style="--n:${i}">${esc(w)}</li>`).join('')}</ul>
      <div class="hr3-cards">${roll.map(([, s], i) => { const p = bySlug(s); return p ? `<a class="hr3-card${i === 0 ? ' is-on' : ''}" href="${href(p)}" tabindex="-1"><img src="${cov(p)}" alt="" style="object-position:${pos(p)}" /><span>${esc(p.title)}</span></a>` : ''; }).join('')}</div>
    </div>
    <p class="hr3-foot"><a class="hr-btn hr-btn-d" href="${url(l, R.projects)}">See all projects <span aria-hidden="true">→</span></a></p>
  </div>
</section>`;

  // ---------- 4. Results (Phenomenon "Results you could put in a board deck") ----------
  const res = [
    { co: 'OQtima', tag: 'Landing pages', n: '22%', d: 'conversion rate on landing pages I designed and coded', p: bySlug('oqtima-portal-uxui-design') },
    { co: 'MoveWash', tag: 'Booking flow', n: '+30%', d: 'online bookings after the booking-flow redesign', p: null },
    { co: 'Cheeer', tag: 'Social media', n: '+18%', d: 'followers under my visual direction', p: null },
    { co: '2K', tag: 'Illustration', n: 'Cover', d: 'tennis stars illustrated for TopSpin 2K25', p: bySlug('topspin-2k25-illustration') },
  ];
  const O4 = `<section class="band dark hr hr4">
  <div class="wrap">
    <p class="hr-eyebrow"><span>${esc(t.heroTitle)}</span><span class="hr-muted">${esc(t.heroSub)}</span></p>
    <div class="hr4-head">
      <h1 class="hr4-title">${lines(['Design you can', `put ${em('numbers')} on.`])}</h1>
      <div class="hr2-btns"><a class="hr-btn hr-btn-o" href="${url(l, R.contact)}">${esc(t.contact)} <span aria-hidden="true">→</span></a><a class="hr-btn hr-btn-d" href="${url(l, R.projects)}">See all projects <span aria-hidden="true">→</span></a></div>
    </div>
    <div class="hr4-cards">${res
      .map(
        (r, i) => `<${r.p ? `a href="${href(r.p)}"` : 'div'} class="hr4-card" style="--i:${i}">
        <p class="hr4-co"><b>${esc(r.co)}</b><span>${esc(r.tag)}</span></p>
        <div class="hr4-media">${r.p ? `<img src="${cov(r.p)}" alt="" style="object-position:${pos(r.p)}" />` : `<span class="hr4-ph">${esc(r.co)}</span>`}</div>
        <p class="hr4-n">${esc(r.n)}</p><p class="hr4-d">${esc(r.d)}</p>
      </${r.p ? 'a' : 'div'}>`,
      )
      .join('')}</div>
  </div>
  ${notch}
</section>`;

  return [
    { name: 'Logotype', from: 'Anfalova', idea: 'Your name as a giant logotype (“Saati” in an orange italic serif) that shrinks away as you scroll; under it a curved strip of all your projects drifting sideways; then a statement whose words fill in as you scroll.', html: O1 },
    { name: 'Studio', from: 'Phenomenon', idea: 'Small uppercase label with a “TopSpin 2K25 cover artist” badge, a left-aligned headline revealed line by line, orange + dark pill buttons, then a showreel card of your work beside an intro and your real numbers (22%, +30%, +18%, 40+) counting up. The next section slides over it with a notched edge.', html: O2 },
    { name: 'Roller', from: 'Anfalova', idea: 'A rolling stack of what you do (Brand identity / Interfaces* / Illustration…), the middle word in orange italic, with the matching project card beside it; behind, a dot-matrix field that glows orange around the cursor.', html: O3 },
    { name: 'Results', from: 'Phenomenon', idea: '“Design you can put numbers on.” with four results-first cards (OQtima 22%, MoveWash +30%, Cheeer +18%, 2K cover) that rise in one by one and lift on hover.', html: O4 },
  ];
}
