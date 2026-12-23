<?php
// GyanPro admin: /admin/ (rewritten to /cms/admin/index.php)
declare(strict_types=1);
require dirname(__DIR__) . '/lib.php';

start_session();
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow, noarchive');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; form-action 'self'");

$a = $_GET['a'] ?? 'home';
$self = cms_base() . admin_path() . '/';

// ---------- content types ----------
$SITE_IMAGES = ['/assets/img/kit.png', '/assets/img/orrery.webp', '/assets/img/hero-csr.webp', '/assets/img/hero-park.webp', '/assets/img/room1.webp', '/assets/img/room4.webp', '/assets/img/room14.webp', '/assets/img/room19.webp'];
foreach (glob(dirname(__DIR__, 2) . '/assets/img/mascot/*.webp') ?: [] as $m) $SITE_IMAGES[] = '/assets/img/mascot/' . basename($m);

$TYPES = [
    'posts' => ['label' => 'Blog posts', 'one' => 'blog post', 'icon' => '✏️', 'fields' => [
        ['title', 'Title', 'text', ['required' => true]],
        ['summary', 'Short summary', 'textarea', ['required' => true, 'help' => 'One or two sentences. Shown on the blog cards and in Google results.', 'rows' => 2]],
        ['category', 'Category', 'select', ['options' => array_combine(array_keys(BLOG_CATS), array_keys(BLOG_CATS))]],
        ['date', 'Publish date', 'date', ['help' => 'Posts with a future date appear on that day.']],
        ['status', 'Status', 'select', ['options' => ['published' => 'Published', 'draft' => 'Draft (hidden)']]],
        ['featured', 'Feature this post at the top of the blog', 'checkbox', []],
        ['image', 'Cover image', 'image', []],
        ['image_alt', 'Describe the image (for screen readers)', 'text', []],
        ['caption', 'Image caption (optional)', 'text', []],
        ['intro', 'Opening line (optional)', 'textarea', ['rows' => 2, 'help' => 'A short, bold first paragraph under the title.']],
        ['body', 'Post', 'rich', []],
        ['author', 'Byline', 'text', ['placeholder' => 'By the GyanPro team']],
        ['slug', 'Web address', 'slug', ['prefix' => '/blog/']],
        ['seo_title', 'Browser tab / Google title (optional)', 'text', []],
    ]],
    'announcements' => ['label' => 'Homepage slides', 'one' => 'announcement slide', 'icon' => '📣', 'fields' => [
        ['active', 'Show this slide on the homepage', 'checkbox', ['default' => true]],
        ['eyebrow', 'Small label above the headline', 'text', ['placeholder' => 'e.g. New this month']],
        ['headline', 'Headline', 'text', ['required' => true, 'placeholder' => 'e.g. Admissions open for our summer']],
        ['highlight', 'Coloured end of the headline', 'text', ['placeholder' => 'e.g. science camp.', 'help' => 'Shown after the headline in the accent colour with a hand-drawn underline.']],
        ['text', 'Text', 'textarea', ['rows' => 3]],
        ['btn1_label', 'Button 1 text', 'text', ['placeholder' => 'e.g. Register now']],
        ['btn1_link', 'Button 1 link', 'text', ['placeholder' => '/contact/ or https://…']],
        ['btn2_label', 'Button 2 text (optional)', 'text', []],
        ['btn2_link', 'Button 2 link', 'text', []],
        ['image', 'Picture', 'image', []],
        ['image_fit', 'Picture style', 'select', ['options' => ['photo' => 'Photo in a soft blob frame', 'cutout' => 'Cut-out picture that floats (PNG with transparent background, mascots)']]],
        ['image_alt', 'Describe the picture', 'text', []],
        ['bubble1', 'Speech bubble 1 (optional)', 'text', ['placeholder' => 'e.g. Ages 8–14 🔬']],
        ['bubble2', 'Speech bubble 2 (optional)', 'text', ['placeholder' => 'e.g. Bengaluru · May 2027']],
        ['theme', 'Background colour', 'select', ['options' => ['sun' => 'Sunny yellow', 'sky' => 'Sky blue', 'mint' => 'Mint green', 'night' => 'Night sky']]],
        ['position', 'Where in the slideshow', 'select', ['options' => ['first' => 'Before the standard slides', 'last' => 'After the standard slides']]],
        ['start', 'Show from (optional)', 'date', []],
        ['end', 'Show until (optional)', 'date', ['help' => 'The slide hides itself after this date.']],
        ['order', 'Order (lower numbers first)', 'number', []],
    ]],
    'cases' => ['label' => 'Case studies', 'one' => 'case study', 'icon' => '🏫', 'fields' => [
        ['title', 'Title', 'text', ['required' => true]],
        ['eyebrow', 'Place and date label', 'text', ['placeholder' => 'e.g. Gujarat · July 2026']],
        ['summary', 'Short summary', 'textarea', ['required' => true, 'rows' => 2]],
        ['facts', 'Quick facts (comma separated)', 'text', ['placeholder' => 'e.g. 7 schools, 32 teachers, 5 days']],
        ['status', 'Status', 'select', ['options' => ['published' => 'Published', 'draft' => 'Draft (hidden)']]],
        ['image', 'Main photo', 'image', []],
        ['image_alt', 'Describe the photo', 'text', []],
        ['context', 'Context', 'rich', ['help' => 'Where, which schools, which grades and who the partners were.']],
        ['starting', 'Starting point', 'rich', ['help' => 'What each school already had and what the baseline found.']],
        ['did', 'What we did', 'rich', ['help' => 'Resources supplied, installation dates and the handover record.']],
        ['teachers', 'Teachers', 'rich', ['help' => 'Who attended orientation and what they practised.']],
        ['evidence', 'Evidence', 'rich', ['help' => 'What the records can establish, and what is still an open question.']],
        ['next', 'Next step', 'rich', ['help' => 'The follow-up visit, and what the schools want to try next.']],
        ['custom_html', 'Custom page layout (advanced)', 'code', ['help' => 'Used by the original Gujarat page. When this box has content it replaces the six headings above. Empty it to use the standard layout.']],
        ['link', 'Send the card to another page instead (optional)', 'text', ['placeholder' => 'e.g. /projects-case-studies/#karnataka']],
        ['order', 'Order on the case studies page (lower first)', 'number', []],
        ['date', 'Date', 'date', []],
        ['slug', 'Web address', 'slug', ['prefix' => '/projects-case-studies/']],
        ['seo_title', 'Browser tab / Google title (optional)', 'text', []],
    ]],
];

function flash(string $msg, string $kind = 'ok'): void { $_SESSION['flash'] = [$msg, $kind]; }
function go(string $q = ''): void { global $self; header('Location: ' . $self . ($q ? '?' . $q : '')); exit; }
function ip(): string { return $_SERVER['REMOTE_ADDR'] ?? '0'; }

// ---------- login / logout ----------
if ($a === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    if ($wait = login_blocked(ip())) { flash('Too many attempts. Try again in ' . ceil($wait / 60) . ' minutes.', 'err'); go(); }
    $ok = try_login((string)($_POST['user'] ?? ''), (string)($_POST['pass'] ?? ''));
    note_login(ip(), $ok);
    if (!$ok) { usleep(400000); flash('That username and password did not match.', 'err'); go(); }
    go();
}
if ($a === 'logout' && $_SERVER['REQUEST_METHOD'] === 'POST') { check_csrf(); $_SESSION = []; session_destroy(); start_session(); flash('You have signed out.'); go(); }

if (!is_admin()) { page_login(); exit; }

// ---------- actions ----------
if ($a === 'upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    if (!hash_equals($_SESSION['csrf'] ?? '', (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit(json_encode(['error' => 'Session expired. Reload the page.'])); }
    try { $url = handle_upload('file'); echo json_encode(['url' => u((string)$url)]); }
    catch (Throwable $e) { http_response_code(400); echo json_encode(['error' => $e->getMessage()]); }
    exit;
}
$type = $_GET['t'] ?? '';
if (in_array($a, ['list', 'edit', 'save', 'delete', 'toggle', 'move'], true) && !isset($TYPES[$type])) go();

if ($a === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $items = load($type);
    $id = (string)($_POST['id'] ?? '');
    $idx = null;
    foreach ($items as $k => $it) if ($it['id'] === $id) $idx = $k;
    $it = $idx !== null ? $items[$idx] : ['id' => new_id(), 'created' => date('c')];
    $oldImage = $it['image'] ?? '';
    try {
        foreach ($TYPES[$type]['fields'] as [$key, $label, $kind, $opt]) {
            $v = $_POST[$key] ?? '';
            if ($kind === 'checkbox') { $it[$key] = !empty($_POST[$key]); continue; }
            if ($kind === 'image') {
                $up = handle_upload($key . '_file');
                $it[$key] = $up ?: trim((string)$v);
                if (!safe_url($it[$key])) $it[$key] = '';
                continue;
            }
            $v = is_string($v) ? $v : '';
            if ($kind === 'rich' || $kind === 'code') $v = sanitize_html($v);
            elseif ($kind === 'number') $v = (int)$v;
            elseif ($kind === 'date') $v = preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) ? $v : '';
            elseif ($kind === 'select') $v = array_key_exists($v, $opt['options']) ? $v : array_key_first($opt['options']);
            else $v = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $v));
            if (in_array($key, ['btn1_link', 'btn2_link', 'link'], true) && !safe_url($v)) $v = '';
            if (!empty($opt['required']) && trim(plain((string)$v)) === '') throw new RuntimeException("Please fill in “{$label}”.");
            $it[$key] = $v;
        }
    } catch (Throwable $e) {
        $_SESSION['draft'] = $_POST; flash($e->getMessage(), 'err');
        go('a=edit&t=' . $type . ($idx !== null ? '&id=' . $id : ''));
    }
    if (($it['image'] ?? '') !== $oldImage) unset($it['image_style']);
    if (in_array('slug', array_column($TYPES[$type]['fields'], 0), true)) $it['slug'] = unique_slug($items, slugify(($it['slug'] ?? '') ?: $it['title']), $it['id']);
    if ($type === 'posts' && empty($it['date'])) $it['date'] = today();
    if ($type === 'posts' && !empty($it['featured'])) foreach ($items as &$o) if ($o['id'] !== $it['id']) $o['featured'] = false;
    unset($o);
    $it['updated'] = date('c');
    if ($idx !== null) $items[$idx] = $it; else $items[] = $it;
    save($type, $items);
    flash('Saved “' . ($it['title'] ?? $it['headline'] ?? '') . '”.' . (($it['status'] ?? 'published') === 'draft' ? ' It is a draft, so it is hidden from the website.' : ''));
    go('a=' . (isset($_POST['stay']) ? 'edit&id=' . $it['id'] . '&' : 'list&') . 't=' . $type);
}
if ($a === 'delete' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $id = (string)($_POST['id'] ?? '');
    $items = load($type); $name = '';
    $items = array_values(array_filter($items, function ($it) use ($id, &$name) { if ($it['id'] === $id) { $name = $it['title'] ?? $it['headline'] ?? ''; return false; } return true; }));
    save($type, $items);
    flash('Deleted “' . $name . '”.');
    go('a=list&t=' . $type);
}
if ($a === 'toggle' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $items = load($type);
    foreach ($items as &$it) if ($it['id'] === ($_POST['id'] ?? '')) {
        if ($type === 'announcements') $it['active'] = empty($it['active']);
        else $it['status'] = ($it['status'] ?? '') === 'published' ? 'draft' : 'published';
        $it['updated'] = date('c');
    }
    unset($it);
    save($type, $items);
    go('a=list&t=' . $type);
}
if ($a === 'settings' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $s = load('settings');
    $s['hide_default_slides'] = !empty($_POST['hide_default_slides']);
    save('settings', $s);
    flash('Slideshow setting saved.');
    go('a=list&t=announcements');
}
if ($a === 'status' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $s = load('settings');
    $s['offline_message'] = trim(substr(preg_replace('/\s+/', ' ', (string)($_POST['offline_message'] ?? '')), 0, 600));
    save('settings', $s);
    try {
        if (isset($_POST['turn'])) {
            set_site_offline($_POST['turn'] === 'off');
            flash($_POST['turn'] === 'off' ? 'The website is now switched OFF. Visitors see the “back soon” page. This admin keeps working.' : 'The website is back ON for everyone.');
        } else flash('Message saved.');
    } catch (Throwable $e) { flash($e->getMessage(), 'err'); }
    go();
}
if ($a === 'account' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $c = credentials();
    $user = trim((string)($_POST['user'] ?? ''));
    $new = (string)($_POST['new'] ?? '');
    if (!password_verify((string)($_POST['current'] ?? ''), $c['hash'])) { flash('Your current password was not right.', 'err'); go('a=account'); }
    if (!preg_match('/^[A-Za-z0-9._@-]{3,60}$/', $user)) { flash('Usernames can use letters, numbers, dots, dashes and @ (3 to 60 characters).', 'err'); go('a=account'); }
    if (strlen($new) < 10) { flash('Please choose a password of at least 10 characters.', 'err'); go('a=account'); }
    if ($new !== ($_POST['again'] ?? '')) { flash('The two new passwords do not match.', 'err'); go('a=account'); }
    set_credentials($user, $new);
    $_SESSION['admin'] = $user;
    flash('Your login has been updated. Use the new password next time.');
    go();
}

// ---------- pages ----------
function head(string $title): void {
    global $self;
    $f = $_SESSION['flash'] ?? null; unset($_SESSION['flash']);
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' . h($title) . ' · GyanPro admin</title><link rel="stylesheet" href="' . h($self) . 'admin.css"><link rel="icon" href="' . h(u('/assets/img/atom.svg')) . '"></head><body>';
    if (!empty($_SESSION['admin'])) {
        global $TYPES, $a, $type;
        echo '<header class="top"><a class="brand" href="' . h($self) . '"><img src="' . h(u('/assets/img/logo.png')) . '" alt="GyanPro" width="120"><span>Admin</span></a><nav>';
        foreach ($TYPES as $k => $t) echo '<a href="?a=list&amp;t=' . $k . '"' . ($type === $k ? ' aria-current="page"' : '') . '>' . $t['icon'] . ' ' . h($t['label']) . '</a>';
        echo '</nav>' . (site_offline() ? '<a class="offbadge" href="' . h($self) . '">Site is OFF</a>' : '') . '<div class="me"><a href="' . h(u('/')) . '" target="_blank" rel="noopener">View website ↗</a><a href="?a=account"' . ($a === 'account' ? ' aria-current="page"' : '') . '>Account</a><form method="post" action="?a=logout">' . csrf_field() . '<button class="link">Sign out</button></form></div></header>';
    }
    echo '<main class="wrap">';
    if ($f) echo '<p class="flash ' . h($f[1]) . '" role="status">' . h($f[0]) . '</p>';
}
function foot(): void { global $self; echo '</main><script src="' . h($self) . 'admin.js"></script></body></html>'; }

function page_login(): void {
    head('Sign in');
    echo '<section class="login"><img src="' . h(u('/assets/img/logo.png')) . '" alt="GyanPro" width="170"><h1>Website admin</h1><p>Sign in to manage blog posts, homepage slides and case studies.</p><form method="post" action="?a=login">' . csrf_field()
        . '<label>Username<input name="user" autocomplete="username" required autofocus></label><label>Password<input type="password" name="pass" autocomplete="current-password" required></label><button class="btn">Sign in</button></form></section>';
    foot();
}

function title_of(array $it): string { return $it['title'] ?? $it['headline'] ?? '(untitled)'; }
function public_url(string $type, array $it): ?string {
    if ($type === 'posts') return post_url($it);
    if ($type === 'cases') return case_url($it);
    return '/';
}

if ($a === 'list') {
    $T = $TYPES[$type];
    $items = load($type);
    if ($type === 'posts') usort($items, 'by_date_desc');
    else usort($items, fn($x, $y) => ($x['order'] ?? 0) <=> ($y['order'] ?? 0));
    head($T['label']);
    echo '<div class="bar"><h1>' . $T['icon'] . ' ' . h($T['label']) . '</h1><a class="btn" href="?a=edit&amp;t=' . $type . '">+ Add ' . h($T['one']) . '</a></div>';
    if ($type === 'announcements') {
        echo '<p class="hint">Slides you add here appear in the big slideshow at the top of the homepage. Switch a slide off, or give it an end date, to take it down.</p>';
        echo '<form method="post" action="?a=settings" class="setting">' . csrf_field() . '<label class="check"><input type="checkbox" name="hide_default_slides" value="1"' . (setting('hide_default_slides') ? ' checked' : '') . '> Show only my slides (hide the four standard slides while at least one of my slides is live)</label><button class="btn small ghost">Save</button></form>';
    }
    if ($type === 'cases') echo '<p class="hint">Case studies appear as cards on <a href="' . h(u('/projects-case-studies/')) . '" target="_blank" rel="noopener">Projects &amp; case studies</a>, and the first two appear under “From our schools” on the homepage.</p>';
    if ($type === 'posts') echo '<p class="hint">Published posts appear on the <a href="' . h(u('/blog/')) . '" target="_blank" rel="noopener">blog</a>. The three newest also appear on the homepage.</p>';
    if (!$items) echo '<p class="empty">Nothing here yet. Add your first ' . h($T['one']) . '.</p>';
    echo '<ul class="items">';
    $live = $type === 'announcements' ? array_column(live_announcements(), 'id') : [];
    foreach ($items as $it) {
        $isOn = $type === 'announcements' ? !empty($it['active']) : (($it['status'] ?? '') === 'published');
        $badge = $type === 'announcements' ? ($isOn ? (in_array($it['id'], $live, true) ? '<span class="pill on">Live</span>' : '<span class="pill wait">Scheduled / ended</span>') : '<span class="pill off">Off</span>')
            : ($isOn ? (($it['date'] ?? '') > today() ? '<span class="pill wait">Scheduled</span>' : '<span class="pill on">Published</span>') : '<span class="pill off">Draft</span>');
        $thumb = $it['image'] ?? '' ?: '/assets/img/atom.svg';
        $sub = $type === 'posts' ? h(($it['category'] ?? '') . ' · ' . nice_date($it['date'] ?? '')) : ($type === 'cases' ? h($it['eyebrow'] ?? '') : h(trim(($it['eyebrow'] ?? '') . ' ' . (($it['start'] ?? '') || ($it['end'] ?? '') ? '· ' . (($it['start'] ?? '') ?: '…') . ' → ' . (($it['end'] ?? '') ?: '…') : ''))));
        $view = public_url($type, $it);
        echo '<li><img src="' . h(u($thumb)) . '" alt="" loading="lazy"><div class="what"><a class="name" href="?a=edit&amp;t=' . $type . '&amp;id=' . h($it['id']) . '">' . h(title_of($it)) . '</a><small>' . $sub . '</small></div>' . $badge
            . '<div class="acts"><a class="btn small ghost" href="?a=edit&amp;t=' . $type . '&amp;id=' . h($it['id']) . '">Edit</a>'
            . ($isOn && $view ? '<a class="btn small ghost" href="' . h(u($view)) . '" target="_blank" rel="noopener">View</a>' : '')
            . '<form method="post" action="?a=toggle&amp;t=' . $type . '">' . csrf_field() . '<input type="hidden" name="id" value="' . h($it['id']) . '"><button class="btn small ghost">' . ($isOn ? ($type === 'announcements' ? 'Switch off' : 'Unpublish') : ($type === 'announcements' ? 'Switch on' : 'Publish')) . '</button></form>'
            . '<form method="post" action="?a=delete&amp;t=' . $type . '" data-confirm="Delete “' . h(title_of($it)) . '” for good? This cannot be undone.">' . csrf_field() . '<input type="hidden" name="id" value="' . h($it['id']) . '"><button class="btn small danger">Delete</button></form></div></li>';
    }
    echo '</ul>';
    foot(); exit;
}

if ($a === 'edit') {
    $T = $TYPES[$type];
    $id = (string)($_GET['id'] ?? '');
    $it = [];
    foreach (load($type) as $x) if ($x['id'] === $id) $it = $x;
    if ($id && !$it) go('a=list&t=' . $type);
    if (!empty($_SESSION['draft'])) { $it = array_merge($it, $_SESSION['draft']); unset($_SESSION['draft']); }
    head(($it ? 'Edit ' : 'New ') . $T['one']);
    echo '<div class="bar"><h1>' . ($id ? 'Edit ' : 'New ') . h($T['one']) . '</h1><a class="back" href="?a=list&amp;t=' . $type . '">← All ' . h(strtolower($T['label'])) . '</a></div>';
    echo '<form method="post" action="?a=save&amp;t=' . $type . '" enctype="multipart/form-data" class="edit" data-upload="?a=upload" data-csrf="' . csrf() . '">' . csrf_field() . '<input type="hidden" name="id" value="' . h($id) . '">';
    $gallery = array_merge(uploaded_images(), $SITE_IMAGES);
    foreach ($T['fields'] as [$key, $label, $kind, $opt]) {
        $v = $it[$key] ?? ($opt['default'] ?? '');
        if ($key === 'custom_html' && trim((string)$v) === '') { echo '<details class="adv"><summary>Advanced: custom page layout</summary>'; }
        $help = !empty($opt['help']) ? '<small class="help">' . h($opt['help']) . '</small>' : '';
        $req = !empty($opt['required']) ? ' required' : '';
        $ph = !empty($opt['placeholder']) ? ' placeholder="' . h($opt['placeholder']) . '"' : '';
        echo '<div class="field f-' . $kind . '" id="f-' . $key . '">';
        switch ($kind) {
            case 'checkbox':
                echo '<label class="check"><input type="checkbox" name="' . $key . '" value="1"' . ($v ? ' checked' : '') . '> ' . h($label) . '</label>' . $help; break;
            case 'textarea':
                echo '<label for="i-' . $key . '">' . h($label) . '</label>' . $help . '<textarea id="i-' . $key . '" name="' . $key . '" rows="' . ($opt['rows'] ?? 3) . '"' . $req . $ph . '>' . h($v) . '</textarea>'; break;
            case 'select':
                echo '<label for="i-' . $key . '">' . h($label) . '</label>' . $help . '<select id="i-' . $key . '" name="' . $key . '">';
                foreach ($opt['options'] as $ok => $ol) echo '<option value="' . h($ok) . '"' . ((string)$v === (string)$ok ? ' selected' : '') . '>' . h($ol) . '</option>';
                echo '</select>'; break;
            case 'rich':
                echo '<label>' . h($label) . '</label>' . $help . '<div class="rich"><div class="tools" role="toolbar" aria-label="Formatting">'
                    . '<button type="button" data-cmd="bold" title="Bold"><b>B</b></button><button type="button" data-cmd="italic" title="Italic"><i>I</i></button>'
                    . '<button type="button" data-cmd="h2" title="Heading">H2</button><button type="button" data-cmd="h3" title="Small heading">H3</button><button type="button" data-cmd="p" title="Normal text">¶</button>'
                    . '<button type="button" data-cmd="insertUnorderedList" title="Bullet list">• List</button><button type="button" data-cmd="insertOrderedList" title="Numbered list">1. List</button>'
                    . '<button type="button" data-cmd="blockquote" title="Quote">❝</button><button type="button" data-cmd="link" title="Add link">🔗</button><button type="button" data-cmd="unlink" title="Remove link">⛓️‍💥</button>'
                    . '<button type="button" data-cmd="image" title="Insert picture">🖼️</button><button type="button" data-cmd="removeFormat" title="Clear formatting">⌫</button><button type="button" data-cmd="html" title="Edit HTML" class="right">&lt;/&gt;</button></div>'
                    . '<div class="area" contenteditable="true" aria-label="' . h($label) . '">' . $v . '</div><textarea name="' . $key . '" class="src" hidden>' . h($v) . '</textarea></div>'; break;
            case 'code':
                echo '<label for="i-' . $key . '">' . h($label) . '</label>' . $help . '<textarea id="i-' . $key . '" class="code" name="' . $key . '" rows="12" spellcheck="false">' . h($v) . '</textarea>'; break;
            case 'image':
                echo '<label>' . h($label) . '</label><div class="imgpick"><div class="preview" style="' . ($v ? 'background-image:url(' . h(u((string)$v)) . ')' : '') . '">' . ($v ? '' : '<span>No picture yet</span>') . '</div><div>'
                    . '<label class="btn small ghost upl">Upload a picture<input type="file" name="' . $key . '_file" accept="image/jpeg,image/png,image/webp,image/gif"></label>'
                    . '<details><summary>…or choose one already on the site</summary><div class="gallery">';
                foreach ($gallery as $g) echo '<button type="button" data-pick="' . h($g) . '" style="background-image:url(' . h(u($g)) . ')" title="' . h(basename($g)) . '"></button>';
                echo '</div></details><input type="text" name="' . $key . '" value="' . h($v) . '" class="url" aria-label="Picture address" placeholder="/uploads/… or https://…"><button type="button" class="link clear">Remove picture</button><small class="help">JPG, PNG or WebP up to 5 MB. Landscape pictures about 1600 px wide work best.</small></div></div>'; break;
            case 'slug':
                echo '<label for="i-' . $key . '">' . h($label) . '</label><small class="help">Made from the title if left empty. Changing it later breaks links people have shared.</small><div class="slug"><span>' . h($opt['prefix']) . '</span><input id="i-' . $key . '" name="' . $key . '" value="' . h($v) . '" pattern="[a-z0-9-]*"><span>/</span></div>'; break;
            default:
                $t = in_array($kind, ['date', 'number'], true) ? $kind : 'text';
                echo '<label for="i-' . $key . '">' . h($label) . '</label>' . $help . '<input id="i-' . $key . '" type="' . $t . '" name="' . $key . '" value="' . h($v) . '"' . $req . $ph . '>';
        }
        echo '</div>';
        if ($key === 'custom_html' && trim((string)$v) === '') echo '</details>';
    }
    $view = $id && $it ? public_url($type, $it) : null;
    echo '<div class="savebar"><button class="btn">Save</button><button class="btn ghost" name="stay" value="1">Save and keep editing</button>' . ($view ? '<a class="link" href="' . h(u($view)) . '" target="_blank" rel="noopener">View on website ↗</a>' : '') . '</div></form>';
    foot(); exit;
}

if ($a === 'account') {
    $c = credentials();
    head('Account');
    echo '<div class="bar"><h1>Account</h1></div><form method="post" action="?a=account" class="edit narrow">' . csrf_field()
        . ($c['changed'] ? '' : '<p class="flash warn">You are still using the temporary password. Please choose your own now.</p>')
        . '<div class="field"><label for="u">Username</label><input id="u" name="user" value="' . h($c['user']) . '" autocomplete="username" required></div>'
        . '<div class="field"><label for="cp">Current password</label><input id="cp" type="password" name="current" autocomplete="current-password" required></div>'
        . '<div class="field"><label for="np">New password</label><small class="help">At least 10 characters. A short sentence is easy to remember and hard to guess.</small><input id="np" type="password" name="new" autocomplete="new-password" minlength="10" required></div>'
        . '<div class="field"><label for="np2">New password again</label><input id="np2" type="password" name="again" autocomplete="new-password" minlength="10" required></div>'
        . '<div class="savebar"><button class="btn">Update login</button></div></form>';
    foot(); exit;
}

// dashboard
$c = credentials();
head('Dashboard');
echo '<div class="bar"><h1>Hello! What would you like to update?</h1></div>';
if (!$c['changed']) echo '<p class="flash warn">You are using the temporary password. <a href="?a=account">Choose your own password</a>.</p>';
$off = site_offline();
echo '<section class="status ' . ($off ? 'is-off' : 'is-on') . '"><div><span class="lamp" aria-hidden="true"></span><div><h2>Website is ' . ($off ? 'OFF' : 'ON') . '</h2><p>' . ($off ? 'Visitors see a “back soon” page. Only this admin works.' : 'Everyone can see the website.') . '</p></div></div>'
    . '<form method="post" action="?a=status">' . csrf_field()
    . '<details><summary>Message shown while the site is off</summary><textarea name="offline_message" rows="3" maxlength="600">' . h(setting('offline_message', '') ?: OFFLINE_MESSAGE) . '</textarea><button class="btn small ghost">Save message</button></details>'
    . '<button class="btn ' . ($off ? '' : 'danger') . '" name="turn" value="' . ($off ? 'on' : 'off') . '"' . ($off ? '' : ' data-confirm="Switch the whole website off? Visitors will see the “back soon” page until you switch it on again."') . '>' . ($off ? 'Switch website ON' : 'Switch website OFF') . '</button></form></section>';
echo '<div class="cards">';
foreach ($TYPES as $k => $t) {
    $all = load($k);
    $on = $k === 'announcements' ? count(live_announcements()) : count(array_filter($all, fn($x) => ($x['status'] ?? '') === 'published'));
    echo '<div class="card"><span class="ic">' . $t['icon'] . '</span><h2>' . h($t['label']) . '</h2><p><b>' . $on . '</b> ' . ($k === 'announcements' ? 'live now' : 'published') . ' · ' . count($all) . ' in total</p><div class="acts"><a class="btn small" href="?a=edit&amp;t=' . $k . '">+ Add new</a><a class="btn small ghost" href="?a=list&amp;t=' . $k . '">Manage</a></div></div>';
}
echo '</div><p class="hint">Changes show on the website within about a minute. Need help? Contact Concepts Media.</p>';
foot();
