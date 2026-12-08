<?php
/* Run once with wp-cli:  wp eval-file wp-content/themes/molabs/inc/setup.php
   Creates one WordPress page per data page, sets the home page, pretty permalinks, and flushes rewrites. */
require_once __DIR__ . '/data.php';

$home_id = 0; $made = 0; $kept = 0; $removed = 0;
/* Renamed pages keep their ID: change the slug in place. Merged pages are deleted (mm_moved() sends their old URLs on). */
$renamed = 0;
foreach (mm_moved() as $old => $new) {
    $o = get_page_by_path($old);
    if (!$o) continue;
    $n = get_page_by_path($new);
    $is_rename = in_array($old, ['erpnext', 'erpnext-implementation', 'erpnext-customisation', 'erpnext-migration', 'erpnext-hosting', 'erpnext-health-check', 'erpnext-ai', 'erpnext-pricing', 'erpnext-why', 'how-erpnext-works', 'handbook', 'erp-fit-check', 'erp-guide-uae', 'erp-guide-ksa', 'processes', 'case-studies', 'case-study', 'location-uae', 'location-ksa', 'tools-vat'], true);
    if ($is_rename && !$n) { wp_update_post(['ID' => $o->ID, 'post_name' => $new]); $renamed++; }
    else { wp_delete_post($o->ID, true); $removed++; }
}
foreach (mm_pages() as $file => $p) {
    $slug = mm_slug($file);
    $existing = get_page_by_path($slug);
    if ($existing) { $id = $existing->ID; $kept++; wp_update_post(['ID' => $id, 'post_title' => html_entity_decode(preg_replace('/\s*\|.*$/', '', $p['title']), ENT_QUOTES)]); }
    else {
        $id = wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_name' => $slug, 'post_title' => html_entity_decode(preg_replace('/\s*\|.*$/', '', $p['title']), ENT_QUOTES), 'post_content' => '']);
        $made++;
    }
    if ($slug === 'home') $home_id = $id;
}
update_option('show_on_front', 'page');
if ($home_id) update_option('page_on_front', $home_id);
update_option('blogname', 'Molabs');
update_option('blogdescription', 'Managed ERPNext for the UAE, Saudi Arabia and the wider Gulf');
global $wp_rewrite; $wp_rewrite->set_permalink_structure('/%postname%/'); $wp_rewrite->flush_rules(true);
foreach (['components', 'career-role'] as $dead) { $o = get_page_by_path($dead); if ($o) { wp_delete_post($o->ID, true); $removed++; } }
echo "pages created: $made, already there: $kept, renamed: $renamed, removed: $removed, home id: $home_id\n";
