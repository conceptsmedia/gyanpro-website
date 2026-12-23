// GyanPro static site builder. No dependencies: `node build.mjs`.
// BASE=/gyanpro-website/ node build.mjs   -> for GitHub Pages project previews
// SITE_URL=https://gyanpro.com            -> canonical/og URLs (default gyanpro.com)
import fs from 'node:fs';
import path from 'node:path';
import { SITE, NAV, FOOTER, REDIRECTS, QR_REDIRECTS } from './tools/site.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, 'src/pages');
const OUT = path.join(ROOT, process.env.OUT || 'dist');
const BASE = (process.env.BASE || '/').replace(/\/?$/, '/');
const SITE_URL = (process.env.SITE_URL || SITE.url).replace(/\/$/, '');
const VERSION = Date.now().toString(36);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : d.name === 'index.html' ? [path.join(dir, d.name)] : []);
}

const icon = {
  chev: '<i></i>',
  search: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>',
  save: '<svg width="20" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" fill="none" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" stroke-linejoin="round"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  whatsapp: '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7a.6.6 0 0 0 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.7-.5Z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  Facebook: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z"/></svg>',
  LinkedIn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm5 6h4v1.7A4.3 4.3 0 0 1 18.8 9C22 9 22 11.4 22 14.4V21h-4v-5.8c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1V21H11z"/></svg>',
};

function header(route) {
  const cur = h => (h === route ? ' aria-current="page"' : '');
  const items = NAV.map(([label, v]) => {
    if (typeof v === 'string') return `<a href="${v}"${cur(v)}>${esc(label)}</a>`;
    const cols = v.map(([h, links]) => `<div><small>${esc(h)}</small>${links.map(([l, href]) => `<a href="${href}"${cur(href)}>${esc(l)}</a>`).join('')}</div>`).join('');
    return `<div class="drop"><button aria-expanded="false">${esc(label)}${icon.chev}</button><div class="menu" style="--cols:${v.length}">${cols}</div></div>`;
  }).join('');
  return `<div class="topstrip"><div class="wrap"><span class="ticker" aria-hidden="true">🔬 Making science make sense · 1,450+ schools · 500+ STEM labs · Labs, parks, planetariums &amp; kits across India</span><span class="reach-us">${SITE.phones.map(([t, l]) => `<a href="tel:${t}">${icon.phone}${l}</a>`).join('')}<a href="mailto:${SITE.email}">${icon.mail}${SITE.email}</a></span></div></div>
<header><div class="wrap bar"><a class="logo" href="/"><img src="/assets/img/logo.png" alt="GyanPro home" width="168" height="51"></a><nav id="nav">${items}</nav><div class="tools"><button id="saved" aria-label="Open shortlist" title="Shortlist">${icon.save}<span hidden></span></button><button id="search" aria-label="Search website">${icon.search}</button><a class="btn" href="/contact/">Get in touch</a><button id="burger" aria-label="Toggle menu" aria-expanded="false">☰</button></div></div></header>
<dialog id="finder"><div class="bar"><input type="search" placeholder="Search labs, programmes and more" aria-label="Search GyanPro"><button aria-label="Close search" id="close">×</button></div><div id="results"></div></dialog><dialog id="shortlist" aria-labelledby="shortTitle"><div><h2 id="shortTitle">Your shortlist</h2><button aria-label="Close shortlist" class="dismiss">×</button></div><p id="savedHint"></p><div id="picks"></div><div id="pickActions"><a class="btn" href="/contact/">Enquire about these</a><button id="shareList">Copy list link</button></div><input aria-label="Shortlist link" id="listLink" readonly hidden></dialog>`;
}

function footer() {
  const cols = FOOTER.map(([h, links]) => `<div><strong>${esc(h)}</strong>${links.map(([l, href]) => `<a href="${href}">${esc(l)}</a>`).join('')}</div>`).join('');
  return `<section class="cta-band"><div class="wrap"><div class="cta-art" aria-hidden="true"><span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span></div><div><h2>Let’s build something students will remember.</h2><p>Tell us about your school, CSR project or child. We’ll suggest the right lab, programme or kit.</p></div><div class="mascot-slot" aria-hidden="true"><img class="mascot" src="/assets/img/mascot/light-a-bulb.webp" alt="" width="150" height="150" loading="lazy"></div><div class="cta-actions"><a class="btn yellow" href="/contact/">Send an enquiry</a><a class="btn ghost" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp us</a></div></div></section>
<footer><div class="wrap foot"><div class="foot-brand"><a class="logo" href="/"><img src="/assets/img/logo.png" alt="GyanPro home" width="168" height="51"></a><p class="tagline">We are a for-purpose, impact-first STEM education organisation where we research, promote &amp; teach conceptual learning of science.</p><p>${SITE.address.join('<br>')}</p><a href="mailto:${SITE.email}">${icon.mail} ${SITE.email}</a>${SITE.phones.map(([t, l]) => `<a href="tel:${t}">${icon.phone} ${l}</a>`).join('')}<div class="social">${SITE.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="GyanPro on ${n}">${icon[n]}</a>`).join('')}</div></div>${cols}</div><div class="wrap end"><span>© ${new Date().getFullYear()} ${esc(SITE.legalName)} · <a href="https://gyanpro.com/privacy/">Privacy</a> · <a href="https://gyanpro.com/terms/">Terms</a></span><a class="credit" href="https://theconceptsmedia.com/" target="_blank" rel="noopener">Made with ♥ by Concepts Media</a></div></footer>
<a class="wa-float" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hello GyanPro, I would like to know more about')}" target="_blank" rel="noopener" aria-label="Chat with GyanPro on WhatsApp">${icon.whatsapp}<span>Chat with us</span></a><button id="totop" aria-label="Back to top">🚀</button>`;
}

function crumbsLd(main) {
  const m = main.match(/<div class="wrap crumbs"[^>]*>([\s\S]*?)<\/div>/);
  if (!m) return null;
  const items = [...m[1].matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>|<span>([\s\S]*?)<\/span>/g)]
    .map(x => x[1] ? { name: x[2], url: x[1] } : { name: x[3] });
  return { '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name.replace(/<[^>]+>/g, ''), ...(it.url ? { item: SITE_URL + it.url } : {}) })) };
}

// Shared visual upgrade: runs of plain "piece" text blocks become a card grid.
function enhance(main) {
  return main.replace(/(?:<section class="piece">(?:(?!<\/section>)[\s\S])*<\/section>\s*){2,}/g, run => `<div class="piecegrid" data-visual>${run}</div>`);
}

function layout(route, meta, main) {
  const url = SITE_URL + route;
  const title = meta.title || 'GyanPro';
  const graph = [
    { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: SITE.name, legalName: SITE.legalName, url: SITE_URL + '/', logo: SITE_URL + '/assets/img/logo.png', telephone: SITE.phones[0][0], email: SITE.email, sameAs: SITE.social.map(s => s[1]), address: { '@type': 'PostalAddress', streetAddress: '440, 38th Cross, 5th Block, Jayanagar', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', postalCode: '560041', addressCountry: 'IN' } },
    { '@type': 'WebSite', '@id': SITE_URL + '/#website', url: SITE_URL + '/', name: SITE.name, publisher: { '@id': SITE_URL + '/#organization' } },
    { '@type': 'WebPage', name: title, description: meta.description, url, inLanguage: 'en-IN', isPartOf: { '@id': SITE_URL + '/#website' } },
  ];
  const bc = crumbsLd(main); if (bc) graph.push(bc);
  if (/^\/blog\/[^/]+\/$/.test(route)) {
    const h1 = (main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, title])[1].replace(/<[^>]+>/g, '');
    const date = (main.match(/<time[^>]*datetime="([^"]+)"/) || [])[1];
    graph.push({ '@type': 'BlogPosting', headline: h1, description: meta.description, url, mainEntityOfPage: url, image: SITE_URL + (meta.image || '/assets/img/orrery.webp'), ...(date ? { datePublished: date, dateModified: date } : {}), author: { '@id': SITE_URL + '/#organization' }, publisher: { '@id': SITE_URL + '/#organization' }, inLanguage: 'en-IN' });
  }
  const faqs = [...main.matchAll(/<details><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
  if (faqs.length) graph.push({ '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[1].replace(/<[^>]+>/g, ''), acceptedAnswer: { '@type': 'Answer', text: f[2].replace(/<[^>]+>/g, '').trim() } })) });
  const img = SITE_URL + (meta.image || '/assets/img/orrery.webp');
  const extraCss = (meta.css || []).map(c => `<link rel="stylesheet" href="${c}?v=${VERSION}">`).join('');
  const extraJs = (meta.js || []).map(j => `<script src="${j}?v=${VERSION}" defer></script>`).join('');
  return `<!DOCTYPE html><html lang="en-IN" data-base="${BASE}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(meta.description || '')}">${meta.noindex ? '<meta name="robots" content="noindex">' : ''}<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="GyanPro"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(meta.description || '')}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#2b3990"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script><link rel="preload" href="/assets/fonts/fredoka-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/css/base.css?v=${VERSION}"><link rel="stylesheet" href="/assets/css/theme.css?v=${VERSION}">${extraCss}<link rel="stylesheet" href="/assets/css/fixes.css?v=${VERSION}"><link rel="icon" href="/assets/img/atom.svg"></head><body class="${meta.bodyClass || ''}"><div id="progress" aria-hidden="true"></div><a class="skip" href="#start">Skip to content</a>${header(route)}
${main}
${meta.hideCta ? footer().replace(/<section class="cta-band">[\s\S]*?<\/section>\n/, '') : footer()}<script src="/assets/js/app.js?v=${VERSION}"></script><script src="/assets/js/theme.js?v=${VERSION}"></script>${extraJs}</body></html>`;
}

// Rewrite root-relative URLs for the BASE path (GitHub Pages project sites)
function rebase(html) {
  if (BASE === '/') return html;
  return html
    .replace(/(\s(?:href|src|action|data-src|poster)=")\/(?!\/)/g, `$1${BASE}`)
    .replace(/url\(\/(?!\/)/g, `url(${BASE}`)
    .replace(/url\(&quot;\/(?!\/)/g, `url(&quot;${BASE}`);
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const d of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, d.name), b = path.join(to, d.name);
    if (d.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
// rebase url(/...) inside CSS too
const cssFiles = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? cssFiles(path.join(d, e.name)) : e.name.endsWith('.css') ? [path.join(d, e.name)] : []);
if (BASE !== '/') for (const p of cssFiles(path.join(OUT, 'assets/css'))) {
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/url\(\/(?!\/)/g, `url(${BASE}`).replace(/url\("\/(?!\/)/g, `url("${BASE}`).replace(/url\('\/(?!\/)/g, `url('${BASE}`));
}

const pages = [];
for (const file of walk(SRC)) {
  const rel = path.relative(SRC, path.dirname(file));
  const route = rel ? '/' + rel.split(path.sep).join('/') + '/' : '/';
  const raw = fs.readFileSync(file, 'utf8');
  const mm = raw.match(/^<!--meta ([\s\S]*?) -->\n?/);
  const meta = mm ? JSON.parse(mm[1]) : {};
  const main = enhance(mm ? raw.slice(mm[0].length) : raw);
  const html = rebase(layout(route, meta, main));
  const dest = path.join(OUT, rel, 'index.html');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
  pages.push({ route, meta, main });
}

// search.json keeps the original order (shortlist ids depend on it); new pages are appended
const text = s => s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const byRoute = new Map(pages.map(p => [p.route, p]));
const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/search-source.json'), 'utf8'));
const seen = new Set();
const search = source.map(([name, url, , desc]) => {
  seen.add(url);
  const p = byRoute.get(url);
  if (!p) { const r = REDIRECTS.find(([a]) => a === url); return [name, BASE + (r ? r[1] : '').slice(1), '', desc, 1]; }
  const h1 = (p.main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, name])[1];
  return [url === '/' ? 'Home' : text(h1) || name, BASE + url.slice(1), text(p.main).slice(0, 6000) + ' ' + (p.meta.title || ''), p.meta.description || desc];
});
for (const p of pages) if (!seen.has(p.route) && !p.meta.noindex) {
  const h1 = (p.main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, p.meta.title])[1];
  search.push([text(h1), BASE + p.route.slice(1), text(p.main).slice(0, 6000), p.meta.description || '']);
}
fs.writeFileSync(path.join(OUT, 'search.json'), JSON.stringify(search));

// sitemap, robots, redirects, 404
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p => !p.meta.noindex).sort((a, b) => a.route.localeCompare(b.route)).map(p => `<url><loc>${SITE_URL}${p.route}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), process.env.NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '_redirects'), [...QR_REDIRECTS, ...REDIRECTS].map(([a, b, code = 301]) => `${a} ${b} ${code}\n${a.replace(/\/$/, '')} ${b} ${code}`).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
const notFound = rebase(layout('/404/', { title: 'Page not found | GyanPro', description: 'This page could not be found.', noindex: true }, `<main><span id="start" tabindex="-1"></span><section class="wrap thanks"><img class="mascot" src="/assets/img/mascot/test-a-paper-plane.webp" alt="" width="210" height="210"><small>Error 404</small><h1>Oops! This experiment went off course.</h1><p class="lead">The page you’re looking for has moved or doesn’t exist. Try the search, or start again from the home page.</p><div class="actions"><a class="btn" href="/">Back to home</a> <a class="btn ghost" href="/contact/">Contact us</a></div></section></main>`));
fs.writeFileSync(path.join(OUT, '404.html'), notFound);
// Pages fallback for removed routes
for (const [from, to] of REDIRECTS) {
  if (byRoute.has(from)) continue;
  const d = path.join(OUT, from); fs.mkdirSync(d, { recursive: true });
  const target = BASE + to.slice(1);
  fs.writeFileSync(path.join(d, 'index.html'), `<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${SITE_URL}${to}"><meta http-equiv="refresh" content="0; url=${target}"><a href="${target}">Moved</a>`);
}

// Internal link check
const routes = new Set(pages.map(p => p.route));
const broken = new Map();
for (const p of pages) for (const m of p.main.matchAll(/href="(\/[^"#?]*)/g)) {
  const u = m[1];
  if (u.startsWith('/assets/') || routes.has(u) || REDIRECTS.some(([a]) => a === u)) continue;
  if (!broken.has(u)) broken.set(u, new Set()); broken.get(u).add(p.route);
}
const navLinks = [...NAV.flatMap(([, v]) => typeof v === 'string' ? [v] : v.flatMap(([, l]) => l.map(x => x[1]))), ...FOOTER.flatMap(([, l]) => l.map(x => x[1]))];
for (const u of navLinks) if (!routes.has(u)) { if (!broken.has(u)) broken.set(u, new Set()); broken.get(u).add('(nav/footer)'); }
console.log(`Built ${pages.length} pages into ${path.relative(ROOT, OUT)}/ (BASE=${BASE})`);
if (broken.size) { console.log('Links to missing pages:'); for (const [u, from] of broken) console.log('  ' + u + '  <- ' + [...from].join(', ')); }
