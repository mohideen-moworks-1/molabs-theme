<?php if (!defined('ABSPATH')) exit;
$page = mm_current_page();
?><!DOCTYPE html>
<html lang="en" dir="ltr" data-cur="AED">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body<?php echo ($page && $page['cls']) ? ' class="' . esc_attr($page['cls']) . '"' : ''; ?>>
<?php ob_start(); ?>
<?php echo mm_sprite(); ?>
<a class="skip" href="#main">Skip to content</a>

<div class="page-sheet">

<header class="site-header" data-header>
  <div class="container hbar">
    <a class="brand" href="index.html" aria-label="Molabs home"><img class="brand__logo" src="<?php echo esc_url(get_theme_file_uri('assets/img/molabs-logo.png')); ?>" alt="" width="122" height="25"></a>
    <nav class="nav" aria-label="Main">
<?php echo mm_bar(); ?>

    </nav>
    <div class="bar__end">
      <a class="pill pill--ink" href="#send">Get my comparison</a>
      <button class="icon-btn burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="drawer" data-burger><?php echo mm_ic('menu'); ?></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
<?php echo mm_drawer(); ?>      <a class="pill pill--ink" href="#send">Send my user count</a>
</div>

<main id="main">
