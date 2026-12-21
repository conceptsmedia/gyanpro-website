// Audit built pages for thin or text-heavy content: node tools/audit.mjs [dist]
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2] || 'dist';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name === 'index.html' ? [path.join(d, e.name)] : []);
const rows = [];
for (const f of walk(OUT)) {
  const h = fs.readFileSync(f, 'utf8'); const m = h.match(/<main[\s\S]*<\/main>/); if (!m) continue;
  const main = m[0].replace(/<section class="faq">[\s\S]*?<\/section>/g, '');
  const text = main.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text.split(' ').length;
  const visuals = (main.match(/class="[^"]*\b(photo|steps|statgrid|iconcards|chips|matrix|mascot|zoom|shelf|paths|cards|tabs|postgrid|hb-grid|timeline|compare|gallery|planner|labpair|trail|reach|note|sk-[a-z]+)\b/g) || []).length
    + (main.match(/<(img|svg|table|video|iframe)\b/g) || []).length;
  // longest run of consecutive <p> text without a visual between
  let run = 0, maxRun = 0;
  for (const t of main.replace(/<table[\s\S]*?<\/table>/g, '<table></table>').split(/(<[^>]+>)/)) {
    if (/^<(img|svg|table|video|iframe)\b/.test(t) || /class="[^"]*\b(photo|steps|statgrid|iconcards|chips|matrix|mascot|zoom|shelf|paths|cards|tabs|postgrid|timeline|compare|gallery|sk-[a-z]+)\b/.test(t) || /\bdata-visual\b/.test(t)) { run = 0; continue; }
    if (!t.startsWith('<')) { run += t.trim() ? t.trim().split(/\s+/).length : 0; maxRun = Math.max(maxRun, run); }
  }
  rows.push({ page: '/' + path.relative(OUT, path.dirname(f)).replace(/\\/g, '/') + '/', words, visuals, perVisual: Math.round(words / Math.max(1, visuals)), maxRun });
}
rows.sort((a, b) => b.maxRun - a.maxRun);
console.log('page'.padEnd(52), 'words', 'visuals', 'words/visual', 'longest-text-run');
for (const r of rows) console.log(r.page.padEnd(52), String(r.words).padStart(5), String(r.visuals).padStart(7), String(r.perVisual).padStart(12), String(r.maxRun).padStart(16), (r.words < 250 ? ' THIN' : '') + (r.maxRun > 350 ? ' TEXT-HEAVY' : ''));
