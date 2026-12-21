<?php
// Public feed for the homepage (read by /assets/js/cms.js): announcement slides, latest posts, case studies.
declare(strict_types=1);
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=60');
header('X-Content-Type-Options: nosniff');

function slide_html(array $a): string {
    $btns = '';
    foreach ([1, 2] as $n) if (!empty($a["btn{$n}_label"]) && !empty($a["btn{$n}_link"])) {
        $ext = preg_match('#^https?://#', $a["btn{$n}_link"]) ? ' target="_blank" rel="noopener"' : '';
        $btns .= '<a class="btn" href="' . h($a["btn{$n}_link"]) . '"' . $ext . '>' . h($a["btn{$n}_label"]) . '</a>';
    }
    $img = $a['image'] ?? '' ?: '/assets/img/mascot/explore-the-planets.webp';
    $cut = ($a['image_fit'] ?? 'photo') === 'cutout' ? ' class="kit"' : '';
    $bub = '';
    if (!empty($a['bubble1'])) $bub .= '<span class="bubble b1">' . h($a['bubble1']) . '</span>';
    if (!empty($a['bubble2'])) $bub .= '<span class="bubble b2">' . h($a['bubble2']) . '</span>';
    $hl = !empty($a['highlight']) ? ' <em>' . h($a['highlight']) . '</em>' : '';
    return '<div class="slide cms-slide" data-theme="' . h($a['theme'] ?? 'sun') . '" role="group" aria-roledescription="slide"><div class="wrap"><div class="copy">'
        . (!empty($a['eyebrow']) ? '<small>' . h($a['eyebrow']) . '</small>' : '')
        . '<h2 class="h1">' . h($a['headline'] ?? '') . $hl . '</h2>'
        . (!empty($a['text']) ? '<p>' . h($a['text']) . '</p>' : '')
        . ($btns ? '<div class="start">' . $btns . '</div>' : '')
        . '</div><div class="art"><img' . $cut . ' src="' . h($img) . '" alt="' . h($a['image_alt'] ?? '') . '" loading="lazy">' . $bub . '</div></div></div>';
}

try {
    $slides = array_map(fn($a) => ['html' => rebase_html(slide_html($a)), 'label' => ($a['eyebrow'] ?? '') ?: ($a['headline'] ?? 'Announcement'), 'position' => $a['position'] ?? 'first'], live_announcements());
    $posts = array_slice(published_posts(), 0, 3);
    $cases = array_slice(published_cases(), 0, 2);
    $notes = implode('', array_map(fn($c) => '<a class="" href="' . h(case_url($c)) . '"><small>' . h($c['eyebrow'] ?? '') . '</small><h3>' . h($c['title']) . '</h3><p>' . h($c['summary'] ?? '') . '</p></a>', $cases));
    echo json_encode([
        'ok' => true,
        'slides' => $slides,
        'hideDefaultSlides' => (bool)setting('hide_default_slides', false) && count($slides) > 0,
        'posts' => $posts ? rebase_html(implode('', array_map('post_card', $posts))) : '',
        'cases' => $cases ? rebase_html($notes) : '',
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false]);
}
