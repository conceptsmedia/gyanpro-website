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

## Enquiry form

On A2 the form on `/contact/` posts to `cms/enquiry.php` (Netlify Forms only works on Netlify, where the form is unchanged).
It checks the fields, saves a copy of the enquiry, emails it to `enquiry_to` in `cms/config.php` (info@gyanpro.com) with
the visitor as reply-to, and shows the thank-you page. If the email can't be sent, the visitor is asked to email or call.

- **Saved copies:** every enquiry is added to `enquiries.jsonl` in the data folder, with `email_sent` true or false.
  It holds personal details, so open it only in cPanel and delete old entries when they are no longer needed.
- **Spam:** a hidden field, a check that the form was sent from this site, and at most 10 enquiries an hour per address.

### Set up sending before go-live

GyanPro's email is on Zoho, so send through a Zoho mailbox. Create `mail.json` in the data folder (`~/gyanpro-cms-data/`),
readable only by the account (permission 600). Never commit it.

```json
{ "host": "smtp.zoho.com", "port": 465, "user": "website@gyanpro.com", "pass": "app password from Zoho" }
```

Use the server name shown in that mailbox's Zoho Mail settings. The sender is always the `user` mailbox. Optional: `"to"` sends enquiries to a different address.

Without `mail.json` the server's own PHP `mail()` is used. That is less reliable here: the domain's SPF record names only
Zoho, so messages may land in spam. It also needs cPanel → Email Routing set to **Remote Mail Exchanger**, or the server
may try to deliver info@gyanpro.com to itself. After setup, send one enquiry and check that it arrives.

## Files

```
server/cms/config.php      temporary login hash, data folder, upload limits, site URL
server/cms/lib.php         storage, login, HTML cleaning, uploads, card rendering
server/cms/view.php        public blog and case study pages
server/cms/api.php         JSON feed for the homepage
server/cms/enquiry.php     enquiry form: checks, saves and emails each enquiry
server/cms/admin/          the admin screens (index.php, admin.css, admin.js)
tools/build-a2.mjs         builds dist-a2/ (static site + cms/ + seed content + .htaccess)
```
