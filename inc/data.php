<?php
if (!defined('ABSPATH')) exit;

/* Data loaders. pages.json and site.json are written by design/build/export_data.py. */
function mm_pages() {
    static $p = null;
    if ($p === null) $p = json_decode(file_get_contents(__DIR__ . '/pages.json'), true) ?: [];
    return $p;
}
function mm_site() {
    static $s = null;
    if ($s === null) $s = json_decode(file_get_contents(__DIR__ . '/site.json'), true) ?: ['nav' => []];
    return $s;
}
function mm_sprite() { static $s = null; if ($s === null) $s = require __DIR__ . '/sprite.php'; return $s; }
/* slug of a page: index.html is home, otherwise the file name without .html */
function mm_slug($file) { return $file === 'index.html' ? 'home' : preg_replace('/\.html$/', '', $file); }
function mm_by_slug() {
    static $m = null;
    if ($m === null) { $m = []; foreach (mm_pages() as $f => $p) $m[mm_slug($f)] = $p; }
    return $m;
}
