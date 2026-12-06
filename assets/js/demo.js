/* Molabs product demo: real ERPNext and Frappe HR screenshots with guided tours (driver.js, MIT).
   The screens and the tour text come from build/demo.py as JSON in the page. Nothing here is saved or sent anywhere. */
(() => {
  'use strict';
  const root = document.querySelector('[data-demo-root]');
  const dataEl = document.getElementById('desk-data');
  const lib = window.driver && window.driver.js && window.driver.js.driver;
  if (!root || !dataEl) return;
  const D = JSON.parse(dataEl.textContent);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byKey = Object.fromEntries(D.modules.map((m) => [m.key, m]));
  const appName = Object.fromEntries(D.apps.map(([k, n]) => [k, n]));
  const SIDE = { head: 'bottom', side: 'right', chart: 'bottom', numbers: 'bottom', links: 'top', list: 'top', filters: 'bottom', new: 'left' };

  let cur = D.modules[0], frame = 'ws';
  let tour = null, master = false, starter = null;

  root.innerHTML = `
    <div class="demo2__top">
      <div class="demo2__apps" role="group" aria-label="Application">${D.apps.map(([k, n]) => `<button type="button" class="chip-f" data-app="${k}" aria-pressed="false">${esc(n)}</button>`).join('')}</div>
      <span class="demo__badge">Real screens, sample data</span>
      <div class="demo2__go">
        <button class="pill pill--ink" type="button" data-start></button>
        <button class="pill pill--grey" type="button" data-all>Tour everything</button>
      </div>
    </div>
    <div class="demo2__mods" data-mods><ul aria-label="Modules"></ul></div>
    <div class="demo2__bar">
      <div class="demo2__tabs" role="group" aria-label="Screen">
        <button type="button" class="chip-f" data-frame="ws" aria-pressed="true">Workspace</button>
        <button type="button" class="chip-f" data-frame="list" aria-pressed="false">List</button>
      </div>
      <p class="demo2__tag" data-tag></p>
    </div>
    <figure class="demo2__stage">
      <div class="demo2__scroll"><div class="shot" data-shot></div></div>
      <figcaption class="demo2__cap" data-cap></figcaption>
    </figure>
    <p class="vh" role="status" aria-live="polite" data-live></p>`;
  const $ = (s, el = root) => el.querySelector(s);
  const live = $('[data-live]');
  const modsUl = $('[data-mods] ul');

  function renderMods(appKey) {
    modsUl.innerHTML = D.modules.filter((m) => m.app === appKey).map((m) =>
      `<li><button type="button" data-mod="${m.key}"${m.key === cur.key ? ' aria-current="true"' : ''}>${esc(m.title)}</button></li>`).join('');
  }

  /* hotspot boxes are measured on the real screenshot and stored in percent, so they follow it at any width.
     They use physical left/top on purpose: the screenshot itself does not mirror in right-to-left pages. */
  function renderShot() {
    const m = cur;
    $('[data-shot]').innerHTML = ['ws', 'list'].map((f) => {
      const fr = m.frames[f];
      const hot = Object.entries(fr.hot).map(([k, b]) => `<i data-hot="${k}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%"></i>`).join('');
      return `<div class="shot__f" data-f="${f}"${f === frame ? '' : ' hidden'}><img src="${esc(fr.src)}" width="${fr.w}" height="${fr.h}" alt="${esc((appName[m.app] || 'ERPNext') + ' ' + fr.label + ' screen with sample data')}" decoding="async">${hot}</div>`;
    }).join('');
    $('[data-tag]').textContent = m.tag;
    $('[data-cap]').textContent = 'Real ' + appName[m.app] + ' screen: ' + m.frames[frame].label + '. Names and figures are sample data.';
    $('[data-start]').textContent = 'Start the ' + m.title + ' tour';
  }

  function showFrame(f) {
    frame = f;
    root.querySelectorAll('[data-f]').forEach((el) => { el.hidden = el.dataset.f !== f; });
    root.querySelectorAll('[data-frame]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.frame === f)));
    $('[data-cap]').textContent = 'Real ' + appName[cur.app] + ' screen: ' + cur.frames[f].label + '. Names and figures are sample data.';
  }

  function select(key, announce = true) {
    cur = byKey[key] || cur;
    root.querySelectorAll('[data-app]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.app === cur.app)));
    frame = 'ws';
    renderMods(cur.app); renderShot(); showFrame('ws');
    $('[data-shot]').closest('.demo2__scroll').scrollLeft = 0;
    if (announce) live.textContent = 'Showing ' + cur.title + ', ' + appName[cur.app] + '.';
  }

  /* ---- tours ---- */
  const steps = (m) => m.steps.map((s) => ({
    element: () => { showFrame(s.f); return root.querySelector('[data-f="' + s.f + '"] [data-hot="' + s.h + '"]'); },
    popover: { title: s.t, description: s.d, side: SIDE[s.h] || 'bottom', align: 'start' }
  }));

  function run(key, opts = {}) {
    if (!lib) { live.textContent = 'The tour needs JavaScript and could not load.'; return; }
    const keepMaster = master; stop(); master = keepMaster;
    select(key, false);
    const m = cur, idx = D.modules.indexOf(m), n = D.modules.length;
    const all = steps(m);
    if (opts.intro) all.unshift({ element: '[data-mods]', popover: { title: n + ' modules, one login', description: 'ERPNext and Frappe HR share one login and one set of records. We go through each module in turn. Use the arrow keys to move and Esc to leave.', side: 'bottom', align: 'start' } });
    const last = idx === n - 1;
    tour = lib({
      steps: all,
      animate: !reduce.matches, smoothScroll: !reduce.matches,
      overlayColor: '#141414', overlayOpacity: .62, stagePadding: 6, stageRadius: 10,
      popoverClass: 'mt', showProgress: true,
      progressText: '{{current}} of {{total}}',
      nextBtnText: 'Next', prevBtnText: 'Back', closeBtnLabel: 'Close tour',
      doneBtnText: master && !last ? 'Next: ' + D.modules[idx + 1].title : (master ? 'Finish' : 'Done'),
      onDestroyed: (el, step, o) => {
        tour = null;
        if (master && o && o.reason === 'done' && !last) { const next = D.modules[idx + 1].key; setTimeout(() => run(next), reduce.matches ? 0 : 220); return; }
        master = false;
        if (starter && document.contains(starter)) starter.focus({ preventScroll: true });
      }
    });
    if (opts.scroll !== false) { const f = $('.demo2__top'); f && f.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' }); }
    setTimeout(() => tour && tour.drive(), opts.scroll === false ? 0 : (reduce.matches ? 0 : 380));
  }
  function stop() { if (tour) { const t = tour; tour = null; t.destroy(); } }

  /* ---- events ---- */
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.dataset.app) { select(D.modules.find((m) => m.app === b.dataset.app).key); return; }
    if (b.dataset.mod) { select(b.dataset.mod); return; }
    if (b.dataset.frame) { showFrame(b.dataset.frame); return; }
    if (b.hasAttribute('data-start')) { starter = b; master = false; run(cur.key); return; }
    if (b.hasAttribute('data-all')) { starter = b; master = true; run(D.modules[0].key, { intro: true }); }
  });

  /* ---- start: first module, deep link from the address ---- */
  select(D.modules[0].key, false);
  const q = new URLSearchParams(location.search).get('tour');
  if (q === 'all') { master = true; starter = $('[data-all]'); run(D.modules[0].key, { intro: true }); }
  else if (q && byKey[q]) { starter = $('[data-start]'); run(q); }
})();
