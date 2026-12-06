<?php
// Fallback template: every real page is routed to page-templates/data-page.php by functions.php.
get_header(); ?>
<section class="container gap-section"><div class="head"><h2>Page not found</h2><p><a class="pill pill--ink" href="<?php echo esc_url(home_url('/')); ?>">Back to the home page</a></p></div></section>
<?php get_footer();
