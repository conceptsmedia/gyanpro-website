<?php
// Enquiry form on /contact/ (A2 build only; Netlify uses its own form handling).
// Checks the fields, saves a copy in the data folder, emails the team, then shows the thank-you page.
declare(strict_types=1);
require __DIR__ . '/lib.php';

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function go(string $path): void { header('Location: ' . u($path), true, 303); exit; }

function show_problem(int $code, string $title, string $text): void {
    http_response_code($code);
    header('Content-Type: text/html; charset=utf-8');
    echo render_page(['title' => $title . ' | GyanPro', 'path' => '/contact/', 'noindex' => true, 'main' =>
        '<main><span id="start" tabindex="-1"></span><section class="wrap thanks"><small>Your enquiry was not sent</small><h1>' . h($title) . '</h1><p class="lead">' . h($text) . '</p>'
        . '<p class="lead">You can also email <a class="textlink" href="mailto:info@gyanpro.com">info@gyanpro.com</a> or call <a class="textlink" href="tel:+919740624497">+91 97406 24497</a>.</p>'
        . '<div class="actions"><a class="btn" href="/contact/">Back to the form</a></div></section></main>']);
    exit;
}

// One line of text: no line breaks or control characters, so nothing can be added to the email headers.
function field(string $name, int $max): string {
    $v = $_POST[$name] ?? '';
    if (!is_string($v) || preg_match('//u', $v) !== 1) return '';
    $v = trim((string)preg_replace('/[\x00-\x1F\x7F]+/', ' ', $v));
    return (string)preg_replace('/^(.{0,' . $max . '}).*$/us', '$1', $v);
}
function message_field(int $max): string {
    $v = $_POST['message'] ?? '';
    if (!is_string($v) || preg_match('//u', $v) !== 1) return '';
    $v = (string)preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', str_replace(["\r\n", "\r"], "\n", $v));
    return trim((string)preg_replace('/^(.{0,' . $max . '}).*$/us', '$1', $v));
}

// At most 10 enquiries an hour from one address. Addresses are stored hashed.
function too_many(): bool {
    $fp = fopen(data_dir() . '/enquiry-attempts.json', 'c+');
    if (!$fp) return false;
    flock($fp, LOCK_EX);
    $all = json_decode((string)stream_get_contents($fp), true) ?: [];
    $now = time();
    foreach ($all as $k => $times) { $all[$k] = array_values(array_filter($times, fn($t) => $now - $t < 3600)); if (!$all[$k]) unset($all[$k]); }
    $key = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
    $over = count($all[$key] ?? []) >= 10;
    if (!$over) $all[$key][] = $now;
    ftruncate($fp, 0); rewind($fp); fwrite($fp, (string)json_encode($all)); fflush($fp);
    flock($fp, LOCK_UN); fclose($fp);
    return $over;
}

function save_enquiry(array $e): bool {
    $f = data_dir() . '/enquiries.jsonl';
    $ok = file_put_contents($f, json_encode($e, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX) !== false;
    @chmod($f, 0600);
    return $ok;
}

function mail_settings(): array {
    global $CMS;
    $f = data_dir() . '/mail.json';
    $s = file_exists($f) ? json_decode((string)file_get_contents($f), true) : [];
    if (!is_array($s)) { error_log('GyanPro enquiry: mail.json is not valid JSON'); $s = []; }
    return $s + ['to' => $CMS['enquiry_to']];
}

function smtp_send(array $s, string $to, string $data): void {
    $port = (int)($s['port'] ?? 465);
    $host = (string)$s['host'];
    $fp = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $no, $err, 15);
    if (!$fp) throw new RuntimeException("could not connect to $host:$port ($err)");
    stream_set_timeout($fp, 15);
    $step = function (?string $line, int $want, string $what) use ($fp): void {
        if ($line !== null) fwrite($fp, $line . "\r\n");
        do { $r = fgets($fp, 1024); } while ($r !== false && isset($r[3]) && $r[3] === '-');
        if ($r === false || (int)substr($r, 0, 3) !== $want) throw new RuntimeException("$what failed: " . trim((string)$r));
    };
    try {
        $me = preg_replace('/[^A-Za-z0-9.-]/', '', $_SERVER['SERVER_NAME'] ?? '') ?: 'localhost';
        $step(null, 220, 'greeting');
        $step("EHLO $me", 250, 'EHLO');
        if ($port !== 465) {
            $step('STARTTLS', 220, 'STARTTLS');
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('TLS failed');
            $step("EHLO $me", 250, 'EHLO');
        }
        $step('AUTH LOGIN', 334, 'login');
        $step(base64_encode((string)$s['user']), 334, 'login');
        $step(base64_encode((string)$s['pass']), 235, 'login');
        $step('MAIL FROM:<' . $s['user'] . '>', 250, 'sender');
        $step("RCPT TO:<$to>", 250, 'recipient');
        $step('DATA', 354, 'DATA');
        $step(preg_replace('/^\./m', '..', $data) . "\r\n.", 250, 'message');
        fwrite($fp, "QUIT\r\n");
    } finally {
        fclose($fp);
    }
}

function send_enquiry(array $e): bool {
    global $CMS;
    $s = mail_settings();
    $smtp = !empty($s['host']) && !empty($s['user']) && !empty($s['pass']);
    $from = $smtp ? (string)$s['user'] : $CMS['enquiry_from'];
    preg_match_all('/.{1,10}/us', "Website enquiry: {$e['group']} - {$e['name']}", $m); // short chunks, as long header words get rejected
    $subject = '=?UTF-8?B?' . implode("?=\r\n =?UTF-8?B?", array_map('base64_encode', $m[0])) . '?=';
    $rows = ['Enquiry type' => 'group', 'Interested in' => 'topic', 'Name' => 'name', 'Organisation' => 'organisation', 'Email' => 'email', 'Phone' => 'phone', 'City' => 'city'];
    $text = "New enquiry from the GyanPro website\n\n";
    foreach ($rows as $label => $k) if ($e[$k] !== '') $text .= "$label: {$e[$k]}\n";
    $text .= "\nMessage:\n{$e['message']}\n\nAgreed to be contacted: yes\nSent: {$e['time']}\n" . ($e['page'] !== '' ? "Came from: {$e['page']}\n" : '');
    $headers = ["From: GyanPro website <$from>", "Reply-To: <{$e['email']}>", 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64'];
    $body = rtrim(chunk_split(base64_encode($text)));
    try {
        if ($smtp) {
            $id = bin2hex(random_bytes(12)) . '@' . substr((string)strrchr($from, '@'), 1);
            smtp_send($s, (string)$s['to'], implode("\r\n", array_merge(['Date: ' . date('r'), "Message-ID: <$id>", "To: <{$s['to']}>", "Subject: $subject"], $headers)) . "\r\n\r\n" . $body);
            return true;
        }
        if (mail((string)$s['to'], $subject, $body, implode("\r\n", $headers), '-f' . $from)) return true;
        throw new RuntimeException('mail() refused the message');
    } catch (Throwable $x) {
        error_log('GyanPro enquiry email: ' . $x->getMessage());
        return false;
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') go('/contact/');
if (!empty($_POST['company_website'])) go('/thank-you/'); // hidden field: only bots fill it in
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $origin !== 'null' && strcasecmp((string)parse_url($origin, PHP_URL_HOST), (string)preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '')) !== 0) show_problem(403, 'Please use the form on our website', 'This enquiry came from another website.');

$groups = ['School or lab', 'CSR or NGO', 'Parent', 'Institution or business', 'Careers', 'Other'];
$group = field('group', 40);
$e = [
    'time' => (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d H:i') . ' IST',
    'group' => in_array($group, $groups, true) ? $group : 'Other',
    'topic' => field('topic', 180), 'name' => field('name', 120), 'organisation' => field('organisation', 180),
    'email' => field('email', 200), 'phone' => field('phone', 20), 'city' => field('city', 100),
    'message' => message_field(5000), 'page' => field('page', 300),
];
if ($e['topic'] === '' || $e['name'] === '' || $e['message'] === '' || !filter_var($e['email'], FILTER_VALIDATE_EMAIL)
    || !preg_match('/^[0-9+()\-\s]{8,20}$/', $e['phone']) || ($_POST['consent'] ?? '') !== 'yes')
    show_problem(422, 'Please check the form', 'Go back and fill in your name, email, phone number, topic and message, and tick the box that says we may contact you.');
if (too_many()) show_problem(429, 'Too many enquiries', 'Several enquiries have already come from your connection. Please try again in an hour.');

$sent = send_enquiry($e);
if (!save_enquiry($e + ['email_sent' => $sent])) error_log('GyanPro enquiry: could not save a copy');
if (!$sent) show_problem(500, 'Sorry, something went wrong', 'We couldn’t send your enquiry just now.');
go('/thank-you/');
