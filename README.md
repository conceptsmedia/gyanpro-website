# GyanPro website

Static, dependency-free site for GyanPro (STEM labs, kits and programmes). Content comes from the client's
V3 copy and their draft site; design is the playful GyanPro theme.

## Build and preview

```bash
node build.mjs                          # builds dist/ for the root domain (Netlify)
BASE=/gyanpro-website/ node build.mjs   # builds for the GitHub Pages preview path
python3 -m http.server 4321 --directory dist
```

The build prints any internal links that point to pages that do not exist yet.

- **GitHub Pages preview:** `.github/workflows/pages.yml` builds with the repo path as `BASE` on every push to `main`.
- **Netlify (go-live):** `netlify.toml` runs `node build.mjs` and publishes `dist/`. The enquiry form on `/contact/`
  is a Netlify form named `enquiry`. After the first deploy, add the notification email under
  Netlify → Site configuration → Forms → Form notifications. On the GitHub preview, the form shows a notice instead of sending.

## A2 Hosting build with the content admin

`node tools/build-a2.mjs` builds `dist-a2/`: the same static site plus a PHP admin at `/admin/` for blog posts,
homepage announcement slides and case studies. See [server/cms/README.md](server/cms/README.md) for upload steps and login.
The enquiry form uses `cms/enquiry.php` there, and needs a mailbox set up before go-live.

## Structure

```
build.mjs                 builder: wraps every page in the shared head, header, footer, CTA band, WhatsApp button
tools/site.mjs            phones, email, socials, NAV menu, FOOTER links, REDIRECTS   (foundation only)
tools/search-source.json  original search index order (shortlist ids depend on it; do not reorder)
src/pages/<route>/index.html   one file per page: a meta comment + <main>…</main>
assets/css/base.css       the draft site's component styles (do not edit)
assets/css/theme.css      shared GyanPro theme + homepage (foundation only)
assets/css/pages/*.css    page or section-specific styles (one file per group of pages)
assets/js/app.js          menus, search, tabs, shortlist, planners, contact form prefill
assets/js/theme.js        hero slideshow, count-up numbers, scroll reveal
assets/img/               images (the client's draft photos are AI-generated illustrations)
```

### Page file format

```html
<!--meta {"title": "…| GyanPro", "description": "…", "image": "/assets/img/x.webp", "css": ["/assets/css/pages/labs.css"], "js": [], "bodyClass": ""} -->
<main><span id="start" tabindex="-1"></span> … </main>
```

Always write links and image paths root-relative (`/labs/`, `/assets/img/…`); the build rewrites them for the preview path.
FAQ `<details><summary>` blocks automatically become FAQPage structured data; `.crumbs` become breadcrumbs.

### Ready-made infographic blocks (styled in theme.css)

- `.steps` — numbered process cards: `<div class="steps"><div><h3>…</h3><p>…</p></div>…</div>`
- `.statgrid` — big numbers: `<div class="statgrid"><div><b data-count="700" data-suffix="+">700+</b><span>items</span></div></div>`
- `[data-count]` on any element counts up when scrolled into view
- `.iconcards` — `<div class="iconcards"><div><span class="ic">🔬</span><h3>…</h3><p>…</p></div></div>`
- `.chips` — tag pills: `<div class="chips"><span>Optics</span>…</div>`
- `.mascot` — animated GyanPro mascot: an img with class "mascot" and src `/assets/img/mascot/<activity>.webp`
  (build-a-bridge, code-a-robot, create-a-rainbow, explore-gears, explore-the-planets, grow-a-plant, light-a-bulb,
  play-with-magnets, solve-a-shape-puzzle, test-a-paper-plane, test-floating-and-sinking, use-a-microscope).
  Only where the activity matches the page.
- `data-tilt` on any card adds the 3D hover tilt; `window.gpConfetti()` fires confetti
- `.note`, `.matrix` (tables), `.faq`, `.tabs/.switch/.pane`, `.shelf` from the base styles

## Content rules

- Keep the client's copy; improve layout and add infographics. Do not invent prices, client names, awards or numbers.
- Counters (1,450+ schools, 500+ labs, 2 million+ kits, 1.5 million+ beneficiaries) come from the client's brochure.
- Keep every phone number: +91 97406 24497, +91 99006 16417, +91 81970 89425.
- `/early-childhood-stem/` was removed on the client's request and redirects to `/student-programmes/`.
- `tools/qr-redirects.json` holds the 101 science park QR addresses. They are printed on physical labels at the park, so never
  remove or rename one. Both the A2 and Netlify builds include them.
- "Science lectures & demonstrations" is now "Science shows & demonstrations".

## Parallel work

Each workstream owns its own page folders and its own `assets/css/pages/<group>.css`. Only the foundation owner edits
`build.mjs`, `tools/site.mjs`, `theme.css`, `base.css`, `app.js` and `theme.js`; ask for shared changes instead.
Rebase on `main` before pushing and keep commits to your own files.
