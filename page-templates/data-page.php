<?php
if (!defined('ABSPATH')) exit;
$page = mm_current_page();
get_header();
$main = [];
foreach ($page['sections'] as $s) $main[] = mm_section($s);
echo implode("\n\n", $main), "\n";
get_footer();
