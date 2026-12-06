<?php if (!defined('ABSPATH')) exit; ?>

</main>

</div>

<footer class="site-footer">
  <div class="container">
    <div class="foot-top">
      <div class="foot-brand">
        <a class="logo" href="index.html" aria-label="Molabs home"><img class="brand__logo" src="<?php echo esc_url(get_theme_file_uri('assets/img/molabs-logo.png')); ?>" alt="" width="122" height="25"></a>
        <p>Managed ERPNext for the UAE, Saudi Arabia and the wider Gulf. Set up once, hosted and looked after for one yearly fee.</p>
        <ul><li><a href="tel:+917823947869">+91 7823947869</a></li><li><a href="mailto:hello@trymolabs.cloud">hello@trymolabs.cloud</a></li><li><a href="https://wa.me/917823947869">WhatsApp</a></li><li><a href="https://www.linkedin.com/company/erpnext-partner-in-uae-and-ksa/" rel="me noopener">LinkedIn</a></li></ul>
      </div>
<?php echo mm_fcol(0), "\n", mm_fcol(1), "\n", mm_fcol(2), "\n"; ?>
    </div>
    <div class="foot-addr">
      <div><b>India</b><span>7th Floor, Spencer Plaza, Anna Salai, Chennai - 600002</span></div>
      <div><b>Saudi Arabia</b><span>Building No. 3966, Al Thikra Street, Ash Shulah Dist, 34264, Dammam</span></div>
      <div><b>UAE, UK and everywhere else</b><span>Remote delivery, visits quoted separately</span></div>
    </div>
    <div class="foot-base"><span>&copy; 2025 MoLabs</span><ul><li><a href="privacy.html">Privacy</a></li></ul></div>
  </div>
  <div class="wordmark" aria-hidden="true" data-text="molabs"></div>
</footer>

<a class="wa-float" href="contact.html#send" aria-label="Contact us"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg></a>
<?php wp_footer(); ?>
<?php echo mm_links(ob_get_clean()); ?>
</body>
</html>
