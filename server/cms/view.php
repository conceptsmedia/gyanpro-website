<?php
// Public pages served from the admin content (A2 build only; see .htaccess rewrites):
//   /blog/                       -> view.php?page=blog
//   /blog/<slug>/                -> view.php?page=post&slug=<slug>
//   /projects-case-studies/      -> view.php?page=cases
//   /projects-case-studies/<slug>/ -> view.php?page=case&slug=<slug>
declare(strict_types=1);
require __DIR__ . '/lib.php';

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=60');
$page = $_GET['page'] ?? '';
$slug = preg_replace('/[^a-z0-9-]/', '', strtolower((string)($_GET['slug'] ?? '')));

function not_found(): void {
    http_response_code(404);
    $f = dirname(__DIR__) . '/404.html';
    echo file_exists($f) ? file_get_contents($f) : 'Page not found';
    exit;
}
// Static page shell saved by the A2 build, with <!--cms:x-->…<!--/cms:x--> markers.
function shell(string $name, string $marker, string $html): string {
    $t = (string)@file_get_contents(__DIR__ . "/templates/$name.html");
    return preg_replace('#<!--cms:' . $marker . '-->.*?<!--/cms:' . $marker . '-->#s', str_replace(['\\', '$'], ['\\\\', '\\$'], $html), $t, 1);
}

if ($page === 'blog') {
    $posts = published_posts();
    $feature = null;
    foreach ($posts as $p) if (!empty($p['featured'])) { $feature = $p; break; }
    $feature = $feature ?: ($posts[0] ?? null);
    $rest = array_values(array_filter($posts, fn($p) => !$feature || $p['id'] !== $feature['id']));
    $html = $feature ? '<div class="postgrid">' . post_card($feature, 'feature') . '</div>' : '<p class="lead">New posts are on the way. Check back soon.</p>';
    $btn = '<button aria-pressed="true">All posts</button>';
    $panes = '<div class="pane"><div class="postgrid">' . implode('', array_map('post_card', $rest)) . '</div></div>';
    foreach (array_keys(BLOG_CATS) as $cat) {
        $in = array_filter($posts, fn($p) => ($p['category'] ?? '') === $cat);
        $btn .= '<button aria-pressed="false">' . h($cat) . '</button>';
        $panes .= '<div class="pane" hidden>' . ($in ? '<div class="postgrid">' . implode('', array_map('post_card', $in)) . '</div>' : '<p>No posts in this category yet.</p>') . '</div>';
    }
    if ($posts) $html .= '<div class="tabs"><div class="switch blogfilter">' . $btn . '</div>' . $panes . '</div>';
    echo rebase_html(shell('blog', 'posts', $html));
    exit;
}

if ($page === 'post') {
    $post = null;
    foreach (published_posts() as $p) if ($p['slug'] === $slug) $post = $p;
    if (!$post) not_found();
    $cat = $post['category'] ?? 'Science stories';
    $related = array_slice(array_values(array_filter(published_posts(), fn($p) => $p['id'] !== $post['id'])), 0, 3);
    $hero = (!empty($post['image']) || !empty($post['image_style'])) ? str_replace('class="photo"', 'class="photo hero"', photo_div($post, $post['title'])) . (!empty($post['caption']) ? '<p class="caption">' . h($post['caption']) . '</p>' : '') : '';
    $main = '<main><span id="start" tabindex="-1"></span><div class="wrap crumbs" aria-label="Page path"><a class="" href="/">Home</a><a class="" href="/blog/">Blog</a><span>' . h($post['title']) . '</span></div>'
        . '<article class="wrap post"><span class="cat ' . (BLOG_CATS[$cat] ?? '') . '">' . h($cat) . '</span><h1>' . h($post['title']) . '</h1>'
        . (!empty($post['intro']) ? '<p class="standfirst">' . h($post['intro']) . '</p>' : '')
        . '<div class="meta"><span>' . h($post['author'] ?? '' ?: 'By the GyanPro team') . '</span><span>·</span><time datetime="' . h($post['date']) . '">' . nice_date($post['date']) . '</time><span>·</span><span>' . read_minutes($post['body'] ?? '') . ' min read</span></div>'
        . $hero . ($post['body'] ?? '') . '</article>'
        . ($related ? '<section class="wrap related"><h2>Keep reading</h2><div class="postgrid">' . implode('', array_map('post_card', $related)) . '</div></section>' : '')
        . '</main>';
    global $CMS; $site = rtrim($CMS['site_url'], '/'); $path = post_url($post);
    $title = ($post['seo_title'] ?? '') ?: $post['title'] . ' | GyanPro Blog';
    echo render_page(['title' => $title, 'description' => $post['summary'] ?? '', 'path' => $path, 'image' => ($post['image'] ?? '') ?: '/assets/img/scene3.webp', 'css' => ['/assets/css/pages/company.css', '/assets/css/cms.css'], 'main' => $main,
        'jsonld' => org_ld($path, $title, $post['summary'] ?? '', [['@type' => 'BlogPosting', 'headline' => $post['title'], 'description' => $post['summary'] ?? '', 'url' => $site . $path, 'datePublished' => $post['date'], 'dateModified' => substr($post['updated'] ?? $post['date'], 0, 10), 'image' => $site . (($post['image'] ?? '') ?: '/assets/img/scene3.webp'), 'author' => ['@id' => $site . '/#organization'], 'publisher' => ['@id' => $site . '/#organization'], 'inLanguage' => 'en-IN']])]);
    exit;
}

if ($page === 'cases') {
    $cases = published_cases();
    $html = '<div class="co-cases">' . implode('', array_map('case_card', $cases)) . '</div>';
    if (!$cases) $html = '<p>Case studies will appear here soon.</p>';
    echo rebase_html(shell('cases', 'cases', $html));
    exit;
}

if ($page === 'case') {
    $case = null;
    foreach (published_cases() as $c) if ($c['slug'] === $slug && empty($c['link'])) $case = $c;
    if (!$case) not_found();
    $crumbs = '<div class="wrap crumbs" aria-label="Page path"><a class="" href="/">Home</a><a class="" href="/corporate-institutional-partnerships/">CSR &amp; institutional partnerships</a><a class="" href="/projects-case-studies/">Projects &amp; case studies</a><span>' . h($case['title']) . '</span></div>';
    if (!empty($case['custom_html'])) {
        $body = $case['custom_html'];
    } else {
        $facts = array_filter(array_map('trim', explode(',', $case['facts'] ?? '')));
        $secs = '';
        foreach (['context' => 'Context', 'starting' => 'Starting point', 'did' => 'What we did', 'teachers' => 'Teachers', 'evidence' => 'Evidence', 'next' => 'Next step'] as $k => $label) {
            if (trim(plain($case[$k] ?? '')) === '') continue;
            $secs .= '<section class="cms-case-sec"><h2>' . $label . '</h2>' . $case[$k] . '</section>';
        }
        $photo = (!empty($case['image']) || !empty($case['image_style'])) ? '<div class="cms-case-photo">' . photo_div($case, $case['title']) . '</div>' : '';
        $body = '<div class="v3 report"><div class="opening"><div class="wrap">' . (!empty($case['eyebrow']) ? '<small>' . h($case['eyebrow']) . '</small>' : '') . '<h1>' . h($case['title']) . '</h1><p class="lead">' . h($case['summary'] ?? '') . '</p></div></div>'
            . '<div class="wrap contents">' . ($facts ? '<div class="chips cms-facts">' . implode('', array_map(fn($f) => '<span>' . h($f) . '</span>', $facts)) . '</div>' : '') . $photo
            . '<div class="cms-case">' . $secs . '</div>'
            . '<div class="actions"><a class="btn" href="/corporate-institutional-partnerships/">Discuss a similar project</a><a class="btn" href="/projects-case-studies/">Return to all projects</a></div></div></div>';
    }
    $main = '<main><span id="start" tabindex="-1"></span>' . $crumbs . $body . '</main>';
    $path = case_url($case);
    $title = ($case['seo_title'] ?? '') ?: $case['title'] . ' | GyanPro case study';
    echo render_page(['title' => $title, 'description' => $case['summary'] ?? '', 'path' => $path, 'image' => ($case['image'] ?? '') ?: '/assets/img/room1.webp', 'css' => ['/assets/css/pages/company.css', '/assets/css/cms.css'], 'main' => $main, 'jsonld' => org_ld($path, $title, $case['summary'] ?? '')]);
    exit;
}
not_found();
