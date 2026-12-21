# GyanPro content admin (A2 Hosting)

A small PHP admin for **blog posts**, **homepage announcement slides** and **case studies**.
It needs only PHP 7.4+ (8.x recommended) on Apache or LiteSpeed, which every A2 Hosting shared plan has.
No database is needed: content is stored as JSON files.

## Build and upload

```bash
node tools/build-a2.mjs     # creates dist-a2/
```

Upload the **contents** of `dist-a2/` into `public_html/` (cPanel File Manager or FTP). Include the hidden
`.htaccess` files. Then open `https://<domain>/admin/`.

- Content is saved outside the web root in `~/gyanpro-cms-data/` (next to `public_html`), so uploading a new
  build never overwrites posts. If that folder cannot be created, it falls back to `public_html/cms/data/`
  (locked with `.htaccess`). Back up this folder with the rest of the account.
- Pictures uploaded in the admin go to `public_html/uploads/`. Don't delete that folder when redeploying.
- The first time the admin runs, it copies the six starter blog posts and three case studies from `cms/seed/`.

## Login

Temporary login: username `gyanpro-admin`, password given separately to the client.
Change it after the first sign-in under **Account** (it is then stored hashed in the data folder).
Five wrong passwords lock that address out for 15 minutes. Sessions end after 4 hours idle.

To reset a forgotten password, delete `~/gyanpro-cms-data/auth.json`; the temporary login in `cms/config.php` works again.

## What the admin controls

| Admin section | Where it shows |
|---|---|
| Blog posts | `/blog/`, `/blog/<slug>/`, and the three newest on the homepage “Blog & news” strip |
| Homepage slides | The big slideshow at the top of the homepage (before or after the four standard slides, with optional start/end dates; an option hides the standard slides) |
| Case studies | Cards on `/projects-case-studies/`, pages at `/projects-case-studies/<slug>/`, and the first two in “From our schools” on the homepage |

`/blog/…` and `/projects-case-studies/…` are rendered by `cms/view.php` (see the rewrite rules in `.htaccess`),
using the header, footer and page shells from the static build. The homepage stays static; `assets/js/cms.js`
reads `cms/api.php` and swaps in the slides, posts and case studies. On GitHub Pages and Netlify there is no PHP,
so those builds keep showing the static content.

## Files

```
server/cms/config.php      temporary login hash, data folder, upload limits, site URL
server/cms/lib.php         storage, login, HTML cleaning, uploads, card rendering
server/cms/view.php        public blog and case study pages
server/cms/api.php         JSON feed for the homepage
server/cms/admin/          the admin screens (index.php, admin.css, admin.js)
tools/build-a2.mjs         builds dist-a2/ (static site + cms/ + seed content + .htaccess)
```
