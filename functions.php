<?php
if (!defined('ABSPATH')) exit;
define('MM_VER', '1.0.0');
require_once __DIR__ . '/inc/data.php';
require_once __DIR__ . '/inc/render.php';
require_once __DIR__ . '/inc/seo.php';

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('html5', ['search-form', 'style', 'script']);
});

/* Which data page does this request show? */
function mm_current_slug() {
    if (is_front_page()) return 'home';
    if (is_page()) { $p = get_queried_object(); return $p ? $p->post_name : null; }
    return null;
}
function mm_current_page() {
    $s = mm_current_slug(); $all = mm_by_slug();
    return ($s && isset($all[$s])) ? $all[$s] : null;
}
add_filter('template_include', function ($tpl) {
    return mm_current_page() ? get_template_directory() . '/page-templates/data-page.php' : $tpl;
});

add_action('wp_head', function () {
    echo '<script>document.documentElement.classList.add(\'js\');setTimeout(function(){if(!window.__ml)document.documentElement.classList.remove(\'js\')},4000);</script>' . "\n";
    echo '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 64 64\'%3E%3Crect width=\'64\' height=\'64\' rx=\'16\' fill=\'%23342d2d\'/%3E%3Ctext x=\'9\' y=\'45\' font-family=\'Arial,Helvetica,sans-serif\' font-weight=\'700\' font-size=\'38\' fill=\'%23fff\'%3Em%3C/text%3E%3Ccircle cx=\'51\' cy=\'43\' r=\'5\' fill=\'%232d4af3\'/%3E%3C/svg%3E">' . "\n";
    echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n";
    echo '<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@100..900&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">' . "\n";
}, 1);
add_action('wp_enqueue_scripts', function () {
    $css = get_template_directory() . '/assets/css/molabs.css'; $js = get_template_directory() . '/assets/js/molabs.js';
    wp_enqueue_style('molabs', get_template_directory_uri() . '/assets/css/molabs.css', [], filemtime($css));
    wp_enqueue_script('molabs', get_template_directory_uri() . '/assets/js/molabs.js', [], filemtime($js), ['in_footer' => true]);
    /* the guided tours (driver.js, MIT) load on the demo page only */
    if (mm_current_slug() === 'demo') {
        $d = get_template_directory();
        wp_enqueue_style('molabs-driver', get_template_directory_uri() . '/assets/vendor/driver.css', ['molabs'], filemtime($d . '/assets/vendor/driver.css'));
        wp_enqueue_script('molabs-driver', get_template_directory_uri() . '/assets/vendor/driver.js', [], filemtime($d . '/assets/vendor/driver.js'), ['in_footer' => true]);
        wp_enqueue_script('molabs-demo', get_template_directory_uri() . '/assets/js/demo.js', ['molabs', 'molabs-driver'], filemtime($d . '/assets/js/demo.js'), ['in_footer' => true]);
    }
    foreach (['wp-block-library', 'global-styles', 'classic-theme-styles', 'wp-block-library-theme'] as $h) wp_dequeue_style($h);
}, 100);

/* Strip WordPress front-end extras the design does not use. */
remove_action('wp_head', 'print_emoji_detection_script', 7);
remove_action('wp_print_styles', 'print_emoji_styles');
remove_action('wp_head', 'wp_generator');
remove_action('wp_head', 'rel_canonical'); // canonical comes from inc/seo.php only
remove_action('wp_head', 'wp_robots', 1); // robots meta comes from inc/seo.php only
remove_action('wp_footer', 'wp_print_speculation_rules');
remove_action('wp_head', 'wp_print_speculation_rules');
add_filter('wp_speculation_rules_configuration', '__return_null');
remove_action('wp_head', 'wlwmanifest_link');
remove_action('wp_head', 'rsd_link');
remove_action('wp_head', 'wp_shortlink_wp_head');
remove_action('wp_head', 'rest_output_link_wp_head');
remove_action('wp_head', 'wp_oembed_add_discovery_links');
add_filter('xmlrpc_enabled', '__return_false');

add_action('send_headers', function () {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    if (is_page('components')) header('X-Robots-Tag: noindex, nofollow');
});

/* Renamed or removed pages: 301 to where the content now lives. */
function mm_moved() {
    return ['erpnext' => 'services',
            'erpnext-implementation' => 'setup-and-launch',
            'erpnext-customisation' => 'tailoring',
            'erpnext-migration' => 'data-move',
            'erpnext-hosting' => 'hosting-and-care',
            'erpnext-health-check' => 'erpnext-review',
            'erpnext-ai' => 'ai-on-your-data',
            'erpnext-pricing' => 'pricing',
            'erpnext-why' => 'why-open-source',
            'how-erpnext-works' => 'how-an-order-flows',
            'handbook' => 'guides',
            'erp-fit-check' => 'fit-check',
            'erp-guide-uae' => 'guide-uae',
            'erp-guide-ksa' => 'guide-saudi',
            'processes' => 'process-maps',
            'case-studies' => 'stories',
            'case-study' => 'story-contracting',
            'location-uae' => 'erp-uae',
            'location-ksa' => 'erp-saudi',
            'tools-vat' => 'vat-calculator',
            'customers' => 'stories',
            'customer' => 'stories',
            'erp-guides' => 'guides',
            'resources' => 'guides',
            'learn' => 'guides',
            'erp-readiness' => 'fit-check',
            'locations' => 'gulf',
            'gcc' => 'gulf',
            'location-qatar' => 'gulf',
            'location-kuwait' => 'gulf',
            'location-bahrain' => 'gulf',
            'location-oman' => 'gulf',
            'industry-bakery' => 'industries',
            'industry-energy-electrical' => 'industries',
            'industry-healthcare' => 'industries'];
}

/* Old static links (foo.html) go to the pretty URL. */
add_action('template_redirect', function () {
    $path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), '/');
    $moved = mm_moved(); $key = preg_replace('#\.html$#', '', $path);
    if (isset($moved[$key])) { wp_redirect(home_url('/' . $moved[$key] . '/'), 301); exit; }
    if (preg_match('#^([a-z0-9-]+)\.html$#', $path, $m)) {
        wp_redirect(home_url($m[1] === 'index' ? '/' : '/' . $m[1] . '/'), 301); exit;
    }
}, 1);

/* ---------------------------------------------------------------- lead form
   POST /wp-json/molabs/v1/lead stores the lead as a private "Lead" entry (visible in wp-admin) and emails the site admin. */
add_action('init', function () {
    register_post_type('molabs_lead', ['label' => 'Leads', 'public' => false, 'show_ui' => true, 'show_in_menu' => true, 'menu_icon' => 'dashicons-email-alt',
        'supports' => ['title', 'editor'], 'capability_type' => 'post', 'capabilities' => ['create_posts' => 'do_not_allow'], 'map_meta_cap' => true]);
});
add_action('rest_api_init', function () {
    register_rest_route('molabs/v1', '/lead', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => function (WP_REST_Request $r) {
        $ip = md5($_SERVER['REMOTE_ADDR'] ?? 'x'); $key = 'mm_lead_' . $ip; $n = (int) get_transient($key);
        if ($n >= 5) return new WP_REST_Response(['ok' => false, 'error' => 'rate'], 429);
        $users = (int) $r->get_param('users'); $email = sanitize_email((string) $r->get_param('email'));
        $country = sanitize_text_field((string) $r->get_param('country')); $page = sanitize_text_field((string) $r->get_param('page'));
        $name = sanitize_text_field((string) $r->get_param('name')); $phone = sanitize_text_field((string) $r->get_param('phone')); $msg = sanitize_textarea_field((string) $r->get_param('msg'));
        if ($users < 1 || $users > 100000 || !is_email($email)) return new WP_REST_Response(['ok' => false, 'error' => 'invalid'], 400);
        set_transient($key, $n + 1, HOUR_IN_SECONDS);
        $body = "Users: $users\nEmail: $email\nCountry: $country\nWhatsApp: $phone\nName: $name\nPage: $page\n\n$msg";
        $id = wp_insert_post(['post_type' => 'molabs_lead', 'post_status' => 'private', 'post_title' => "$users users, $email", 'post_content' => $body]);
        if (!$id) return new WP_REST_Response(['ok' => false, 'error' => 'store'], 500);
        wp_mail(get_option('admin_email'), 'New Molabs lead: ' . $users . ' users', $body, ['Reply-To: ' . $email]);
        return new WP_REST_Response(['ok' => true], 200);
    }]);
});
add_action('wp_head', function () {
    echo '<script>window.MOLABS={lead:' . wp_json_encode(rest_url('molabs/v1/lead')) . '};</script>' . "\n";
}, 2);
