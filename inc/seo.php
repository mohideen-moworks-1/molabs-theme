<?php
if (!defined('ABSPATH')) exit;

/* Title, description, canonical, Open Graph and JSON-LD for every data page, plus sitemap.xml and robots.txt.
   Molabs only: no parent organisation, no addresses or phone numbers until they are confirmed (see docs/claims-audit.md). */

add_filter('pre_get_document_title', function ($t) { $p = mm_current_page(); return $p ? html_entity_decode($p['title'], ENT_QUOTES) : $t; });

function mm_noindex() { return ['components', 'career-role', 'soon', 'partners']; }
function mm_page_url($slug) { return home_url($slug === 'home' ? '/' : '/' . $slug . '/'); }
function mm_plain($s) { return trim(html_entity_decode(wp_strip_all_tags((string) $s), ENT_QUOTES)); }

/* breadcrumb trail from the nav groups: Home > group > page */
function mm_trail($slug) {
    foreach (mm_groups() as $n) foreach ($n['items'] as [$label, , $file]) {
        if (preg_replace('/\.html.*$/', '', $file) === $slug && strpos($file, '#') === false) return [[$n['label'], $n['href']], [$label, $file]];
    }
    return [];
}
/* the first faq section of a page, as question and answer pairs */
function mm_faq_items($page) {
    foreach ($page['sections'] as $s) if (($s['t'] ?? '') === 'faq') return $s['args'][0] ?? [];
    return [];
}
/* country pages: slug => hreflang. x-default points at the rest-of-world page. */
function mm_regions() { return ['erp-uae' => 'en-AE', 'erp-saudi' => 'en-SA', 'erp-qatar' => 'en-QA', 'erp-kuwait' => 'en-KW', 'erp-bahrain' => 'en-BH', 'erp-oman' => 'en-OM', 'erp-india' => 'en-IN', 'erp-us' => 'en-US', 'erp-australia' => 'en-AU', 'erp-singapore' => 'en-SG', 'erp-world' => 'x-default']; }
function mm_org() {
    $site = home_url('/');
    return ['@type' => ['Organization', 'ProfessionalService'], '@id' => $site . '#org', 'name' => 'MoLabs', 'alternateName' => 'Molabs', 'url' => $site,
        'logo' => ['@type' => 'ImageObject', 'url' => get_template_directory_uri() . '/assets/img/og-image.png', 'width' => 1200, 'height' => 1200],
        'image' => get_template_directory_uri() . '/assets/img/og-image.png',
        'description' => 'ERPNext consultants: fixed-price setup, migration, hosting and support for businesses in the UAE, Saudi Arabia, the wider Gulf, India, the US, Australia and Singapore.',
        'foundingDate' => '2025', 'email' => 'hello@trymolabs.cloud', 'telephone' => '+917823947869',
        'numberOfEmployees' => ['@type' => 'QuantitativeValue', 'minValue' => 12, 'maxValue' => 15],
        'sameAs' => ['https://www.linkedin.com/company/erpnext-partner-in-uae-and-ksa/'],
        'address' => [
            ['@type' => 'PostalAddress', 'streetAddress' => '7th Floor, Spencer Plaza, Anna Salai', 'addressLocality' => 'Chennai', 'addressRegion' => 'Tamil Nadu', 'postalCode' => '600002', 'addressCountry' => 'IN'],
            ['@type' => 'PostalAddress', 'streetAddress' => 'Building No. 3966, Al Thikra Street, Ash Shulah Dist', 'addressLocality' => 'Dammam', 'postalCode' => '34264', 'addressCountry' => 'SA']],
        'contactPoint' => [['@type' => 'ContactPoint', 'contactType' => 'sales', 'email' => 'hello@trymolabs.cloud', 'telephone' => '+917823947869', 'availableLanguage' => ['English']]],
        'areaServed' => ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman', 'India', 'United States', 'Australia', 'Singapore']];
}
function mm_is_service($slug) { return in_array($slug, ['services', 'setup-and-launch', 'tailoring', 'data-move', 'hosting-and-care', 'erpnext-review', 'ai-on-your-data', 'pricing', 'why-open-source'], true) || strpos($slug, 'industry-') === 0; }

add_action('wp_head', function () {
    $slug = mm_current_slug(); $p = mm_current_page();
    if (!$p) return;
    $site = home_url('/'); $url = mm_page_url($slug);
    $title = html_entity_decode($p['title'], ENT_QUOTES); $desc = html_entity_decode($p['desc'], ENT_QUOTES);
    echo '<meta name="description" content="' . esc_attr($desc) . '">' . "\n";
    echo '<link rel="canonical" href="' . esc_url($url) . '">' . "\n";
    $reg = mm_regions();
    if (isset($reg[$slug])) {
        foreach ($reg as $rs => $hl) echo '<link rel="alternate" hreflang="' . esc_attr($hl) . '" href="' . esc_url(mm_page_url($rs)) . '">' . "\n";
    } else {
        echo '<link rel="alternate" hreflang="en" href="' . esc_url($url) . '"><link rel="alternate" hreflang="x-default" href="' . esc_url($url) . '">' . "\n";
    }
    if (in_array($slug, mm_noindex(), true)) echo '<meta name="robots" content="noindex,nofollow">' . "\n";
    echo '<meta property="og:type" content="website"><meta property="og:site_name" content="Molabs"><meta property="og:locale" content="en_AE">' . "\n";
    $img = get_template_directory_uri() . '/assets/img/og-image.png';
    echo '<meta property="og:image" content="' . esc_url($img) . '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="1200"><meta property="og:image:alt" content="MoLabs logo">' . "\n";
    echo '<meta property="og:title" content="' . esc_attr($title) . '"><meta property="og:description" content="' . esc_attr($desc) . '"><meta property="og:url" content="' . esc_url($url) . '">' . "\n";
    echo '<meta name="twitter:card" content="summary"><meta name="twitter:title" content="' . esc_attr($title) . '"><meta name="twitter:description" content="' . esc_attr($desc) . '"><meta name="twitter:image" content="' . esc_url($img) . '">' . "\n";
    $graph = [mm_org()];
    if ($slug === 'home') $graph[] = ['@type' => 'WebSite', '@id' => $site . '#web', 'url' => $site, 'name' => 'Molabs', 'inLanguage' => 'en', 'publisher' => ['@id' => $site . '#org']];
    if (mm_is_service($slug)) $graph[] = ['@type' => 'Service', 'name' => mm_plain(preg_replace('/\s*\|.*$/', '', $title)), 'description' => $desc, 'provider' => ['@id' => $site . '#org'], 'url' => $url, 'inLanguage' => 'en', 'areaServed' => ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman']];
    if (strpos($slug, 'blog-') === 0) $graph[] = ['@type' => 'BlogPosting', 'headline' => mm_plain(preg_replace('/\s*\|.*$/', '', $title)), 'description' => $desc, 'mainEntityOfPage' => $url, 'inLanguage' => 'en', 'author' => ['@id' => $site . '#org'], 'publisher' => ['@id' => $site . '#org'], 'image' => $img, 'datePublished' => '2026-12-07', 'dateModified' => '2026-12-07'];
    if (isset($reg[$slug])) $graph[] = ['@type' => 'Service', 'name' => mm_plain(preg_replace('/\s*\|.*$/', '', $title)), 'description' => $desc, 'provider' => ['@id' => $site . '#org'], 'url' => $url, 'inLanguage' => 'en', 'serviceType' => 'ERPNext implementation, hosting and support'];
    if ($slug !== 'home') {
        $items = [['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => home_url('/')]];
        $pos = 2;
        foreach (mm_trail($slug) as [$label, $file]) {
            $u = home_url('/' . preg_replace('/\.html.*$/', '', $file) . '/');
            $items[] = ['@type' => 'ListItem', 'position' => $pos++, 'name' => $label, 'item' => $u];
        }
        if ($pos === 2) $items[] = ['@type' => 'ListItem', 'position' => 2, 'name' => mm_plain(preg_replace('/\s*\|.*$/', '', $title)), 'item' => $url];
        $graph[] = ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
    }
    $faq = mm_faq_items($p);
    if ($faq) $graph[] = ['@type' => 'FAQPage', 'mainEntity' => array_map(function ($f) { return ['@type' => 'Question', 'name' => mm_plain($f[0]), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => mm_plain($f[1])]]; }, $faq)];
    echo '<script type="application/ld+json">' . wp_json_encode(['@context' => 'https://schema.org', '@graph' => $graph], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . '</script>' . "\n";
}, 1);

/* sitemap.xml: every data page except the internal components page */
add_action('template_redirect', function () {
    $path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), '/');
    if ($path !== 'sitemap.xml') return;
    status_header(200); header('Content-Type: application/xml; charset=utf-8');
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";
    foreach (mm_by_slug() as $slug => $p) {
        if (in_array($slug, mm_noindex(), true)) continue;
        $u = esc_url(mm_page_url($slug));
        $links = '';
        if (isset(mm_regions()[$slug])) foreach (mm_regions() as $rs => $hl) $links .= '<xhtml:link rel="alternate" hreflang="' . $hl . '" href="' . esc_url(mm_page_url($rs)) . '"/>';
        echo '  <url><loc>' . $u . '</loc><lastmod>' . gmdate('Y-m-d', filemtime(get_template_directory() . '/inc/pages.json')) . '</lastmod>' . $links . '</url>' . "\n";
    }
    echo '</urlset>' . "\n"; exit;
}, 0);

add_filter('robots_txt', function () {
    return "User-agent: *\nDisallow: /wp-admin/\nDisallow: /components/\nDisallow: /career-role/\nAllow: /wp-admin/admin-ajax.php\n\nSitemap: " . home_url('/sitemap.xml') . "\n";
}, 10, 0);

/* llms.txt: a plain-text map of the site for AI assistants */
add_action('template_redirect', function () {
    $path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), '/');
    if ($path !== 'llms.txt') return;
    status_header(200); header('Content-Type: text/plain; charset=utf-8');
    $pages = mm_by_slug();
    $line = function ($slug) use ($pages) { $p = $pages[$slug] ?? null; return $p ? '- [' . mm_plain(preg_replace('/\s*\|.*$/', '', html_entity_decode($p['title'], ENT_QUOTES))) . '](' . mm_page_url($slug) . '): ' . mm_plain(html_entity_decode($p['desc'], ENT_QUOTES)) . "\n" : ''; };
    echo "# MoLabs\n\n> MoLabs is a team of ERPNext consultants (founded 2025, offices in Chennai, India and Dammam, Saudi Arabia). We set up, migrate, host and support ERPNext for a fixed price with no per-user licence fees, for companies in the UAE, Saudi Arabia, the wider Gulf, India, the US, Australia and Singapore. Contact: hello@trymolabs.cloud, +91 7823947869.\n\n";
    echo "## Services\n";  foreach (['services', 'setup-and-launch', 'tailoring', 'data-move', 'hosting-and-care', 'erpnext-review', 'ai-on-your-data', 'pricing', 'why-open-source'] as $s) echo $line($s);
    echo "\n## Countries\n"; foreach (array_keys(mm_regions()) as $s) echo $line($s);
    echo $line('gulf');
    echo "\n## Guides\n"; foreach (['e-invoicing', 'guide-uae', 'guide-uae-wps-sif', 'guide-zatca-phase-2', 'guide-uae-pint-ae', 'guide-saudi', 'process-maps', 'fit-check', 'vat-calculator', 'blog'] as $s) echo $line($s);
    echo "\n## Company\n"; foreach (['about', 'contact', 'stories'] as $s) echo $line($s);
    exit;
}, 0);
