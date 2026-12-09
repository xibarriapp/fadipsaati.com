// Static site build. Zero dependencies: `node scripts/build.mjs` writes ./dist.
// Content: content/site.json. Styles: src/styles/site.css. Client JS: src/scripts/site.js.
// Env: SITE_BASE (path the site is served under, e.g. "/fadipsaati.com/pr-2"; default ""),
//      SITE_ORIGIN (default https://fadipsaati.com), SITE_NOINDEX=1 for Previews.
// See docs/architecture.md#build.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { heroLabOptions } from './hero-lab.mjs';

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
  return `<section class="cta-sec"><div class="wrap"><div class="cta-box reveal">
<h2 class="h3 cta-title">${esc(t.cta)}</h2>
<div class="cta-side"><p class="small">${esc(t.ctaLede)}</p><a class="btn cta-btn" href="${url(l, R.contact)}">${esc(t.contact)} <span aria-hidden="true">→</span></a></div>
</div></div></section>`;
}

function footer(l) {
  const t = D.i18n[l];
  return `<footer class="band dark ftr"><div class="wrap">
<div class="ftr-main">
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

function card(l, p, sub, cls = 'card reveal') {
  return `<a class="${cls}" href="${url(l, R.project(p.slug))}" data-tags="${esc(JSON.stringify(p.tags))}"><span class="ph card-img"><img class="fill" src="${a(p.cover)}" alt="${esc(p.title)}" loading="lazy" decoding="async" /></span><span class="card-meta"><span class="card-title">${esc(p.title)}</span>${sub ? `<span class="card-sub">${esc(sub)}</span>` : ''}</span></a>`;
}

const stats = (l) => {
  const t = D.i18n[l];
  return [
    [t.yearsExp, '8+'],
    [t.projectsShown, String(projects.length)],
    [t.brands, String(D.clients.length)],
    [t.langsSpoken, '6+'],
  ]
    .map(([a, n]) => `<div class="stat"><span class="small">${esc(a)}</span><span class="stat-n">${n}</span></div>`)
    .join('');
};

// ---------- page shell ----------
/** Runs before first paint so the remembered theme never flashes. Its hash goes into the CSP. */
const THEME_SCRIPT =
  "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}";
/**
 * English home only: sends the Visitor to their language. A choice made with the switcher
 * (cookie `lang`) wins; otherwise the browser language, if it is one of ours.
 */
const LANG_SCRIPT = `try{var L=${JSON.stringify(LOCALES)},m=document.cookie.match(/(?:^|; )lang=([a-z]{2})/),c=m&&m[1],n=(navigator.languages||[navigator.language||'']).map(function(x){return String(x).slice(0,2).toLowerCase()}).filter(function(x){return L.indexOf(x)>=0})[0],t=c&&L.indexOf(c)>=0?c:n;if(t&&t!=='en')location.replace(${JSON.stringify(BASE)}+'/'+t+'/')}catch(e){}`;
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
  'frame-src https://embed.figma.com https://www.figma.com https://player.vimeo.com',
  "form-action 'self' mailto:",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');
let CSS_URL = '';
let JS_URL = '';

function shell(l, path, { title, description, body, image }) {
  const alternates = LOCALES.map(
    (code) => `<link rel="alternate" hreflang="${HTML_LANG[code]}" href="${SITE}${route(code, path)}" />`,
  ).join('\n');
  const canonical = `${SITE}${route(l, path)}`;
  const ogImage = `${SITE}${image || D.portrait}`;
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
<meta property="og:image" content="${ogImage}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#121110" />
<meta http-equiv="Content-Security-Policy" content="${CSP}" />${NOINDEX ? '\n<meta name="robots" content="noindex" />' : ''}
<link rel="icon" type="image/png" href="${a('/favicon.png')}" />
<link rel="apple-touch-icon" href="${a('/apple-touch-icon.png')}" />
<link rel="preload" href="${a('/fonts/metropolis-400.woff')}" as="font" type="font/woff" crossorigin />
<script>${THEME_SCRIPT}</script>${l === 'en' && path === R.home ? `\n<script>${LANG_SCRIPT}</script>` : ''}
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
  const slideHtml = slides
    .map(
      (p, i) => `<div class="slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="${esc(u.slide)}" aria-label="${i + 1} / ${N}"${i === 0 ? '' : ' aria-hidden="true"'}>
    <div class="slide-img"><img class="fill" src="${a(p.hero || p.cover)}" alt="${esc(p.title)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="object-position: ${p.hero ? p.heroFocus || '50% 50%' : p.focus}" /></div>
    <div class="slide-cap"><span class="slide-title">${esc(p.title)}</span><span class="slide-kind">${esc(kindLabel(l, p))}</span>
      <a class="slide-cta" href="${url(l, R.project(p.slug))}"${i === 0 ? '' : ' tabindex="-1"'}>${esc(t.view)} <span aria-hidden="true">→</span></a></div>
  </div>`,
    )
    .join('\n');
  const bars = slides
    .map(
      (p, i) =>
        `<button class="bar" type="button" aria-label="${esc(p.title)}" aria-current="${i === 0}"><span class="bar-track"><span class="bar-fill${i === 0 ? ' run' : ''}"></span></span><span class="bar-label">0${i + 1}</span></button>`,
    )
    .join('');
  const body = `<section class="band dark hero"><div class="wrap"><h1 class="hero-title reveal"><span class="h2 hero-l1">${esc(t.heroTitle)}</span><span class="hero-l2">${esc(t.heroSub)}</span></h1></div>
<div class="slider" role="region" aria-roledescription="${esc(u.carousel)}" aria-label="${esc(t.selected)}">
  <div class="slides">
${slideHtml}
  </div>
  <div class="slider-ui">
    <div class="bars">${bars}</div>
    <div class="arrows"><span class="counter"><span class="counter-n">01</span> / 0${N}</span>
      <button class="arrow-btn" type="button" data-dir="-1" aria-label="${esc(t.prevSlideLbl)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></button>
      <button class="arrow-btn" type="button" data-dir="1" aria-label="${esc(t.nextSlideLbl)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg></button></div>
  </div>
</div>
</section>
<section class="band light"><div class="wrap sec">
<div class="about-row home-about">
  <div class="ph portrait"><img class="fill" src="${a(D.portrait)}" alt="Fadi Pierre Saati" loading="lazy" decoding="async" /></div>
  <div class="about-right">
    <div class="stats">${stats(l)}</div>
    <p class="about-p">${esc(D.about[l][0])}</p>
  </div>
</div></div></section>
<section class="band dark"><div class="wrap sec sec-work">
<div class="head-row"><h2 class="h3 head-title">${esc(t.selected)}</h2><p class="small head-side">${esc(t.workLede)}</p></div>
<div class="grid2">${pick(D.selectedWork, 4)
    .map((p) => card(l, p, kindLabel(l, p)))
    .join('')}</div>
<div class="center"><a class="textlink" href="${url(l, R.projects)}">${esc(t.all)} (${projects.length}) <span aria-hidden="true">→</span></a></div>
</div></section>`;
  return shell(l, R.home, {
    title: `Fadi Pierre Saati — ${t.heroTitle}`,
    description: t.intro,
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
<div class="head-row"><h1 class="h1 reveal">${esc(t.work)}</h1><p class="small head-side">${esc(t.workLede)}</p></div>
<div class="tagbar" role="group" aria-label="${esc(u.filter)}">${tags}</div>
<div class="grid2 project-grid">${projects.map((p) => card(l, p, p.tags.join(' · '))).join('')}</div>
</div></section>`;
  return shell(l, R.projects, { title: `${t.work} — Fadi Pierre Saati`, description: t.workLede, body });
}

function blockHtml(l, b, p) {
  switch (b.kind) {
    case 'img':
      return `<figure class="shot flow-img"><img class="nat" src="${a(b.src)}" alt="${esc(b.alt || p.title)}" loading="lazy" decoding="async" /></figure>`;
    case 'grid':
      return `<div class="flow-grid">${b.items
        .map(
          (g) =>
            `<figure class="shot"><img class="nat" src="${a(g.src)}" alt="${esc(g.alt || p.title)}" loading="lazy" decoding="async" /></figure>`,
        )
        .join('')}</div>`;
    case 'text':
      return `<div class="flow-text">${textParts(tr(l, b.text))
        .map((x) => (x.head ? `<h3 class="ft-head">${esc(x.text)}</h3>` : `<p class="ft-p">${esc(x.text)}</p>`))
        .join('')}</div>`;
    case 'link':
      return `<a class="flow-link" href="${esc(b.href)}" rel="noopener">${esc(b.text)} <span aria-hidden="true">↗</span></a>`;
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
<div class="back-row"><a class="back-btn" href="${url(l, R.projects)}" data-back><span class="back-arrow" aria-hidden="true">←</span> ${esc(t.back)}</a>
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.work, href: url(l, R.projects) }, { label: p.title }])}</div>
${p.kind === 'case' ? `<p class="small eyebrow-s">${esc(t.caseStudy)}</p>` : ''}
<h1 class="h2 reveal">${esc(p.title)}</h1>
<p class="flow-sub">${esc(tr(l, p.sub))}</p>
${summary}
<div class="flow">
${p.blocks.map((b) => blockHtml(l, b, p)).join('\n')}
</div>
<div class="back-end"><a class="back-btn" href="${url(l, R.projects)}" data-back><span class="back-arrow" aria-hidden="true">←</span> ${esc(t.back)}</a></div>
<div class="more-head"><h2 class="h3">${esc(t.moreProjects)}</h2></div>
<div class="grid3">${more.map((m) => card(l, m, '', 'card')).join('')}</div>
</div></section>`;
  return shell(l, R.project(p.slug), {
    title: `${p.title} — Fadi Pierre Saati`,
    description: `${p.title}: ${tr(l, p.sub)}. ${sm ? tr(l, sm.context) : t.intro}`.slice(0, 300),
    body,
    image: p.cover,
  });
}

function aboutPage(l) {
  const t = D.i18n[l];
  const body = `<section class="band dark"><div class="wrap sec page-top">
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.about }])}
<div class="head-row"><h1 class="h1 reveal">${esc(t.about)}</h1><p class="small head-side">${esc(t.intro)}</p></div>
<div class="about-row">
  <div class="ph portrait"><img class="fill" src="${a(D.portrait)}" alt="Fadi Pierre Saati" decoding="async" /></div>
  <div class="stats about-stats">${stats(l)}</div>
</div>
<div class="about-copy">${D.about[l].map((x) => `<p class="lead-p">${esc(x)}</p>`).join('')}</div>
</div></section>`;
  return shell(l, R.about, { title: `${t.about} — Fadi Pierre Saati`, description: D.about[l][0], body });
}

function contactPage(l) {
  const t = D.i18n[l];
  const u = UI[l];
  const body = `<section class="band dark"><div class="wrap sec page-top">
${crumbs(l, [{ label: t.home, href: url(l, R.home) }, { label: t.contact }])}
<div class="head-row"><h1 class="h1 reveal">${esc(t.contact)}</h1><p class="small head-side">${esc(t.ctaLede)}</p></div>
<div class="contact-row">
  <form class="form" data-to="${EMAIL}" data-subject="${esc(u.mailSubject)}" data-from-label="${esc(t.name)}" data-opened="${esc(u.mailOpened)}">
    <label class="field"><span>${esc(t.name)} *</span><input name="name" type="text" required autocomplete="name" maxlength="200" /></label>
    <label class="field"><span>${esc(t.email)} *</span><input name="email" type="email" required autocomplete="email" maxlength="320" /></label>
    <label class="field"><span>${esc(t.message)} *</span><textarea name="message" rows="5" required maxlength="5000"></textarea></label>
    <button class="btn" type="submit">${esc(t.send)} <span aria-hidden="true">→</span></button>
    <p class="form-msg" role="status" aria-live="polite">${esc(u.mailHint)}</p>
  </form>
  <dl class="facts contact-facts">
    <div><dt>${esc(t.emailLbl)}</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
    <div><dt>${esc(t.phoneLbl)}</dt><dd><a href="${PHONE_HREF}">${PHONE}</a></dd></div>
    <div><dt>LinkedIn</dt><dd><a href="${LINKEDIN}" rel="noopener">linkedin.com/in/fadisaati</a></dd></div>
  </dl>
</div></div></section>`;
  return shell(l, R.contact, { title: `${t.contact} — Fadi Pierre Saati`, description: t.ctaLede, body });
}

function notFoundPage(l) {
  const t = D.i18n[l];
  const u = UI[l];
  const body = `<section class="band dark"><div class="wrap sec page-top notfound">
<h1 class="h1">404</h1><p class="lead-p">${esc(u.notFound)}</p>
<a class="btn" href="${url(l, R.home)}">${esc(t.home)} <span aria-hidden="true">→</span></a>
</div></section>`;
  return shell(l, '/', { title: `404 — Fadi Pierre Saati`, description: u.notFound, body });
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

// ---------- HERO LAB (lab/hero-options branch only) ----------
function heroLab() {
  const l = 'en';
  const t = D.i18n[l];
  const slides = pick(D.heroSlides, 5);
  const css = hashed('src/styles/hero-lab.css', 'hero-lab.css');
  const js = hashed('src/scripts/hero-lab.js', 'hero-lab.js');
  const opts = heroLabOptions({ l, D, t, projects, slides, url, a, esc, R, kindLabel });
  const home = homePage(l);
  const heroRe = /<section class="band dark hero">[\s\S]*?<\/section>\n<section class="band light">/;
  if (!heroRe.test(home)) throw new Error('hero lab: hero section not found');
  const nav = (i) =>
    `<nav class="hl-switch" aria-label="Hero options">${opts
      .map((o, k) => `<a href="${a(`/hero-lab/${k + 1}/`)}"${k === i ? ' aria-current="page"' : ''}>${k + 1} · ${esc(o.name)}</a>`)
      .join('')}<a href="${a('/')}">Current</a></nav>`;
  opts.forEach((o, i) => {
    // No automatic language redirect on lab pages (they exist only in English).
    let html = home.replace(heroRe, `${o.html}\n<section class="band light">`).replace(`<script>${LANG_SCRIPT}</script>`, '');
    html = html.replace('</head>', `<link rel="stylesheet" href="${css}" />\n<script src="${js}" defer></script>\n<meta name="robots" content="noindex" />\n</head>`);
    html = html.replace('<main id="main">', `<main id="main">\n${nav(i)}`);
    html = html.replace(/<title>[^<]*<\/title>/, `<title>Hero option ${i + 1}: ${esc(o.name)} — Fadi Pierre Saati</title>`);
    write(`hero-lab/${i + 1}/index.html`, html);
  });
  const list = opts
    .map((o, i) => `<li><a class="hl-pick" href="${a(`/hero-lab/${i + 1}/`)}"><span class="hl-pick-n">0${i + 1}</span><span class="hl-pick-name">${esc(o.name)}</span><span class="hl-pick-idea">${esc(o.idea)}</span></a></li>`)
    .join('');
  let index = shell(l, '/', {
    title: 'Hero banner options — Fadi Pierre Saati',
    description: 'Options for the Home hero banner.',
    body: `<section class="band dark"><div class="wrap sec page-top"><h1 class="h1">Hero options</h1><p class="lead-p">Twelve directions for the Home banner (7–12 follow your references), each on a full copy of the Home page. The switcher at the top of each page jumps between them.</p><ol class="hl-picks">${list}</ol></div></section>`,
  });
  index = index.replace('</head>', `<link rel="stylesheet" href="${css}" />\n<meta name="robots" content="noindex" />\n</head>`);
  write('hero-lab/index.html', index);
  console.log(`Hero lab: ${opts.length} options → dist/hero-lab/`);
}

build();
heroLab();
