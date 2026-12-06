<?php
if (!defined('ABSPATH')) exit;

/* Renderers: PHP twins of the builders in design/build/common.py. Markup is identical to the static prototype. */

function mm_esc($s) { return str_replace(['&', '<', '>', '"', "'"], ['&amp;', '&lt;', '&gt;', '&quot;', '&#x27;'], (string) $s); }
function mm_emph($t, $keep = false) { return preg_replace('/\*(.+?)\*/u', $keep ? '<em>$1</em>' : '$1', (string) $t); }
function mm_ic($n, $extra = '') { return '<svg class="ico' . $extra . '" aria-hidden="true"><use href="#i-' . $n . '"/></svg>'; }

/* a value that may be a nested section (an array with key t) or raw html */
function mm_val($v) { return (is_array($v) && isset($v['t'])) ? mm_section($v) : (string) $v; }

function mm_hero($a) {
    $acts = '';
    if (!empty($a['actions'])) {
        $acts = '<div class="hero__actions after">';
        foreach ($a['actions'] as [$t, $h, $k]) $acts .= '<a class="pill pill--' . $k . '" href="' . $h . '">' . $t . ($k === 'grey' ? ' ' . mm_ic('arrow') : '') . '</a>';
        $acts .= '</div>';
    }
    return '  <section class="hero hero--inner container">
    <p class="badge after" style="--after:0s">' . $a['crumb'] . '</p>
    <h1><span class="tr-line" style="--line:0">' . mm_emph($a['h1'], true) . '</span></h1>
    <p class="hero__lead after">' . $a['lead'] . '</p>
    ' . $acts . '
  </section>';
}

function mm_head($h2, $p = '', $right = null) {
    $h2 = mm_emph($h2);
    $r = $right ? '<a class="pill pill--grey" href="' . $right[1] . '">' . $right[0] . ' ' . mm_ic('arrow') . '</a>' : '';
    $pp = $p !== '' ? '<p>' . $p . '</p>' : '';
    if ($right) return '<div class="head head--row rise"><div><h2>' . $h2 . '</h2>' . $pp . '</div>' . $r . '</div>';
    return '<div class="head rise"><h2>' . $h2 . '</h2>' . $pp . '</div>';
}

function mm_cards($a) {
    $cs = [];
    foreach ($a['items'] as $i => [$ico, $t, $b]) $cs[] = '      <article class="card rise" style="--d:' . sprintf('%.2f', $i * .06) . 's"><span class="card__ico">' . mm_ic($ico) . '</span><h3>' . $t . '</h3><p>' . $b . '</p></article>';
    return '  <section class="container gap-section"' . ($a['sid'] !== '' ? ' id="' . $a['sid'] . '"' : '') . '>
    ' . mm_head($a['h2'], $a['p']) . '
    <div class="cards cards--' . $a['cols'] . '">
' . implode("\n", $cs) . '
    </div>
  </section>';
}

function mm_vis_table($a) {
    $cols = $a['cols'];
    $th = '';
    foreach ($cols as $c) $th .= '<th' . ($c[0] === '#' ? ' class=num' : '') . '>' . ltrim($c, '#') . '</th>';
    $tr = '';
    foreach ($a['rows'] as $n => $r) {
        $tds = '';
        foreach ($r as $j => $v) $tds .= '<td' . ($cols[$j][0] === '#' ? ' class=num' : '') . '>' . $v . '</td>';
        $tr .= '<tr' . ($n === 0 ? ' class=is-lead' : '') . '>' . $tds . '</tr>';
    }
    return '<div class="window"><div class="window__top"><h3>' . $a['title'] . '</h3><p>' . $a['sub'] . '</p></div><div class="tbl-wrap"><table><thead><tr>' . $th . '</tr></thead><tbody>' . $tr . '</tbody></table></div></div>';
}

function mm_vis_kv($a) {
    $kv = '';
    foreach ($a['rows'] as [$x, $y]) $kv .= '<div><dt>' . $x . '</dt><dd>' . $y . '</dd></div>';
    return '<div class="window"><div class="window__top"><h3>' . $a['title'] . '</h3><p>' . $a['sub'] . '</p></div><dl class="kv">' . $kv . '</dl></div>';
}

function mm_split($a) {
    $pts = '';
    foreach ($a['points'] as $x) $pts .= '<li><span class="tick">' . mm_ic('check') . '</span>' . $x . '</li>';
    return '  <section class="container gap-section">
    <div class="split' . ($a['flip'] ? ' split--flip' : '') . '">
      <div class="split__text rise">
        ' . ($a['eyebrow'] ? '<span class="eyebrow">' . $a['eyebrow'] . '</span>' : '') . '
        <h2>' . mm_emph($a['h2']) . '</h2>
        <p class="split__p">' . $a['p'] . '</p>
        <ul class="ticks">' . $pts . '</ul>
      </div>
      <div class="split__vis split__vis--' . $a['tone'] . ' rise" style="--d:.1s">' . mm_val($a['vis']) . '</div>
    </div>
  </section>';
}

function mm_steps($a) {
    $rows = [];
    foreach ($a['items'] as $i => [$t, $b]) $rows[] = '        <li class="step-row rise"><span class="step-n">' . sprintf('%02d', $i + 1) . '</span><div><h3>' . $t . '</h3><p>' . $b . '</p></div></li>';
    return '  <section class="container gap-section"' . ($a['sid'] !== '' ? ' id="' . $a['sid'] . '"' : '') . '>
    <div class="steps-wrap">
      <div class="steps-head rise"><h2>' . mm_emph($a['h2']) . '</h2>' . ($a['p'] !== '' ? '<p>' . $a['p'] . '</p>' : '') . '</div>
      <ol class="steps">
' . implode("\n", $rows) . '
      </ol>
    </div>
  </section>';
}

function mm_faq($a) {
    $rows = [];
    foreach ($a['items'] as [$q, $ans]) $rows[] = '        <details><summary>' . $q . mm_ic('chev') . '</summary><p>' . $ans . '</p></details>';
    return '  <section class="container gap-section" id="faq">
    <div class="faq">
      <div class="rise"><h2>' . mm_emph($a['h2']) . '</h2><a class="pill pill--grey" href="#send">Ask us something else</a></div>
      <div class="rows rise" style="--d:.1s">
' . implode("\n", $rows) . '
      </div>
    </div>
  </section>';
}

function mm_related($a) {
    $rows = [];
    foreach ($a['items'] as [$n, $d, $f]) $rows[] = '      <a class="row-ind rise" href="' . $f . '"><span class="thumb" aria-hidden="true"></span><b>' . mm_esc($n) . '</b><p>' . mm_esc($d) . '</p><span class="go">Open ' . mm_ic('arrow') . '</span></a>';
    return '  <section class="container gap-section">
    ' . ($a['right'] ? mm_head($a['h2'], '', $a['right']) : mm_head($a['h2'])) . '
    <div class="rows-ind">
' . implode("\n", $rows) . '
    </div>
  </section>';
}

function mm_band($a) {
    return '  <section class="container gap-section">
    <div class="band rise"><div><h2>' . mm_emph($a['h2']) . '</h2><p>' . $a['p'] . '</p></div><a class="pill pill--white" href="' . $a['href'] . '">' . $a['btn'] . ' ' . mm_ic('arrow') . '</a>
  </div>
  </section>';
}

function mm_grey($a) {
    return '  <section class="section-grey gap-section"><div class="container">
' . mm_val($a['inner_html']) . '
  </div></section>';
}

function mm_stats($a) {
    $s = '';
    foreach ($a['items'] as [$x, $y]) $s .= '<div><b>' . $x . '</b><span>' . $y . '</span></div>';
    return '  <section class="container gap-section"><div class="stats rise">' . $s . '</div></section>';
}

function mm_cta($a) {
    return '  <section class="container cta gap-section" id="send">
    <h2 class="rise">' . mm_emph($a['h2'], true) . '</h2>
    <p class="lead rise">' . $a['lead'] . '</p>
    <form class="signup rise" data-endpoint="" novalidate>
      <div class="signup__row">
        <div><label class="vh" for="f-users">Number of users</label><input class="input" id="f-users" name="users" type="number" inputmode="numeric" min="1" step="1" placeholder="Users" required></div>
        <div><label class="vh" for="f-country">Country</label><select class="input" id="f-country" name="country" autocomplete="country-name"><option>United Arab Emirates</option><option>Saudi Arabia</option><option>Qatar</option><option>Kuwait</option><option>Bahrain</option><option>Oman</option><option>Somewhere else</option></select></div>
        <div><label class="vh" for="f-email">Work email</label><input class="input" id="f-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="Work email" required aria-describedby="f-help"></div>
          <button class="pill pill--ink" type="submit">Get my comparison</button></div>
      <div class="signup__opt"><label class="vh" for="f-phone">WhatsApp number, optional</label><input class="input" id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="WhatsApp number, optional"><p class="signup__note">We use your details only to reply to you.</p></div>
      <p class="signup__help" id="f-help" aria-live="polite"></p>
    </form>
  </section>';
}

/* positional names and defaults, same as the Python signatures */
function mm_sigs() {
    return [
        'hero' => ['h1' => null, 'lead' => null, 'crumb' => null, 'actions' => null, 'align' => 'center'],
        'cards' => ['h2' => null, 'items' => null, 'p' => '', 'cols' => 3, 'sid' => ''],
        'vis_table' => ['title' => null, 'cols' => null, 'rows' => null, 'sub' => 'Example data'],
        'vis_kv' => ['title' => null, 'rows' => null, 'sub' => ''],
        'split' => ['eyebrow' => null, 'h2' => null, 'p' => null, 'points' => null, 'vis' => null, 'flip' => false, 'tone' => 'grey'],
        'steps' => ['h2' => null, 'items' => null, 'p' => '', 'sid' => ''],
        'faq' => ['items' => null, 'h2' => 'Questions people ask'],
        'related' => ['h2' => null, 'items' => null, 'right' => null],
        'band' => ['h2' => null, 'p' => null, 'btn' => null, 'href' => null],
        'grey' => ['inner_html' => null],
        'stats' => ['items' => null],
        'cta' => ['h2' => 'Send your user count and get a *one-page comparison*', 'lead' => 'We show your three-year licence cost next to ours. No call needed.'],
    ];
}

function mm_section($d) {
    if ($d['t'] === 'html') return $d['html'];
    $sigs = mm_sigs();
    if (!isset($sigs[$d['t']])) return '';
    $a = $sigs[$d['t']];
    $keys = array_keys($a);
    foreach (($d['args'] ?? []) as $i => $v) $a[$keys[$i]] = $v;
    foreach (($d['kw'] ?? []) as $k => $v) $a[$k] = $v;
    return call_user_func('mm_' . $d['t'], $a);
}

/* ---------------------------------------------------------------- shell pieces */
function mm_top() { return mm_site()['top']; }
function mm_groups() { return mm_site()['groups']; }

function mm_bar() {
    $o = [];
    foreach (mm_top() as $i => [$t, $f, $kids]) {
        if (!$kids) { $o[] = '      <a href="' . $f . '">' . mm_esc($t) . '</a>'; continue; }
        $li = [];
        foreach ($kids as [$n, $h]) $li[] = '          <li><a href="' . $h . '">' . mm_esc($n) . '</a></li>';
        $o[] = '      <div class="nav__item" data-dd>
        <a href="' . $f . '">' . mm_esc($t) . '</a>
        <button class="nav__chev" type="button" aria-expanded="false" aria-controls="dd-' . $i . '" aria-label="' . mm_esc($t) . ' menu">' . mm_ic('chev') . '</button>
        <ul class="nav__panel' . (count($kids) > 9 ? ' nav__panel--cols' : '') . '" id="dd-' . $i . '" hidden>
' . implode("\n", $li) . '
        </ul>
      </div>';
    }
    return implode("\n", $o);
}

function mm_drawer() {
    $o = [];
    foreach (mm_top() as [$t, $f, $kids]) {
        if (!$kids) { $o[] = '      <a href="' . $f . '">' . mm_esc($t) . '</a>'; continue; }
        $li = [];
        foreach ($kids as [$n, $h]) $li[] = '          <li><a href="' . $h . '">' . mm_esc($n) . '</a></li>';
        $o[] = '      <details><summary>' . mm_esc($t) . mm_ic('chev') . '</summary><ul>' . "\n" . implode("\n", $li) . "\n" . '      </ul></details>';
    }
    return '<nav class="drawer__nav" aria-label="Menu">' . "\n" . implode("\n", $o) . "\n" . '      </nav>' . "\n";
}

function mm_fcol($i) {
    $n = mm_site()['foot'][$i];
    $li = [];
    foreach ($n['items'] as [$l, $f]) $li[] = '        <li><a href="' . $f . '">' . mm_esc($l) . '</a></li>';
    return '      <nav aria-label="' . mm_esc($n['label']) . '"><p class="foot-h">' . mm_esc($n['label']) . '</p><ul>' . "\n" . implode("\n", $li) . "\n" . '      </ul></nav>';
}

/* page links: foo.html becomes /foo/, index.html becomes / */
function mm_links($html) {
    $html = str_replace('assets/demo/', get_theme_file_uri('assets/img/demo/'), $html); // demo screenshots live in the theme
    return preg_replace_callback('/href="([a-z0-9-]+)\.html(#[^"]*)?"/', function ($m) {
        $path = $m[1] === 'index' ? '/' : '/' . $m[1] . '/';
        return 'href="' . esc_url(home_url($path)) . ($m[2] ?? '') . '"';
    }, $html);
}
