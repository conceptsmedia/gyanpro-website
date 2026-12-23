<?php
// Shown to every visitor while the website is switched off from the admin (see .htaccess).
declare(strict_types=1);
require __DIR__ . '/lib.php';

if (!site_offline()) { header('Location: ' . cms_base(), true, 302); exit; }
http_response_code(503);
header('Retry-After: 3600');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('Content-Type: text/html; charset=utf-8');
$msg = setting('offline_message', '') ?: OFFLINE_MESSAGE;
$msg = preg_replace_callback('/[\w.+-]+@[\w-]+\.[\w.]+/', fn($m) => '<a href="mailto:' . $m[0] . '">' . $m[0] . '</a>', h($msg));
?><!DOCTYPE html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>GyanPro · Back soon</title><link rel="icon" href="<?= h(u('/assets/img/atom.svg')) ?>">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;font:18px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#18244e;background:#fffaf0 radial-gradient(circle at 85% 10%,#fff1c9 0,transparent 420px)}
main{max-width:560px;padding:40px 28px;text-align:center}
img.logo{width:190px;height:auto}
.atom{display:block;width:84px;height:84px;margin:26px auto 8px;animation:spin 9s linear infinite}
h1{font-size:2rem;letter-spacing:-.02em;margin:.3em 0}
a{color:#2b3990;font-weight:600}
@keyframes spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.atom{animation:none}}
</style></head><body><main><img class="logo" src="<?= h(u('/assets/img/logo.png')) ?>" alt="GyanPro"><img class="atom" src="<?= h(u('/assets/img/atom.svg')) ?>" alt=""><h1>We’ll be back soon</h1><p><?= $msg ?></p></main></body></html>
