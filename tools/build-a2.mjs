// Build the A2 Hosting (Apache + PHP) package: the static site plus the PHP content admin.
//   node tools/build-a2.mjs            -> dist-a2/  (upload its contents to public_html)
// The GitHub Pages preview and Netlify builds are not affected (they run build.mjs only).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REDIRECTS } from './site.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, process.env.OUT || 'dist-a2');
const SRC = path.join(ROOT, 'src/pages');

execFileSync(process.execPath, [path.join(ROOT, 'build.mjs')], { stdio: 'inherit', env: { ...process.env, OUT: path.relative(ROOT, OUT), BASE: '/' } });

// 1. Let the homepage script know the content feed is available
const htmlFiles = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? htmlFiles(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
for (const f of htmlFiles(OUT)) {
  const s = fs.readFileSync(f, 'utf8');
  if (s.startsWith('<!DOCTYPE html><html ')) fs.writeFileSync(f, s.replace('<html ', '<html data-cms-api="/cms/api.php" '));
}

// 2. Copy the PHP admin (never the data folder)
const copy = (from, to) => {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (e.name === 'data') continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copy(a, b) : fs.copyFileSync(a, b);
  }
};
const CMS = path.join(OUT, 'cms');
copy(path.join(ROOT, 'server/cms'), CMS);

// Private admin address: ADMIN_PATH=some-private-word node tools/build-a2.mjs (the default /admin/ is easy to guess).
const ADMIN = process.env.ADMIN_PATH || 'admin';
if (!/^[A-Za-z0-9_-]{3,64}$/.test(ADMIN) || ['cms', 'assets', 'blog', 'uploads'].includes(ADMIN)) throw new Error('ADMIN_PATH must be 3-64 letters, numbers, - or _');
fs.writeFileSync(path.join(CMS, 'admin-path.php'), `<?php return '${ADMIN}';\n`);
if (ADMIN === 'admin') console.warn('Warning: the admin is at /admin/. Set ADMIN_PATH to give it a private address.');

// 3. Page shells for the PHP-rendered pages
fs.mkdirSync(path.join(CMS, 'templates'), { recursive: true });
fs.copyFileSync(path.join(OUT, '404.html'), path.join(CMS, 'templates/layout.html'));
fs.copyFileSync(path.join(OUT, 'blog/index.html'), path.join(CMS, 'templates/blog.html'));
fs.copyFileSync(path.join(OUT, 'projects-case-studies/index.html'), path.join(CMS, 'templates/cases.html'));

// 4. Starter content (used only the first time the admin runs, when the data folder is empty)
const dec = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
const pick = (s, re) => (s.match(re) || [])[1] || '';
const read = rel => {
  const raw = fs.readFileSync(path.join(SRC, rel, 'index.html'), 'utf8');
  const mm = raw.match(/^<!--meta ([\s\S]*?) -->\n?/);
  return { meta: mm ? JSON.parse(mm[1]) : {}, main: mm ? raw.slice(mm[0].length) : raw };
};
const now = new Date().toISOString();
const blogIndex = read('blog').main;
const featured = pick(blogIndex, /<a href="\/blog\/([^/"]+)\/" class="feature"/);
const posts = fs.readdirSync(path.join(SRC, 'blog'), { withFileTypes: true }).filter(d => d.isDirectory()).map((d, k) => {
  const { meta, main } = read('blog/' + d.name);
  const art = pick(main, /<article class="wrap post">([\s\S]*?)<\/article>/);
  const tag = pick(art, /(<div[^>]*class="photo hero"[^>]*>)/);
  const photo = [tag, pick(tag, /aria-label="([^"]*)"/), pick(tag, /style="([^"]*)"/)];
  const capEnd = art.indexOf('</p>', art.indexOf('<p class="caption">'));
  const body = art.includes('<p class="caption">') ? art.slice(capEnd + 4) : art.slice(art.indexOf('</div>', art.indexOf('<div class="meta">')) + 6);
  return {
    id: 'seed' + String(k + 1).padStart(2, '0'), slug: d.name,
    title: dec(pick(art, /<h1>([\s\S]*?)<\/h1>/)), summary: meta.description || '',
    category: dec(pick(art, /<span class="cat[^"]*">([\s\S]*?)<\/span>/)) || 'Science stories',
    date: pick(art, /<time datetime="([^"]+)"/), status: 'published', featured: d.name === featured,
    image: meta.image || '', image_style: photo[2] ? dec(photo[2]) : '', image_alt: photo[1] ? dec(photo[1]) : '',
    caption: dec(pick(art, /<p class="caption">([\s\S]*?)<\/p>/)), intro: dec(pick(art, /<p class="standfirst">([\s\S]*?)<\/p>/)),
    author: dec(pick(art, /<div class="meta"><span>([\s\S]*?)<\/span>/)), body: body.trim(), seo_title: meta.title || '', created: now, updated: now,
  };
});

const casesIndex = read('projects-case-studies').main;
const guj = read('projects-case-studies/gujarat-charusat-stem-labs');
const paneText = n => [...casesIndex.matchAll(/<section class="piece">([\s\S]*?)<\/section>/g)][n]?.[1].replace(/<h2>[\s\S]*?<\/h2>\s*<p>[\s\S]*?<\/p>/, '').trim() || '';
const cards = [...pick(casesIndex, /<div class="co-cases">([\s\S]*?)<\/div><\/section>/).matchAll(/<a href="([^"]+)">[\s\S]*?url\(([^)]+)\)[\s\S]*?<small>([\s\S]*?)<\/small><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><div class="facts">([\s\S]*?)<\/div>/g)]
  .map(m => ({ href: m[1], image: m[2], eyebrow: dec(m[3]), title: dec(m[4]), summary: dec(m[5]), facts: [...m[6].matchAll(/<span>([\s\S]*?)<\/span>/g)].map(x => dec(x[1])).join(', ') }));
const base = c => ({ title: c.title, eyebrow: c.eyebrow, summary: c.summary, facts: c.facts, image: c.image, status: 'published', created: now, updated: now });
const cases = [
  { ...base(cards[0]), id: 'seedc1', slug: 'gujarat-charusat-stem-labs', order: 1, date: '2026-07-31', seo_title: guj.meta.title || '',
    custom_html: guj.main.replace(/^[\s\S]*?<div class="wrap crumbs"[^>]*>[\s\S]*?<\/div>/, '').replace(/<\/main>\s*$/, '').trim() },
  { ...base(cards[1]), id: 'seedc2', slug: 'karnataka-ica-manuvikasa-labs', order: 2, date: '2026-08-31', link: '/projects-case-studies/#karnataka', did: paneText(1) },
  { ...base(cards[2]), id: 'seedc3', slug: 'uttara-kannada-programme-review', order: 3, date: '', link: '/projects-case-studies/#uttara-kannada', evidence: paneText(2) },
];
if (cards.length !== 3 || cases.some(c => !c.title)) throw new Error('Could not read the case study cards; check src/pages/projects-case-studies/index.html');
if (posts.some(p => !p.title || !p.date || !p.body)) throw new Error('Could not read a blog post; check src/pages/blog/*/index.html');

fs.mkdirSync(path.join(CMS, 'seed'), { recursive: true });
const w = (n, d) => fs.writeFileSync(path.join(CMS, 'seed', n + '.json'), JSON.stringify(d, null, 1));
w('posts', posts); w('cases', cases); w('announcements', []); w('settings', { hide_default_slides: false });

// 5. Apache rules
const redirects = REDIRECTS.map(([a, b]) => `RewriteRule ^${a.slice(1).replace(/\/$/, '')}/?$ ${b} [R=301,L]`).join('\n');
fs.writeFileSync(path.join(OUT, '.htaccess'), `# GyanPro on A2 Hosting (Apache / LiteSpeed + PHP)
Options -Indexes
DirectoryIndex index.html index.php
ErrorDocument 404 /404.html
AddDefaultCharset UTF-8

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /

# Force HTTPS (uncomment once the SSL certificate is active)
# RewriteCond %{HTTPS} !=on
# RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

${redirects}

# The admin files can't be opened directly, only through the private address below
RewriteCond %{ENV:REDIRECT_STATUS} ^$
RewriteRule ^cms/(admin/|admin-path\\.php) - [R=404,L]
RewriteRule ^\\.site-offline$ - [R=404,L]

# Content admin (private address, not linked anywhere)
RewriteRule ^${ADMIN}$ ${ADMIN}/ [R=301,L]
RewriteRule ^${ADMIN}/$ cms/admin/index.php [L,QSA]
RewriteRule ^${ADMIN}/(admin\\.(?:css|js))$ cms/admin/$1 [L]

# Website switched OFF from the admin: everyone except the admin sees the "back soon" page
RewriteCond %{ENV:REDIRECT_STATUS} ^$
RewriteCond %{DOCUMENT_ROOT}/.site-offline -f
RewriteCond %{REQUEST_URI} !^/${ADMIN}(/|$)
RewriteCond %{REQUEST_URI} !^/cms/(offline\\.php|admin/)
RewriteCond %{REQUEST_URI} !^/assets/
RewriteRule ^ cms/offline.php [L]

# Pages served from the admin content
RewriteRule ^blog/?$ cms/view.php?page=blog [L,QSA]
RewriteRule ^blog/([a-z0-9-]+)/?$ cms/view.php?page=post&slug=$1 [L,QSA]
RewriteRule ^projects-case-studies/?$ cms/view.php?page=cases [L,QSA]
RewriteRule ^projects-case-studies/([a-z0-9-]+)/?$ cms/view.php?page=case&slug=$1 [L,QSA]
</IfModule>

<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
<FilesMatch "\\.(css|js|webp|png|jpg|jpeg|svg|woff2)$">
Header set Cache-Control "public, max-age=604800"
</FilesMatch>
</IfModule>
`);
fs.writeFileSync(path.join(CMS, '.htaccess'), `# Only the public entry points may be requested directly
<FilesMatch "\\.(json|md|html|bak|tmp)$">
Require all denied
</FilesMatch>
<FilesMatch "^(lib|config|admin-path)\\.php$">
Require all denied
</FilesMatch>
`);
for (const d of ['seed', 'templates']) fs.writeFileSync(path.join(CMS, d, '.htaccess'), 'Require all denied\n');
fs.rmSync(path.join(OUT, '_redirects'), { force: true });
console.log(`A2 package ready in ${path.relative(ROOT, OUT)}/ (${posts.length} starter posts, ${cases.length} case studies). Upload its contents to public_html.`);
