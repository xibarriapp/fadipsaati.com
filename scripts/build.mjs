// Static site build. Zero dependencies: `node scripts/build.mjs` writes ./dist.
// Content: content/site.json. Styles: src/styles/site.css. Client JS: src/scripts/site.js.
// Env: SITE_BASE (path the site is served under, e.g. "/fadipsaati.com/pr-2"; default ""),
//      SITE_ORIGIN (default https://fadipsaati.com), SITE_NOINDEX=1 for Previews.
// See docs/architecture.md#build.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { heroOptions } from './hero-options.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const BASE = (process.env.SITE_BASE || '').replace(/\/+$/, '');
const ORIGIN = (process.env.SITE_ORIGIN || 'https://fadipsaati.com').replace(/\/+$/, '');
const SITE = ORIGIN + BASE;
const NOINDEX = process.env.SITE_NOINDEX === '1';
/** Prefixes a site-absolute path (e.g. "/img/x.webp") with BASE. */
const a = (path) => `${BASE}${path}`;
const D = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const UI = JSON.parse(readFileSync(join(ROOT, 'content/ui.json'), 'utf8'));

/** English at the root, every other Locale under its prefix (docs/domain.md#languages). */
export const LOCALES = ['en', 'es', 'ca', 'fr', 'pt', 'it'];
const HTML_LANG = { en: 'en', es: 'es', ca: 'ca', fr: 'fr', pt: 'pt-BR', it: 'it' };
const LANG_NAME = { en: 'English', es: 'Castellano', ca: 'Català', fr: 'Français', pt: 'Português (Brasil)', it: 'Italiano' };
const EMAIL = 'fadi.saati.94@gmail.com';
const PHONE = '+34 604 106 354';
const PHONE_HREF = 'tel:+34604106354';
const LINKEDIN = 'https://www.linkedin.com/in/fadisaati';
const BEHANCE = 'https://www.behance.net/fadipsaati';
const YEAR = new Date().getUTCFullYear();

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const prefix = (l) => (l === 'en' ? '' : `/${l}`);
const url = (l, path = '/') => `${BASE}${prefix(l)}${path}`;
/** Same as url() but without BASE: for canonical/hreflang, which add SITE (origin + BASE). */
const route = (l, path = '/') => `${prefix(l)}${path}`;

/** Routes, as paths without the Locale prefix. */
const R = {
  home: '/',
  projects: '/projects/',
  project: (slug) => `/projects/${slug}/`,
  about: '/about/',
  contact: '/contact/',
};

// ---------- assets with content hashes (long cache) ----------
const hashed = (rel, out) => {
  const buf = readFileSync(join(ROOT, rel));
  const h = createHash('sha256').update(buf).digest('hex').slice(0, 10);
  const name = out.replace(/(\.\w+)$/, `.${h}$1`);
  mkdirSync(join(DIST, '_assets'), { recursive: true });
  writeFileSync(join(DIST, '_assets', name), buf);
  return a(`/_assets/${name}`);
};

// ---------- helpers ----------
function tr(l, x) {
  return (x && D.tr[l] && D.tr[l][x]) || x;
}

/** A short line with no closing punctuation, between paragraphs, is a subheading. */
function textParts(t) {
  const lines = String(t || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  return lines.map((s, i) => ({
    text: s,
    head: i > 0 && i < lines.length - 1 && s.length <= 48 && !/[.,;:!?…)]$/.test(s),
  }));
}

const projects = D.projects;
/** Projects named by slug in a site.json list (heroSlides, selectedWork); falls back to the first `n`. */
const pick = (slugs, n) =>
  (slugs || projects.slice(0, n).map((p) => p.slug)).map((slug) => {
    const p = projects.find((x) => x.slug === slug);
    if (!p) throw new Error(`content/site.json: unknown Project "${slug}"`);
    return p;
  });
const kindLabel = (l, p) => (p.kind === 'case' ? D.i18n[l].caseStudy : tr(l, p.sub));
const tagNames = [];
projects.forEach((p) => p.tags.forEach((n) => tagNames.includes(n) || tagNames.push(n)));

// ---------- shared chrome ----------
const ICON_GLOBE =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"></path></svg>';
const ICON_CHEV =
  '<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>';
const ICON_CHECK =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const ICON_SUN =
  '<svg class="i-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>';
const ICON_MOON =
  '<svg class="i-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"></path></svg>';

/** Letter-by-letter "roll" label for nav links: screen readers get the plain word (aria-label). */
function roll(text) {
  const chars = [...text]
    .map((c, i) => {
      const ch = c === ' ' ? '&nbsp;' : esc(c);
      return `<span class="ch" style="--i:${i}" data-c="${c === ' ' ? '\u00a0' : esc(c)}">${ch}</span>`;
    })
    .join('');
  return `<span class="roll-word" aria-hidden="true">${chars}</span>`;
}

function navLinks(l, path = '') {
  const t = D.i18n[l];
  const cur = (route) => (path.startsWith(route) ? ' aria-current="page"' : '');
  return `<a class="navlink roll" href="${url(l, R.projects)}" aria-label="${esc(t.work)} (${projects.length})"${cur(R.projects)}>${roll(t.work)}<sup aria-hidden="true">(${projects.length})</sup></a>
<a class="navlink roll" href="${url(l, R.about)}" aria-label="${esc(t.about)}"${cur(R.about)}>${roll(t.about)}</a>
<a class="navlink roll" href="${url(l, R.contact)}" aria-label="${esc(t.contact)}"${cur(R.contact)}>${roll(t.contact)}</a>`;
}

function header(l, path) {
  const t = D.i18n[l];
  const u = UI[l];
  const opts = LOCALES.map(
    (code) => `<li><a class="lang-opt" role="option" lang="${HTML_LANG[code]}" hreflang="${HTML_LANG[code]}" data-lang="${code}" href="${url(code, path)}" aria-selected="${code === l}"><span class="lang-name">${LANG_NAME[code]}</span><span class="lang-code">${code.toUpperCase()}</span>${code === l ? `<span class="lang-check">${ICON_CHECK}</span>` : '<span></span>'}</a></li>`,
  ).join('');
  return `<a class="skip" href="#main">${esc(u.skip)}</a>
<header class="hdr"><div class="wrap hdr-in">
<a class="logo" href="${url(l, R.home)}" aria-label="Fadi Pierre Saati — ${esc(t.home)}"><img class="logo-img logo-dark" src="${a('/img/brand/logo-dark.webp')}" alt="Fadi Pierre Saati — Senior Brand &amp; Digital Designer · Illustrator" width="279" height="44" /><img class="logo-img logo-light" src="${a('/img/brand/logo-light.webp')}" alt="" width="279" height="44" /></a>
<nav class="nav" aria-label="${esc(u.mainNav)}">${navLinks(l, path)}</nav>
<div class="tools2">
  <div class="langsel">
    <button class="lang-btn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="lang-menu" aria-label="${esc(u.language)}: ${LANG_NAME[l]}">${ICON_GLOBE}<span>${l.toUpperCase()}</span>${ICON_CHEV}</button>
    <button class="lang-scrim" type="button" aria-label="${esc(u.closeMenu)}" tabindex="-1" hidden></button>
    <ul class="lang-menu" id="lang-menu" role="listbox" aria-label="${esc(u.language)}" hidden>${opts}</ul>
  </div>
  <button class="theme-btn" type="button" aria-label="${esc(u.toggleTheme)}">${ICON_SUN}${ICON_MOON}</button>
</div>
</div></header>`;
}

function cta(l) {
  const t = D.i18n[l];
  return `<section class="cta-sec"><div class="wrap"><div class="cta-box" data-rv="frame">
<h2 class="h3 cta-title" data-rv="title">${words(t.cta)}</h2>
<div class="cta-side"><p class="small">${esc(t.ctaLede)}</p><a class="btn cta-btn" href="${url(l, R.contact)}">${esc(t.contact)} <span aria-hidden="true">→</span></a></div>
</div></div></section>`;
}

function footer(l) {
  const t = D.i18n[l];
  return `<footer class="band dark ftr"><div class="wrap">
<div class="ftr-main" data-rv="up">
  <a class="symbol-btn" href="${url(l, R.home)}" aria-label="${esc(t.homeLbl)}"><img src="${a('/img/brand/symbol.webp')}" alt="" width="96" height="98" /></a>
  <div class="ftr-cols">
    <nav class="ftr-col" aria-label="Footer">${navLinks(l)}</nav>
    <div class="ftr-col"><a class="navlink" href="mailto:${EMAIL}">${EMAIL}</a><a class="navlink" href="${PHONE_HREF}">${PHONE}</a><a class="navlink" href="${LINKEDIN}" rel="noopener">LinkedIn ↗</a></div>
  </div>
</div>
<div class="ftr-bottom"><span>© ${YEAR} Fadi Pierre Saati. ${esc(t.rights)}</span><span>fadipsaati.com</span></div>
</div></footer>`;
}

function crumbs(l, items) {
  const li = items
    .map((c, i) => {
      const last = i === items.length - 1;
      const inner = last
        ? `<span class="crumb-current" aria-current="page">${esc(c.label)}</span>`
        : `<a class="crumb-link" href="${c.href}">${esc(c.label)}</a><span class="crumb-sep" aria-hidden="true">/</span>`;
      return `<li>${inner}</li>`;
    })
    .join('');
  return `<nav class="crumbs" aria-label="${esc(UI[l].breadcrumb)}"><ol>${li}</ol></nav>`;
}

function card(l, p, sub, cls = 'card') {
  return `<a class="${cls}" href="${url(l, R.project(p.slug))}" data-tags="${esc(JSON.stringify(p.tags))}"><span class="ph card-img"><img class="fill" src="${a(p.cover)}" alt="${esc(p.title)}" loading="lazy" decoding="async" /></span><span class="card-meta"><span class="card-title">${esc(p.title)}</span>${sub ? `<span class="card-sub">${esc(sub)}</span>` : ''}</span></a>`;
}

/** Home About numbers as odometer reels (they roll up when scrolled into view; see site.js). */
function homeStats(l) {
  const t = D.i18n[l];
  return [
    ['8', '+', t.yearsExp],
    [String(projects.length), '', t.projectsShown],
    [String(D.clients.length), '', t.brands],
    ['6', '+', t.langsSpoken],
  ]
    .map(
      ([v, plus, lab]) => `<div class="ab-stat"><dt class="ab-lab">${esc(lab)}</dt><dd class="ab-n" aria-label="${v}${plus}">${[...v]
        .map((d) => `<span class="ab-roll" data-d="${d}" aria-hidden="true"><span class="ab-reel">${'0123456789'.split('').map((x) => `<span>${x}</span>`).join('')}</span></span>`)
        .join('')}${plus ? `<span class="ab-plus" aria-hidden="true">${plus}</span>` : ''}</dd></div>`,
    )
    .join('');
}

/** Title text split into words that rise in one after another (data-rv="title", see site.js). */
const words = (text) =>
  String(text)
    .split(' ')
    .map((w, i) => `<span class="w" style="--i:${i}"><span>${esc(w)}</span></span>`)
    .join(' ');

// ---------- page shell ----------
/** Runs before first paint so the remembered theme never flashes. Its hash goes into the CSP. */
const THEME_SCRIPT =
  "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')";
/**
 * Every English page: sends the Visitor to the same page in their language. A choice made
 * with the switcher (cookie `lang`) wins; otherwise the first browser language we support.
 * Reads the path at runtime, so it is one script (one CSP hash) for all pages.
 */
const LANG_SCRIPT = `try{var L=${JSON.stringify(LOCALES)},B=${JSON.stringify(BASE)},m=document.cookie.match(/(?:^|; )lang=([a-z]{2})/),c=m&&m[1],n=(navigator.languages||[navigator.language||'']).map(function(x){return String(x).slice(0,2).toLowerCase()}).filter(function(x){return L.indexOf(x)>=0})[0],t=c&&L.indexOf(c)>=0?c:n,p=location.pathname;if(t&&t!=='en'&&p.indexOf(B)===0)location.replace(B+'/'+t+(p.slice(B.length)||'/')+location.search+location.hash)}catch(e){}`;
const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
/** Delivered as a <meta> tag: GitHub Pages cannot set response headers. */
const CSP = [
  "default-src 'self'",
  `script-src 'self' ${sha(THEME_SCRIPT)} ${sha(LANG_SCRIPT)}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  // Embedded prototypes and videos inside Project pages.
  'frame-src https://embed.figma.com https://www.figma.com https://player.vimeo.com https://www.instagram.com',
  "form-action 'self' mailto:",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');
let CSS_URL = '';
let JS_URL = '';

const OG_LOCALE = { en: 'en_GB', es: 'es_ES', ca: 'ca_ES', fr: 'fr_FR', pt: 'pt_BR', it: 'it_IT' };

/** Structured data (schema.org JSON-LD) Google reads: who Fadi is, the site, and each Project. */
const PERSON_ID = `${SITE}/#person`;
function jsonLd(l, extra = []) {
  const t = D.i18n[l];
  const graph = [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Fadi Pierre Saati',
      url: `${SITE}/`,
      image: `${SITE}${D.portrait}`,
      jobTitle: t.heroTitle,
      description: t.seo.aboutDesc,
      email: `mailto:${EMAIL}`,
      address: { '@type': 'PostalAddress', addressLocality: 'Barcelona', addressCountry: 'ES' },
      sameAs: [LINKEDIN, BEHANCE],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      name: 'Fadi Pierre Saati',
      url: `${SITE}/`,
      inLanguage: HTML_LANG[l],
      publisher: { '@id': PERSON_ID },
    },
    ...extra,
  ];
  // "<" escaped so text can never close the script element.
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

function shell(l, path, { title, description, body, image, notFound = false, ld = [] }) {
  const alternates = LOCALES.map(
    (code) => `<link rel="alternate" hreflang="${HTML_LANG[code]}" href="${SITE}${route(code, path)}" />`,
  ).join('\n');
  const canonical = `${SITE}${route(l, path)}`;
  // Share image: a 1200x630 JPG from public/og/ (made by scripts/og-images.py).
  const og = image || '/og/site.jpg';
  if (!existsSync(join(ROOT, 'public', og))) throw new Error(`Missing share image public${og}: run python3 scripts/og-images.py`);
  const ogImage = `${SITE}${og}`;
  return `<!doctype html>
<html lang="${HTML_LANG[l]}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${canonical}" />
${alternates}
<link rel="alternate" hreflang="x-default" href="${SITE}${path}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${canonical}" />
<meta property="og:site_name" content="Fadi Pierre Saati" />
<meta property="og:locale" content="${OG_LOCALE[l]}" />
<meta property="og:image" content="${ogImage}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:type" content="image/jpeg" />
<meta name="twitter:card" content="summary_large_image" />
${notFound ? '' : jsonLd(l, ld)}
<meta name="theme-color" content="#121110" />
<meta http-equiv="Content-Security-Policy" content="${CSP}" />${NOINDEX ? '\n<meta name="robots" content="noindex" />' : ''}
<link rel="icon" type="image/png" href="${a('/favicon.png')}" />
<link rel="apple-touch-icon" href="${a('/apple-touch-icon.png')}" />
<link rel="preload" href="${a('/fonts/metropolis-400.woff?v=2')}" as="font" type="font/woff" crossorigin />
<script>${THEME_SCRIPT}</script>${l === 'en' && !notFound ? `\n<script>${LANG_SCRIPT}</script>` : ''}
<link rel="stylesheet" href="${CSS_URL}" />
<script src="${JS_URL}" defer></script>
</head>
<body data-lang="${l}">
${header(l, path)}
<main id="main">
${body}
</main>
${cta(l)}
${footer(l)}
</body>
</html>
`;
}

// ---------- pages ----------
function homePage(l) {
  const t = D.i18n[l];
  const u = UI[l];
  // Hero slider: the Projects listed in content/site.json → heroSlides (in that order).
  const slides = pick(D.heroSlides, 5);
  const N = slides.length;
  // Hero "Spotlight" (design_system.md → Home hero; from the Dribbble web-animation references):
  // blur-in headline, one project in a lit frame in the centre, other projects floating around it
  // (mouse parallax), an oversized wordmark behind, and scroll-linked depth.
  const ARROW_L =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg>';
  const ARROW_R =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>';
  const blurWords = (text, from = 0) =>
    String(text)
      .split(' ')
      .map((w, i) => `<span class="sp-w" style="--i:${i + from}">${esc(w)}</span>`)
      .join(' ');
  const slideImgs = slides
    .map(
      (p, i) =>
        `<a class="sp-slide${i === 0 ? ' is-on' : ''}" href="${url(l, R.project(p.slug))}" role="group" aria-roledescription="${esc(u.slide)}" aria-label="${i + 1} / ${N}: ${esc(p.title)}"${i === 0 ? '' : ' tabindex="-1" aria-hidden="true"'}><img src="${a(p.hero || p.cover)}" alt="${esc(p.title)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="object-position: ${p.hero ? p.heroFocus || '50% 50%' : p.focus || '50% 50%'}" /></a>`,
    )
    .join('\n      ');
  const caps = slides
    .map(
      (p, i) =>
        `<a class="sp-cap${i === 0 ? ' is-on' : ''}" href="${url(l, R.project(p.slug))}"${i === 0 ? '' : ' tabindex="-1" aria-hidden="true"'}><span class="sp-name">${esc(p.title)}</span><span class="sp-kind">${esc(kindLabel(l, p))} — ${esc(t.view)} <span aria-hidden="true">→</span></span></a>`,
    )
    .join('');
  const bars = slides.map((p, i) => `<button type="button" class="sp-bar${i === 0 ? ' is-on' : ''}" data-i="${i}" aria-label="${i + 1} / ${N}: ${esc(p.title)}"><i></i></button>`).join('');
  const floats = pick(D.heroFloats || [], 4)
    .map((p, i) => `<a class="sp-tile sp-t${i + 1}" href="${url(l, R.project(p.slug))}" tabindex="-1" aria-hidden="true" style="--k:${i}"><img src="${a(p.cover)}" alt="" loading="lazy" decoding="async" style="object-position:${p.focus || '50% 50%'}" /></a>`)
    .join('');
  const heroWords = String(t.heroTitle).split(' ').length;
  const body = `<section class="band dark hero sp" data-auto="4500">
  <div class="sp-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap sp-head"><h1 class="sp-title"><span class="h2 sp-l1">${blurWords(t.heroTitle)}</span><span class="sp-l2">${blurWords(t.heroSub, heroWords)}</span></h1></div>
  <div class="sp-stage" role="region" aria-roledescription="${esc(u.carousel)}" aria-label="${esc(t.selected)}">
    <p class="sp-mark" aria-hidden="true">Fadi Pierre Saati</p>
    <div class="sp-tiles">${floats}</div>
    <div class="sp-frame">
      ${slideImgs}
    </div>
    <button class="sp-arrow sp-prev" type="button" data-dir="-1" aria-label="${esc(t.prevSlideLbl)}">${ARROW_L}</button>
    <button class="sp-arrow sp-next" type="button" data-dir="1" aria-label="${esc(t.nextSlideLbl)}">${ARROW_R}</button>
  </div>
  <div class="wrap sp-foot">
    <div class="sp-caps" aria-live="polite">${caps}</div>
    <div class="sp-bars">${bars}</div>
  </div>
</section>
<section class="band dark ab" aria-labelledby="home-about-title"><div class="wrap">
  <div class="ab-top">
    <a class="ab-photo" data-rv="wipe" href="${url(l, R.about)}" tabindex="-1" aria-hidden="true"><img src="${a(D.portrait)}" alt="" loading="lazy" decoding="async" /></a>
    <div class="ab-text">
      <h2 class="h3 ab-head" id="home-about-title" data-rv="title">${words(t.about)}</h2>
      <p class="ab-p" data-rv="up">${esc(D.about[l][0])}</p>
      <dl class="ab-stats" data-rv="stagger">${homeStats(l)}</dl>
      <a class="ab-link" data-rv="up" href="${url(l, R.about)}"><span class="u">${esc(t.about)}</span> <span aria-hidden="true">→</span></a>
    </div>
  </div>
</div>
</section>
<section class="band dark"><div class="wrap sec sec-work">
<div class="head-row"><h2 class="h3 head-title" data-rv="title">${words(t.selected)}</h2><p class="small head-side" data-rv="up">${esc(t.workLede)}</p></div>
<div class="grid2" data-rv="stagger">${pick(D.selectedWork, 4)
    .map((p) => card(l, p, kindLabel(l, p)))
    .join('')}</div>
<div class="center" data-rv="up"><a class="textlink" href="${url(l, R.projects)}"><span class="u">${esc(t.all)} (${projects.length})</span> <span aria-hidden="true">→</span></a></div>
</div></section>`;
  return shell(l, R.home, {
    title: t.seo.homeTitle,
    description: t.seo.homeDesc,
    body,
  });
}

function projectsPage(l) {
  const t = D.i18n[l];
  const u = UI[l];
  const tags = ['All', ...tagNames]
    .map(
      (n) =>
        `<button class="tagbtn" type="button" data-tag="${esc(n)}" aria-pressed="${n === 'All'}">${esc(n === 'All' ? t.allTag : n)}</button>`,
    )
    .join('');
  const body = `<section class="band dark"><div class="wrap sec page-top">
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.work }])}
<div class="head-row"><h1 class="h1" data-rv="title">${words(t.work)}</h1><p class="small head-side" data-rv="up">${esc(t.workLede)}</p></div>
<div class="tagbar" data-rv="up" role="group" aria-label="${esc(u.filter)}">${tags}</div>
<div class="grid2 project-grid" data-rv="stagger">${projects.map((p) => card(l, p, p.tags.join(' · '))).join('')}</div>
</div></section>`;
  return shell(l, R.projects, { title: `${t.seo.workTitle} — Fadi Pierre Saati`, description: t.seo.workDesc, body });
}

function blockHtml(l, b, p) {
  switch (b.kind) {
    case 'img':
      return `<figure class="shot flow-img"><img class="nat" src="${a(b.src)}" alt="${esc(b.alt || p.title)}" loading="lazy" decoding="async" /></figure>`;
    case 'grid':
      // ratio (e.g. "4/5"): every tile cropped to the same shape, like an Instagram feed.
      return `<div class="flow-grid${b.ratio ? ' flow-feed' : ''}"${b.ratio ? ` style="--ratio:${esc(b.ratio)}"` : ''}>${b.items
        .map(
          (g) =>
            `<figure class="shot"><img class="nat" src="${a(g.src)}" alt="${esc(g.alt || p.title)}" loading="lazy" decoding="async" /></figure>`,
        )
        .join('')}</div>`;
    case 'instagram':
      // Instagram's official post embeds (carousels swipe, reels play). Height comes from the embed (site.js).
      return `<div class="ig-grid">${b.posts
        .map(
          (code, i) =>
            `<div class="ig-post"><iframe src="https://www.instagram.com/p/${esc(code)}/embed/" title="${esc(`@${b.account} — Instagram post ${i + 1}`)}" loading="lazy" scrolling="no" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" sandbox="allow-same-origin allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe></div>`,
        )
        .join('')}</div>`;
    case 'head':
      // A brand or part heading inside a Project page; `note` is an optional handle such as @account.
      return `<h2 class="flow-head">${esc(tr(l, b.text))}${b.note ? ` <span>${esc(b.note)}</span>` : ''}</h2>`;
    case 'video':
      // Vertical videos with sound and controls; the visitor presses play (site.js: one at a time).
      return `<div class="flow-grid flow-videos">${b.items
        .map(
          (v) =>
            `<figure class="shot"><video src="${a(v.src)}" poster="${a(v.poster)}" controls playsinline preload="metadata" aria-label="${esc(v.alt || p.title)}"></video></figure>`,
        )
        .join('')}</div>`;
    case 'text':
      return `<div class="flow-text">${textParts(tr(l, b.text))
        .map((x) => (x.head ? `<h3 class="ft-head">${esc(x.text)}</h3>` : `<p class="ft-p">${esc(x.text)}</p>`))
        .join('')}</div>`;
    case 'link':
      return `<a class="flow-link" href="${esc(b.href)}" rel="noopener"><span class="u">${esc(b.text)}</span> <span aria-hidden="true">↗</span></a>`;
    case 'embed':
      return `<div class="flow-frame"><iframe src="${esc(b.href)}" title="${esc(`${p.title} — ${tr(l, b.text)}`)}" loading="lazy" allowfullscreen allow="fullscreen; autoplay; picture-in-picture" sandbox="allow-same-origin allow-scripts allow-pointer-lock allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe></div>`;
    default:
      throw new Error(`Unknown block kind "${b.kind}" in ${p.slug}`);
  }
}

function projectPage(l, p, idx) {
  const t = D.i18n[l];
  const sm = p.summary;
  const summary = sm
    ? `<dl class="flow-summary">${[
        [t.role, sm.role],
        [t.context, sm.context],
        [t.status, sm.status],
        [t.success, sm.success],
      ]
        .map(([a, v]) => `<div><dt>${esc(a)}</dt><dd>${esc(tr(l, v))}</dd></div>`)
        .join('')}</dl>`
    : '';
  const more = [1, 2, 3].map((k) => projects[(idx + k) % projects.length]);
  const body = `<section class="band dark"><div class="wrap sec page-top">
<div class="back-row" data-rv="up"><a class="back-btn" href="${url(l, R.projects)}" data-back><span class="back-arrow" aria-hidden="true">←</span> ${esc(t.back)}</a>
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.work, href: url(l, R.projects) }, { label: p.title }])}</div>
${p.kind === 'case' ? `<p class="small eyebrow-s">${esc(t.caseStudy)}</p>` : ''}
<h1 class="h2" data-rv="title">${words(p.title)}</h1>
<p class="flow-sub" data-rv="up">${esc(tr(l, p.sub))}</p>
${summary}
<div class="flow">
${p.blocks.map((b) => blockHtml(l, b, p)).join('\n')}
</div>
<div class="back-end" data-rv="up"><a class="back-btn" href="${url(l, R.projects)}" data-back><span class="back-arrow" aria-hidden="true">←</span> ${esc(t.back)}</a></div>
<div class="more-head"><h2 class="h3" data-rv="title">${words(t.moreProjects)}</h2></div>
<div class="grid3" data-rv="stagger">${more.map((m) => card(l, m, '', 'card')).join('')}</div>
</div></section>`;
  return shell(l, R.project(p.slug), {
    title: `${p.title} — ${tr(l, p.sub)} — Fadi Pierre Saati`,
    description: tr(l, p.seo),
    ld: [
      {
        '@type': 'CreativeWork',
        name: p.title,
        headline: `${p.title} — ${tr(l, p.sub)}`,
        description: tr(l, p.seo),
        url: `${SITE}${route(l, R.project(p.slug))}`,
        image: `${SITE}${p.cover}`,
        keywords: p.tags.join(', '),
        inLanguage: HTML_LANG[l],
        author: { '@id': PERSON_ID },
        creator: { '@id': PERSON_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: `${SITE}${route(l, R.home)}` },
          { '@type': 'ListItem', position: 2, name: t.work, item: `${SITE}${route(l, R.projects)}` },
          { '@type': 'ListItem', position: 3, name: p.title },
        ],
      },
    ],
    body,
    image: `/og/${p.slug}.jpg`,
  });
}


/** About page: what Fadi does, as a large typographic list (content/site.json "bring"). */
function bring(l) {
  const t = D.i18n[l];
  return `<section class="do" aria-labelledby="do-title">
<h2 class="h3 sec-title" id="do-title" data-rv="title">${words(t.bringTitle)}</h2>
<ul class="do-list" data-rv="stagger">
  ${D.bring.map((b) => `<li class="do-item"><h3 class="do-h">${esc(b.title[l])}</h3><p class="do-p">${esc(b.text[l])}</p></li>`).join('\n  ')}
</ul>
</section>`;
}



/** Software tile: the tool's logo if public/img/tools/<slug>.svg|png exists (files supplied by Fadi), else its two letters. */
const toolIcon = (name) => {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  for (const ext of ['svg', 'png', 'webp']) {
    const p = `/img/tools/${slug}.${ext}`;
    if (existsSync(join(ROOT, 'public', p))) return `<span class="sw-ic sw-logo" aria-hidden="true"><img src="${a(p)}" alt="" loading="lazy" /></span>`;
  }
  return `<span class="sw-ic" aria-hidden="true">${esc(D.toolAbbr[name] || name.slice(0, 2))}</span>`;
};

/** "Download CV" button, only when the PDF is in public/ (it is published only once Fadi approves). */
const cvBtn = (l) =>
  D.cv && existsSync(join(ROOT, 'public', D.cv))
    ? `<a class="btn cv-btn" data-rv="up" href="${a(D.cv)}" download>${esc(D.i18n[l].cvBtn)} <span>${esc(D.i18n[l].cvNote)}</span></a>`
    : '';

/** About page: a compact résumé — experience (open a role for its results) beside education, languages,
 *  software, skills and volunteering. Inspired by one-page "About me" sheets in designers' PDF portfolios. */
function resume(l) {
  const t = D.i18n[l];
  const fmt = new Intl.DateTimeFormat(HTML_LANG[l], { month: 'short', year: 'numeric' });
  const when = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    return fmt.format(new Date(Date.UTC(y, m - 1, 15)));
  };
  const key = (x) => `${x.end || '9999-99'}|${x.start}`;
  const jobs = [...D.experience]
    .sort((x, y) => key(y).localeCompare(key(x)))
    .map(
      (x) => `<li><details class="rx"><summary><span class="rx-when"><time datetime="${x.start}">${esc(when(x.start))}</time> – ${x.end ? `<time datetime="${x.end}">${esc(when(x.end))}</time>` : esc(t.present)}</span><span class="rx-role">${esc(x.role[l])}</span><span class="rx-co">${esc(x.company)} · ${esc(x.type[l])} · ${esc(x.mode[l])}</span><span class="rx-plus" aria-hidden="true"></span></summary><ul class="xp-points">${x.points[l].map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul></details></li>`,
    )
    .join('\n    ');
  const names = new Intl.DisplayNames([HTML_LANG[l]], { type: 'language' });
  const cap = (s) => s.charAt(0).toLocaleUpperCase(HTML_LANG[l]) + s.slice(1);
  const STEP = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6, native: 6 };
  const langs = D.languages
    .map((g) => {
      const n = STEP[g.level] || 1;
      return `<li class="lg"><span class="lg-name">${esc(g.name ? g.name[l] : cap(names.of(g.code)))}</span><span class="lg-bar" aria-hidden="true">${'<b></b>'.repeat(n)}${'<s></s>'.repeat(6 - n)}</span><span class="lg-lv">${esc(g.level === 'native' ? t.lvNative : g.level)}</span></li>`;
    })
    .join('');
  const block = (title, inner) => `<div class="rs-block"><h3 class="skill-h">${esc(title)}</h3>${inner}</div>`;
  const rows = (items) => `<ul class="study-list">${items.map(([y, m]) => `<li class="study"><span class="study-y">${esc(y)}</span><span class="study-main">${m}</span></li>`).join('')}</ul>`;
  return `<section class="rs" aria-labelledby="rs-title">
<div class="rs-head"><h2 class="h3 sec-title" id="rs-title" data-rv="title">${words(t.resumeTitle)}</h2>${cvBtn(l)}</div>
<div class="rs-grid">
  <div class="rs-main" data-rv="up">
    <h3 class="skill-h">${esc(t.experience)}</h3>
    <ul class="rx-list">
    ${jobs}
    </ul>
    <p class="rx-earlier"><span>${esc(t.earlierLbl)} · ${esc(D.earlier.years)}</span>${esc(D.earlier.text[l])}</p>
    <a class="rx-more" href="${LINKEDIN}" target="_blank" rel="noopener">${esc(t.moreLinkedIn)} <span aria-hidden="true">→</span></a>
  </div>
  <aside class="rs-side" data-rv="stagger">
    ${block(t.eduTitle, rows(D.education.map((e) => [e.years, `<strong>${esc(e.field[l])}</strong> <span class="study-school">${esc(e.school)}</span><em>${esc(e.kind[l])}</em>`])))}
    ${block(t.softwareTitle, `<ul class="sw-list">${D.tools.map((x) => `<li class="sw">${toolIcon(x)}<span class="sw-n">${esc(x)}</span></li>`).join('')}</ul>`)}
    ${block(t.langsTitle, `<ul class="lg-list">${langs}</ul>`)}
    ${block(t.skillsTitle, `<p class="tb-text">${D.skills[l].map(esc).join('<i aria-hidden="true"> / </i><span class="sr">, </span>')}</p>`)}
    ${block(t.volTitle, rows(D.volunteering.map((v) => [v.years.endsWith('–') ? `${v.years} ${t.present}` : v.years, `<strong>${esc(v.name)}</strong>`])))}
  </aside>
</div>
</section>`;
}

/** About page: the casteller side, closing the page. The motto stays in Catalan in every language. */
function offscreen(l) {
  const h = D.human;
  return `<section class="off" aria-labelledby="off-title">
  <p class="off-motto" data-rv="title" aria-hidden="true">${words('Força, equilibri, valor i seny')}</p>
  <p class="off-sub" data-rv="up">${esc(D.i18n[l].mottoSub)}</p>
  <div class="off-row">
    <div class="off-photo" data-rv="wipe"><img src="${a(h.photo)}" alt="${esc(h.alt[l])}" loading="lazy" decoding="async" /></div>
    <div class="off-text" data-rv="up">
      <h2 class="h3 off-h" id="off-title">${esc(h.title[l])}</h2>
      ${h.text[l].map((x) => `<p class="ab-p">${esc(x)}</p>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

function aboutPage(l) {
  const t = D.i18n[l];
  const body = `<section class="band dark"><div class="wrap sec page-top">
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.about }])}
<div class="head-row"><h1 class="h1" data-rv="title">${words(t.about)}<span class="ast" aria-hidden="true">*</span></h1><p class="small head-side" data-rv="up">${esc(t.intro)}</p></div>
<div class="ab ab-page">
  <div class="ab-top">
    <div class="ab-left">
      <div class="ab-photo" data-rv="wipe"><img src="${a(D.portrait)}" alt="Fadi Pierre Saati" decoding="async" /></div>
      <ul class="ab-contact" data-rv="up">
        <li><span>${esc(t.city)}</span></li>
        <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
        <li><a href="${LINKEDIN}" rel="noopener">LinkedIn</a><i aria-hidden="true"> / </i><a href="${BEHANCE}" rel="noopener">Behance</a></li>
      </ul>
      ${cvBtn(l)}
    </div>
    <div class="ab-text">
      <p class="ab-hello" data-rv="up">${esc(t.hello)} <strong>Fadi Pierre Saati</strong></p>
      ${D.about[l].map((x) => `<p class="ab-p" data-rv="up">${esc(x)}</p>`).join('\n      ')}
      <dl class="ab-stats" data-rv="stagger">${homeStats(l)}</dl>
    </div>
  </div>
</div>
${bring(l)}
${resume(l)}
${offscreen(l)}
</div></section>`;
  return shell(l, R.about, { title: `${t.about} — Fadi Pierre Saati`, description: t.seo.aboutDesc, body, image: '/og/about.jpg' });
}

function contactPage(l) {
  const t = D.i18n[l];
  const u = UI[l];
  const body = `<section class="band dark"><div class="wrap sec page-top">
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.contact }])}
<div class="head-row"><h1 class="h1" data-rv="title">${words(t.contact)}</h1><p class="small head-side" data-rv="up">${esc(t.ctaLede)}</p></div>
<div class="contact-row">
  <form class="form" data-rv="up" data-to="${EMAIL}" data-subject="${esc(u.mailSubject)}" data-from-label="${esc(t.name)}" data-opened="${esc(u.mailOpened)}">
    <label class="field"><span>${esc(t.name)} *</span><input name="name" type="text" required autocomplete="name" maxlength="200" /></label>
    <label class="field"><span>${esc(t.email)} *</span><input name="email" type="email" required autocomplete="email" maxlength="320" /></label>
    <label class="field"><span>${esc(t.message)} *</span><textarea name="message" rows="5" required maxlength="5000"></textarea></label>
    <button class="btn" type="submit">${esc(t.send)} <span aria-hidden="true">→</span></button>
    <p class="form-msg" role="status" aria-live="polite">${esc(u.mailHint)}</p>
  </form>
  <dl class="facts contact-facts" data-rv="stagger">
    <div><dt>${esc(t.emailLbl)}</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
    <div><dt>${esc(t.phoneLbl)}</dt><dd><a href="${PHONE_HREF}">${PHONE}</a></dd></div>
    <div><dt>LinkedIn</dt><dd><a href="${LINKEDIN}" rel="noopener">linkedin.com/in/fadisaati</a></dd></div>
  </dl>
</div></div></section>`;
  return shell(l, R.contact, { title: `${t.contact} — Fadi Pierre Saati`, description: t.seo.contactDesc, body });
}

function notFoundPage(l) {
  const t = D.i18n[l];
  const u = UI[l];
  const body = `<section class="band dark"><div class="wrap sec page-top notfound">
<h1 class="h1">404</h1><p class="lead-p">${esc(u.notFound)}</p>
<a class="btn" href="${url(l, R.home)}">${esc(t.home)} <span aria-hidden="true">→</span></a>
</div></section>`;
  return shell(l, '/', { title: `404 — Fadi Pierre Saati`, description: u.notFound, body, notFound: true });
}

// ---------- old URLs ----------
/** Old Adobe Portfolio URLs (root slugs and the old "Work" page) → new URLs. docs/domain.md#urls */
const REDIRECTS = [
  ['/work', R.projects],
  ...projects.flatMap((p) => [
    [`/${p.slug}`, R.project(p.slug)],
    [`/work/${p.slug}`, R.project(p.slug)],
  ]),
];
function redirectStub(to) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Redirecting… — Fadi Pierre Saati</title>
<meta name="robots" content="noindex" />
<link rel="canonical" href="${ORIGIN}${to}" />
<meta http-equiv="refresh" content="0; url=${to}" />
</head>
<body><p><a href="${to}">${ORIGIN.replace('https://', '')}${to}</a></p></body>
</html>
`;
}

// ---------- write ----------
function write(rel, html) {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

function build() {
  rmSync(DIST, { recursive: true, force: true });
  cpSync(join(ROOT, 'public'), DIST, { recursive: true });
  CSS_URL = hashed('src/styles/site.css', 'site.css');
  JS_URL = hashed('src/scripts/site.js', 'site.js');
  let pages = 0;
  for (const l of LOCALES) {
    for (const key of Object.keys(UI.en)) if (!UI[l][key]) throw new Error(`content/ui.json: "${key}" missing for ${l}`);
    const base = l === 'en' ? '' : `${l}/`;
    write(`${base}index.html`, homePage(l));
    write(`${base}projects/index.html`, projectsPage(l));
    projects.forEach((p, i) => write(`${base}projects/${p.slug}/index.html`, projectPage(l, p, i)));
    write(`${base}about/index.html`, aboutPage(l));
    write(`${base}contact/index.html`, contactPage(l));
    pages += 4 + projects.length;
  }
  write('404.html', notFoundPage('en'));
  const urls = LOCALES.flatMap((l) =>
    [R.home, R.projects, ...projects.map((p) => R.project(p.slug)), R.about, R.contact].map((p) => `${SITE}${route(l, p)}`),
  );
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`,
  );
  write('robots.txt', NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  // GitHub Pages: serve folders starting with "_" (our /_assets) as-is.
  write('.nojekyll', '');
  // Old URLs → new ones. GitHub Pages has no server redirects, so each old URL gets a tiny page.
  let stubs = 0;
  for (const [from, to] of REDIRECTS) {
    write(`${from.replace(/^\//, '')}/index.html`, redirectStub(a(to)));
    stubs++;
  }
  console.log(`${stubs} redirect pages for old URLs`);
  console.log(`Built ${pages} pages in ${LOCALES.length} languages → dist/`);
}


// ---------- HERO OPTIONS LAB (lab/hero-more branch only — never merged) ----------
function heroLab() {
  const l = 'en';
  const t = D.i18n[l];
  const slides = pick(D.heroSlides, 5);
  const css = hashed('src/styles/hero-options.css', 'hero-options.css');
  const js = hashed('src/scripts/hero-options.js', 'hero-options.js');
  const opts = heroOptions({ l, t, projects, slides, url, a, esc, R, kindLabel });
  const home = homePage(l);
  const heroRe = /<section class="band dark hero sp"[\s\S]*?<\/section>\n/;
  if (!heroRe.test(home)) throw new Error('hero lab: hero section not found');
  const nav = (i) =>
    `<nav class="hx-switch" aria-label="Hero options">${opts
      .map((o, k) => `<a href="${a(`/hero-options/${k + 1}/`)}"${k === i ? ' aria-current="page"' : ''}>${k + 1} · ${esc(o.name)}</a>`)
      .join('')}</nav>`;
  opts.forEach((o, i) => {
    let html = o.html ? home.replace(heroRe, `${o.html}\n`) : home;
    html = html.replace(`<script>${LANG_SCRIPT}</script>`, '');
    html = html.replace('</head>', `<link rel="stylesheet" href="${css}" />\n<script src="${js}" defer></script>\n<meta name="robots" content="noindex" />\n</head>`);
    html = html.replace('<main id="main">', `<main id="main">\n${nav(i)}`);
    html = html.replace(/<title>[^<]*<\/title>/, `<title>Hero ${i + 1}: ${esc(o.name)} — Fadi Pierre Saati</title>`);
    write(`hero-options/${i + 1}/index.html`, html);
  });
  const list = opts
    .map((o, i) => `<li><a class="hx-pick" href="${a(`/hero-options/${i + 1}/`)}"><span class="hx-pick-n">0${i + 1}</span><span class="hx-pick-name">${esc(o.name)}</span><span class="hx-pick-idea">${esc(o.idea)}</span></a></li>`)
    .join('');
  let index = shell(l, '/', {
    title: 'Hero animation options — Fadi Pierre Saati',
    description: 'Animated options for the Home hero banner.',
    body: `<section class="band dark"><div class="wrap sec page-top"><h1 class="h1">Hero animation options</h1><p class="lead-p">Six directions derived from the Dribbble web-animation shots. Each is a full copy of the Home page; the switcher at the top jumps between them.</p><ol class="hx-picks">${list}</ol></div></section>`,
  });
  index = index.replace('</head>', `<link rel="stylesheet" href="${css}" />\n<meta name="robots" content="noindex" />\n</head>`);
  write('hero-options/index.html', index);
  console.log(`Hero options lab: ${opts.length} options → dist/hero-options/`);
}

build();
heroLab();
