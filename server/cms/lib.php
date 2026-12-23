<?php
// GyanPro content admin: shared helpers (storage, login, sanitising, rendering).
// Plain PHP 7.4+ with no extensions beyond the defaults found on shared hosting (A2 Hosting cPanel).
declare(strict_types=1);

if (!defined('CMS_DIR')) define('CMS_DIR', __DIR__);
$CMS = require CMS_DIR . '/config.php';

// Base path of the site, e.g. "/" or "/gyanpro/" when installed in a subfolder.
function cms_base(): string {
    static $b = null;
    if ($b === null) {
        $s = $_SERVER['SCRIPT_NAME'] ?? '/cms/x.php';
        $b = preg_replace('#/cms/.*$#', '/', $s) ?: '/';
    }
    return $b;
}
// Turn a root-relative path into one that respects the base path.
function u(string $path): string {
    if ($path !== '' && $path[0] === '/' && substr($path, 0, 2) !== '//') return cms_base() . ltrim($path, '/');
    return $path;
}
function rebase_html(string $html): string {
    $b = cms_base();
    if ($b === '/') return $html;
    $html = preg_replace('#(\s(?:href|src|action|data-src|poster)=")/(?!/)#', '$1' . $b, $html);
    $html = preg_replace('#url\((&quot;|["\'])?/(?!/)#', 'url($1' . $b, $html);
    return $html;
}
function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

// ---------- storage (JSON files, locked writes) ----------
function data_dir(): string {
    global $CMS;
    static $dir = null;
    if ($dir) return $dir;
    foreach ($CMS['data_dirs'] as $d) {
        if (!is_dir($d)) @mkdir($d, 0750, true);
        if (is_dir($d) && is_writable($d)) { $dir = $d; break; }
    }
    if (!$dir) { http_response_code(500); exit('The content folder is not writable. Check folder permissions (see cms/README).'); }
    $ht = $dir . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    if (!file_exists($dir . '/index.html')) @file_put_contents($dir . '/index.html', '');
    return $dir;
}
const COLLECTIONS = ['posts', 'announcements', 'cases', 'settings'];

function load(string $name): array {
    if (!in_array($name, COLLECTIONS, true)) throw new InvalidArgumentException($name);
    $f = data_dir() . "/$name.json";
    if (!file_exists($f)) {
        $seed = CMS_DIR . "/seed/$name.json";
        $data = file_exists($seed) ? json_decode((string)file_get_contents($seed), true) : [];
        save($name, is_array($data) ? $data : []);
        return is_array($data) ? $data : [];
    }
    $fp = fopen($f, 'r');
    flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN); fclose($fp);
    $data = json_decode((string)$raw, true);
    return is_array($data) ? $data : [];
}
function save(string $name, array $data): void {
    $f = data_dir() . "/$name.json";
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $tmp = $f . '.' . bin2hex(random_bytes(4)) . '.tmp';
    file_put_contents($tmp, $json, LOCK_EX);
    if (file_exists($f)) @copy($f, $f . '.bak');
    rename($tmp, $f);
}
function new_id(): string { return bin2hex(random_bytes(6)); }

function slugify(string $s): string {
    $s = strtolower(trim($s));
    $s = preg_replace('/[^a-z0-9]+/', '-', $s);
    return trim(substr($s, 0, 70), '-') ?: 'item';
}
function unique_slug(array $items, string $slug, string $id): string {
    $base = $slug; $n = 2;
    $taken = function ($s) use ($items, $id) { foreach ($items as $it) if (($it['slug'] ?? '') === $s && $it['id'] !== $id) return true; return false; };
    while ($taken($slug)) $slug = $base . '-' . $n++;
    return $slug;
}

// ---------- published content queries ----------
function today(): string { return (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d'); }
function by_date_desc(array $a, array $b): int { return strcmp($b['date'] ?? '', $a['date'] ?? '') ?: strcmp($b['created'] ?? '', $a['created'] ?? ''); }

function published_posts(): array {
    $p = array_values(array_filter(load('posts'), fn($x) => ($x['status'] ?? '') === 'published' && ($x['date'] ?? '') <= today()));
    usort($p, 'by_date_desc');
    return $p;
}
function published_cases(): array {
    $c = array_values(array_filter(load('cases'), fn($x) => ($x['status'] ?? '') === 'published'));
    usort($c, fn($a, $b) => ($a['order'] ?? 0) <=> ($b['order'] ?? 0) ?: by_date_desc($a, $b));
    return $c;
}
function live_announcements(): array {
    $t = today();
    $a = array_values(array_filter(load('announcements'), fn($x) => !empty($x['active'])
        && (empty($x['start']) || $x['start'] <= $t) && (empty($x['end']) || $x['end'] >= $t)));
    usort($a, fn($x, $y) => ($x['order'] ?? 0) <=> ($y['order'] ?? 0));
    return $a;
}
function setting(string $k, $default = null) { $s = load('settings'); return array_key_exists($k, $s) ? $s[$k] : $default; }

// ---------- private admin address and site on/off switch ----------
// The A2 build writes cms/admin-path.php with the private admin address (kept out of the public repo).
function admin_path(): string {
    static $p = null;
    if ($p === null) {
        $f = CMS_DIR . '/admin-path.php';
        $p = file_exists($f) ? (string)(require $f) : 'admin';
        if (!preg_match('/^[A-Za-z0-9_-]{3,64}$/', $p)) $p = 'admin';
    }
    return $p;
}
function offline_flag(): string { return dirname(CMS_DIR) . '/.site-offline'; }
function site_offline(): bool { return file_exists(offline_flag()); }
function set_site_offline(bool $off): void {
    if ($off) { if (@file_put_contents(offline_flag(), date('c') . "\n") === false) throw new RuntimeException('Could not switch the site off: the website folder is not writable.'); }
    elseif (file_exists(offline_flag()) && !@unlink(offline_flag())) throw new RuntimeException('Could not switch the site back on: delete the .site-offline file in public_html.');
}
const OFFLINE_MESSAGE = 'We are making a few improvements and will be back shortly. For anything urgent, email info@gyanpro.com or call +91 97406 24497.';

// ---------- sessions, login, CSRF ----------
function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('gpadmin');
    session_set_cookie_params(['lifetime' => 0, 'path' => cms_base(), 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
}
function credentials(): array {
    global $CMS;
    $f = data_dir() . '/auth.json';
    if (file_exists($f)) { $a = json_decode((string)file_get_contents($f), true); if (!empty($a['user']) && !empty($a['hash'])) return $a + ['changed' => true]; }
    return ['user' => $CMS['default_user'], 'hash' => $CMS['default_hash'], 'changed' => false];
}
function set_credentials(string $user, string $password): void {
    $f = data_dir() . '/auth.json';
    file_put_contents($f, json_encode(['user' => $user, 'hash' => password_hash($password, PASSWORD_DEFAULT), 'updated' => date('c')]), LOCK_EX);
    @chmod($f, 0640);
}
function throttle_file(): string { return data_dir() . '/login-attempts.json'; }
function login_blocked(string $ip): int {
    $f = throttle_file();
    $all = file_exists($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
    $r = $all[$ip] ?? null;
    if ($r && $r['n'] >= 5 && time() - $r['t'] < 900) return 900 - (time() - $r['t']);
    return 0;
}
function note_login(string $ip, bool $ok): void {
    $f = throttle_file();
    $all = file_exists($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
    foreach ($all as $k => $r) if (time() - $r['t'] > 3600) unset($all[$k]);
    if ($ok) unset($all[$ip]);
    else { $r = $all[$ip] ?? ['n' => 0, 't' => time()]; if (time() - $r['t'] > 900) $r['n'] = 0; $r['n']++; $r['t'] = time(); $all[$ip] = $r; }
    file_put_contents($f, json_encode($all), LOCK_EX);
}
function try_login(string $user, string $pass): bool {
    $c = credentials();
    $ok = hash_equals(strtolower($c['user']), strtolower(trim($user))) & password_verify($pass, $c['hash']);
    if ($ok) {
        session_regenerate_id(true);
        $_SESSION['admin'] = $c['user'];
        $_SESSION['since'] = time();
    }
    return (bool)$ok;
}
function is_admin(): bool {
    if (empty($_SESSION['admin'])) return false;
    if (time() - ($_SESSION['seen'] ?? time()) > 4 * 3600) { $_SESSION = []; return false; } // 4 hours idle
    $_SESSION['seen'] = time();
    return true;
}
function csrf(): string { if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16)); return $_SESSION['csrf']; }
function csrf_field(): string { return '<input type="hidden" name="csrf" value="' . csrf() . '">'; }
function check_csrf(): void {
    if (!hash_equals($_SESSION['csrf'] ?? '', (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Your session expired. Go back, reload the page and try again.'); }
}

// ---------- HTML sanitising for the editor ----------
const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'blockquote', 'img', 'figure', 'figcaption', 'div', 'span', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr', 'small', 'section'];
function safe_url(string $u): bool { $u = trim($u); return $u === '' || preg_match('#^(https?://|mailto:|tel:|/|\#|\.\./|[a-z0-9-]+/)#i', $u) === 1; }
function safe_style(string $s): bool { return preg_match('/expression|javascript|@import|behavior|<|>/i', $s) === 0 && preg_match('#url\((?!\s*[\'"]?(/|https://))#i', $s) === 0; }

function sanitize_html(string $html): string {
    $html = trim($html);
    if ($html === '') return '';
    if (!class_exists('DOMDocument')) return strip_tags($html, '<' . implode('><', ALLOWED_TAGS) . '>');
    $doc = new DOMDocument();
    libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="UTF-8"><div id="__root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    libxml_clear_errors();
    $root = $doc->getElementById('__root');
    if (!$root) return '';
    clean_node($root);
    $out = '';
    foreach ($root->childNodes as $c) $out .= $doc->saveHTML($c);
    $out = preg_replace('#<p>(\s|&nbsp;|<br>)*</p>#', '', $out);
    return trim($out);
}
function clean_node(DOMNode $node): void {
    for ($i = $node->childNodes->length - 1; $i >= 0; $i--) {
        $c = $node->childNodes->item($i);
        if ($c instanceof DOMComment) { $node->removeChild($c); continue; }
        if (!($c instanceof DOMElement)) continue;
        $tag = strtolower($c->tagName);
        if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'meta', 'link', 'svg', 'math'], true)) { $node->removeChild($c); continue; }
        clean_node($c);
        if (!in_array($tag, ALLOWED_TAGS, true)) {
            // unwrap unknown tags (e.g. <font>, <o:p>) but keep their text
            while ($c->firstChild) $node->insertBefore($c->firstChild, $c);
            $node->removeChild($c);
            continue;
        }
        foreach (iterator_to_array($c->attributes) as $attr) {
            $n = strtolower($attr->name); $v = $attr->value;
            $keep = false;
            if ($n === 'href' && $tag === 'a') $keep = safe_url($v);
            elseif ($n === 'src' && $tag === 'img') $keep = safe_url($v) && $v !== '';
            elseif (in_array($n, ['alt', 'title', 'width', 'height', 'colspan', 'rowspan'], true)) $keep = true;
            elseif ($n === 'class') $keep = preg_match('/^[\w -]{1,80}$/', $v) === 1 && strpos($v, 'Mso') === false;
            elseif ($n === 'style') $keep = $tag === 'div' && safe_style($v);
            elseif (in_array($n, ['role', 'aria-label', 'datetime', 'data-count', 'data-suffix', 'data-prefix'], true)) $keep = true;
            if (!$keep) $c->removeAttribute($attr->name);
        }
        if ($tag === 'a' && preg_match('#^https?://#i', $c->getAttribute('href'))) { $c->setAttribute('target', '_blank'); $c->setAttribute('rel', 'noopener'); }
        if ($tag === 'img') $c->setAttribute('loading', 'lazy');
    }
}
function plain(string $html): string { return trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags(str_replace('<', ' <', $html)), ENT_QUOTES, 'UTF-8'))); }
function read_minutes(string $html): int { return max(1, (int)round(str_word_count(plain($html)) / 200)); }
function nice_date(string $d): string { $t = strtotime($d); return $t ? date('j F Y', $t) : ''; }

// ---------- uploads ----------
function handle_upload(string $field): ?string {
    global $CMS;
    if (empty($_FILES[$field]) || ($_FILES[$field]['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) return null;
    $f = $_FILES[$field];
    if ($f['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('The image could not be uploaded (error ' . $f['error'] . '). It may be larger than the server allows.');
    if ($f['size'] > $CMS['max_upload_mb'] * 1048576) throw new RuntimeException('Images must be smaller than ' . $CMS['max_upload_mb'] . ' MB.');
    $info = @getimagesize($f['tmp_name']);
    $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_GIF => 'gif'];
    if (defined('IMAGETYPE_WEBP')) $types[IMAGETYPE_WEBP] = 'webp';
    if (!$info || !isset($types[$info[2]])) throw new RuntimeException('Please upload a JPG, PNG, WebP or GIF image.');
    $dir = $CMS['upload_dir'] . '/' . date('Y-m');
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) throw new RuntimeException('The uploads folder could not be created.');
    $root = $CMS['upload_dir'];
    if (!file_exists("$root/.htaccess")) file_put_contents("$root/.htaccess", "# Never run scripts from uploads\n<FilesMatch \"\\.(php|phtml|phar|php\\d|pl|py|cgi|sh|shtml|htaccess)$\">\nRequire all denied\n</FilesMatch>\nOptions -Indexes -ExecCGI\nRemoveHandler .php .phtml .php5 .php7 .php8\n");
    $name = slugify(pathinfo($f['name'], PATHINFO_FILENAME)) . '-' . bin2hex(random_bytes(3)) . '.' . $types[$info[2]];
    if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) throw new RuntimeException('The image could not be saved.');
    @chmod("$dir/$name", 0644);
    return rtrim($CMS['upload_url'], '/') . '/' . date('Y-m') . '/' . $name;
}
function uploaded_images(): array {
    global $CMS;
    $out = [];
    if (!is_dir($CMS['upload_dir'])) return $out;
    foreach (glob($CMS['upload_dir'] . '/*/*.{jpg,png,gif,webp}', GLOB_BRACE) ?: [] as $p) $out[filemtime($p) . $p] = rtrim($CMS['upload_url'], '/') . substr($p, strlen($CMS['upload_dir']));
    krsort($out);
    return array_values($out);
}

// ---------- public rendering ----------
const BLOG_CATS = ['Science stories' => '', 'For parents' => 'parents', 'Schools & CSR' => 'schools', 'News' => 'news'];

function photo_div(array $it, string $alt = ''): string {
    $label = h($it['image_alt'] ?? '') ?: h($alt);
    if (!empty($it['image_style'])) return '<div class="photo" role="img" aria-label="' . $label . '" style="' . h($it['image_style']) . '"></div>';
    $img = $it['image'] ?? '' ?: '/assets/img/scene3.webp';
    return '<div class="photo" role="img" aria-label="' . $label . '" style="background:center/cover url(' . h($img) . ')"></div>';
}
function post_url(array $p): string { return '/blog/' . $p['slug'] . '/'; }
function case_url(array $c): string { return !empty($c['link']) ? $c['link'] : '/projects-case-studies/' . $c['slug'] . '/'; }

function post_card(array $p, string $cls = ''): string {
    $cat = $p['category'] ?? 'Science stories';
    return '<a href="' . h(post_url($p)) . '"' . ($cls ? ' class="' . $cls . '"' : '') . '>' . photo_div($p, $p['title']) . '<div class="body"><span class="cat ' . (BLOG_CATS[$cat] ?? '') . '">' . h($cat) . '</span><h3>' . h($p['title']) . '</h3><p>' . h($p['summary'] ?? '') . '</p><div class="meta"><time datetime="' . h($p['date']) . '">' . nice_date($p['date']) . '</time><span>·</span><span>' . read_minutes($p['body'] ?? '') . ' min read</span></div></div></a>';
}
function case_card(array $c): string {
    $facts = array_filter(array_map('trim', explode(',', $c['facts'] ?? '')));
    return '<a href="' . h(case_url($c)) . '">' . photo_div($c, $c['title']) . '<div class="body"><small>' . h($c['eyebrow'] ?? '') . '</small><h3>' . h($c['title']) . '</h3><p>' . h($c['summary'] ?? '') . '</p>'
        . ($facts ? '<div class="facts">' . implode('', array_map(fn($f) => '<span>' . h($f) . '</span>', $facts)) . '</div>' : '') . '</div></a>';
}

// Fill the shared site layout (header, footer, scripts) produced by the static build.
function render_page(array $o): string {
    global $CMS;
    $tpl = (string)@file_get_contents(CMS_DIR . '/templates/layout.html');
    if ($tpl === '') return '<!DOCTYPE html><title>' . h($o['title']) . '</title>' . $o['main'];
    $url = rtrim($CMS['site_url'], '/') . $o['path'];
    $title = h($o['title']); $desc = h($o['description'] ?? '');
    $img = rtrim($CMS['site_url'], '/') . ($o['image'] ?? '/assets/img/orrery.webp');
    $tpl = preg_replace('#<title>.*?</title>#s', "<title>$title</title>", $tpl, 1);
    $tpl = preg_replace('#<meta name="description" content="[^"]*">#', '<meta name="description" content="' . $desc . '">', $tpl, 1);
    $tpl = str_replace('<meta name="robots" content="noindex">', !empty($o['noindex']) ? '<meta name="robots" content="noindex">' : '', $tpl);
    $tpl = preg_replace('#<link rel="canonical" href="[^"]*">#', '<link rel="canonical" href="' . h($url) . '">', $tpl, 1);
    $tpl = preg_replace('#<meta property="og:url" content="[^"]*">#', '<meta property="og:url" content="' . h($url) . '">', $tpl, 1);
    $tpl = preg_replace('#<meta property="og:title" content="[^"]*">#', '<meta property="og:title" content="' . $title . '">', $tpl, 1);
    $tpl = preg_replace('#<meta property="og:description" content="[^"]*">#', '<meta property="og:description" content="' . $desc . '">', $tpl, 1);
    $tpl = preg_replace('#<meta property="og:image" content="[^"]*">#', '<meta property="og:image" content="' . h($img) . '">', $tpl, 1);
    if (!empty($o['jsonld'])) $tpl = preg_replace('#<script type="application/ld\+json">.*?</script>#s', '<script type="application/ld+json">' . str_replace('</', '<\/', json_encode($o['jsonld'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)) . '</script>', $tpl, 1);
    $css = '';
    foreach ($o['css'] ?? [] as $c) $css .= '<link rel="stylesheet" href="' . h(u($c)) . '">';
    $tpl = str_replace('<link rel="icon"', $css . '<link rel="icon"', $tpl);
    $main = rebase_html($o['main']);
    $parts = preg_split('#<main>.*?</main>#s', $tpl, 2);
    return count($parts) === 2 ? $parts[0] . $main . $parts[1] : $tpl;
}
function org_ld(string $path, string $title, string $desc, array $extra = []): array {
    global $CMS; $site = rtrim($CMS['site_url'], '/');
    return ['@context' => 'https://schema.org', '@graph' => array_merge([
        ['@type' => 'WebPage', 'name' => $title, 'description' => $desc, 'url' => $site . $path, 'inLanguage' => 'en-IN', 'isPartOf' => ['@id' => $site . '/#website']],
    ], $extra)];
}
