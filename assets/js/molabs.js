/* Molabs home page behaviour. Everything here has a no-script fallback in the markup and CSS. */
(() => {
  window.__ml = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

  /* ---- Market data: the one place a price lives. Moves to inc/markets.php in the theme. ---- */
  const MARKETS = {
    AED: { setup: 25000, managed: 15000 },
    SAR: { setup: 25000, managed: 15000 }
  };
  const YEARS = 3;

  /* ---- Currency, shared by the hero panel and the calculator ---- */
  const root = document.documentElement;
  function setCurrency(code) {
    if (!MARKETS[code]) return;
    root.dataset.cur = code;
    document.querySelectorAll('[data-cur-label]').forEach((el) => { el.textContent = code; });
    document.querySelectorAll('[data-cur-seg] input').forEach((i) => { i.checked = i.value === code; });
    calculate();
  }
  document.querySelectorAll('[data-cur-seg] input').forEach((i) => i.addEventListener('change', () => setCurrency(i.value)));

  /* ---- Contact button: on small screens it appears once the hero is behind you ---- */
  const waf = document.querySelector('.wa-float');
  if (waf) { const on = () => waf.classList.toggle('is-on', scrollY > innerHeight * .7); on(); addEventListener('scroll', on, { passive: true }); }

  /* ---- Calculator ---- */
  const form = document.getElementById('calc');
  const out = (k) => document.querySelector(`[data-out="${k}"]`);
  const bar = document.querySelector('[data-bar]');

  function calculate() {
    if (!form) return;
    const cur = root.dataset.cur || 'AED';
    const m = MARKETS[cur];
    const users = parseFloat(form.users.value);
    const fu = document.getElementById('f-users');
    if (fu && form.dataset.dirty && !fu.dataset.touched && users >= 1) fu.value = users;
    const price = parseFloat(form.price.value);
    const growth = parseFloat(form.growth.value || '0');
    const valid = users >= 1 && price >= 0 && growth >= 0;
    ['users', 'price', 'growth'].forEach((n) => {
      const v = parseFloat(form[n].value || (n === 'growth' ? '0' : ''));
      form[n].toggleAttribute('aria-invalid', !(n === 'users' ? v >= 1 : v >= 0));
    });
    if (!valid) {
      out('verdict').textContent = 'Enter your users and the price you pay per user each month.';
      return;
    }
    let licences = 0;
    for (let y = 0; y < YEARS; y++) licences += (users + growth * y) * price * 12;
    const molabs = m.setup + YEARS * m.managed;
    const gap = licences - molabs;
    out('licences').textContent = fmt.format(licences);
    out('molabs').textContent = fmt.format(molabs);

    let label, verdict;
    if (licences >= molabs * 1.15) {
      label = 'At starting prices you keep';
      verdict = growth > 0
        ? 'Per-user costs rise with every hire. Ours do not.'
        : 'Per-user costs rise if you hire. Ours do not.';
    } else if (licences >= molabs * 0.9) {
      label = 'The two come out within';
      verdict = 'Close over three years. The difference is that our yearly fee stops rising with headcount.';
    } else {
      label = 'Per-user licences cost less by';
      verdict = 'At this size per-user licences cost less over three years. Send your real invoice and we will check.';
    }
    out('gap-label').textContent = label;
    out('gap').textContent = fmt.format(Math.abs(gap));
    out('verdict').textContent = verdict;

    bar.style.setProperty('--p', Math.max(0, Math.min(1, molabs / licences)).toFixed(3));
  }
  if (form) {
    form.addEventListener('input', (e) => { if (e.isTrusted) form.dataset.dirty = '1'; calculate(); });
    const fu0 = document.getElementById('f-users'); if (fu0) fu0.addEventListener('input', () => { fu0.dataset.touched = '1'; });
    form.addEventListener('submit', (e) => e.preventDefault());
    calculate();
  }


  /* ---- Header: gains a rule once the page moves ---- */
  const header = document.querySelector('[data-header]');
  if (header) {
    const upd = () => header.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---- Header dropdowns (Industries, Guides): hover or click, Esc closes ---- */
  (function () {
    const items = [...document.querySelectorAll('[data-dd]')];
    if (!items.length) return;
    const timers = new Map();
    const set = (it, open) => {
      clearTimeout(timers.get(it));
      const btn = it.querySelector('.nav__chev'), panel = it.querySelector('.nav__panel');
      btn.setAttribute('aria-expanded', open); panel.hidden = !open;
    };
    const closeAll = (except) => items.forEach((it) => it !== except && set(it, false));
    items.forEach((it) => {
      const btn = it.querySelector('.nav__chev');
      it.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { closeAll(it); set(it, true); } });
      it.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') timers.set(it, setTimeout(() => set(it, false), 140)); });
      btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') !== 'true'; closeAll(it); set(it, open); });
      it.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(it, false); btn.focus(); e.stopPropagation(); } });
      it.addEventListener('focusout', (e) => { if (!it.contains(e.relatedTarget)) set(it, false); });
      it.querySelectorAll('.nav__panel a').forEach((a) => a.addEventListener('click', () => set(it, false)));
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('[data-dd]')) closeAll(); });
  })();

  /* ---- current page in the bar ---- */
  (function () {
    const here = location.pathname.replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
    document.querySelectorAll('.nav a, .drawer__nav a').forEach((a) => {
      const slug = a.getAttribute('href').replace(/#.*$/, '').replace(/\.html$/, '').replace(/\/+$/, '').split('/').pop();
      if (slug && slug === here) a.setAttribute('aria-current', 'page');
    });
  })();

  /* ---- Drawer (small screens) ---- */
  const burger = document.querySelector('[data-burger]');
  const drawer = document.getElementById('drawer');
  if (burger && drawer) {
    const setDrawer = (open) => {
      drawer.hidden = !open; burger.setAttribute('aria-expanded', open);
      burger.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) { const a = drawer.querySelector('a, button'); a && a.focus({ preventScroll: true }); }
    };
    burger.addEventListener('click', () => setDrawer(drawer.hidden));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { setDrawer(false); burger.focus(); } });
    matchMedia('(min-width: 64rem)').addEventListener('change', (e) => { if (e.matches) setDrawer(false); });
  }

  /* ---- Rise on scroll ---- */
  const rises = [...document.querySelectorAll('.rise')];
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rises.forEach((r) => io.observe(r));
  } else rises.forEach((r) => r.classList.add('is-in'));

  /* ---- Statement: words fill from grey to ink as it scrolls into view ---- */
  const scrub = document.querySelector('[data-scrub]');
  if (scrub && !reduce.matches) {
    const words = scrub.textContent.trim().split(/\s+/);
    scrub.textContent = '';
    const spans = words.map((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; scrub.append(s, i < words.length - 1 ? ' ' : ''); return s; });
    let tick = false;
    const run = () => {
      tick = false;
      const r = scrub.getBoundingClientRect(), vh = innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.82 - r.top) / (r.height + vh * 0.25)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); run();
  } else if (scrub) scrub.querySelectorAll?.('.w').forEach((s) => s.classList.add('on'));

  /* ---- Accordion that drives the card beside it ---- */
  const acc = document.querySelector('[data-acc]');
  if (acc) {
    const btns = [...acc.querySelectorAll('.acc__btn')];
    const cards = [...document.querySelectorAll('[data-diff]')];
    btns.forEach((b, i) => b.addEventListener('click', () => {
      btns.forEach((x, n) => { x.setAttribute('aria-expanded', n === i); document.getElementById(x.getAttribute('aria-controls')).hidden = n !== i; });
      cards.forEach((c, n) => { c.hidden = n !== i; });
    }));
  }

  /* ---- The model company: an isometric site, drawn in code ---- */
  const stage = document.querySelector('[data-stage]');
  const svg = stage && stage.querySelector('svg');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const S = 42, OX = 467, OY = 108, CX = Math.cos(Math.PI / 6) * S, CY = Math.sin(Math.PI / 6) * S;
    const P = (x, y, z = 0) => [OX + (x - y) * CX, OY + (x + y) * CY - z * S];
    const P0 = (x, y, z = 0) => [(x - y) * CX, (x + y) * CY - z * S];
    const f1 = (n) => +n.toFixed(1);
    const pts = (a) => a.map((p) => p.map(f1).join(',')).join(' ');
    const el = (tag, attrs = {}, parent = cur) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    /* materials: [top, left face, right face] */
    const M = {
      render: ['#fbfaf6', '#ebe7dd', '#d6d1c5'], sand: ['#f3e8d2', '#e0d2b6', '#cbbb9d'], conc: ['#ecebe8', '#d5d4cf', '#bfbeb8'],
      terra: ['#e2987a', '#c97a58', '#ad6444'], teal: ['#7cb0ae', '#5a9391', '#437a78'], mustard: ['#ecc468', '#d4a548', '#b98b34'],
      steel: ['#868b92', '#656b72', '#50565c'], dark: ['#4a4f55', '#393d42', '#2e3135'], wood: ['#d9b987', '#c29d68', '#a88553'],
      white: ['#ffffff', '#f1efe9', '#ddd9cf'], blue: ['#7a8fd6', '#5f75c4', '#4a5fae'], accent: ['#7576ff', '#5a5bea', '#4546c8']
    };
    const EDGE = { stroke: '#1a1a1a', 'stroke-opacity': .22, 'stroke-width': .8, 'stroke-linejoin': 'round' };

    const defs = el('defs', {}, svg);
    const lg = (id, c1, c2, x2 = 0, y2 = 1) => { const g = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs); el('stop', { offset: 0, 'stop-color': c1 }, g); el('stop', { offset: 1, 'stop-color': c2 }, g); };
    lg('gl', '#cfe0ea', '#8aa9bd'); lg('gr', '#adc4d3', '#6b8a9f'); lg('gw', '#fbe3a0', '#f0c066'); lg('gnd', '#efeae0', '#e3dccc', 1, 1);
    const sh = el('linearGradient', { id: 'shade', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    [['0', '#fff', .35], ['.45', '#fff', 0], ['1', '#000', .28]].forEach(([o, c, op]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, sh));
    const soft = el('filter', { id: 'soft', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); el('feGaussianBlur', { stdDeviation: 2.4 }, soft);
    const pat = el('pattern', { id: 'speck', width: 22, height: 22, patternUnits: 'userSpaceOnUse' }, defs);
    [[3, 5], [14, 3], [9, 13], [19, 17], [5, 19]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: .8, fill: '#b9ae96', 'fill-opacity': .35 }, pat));

    const world = el('g', { class: 'world' }, svg);
    let cur = world;
    const poly = (a, fill, attrs = {}) => el('polygon', { points: pts(a), fill, ...attrs }, cur);
    const ln = (a, attrs = {}) => el('polyline', { points: pts(a), fill: 'none', ...attrs }, cur);
    const box = (x, y, w, d, h, m, z0 = 0, o = {}) => {
      const x2 = x + w, y2 = y + d, z1 = z0 + h;
      poly([P(x, y2, z0), P(x2, y2, z0), P(x2, y2, z1), P(x, y2, z1)], o.l || m[1], EDGE);
      poly([P(x2, y, z0), P(x2, y2, z0), P(x2, y2, z1), P(x2, y, z1)], o.r || m[2], EDGE);
      poly([P(x, y, z1), P(x2, y, z1), P(x2, y2, z1), P(x, y2, z1)], o.t || m[0], EDGE);
    };
    const qL = (b, u1, u2, z1, z2, fill, a = {}) => poly([P(u1, b.y + b.d, z1), P(u2, b.y + b.d, z1), P(u2, b.y + b.d, z2), P(u1, b.y + b.d, z2)], fill, a);
    const qR = (b, v1, v2, z1, z2, fill, a = {}) => poly([P(b.x + b.w, v1, z1), P(b.x + b.w, v2, z1), P(b.x + b.w, v2, z2), P(b.x + b.w, v1, z2)], fill, a);
    const PANE = { stroke: '#fff', 'stroke-opacity': .65, 'stroke-width': .8 };
    const pane = (side, b, u, z, w, h, litP = .3) => {
      const lit = rnd() < litP;
      (side === 'L' ? qL : qR)(b, u, u + w, z, z + h, lit ? 'url(#gw)' : side === 'L' ? 'url(#gl)' : 'url(#gr)', { ...PANE, class: lit ? 'lit' : '' });
    };
    const windows = (b, z0, z1, cw = .26, ch = .22, gap = .2, litP = .3) => {
      for (let z = z0; z + ch <= z1; z += ch + gap * 1.2) {
        for (let u = b.x + .28; u + cw < b.x + b.w - .2; u += cw + gap) pane('L', b, u, z, cw, ch, litP);
        for (let v = b.y + .28; v + cw < b.y + b.d - .2; v += cw + gap) pane('R', b, v, z, cw, ch, litP);
      }
    };
    const roofTop = (b, inset = .08, fill = '#e7e5df') => poly([P(b.x + inset, b.y + inset, b.h), P(b.x + b.w - inset, b.y + inset, b.h), P(b.x + b.w - inset, b.y + b.d - inset, b.h), P(b.x + inset, b.y + b.d - inset, b.h)], fill, { ...EDGE, 'stroke-opacity': .14 });
    const ac = (x, y, z) => { box(x, y, .34, .26, .15, M.steel, z); const [cx, cy] = P(x + .17, y + .13, z + .15); el('ellipse', { cx, cy, rx: 5.2, ry: 2.8, fill: '#3b3f44', 'fill-opacity': .75 }); el('ellipse', { cx, cy, rx: 2.4, ry: 1.3, fill: '#9aa0a6' }); };
    const cyl = (x, y, r, h, m, z0 = 0) => {
      const [cx, cy0] = P(x, y, z0), rx = r * S * 1.2247, ry = r * S * .7071, ht = h * S;
      el('path', { d: `M${f1(cx - rx)} ${f1(cy0 - ht)}V${f1(cy0)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)} ${f1(cy0)}V${f1(cy0 - ht)}Z`, fill: m[1], ...EDGE });
      el('path', { d: `M${f1(cx - rx)} ${f1(cy0 - ht)}V${f1(cy0)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)} ${f1(cy0)}V${f1(cy0 - ht)}Z`, fill: 'url(#shade)' });
      el('ellipse', { cx: f1(cx), cy: f1(cy0 - ht), rx: f1(rx), ry: f1(ry), fill: m[0], ...EDGE });
    };
    const awning = (b, u1, u2, z, stripes = 6, c1 = '#5a5bea', c2 = '#fff', drop = .22) => {
      const yy = b.y + b.d, w = (u2 - u1) / stripes;
      for (let i = 0; i < stripes; i++) {
        const a = u1 + i * w, c = a + w;
        poly([P(a, yy, z), P(c, yy, z), P(c, yy + drop, z - .16), P(a, yy + drop, z - .16)], i % 2 ? c2 : c1, { stroke: '#1a1a1a', 'stroke-opacity': .15, 'stroke-width': .6 });
      }
    };
    const door = (b, u, w, h, fill = '#2a2d31', op = .8) => qL(b, u, u + w, 0, h, fill, { 'fill-opacity': op });
    const roller = (b, u, w, h) => {
      qL(b, u, u + w, 0, h, '#a9aeb4', EDGE);
      for (let z = .07; z < h; z += .075) ln([P(u, b.y + b.d, z), P(u + w, b.y + b.d, z)], { stroke: '#1a1a1a', 'stroke-opacity': .16, 'stroke-width': .6 });
    };
    const ribs = (b, z1) => {
      for (let u = b.x + .08; u < b.x + b.w; u += .13) ln([P(u, b.y + b.d, 0), P(u, b.y + b.d, z1)], { stroke: '#1a1a1a', 'stroke-opacity': .07, 'stroke-width': .7 });
      for (let v = b.y + .08; v < b.y + b.d; v += .13) ln([P(b.x + b.w, v, 0), P(b.x + b.w, v, z1)], { stroke: '#1a1a1a', 'stroke-opacity': .07, 'stroke-width': .7 });
    };
    const solar = (b, x, y, cols, rows) => {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const px = x + i * .34, py = y + j * .26;
        poly([P(px, py, b.h + .05), P(px + .3, py, b.h + .05), P(px + .3, py + .22, b.h + .13), P(px, py + .22, b.h + .13)], '#2f3f6b', { stroke: '#9fb2e6', 'stroke-opacity': .7, 'stroke-width': .6 });
      }
    };

    /* props */
    const palm = (x, y, s = 1) => {
      const [bx, by] = P(x, y, 0), hgt = 40 * s, lean = (rnd() - .5) * 8;
      el('ellipse', { cx: bx + 4, cy: by + 1, rx: 13 * s, ry: 5 * s, fill: '#1a1a1a', 'fill-opacity': .1 });
      el('path', { d: `M${f1(bx)} ${f1(by)}Q${f1(bx + lean * 2)} ${f1(by - hgt * .55)} ${f1(bx + lean)} ${f1(by - hgt)}`, stroke: '#8d7556', 'stroke-width': 3.2 * s, fill: 'none', 'stroke-linecap': 'round' });
      const tx = bx + lean, ty = by - hgt;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + .3, L = (25 + rnd() * 6) * s, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .45 + 9 * s;
        el('path', { d: `M${f1(tx)} ${f1(ty)}Q${f1(tx + Math.cos(a) * L * .55)} ${f1(ty + Math.sin(a) * L * .25 - 9 * s)} ${f1(ex)} ${f1(ey)}`, stroke: i % 2 ? '#7d9462' : '#6a8452', 'stroke-width': 4.4 * s, fill: 'none', 'stroke-linecap': 'round' });
      }
    };
    const shrub = (x, y, r = 7) => { const [cx, cy] = P(x, y, 0); [[0, 0, '#8fa56f'], [-r * .7, 1, '#7d945f'], [r * .7, 1, '#9db37c']].forEach(([dx, dy, c]) => el('ellipse', { cx: f1(cx + dx), cy: f1(cy - r * .55 + dy), rx: r, ry: r * .75, fill: c })); };
    const lamp = (x, y) => { const [cx, cy] = P(x, y, 0); el('line', { x1: f1(cx), y1: f1(cy), x2: f1(cx), y2: f1(cy - 26), stroke: '#4a4f55', 'stroke-width': 1.6 }); el('ellipse', { cx: f1(cx), cy: f1(cy - 27), rx: 4, ry: 2, fill: '#f6e3a4', stroke: '#4a4f55', 'stroke-width': 1 }); };
    const person = (x, y, c = '#5a5bea', skin = '#d8a981') => {
      const [cx, cy] = P(x, y, 0);
      el('ellipse', { cx: f1(cx + 2), cy: f1(cy), rx: 5, ry: 2, fill: '#1a1a1a', 'fill-opacity': .12 });
      el('line', { x1: f1(cx - 1.4), y1: f1(cy - 7), x2: f1(cx - 1.4), y2: f1(cy), stroke: '#33363b', 'stroke-width': 2, 'stroke-linecap': 'round' });
      el('line', { x1: f1(cx + 1.6), y1: f1(cy - 7), x2: f1(cx + 1.6), y2: f1(cy), stroke: '#33363b', 'stroke-width': 2, 'stroke-linecap': 'round' });
      el('rect', { x: f1(cx - 3.4), y: f1(cy - 16), width: 7, height: 10, rx: 2.6, fill: c });
      el('circle', { cx: f1(cx), cy: f1(cy - 19), r: 3, fill: skin });
    };
    const car = (x, y, c, along = 'x') => {
      const w = along === 'x' ? .56 : .3, d = along === 'x' ? .3 : .56;
      box(x, y, w, d, .14, c); box(x + (along === 'x' ? .14 : .03), y + (along === 'x' ? .03 : .12), along === 'x' ? .3 : .24, along === 'x' ? .24 : .3, .11, M.white, .14, { t: '#c3d6e2', l: '#9fb7c7', r: '#86a1b4' });
    };
    const pallet = (x, y, h = .26, m = M.mustard) => { box(x, y, .34, .3, .05, M.wood); box(x + .02, y + .02, .3, .26, h, m, .05); };
    const container = (x, y, z, m) => {
      box(x, y, .98, .4, .36, m, z);
      for (let u = x + .08; u < x + .96; u += .1) ln([P(u, y + .4, z + .02), P(u, y + .4, z + .34)], { stroke: '#1a1a1a', 'stroke-opacity': .12, 'stroke-width': .7 });
    };
    const forklift = (x, y) => {
      box(x, y, .34, .24, .16, M.mustard); box(x + .04, y + .03, .16, .18, .2, M.dark, .16, { t: '#555a60', l: '#44484d', r: '#3a3d42' });
      ln([P(x + .34, y + .02, 0), P(x + .34, y + .02, .46)], { stroke: '#2a2d31', 'stroke-width': 1.6 });
      ln([P(x + .34, y + .22, 0), P(x + .34, y + .22, .46)], { stroke: '#2a2d31', 'stroke-width': 1.6 });
      ln([P(x + .34, y + .02, .1), P(x + .62, y + .02, .1)], { stroke: '#2a2d31', 'stroke-width': 1.4 });
    };

    /* ground, roads, pavements */
    const W = 12, D = 9, T = .32;
    const scene = [];
    {
      poly([P(0, D, 0), P(W, D, 0), P(W, D, -T), P(0, D, -T)], '#cfc6b2', EDGE);
      poly([P(W, 0, 0), P(W, D, 0), P(W, D, -T), P(W, 0, -T)], '#b9af9a', EDGE);
      poly([P(0, 0), P(W, 0), P(W, D), P(0, D)], 'url(#gnd)', EDGE);
      poly([P(0, 0), P(W, 0), P(W, D), P(0, D)], 'url(#speck)');
      const roadQ = (a, b, w, fill, z = .005, a2 = {}) => {
        const [x1, y1] = a, [x2, y2] = b, h = w / 2;
        const q = x1 === x2 ? [[x1 - h, y1], [x1 + h, y1], [x2 + h, y2], [x2 - h, y2]] : [[x1, y1 - h], [x2, y2 - h], [x2, y2 + h], [x1, y1 + h]];
        poly(q.map(([x, y]) => P(x, y, z)), fill, a2);
      };
      const roads = [[[3.8, .3], [3.8, 8.7]], [[.3, 2.8], [11.7, 2.8]], [[7.2, 2.8], [7.2, 5.9]], [[.3, 5.9], [11.7, 5.9]]];
      roads.forEach(([a, b]) => roadQ(a, b, .86, '#d9d3c4'));               /* pavements */
      roads.forEach(([a, b]) => roadQ(a, b, .56, '#8a8f95', .01));          /* asphalt */
      roads.forEach(([a, b]) => {                                            /* centre dashes */
        const [x1, y1] = a, [x2, y2] = b, n = Math.floor(Math.hypot(x2 - x1, y2 - y1) / .5);
        for (let i = 1; i < n; i += 2) {
          const t1 = i / n, t2 = Math.min(1, (i + 1) / n), ax = x1 + (x2 - x1) * t1, ay = y1 + (y2 - y1) * t1, bx = x1 + (x2 - x1) * t2, by = y1 + (y2 - y1) * t2;
          ln([P(ax, ay, .012), P(bx, by, .012)], { stroke: '#f3efe3', 'stroke-width': 1.3, 'stroke-opacity': .85 });
        }
      });
      for (let i = 0; i < 5; i++) { const o = 3.1 + i * .12; poly([P(o, 2.6, .012), P(o + .07, 2.6, .012), P(o + .07, 3.0, .012), P(o, 3.0, .012)], '#f3efe3', { 'fill-opacity': .8 }); }
      /* lawns */
      [[[.3, .2], [1.2, 2.3]], [[.3, 6.2], [.9, 8.6]], [[10.8, 6.2], [11.7, 8.6]]].forEach(([a, b]) => poly([P(a[0], a[1], .004), P(b[0], a[1], .004), P(b[0], b[1], .004), P(a[0], b[1], .004)], '#dfe5cf'));
      /* parking bays */
      for (let i = 0; i < 6; i++) ln([P(8.4 + i * .5, 7.55, .012), P(8.4 + i * .5, 8.3, .012)], { stroke: '#f3efe3', 'stroke-width': 1.2, 'stroke-opacity': .9 });
    }

    /* shadows, then everything else in depth order */
    const B = [
      { n: 'Owner’s desk', x: 1.4, y: .7, w: 1.6, d: 1.6, h: 3.0, kind: 'tower' },
      { n: 'Buying desk', x: 7.4, y: .6, w: 1.9, d: 1.7, h: 1.6, kind: 'office', mat: 'sand' },
      { n: 'Suppliers', x: 4.6, y: .5, w: 2.4, d: 2, h: 1.4, kind: 'shed' },
      { n: 'Showroom', x: 10, y: 3.2, w: 1.7, d: 1.7, h: 1.5, kind: 'showroom' },
      { n: 'Shop floor', x: 4.2, y: 3, w: 2.8, d: 2.6, h: 2.2, kind: 'plant' },
      { n: 'Client', x: 9.6, y: 6.1, w: 1.9, d: 1.5, h: 1.2, kind: 'shop' },
      { n: 'Store room', x: .7, y: 3.4, w: 2.6, d: 2.2, h: 1.5, kind: 'shed' },
      { n: 'Dispatch', x: 7.6, y: 3.05, w: 1.7, d: 1.5, h: .95, kind: 'dock' },
      { n: 'Finance office', x: 1.2, y: 6.3, w: 2, d: 1.9, h: 1.9, kind: 'office', mat: 'render' },
      { n: 'Staff and pay', x: 4.1, y: 6.4, w: 1.8, d: 1.6, h: 1.25, kind: 'office', mat: 'sand' },
      { n: 'Bank', x: 6.4, y: 6.3, w: 2, d: 1.8, h: 1.15, kind: 'bank' }
    ];
    B.forEach((b) => {
      const k = Math.min(.9, b.h * .38);
      poly([P(b.x + b.w, b.y + .1, 0), P(b.x + b.w + k, b.y + .1 - k * .15, 0), P(b.x + b.w + k, b.y + b.d - k * .15, 0), P(b.x + b.w, b.y + b.d, 0)], '#1a1a1a', { 'fill-opacity': .13, filter: 'url(#soft)' });
      poly([P(b.x + .1, b.y + b.d, 0), P(b.x + b.w, b.y + b.d, 0), P(b.x + b.w + k, b.y + b.d - k * .15, 0), P(b.x + .1 + k, b.y + b.d - k * .15, 0)], '#1a1a1a', { 'fill-opacity': .07, filter: 'url(#soft)' });
    });

    const drawers = {
      tower(b) {
        const { x, y, w, d, h } = b, x2 = x + w, y2 = y + d;
        box(x - .06, y - .06, w + .12, d + .12, .22, M.conc);
        poly([P(x, y2, .22), P(x2, y2, .22), P(x2, y2, h), P(x, y2, h)], 'url(#gl)', EDGE);
        poly([P(x2, y, .22), P(x2, y2, .22), P(x2, y2, h), P(x2, y, h)], 'url(#gr)', EDGE);
        poly([P(x, y, h), P(x2, y, h), P(x2, y2, h), P(x, y2, h)], M.render[0], EDGE);
        for (let u = x + .2; u < x2; u += .2) ln([P(u, y2, .22), P(u, y2, h)], { stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': .7 });
        for (let v = y + .2; v < y2; v += .2) ln([P(x2, v, .22), P(x2, v, h)], { stroke: '#fff', 'stroke-opacity': .4, 'stroke-width': .7 });
        for (let z = .5; z < h; z += .3) { ln([P(x, y2, z), P(x2, y2, z)], { stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': .7 }); ln([P(x2, y, z), P(x2, y2, z)], { stroke: '#fff', 'stroke-opacity': .45, 'stroke-width': .7 }); }
        for (let i = 0; i < 12; i++) { const u = x + .2 * Math.floor(rnd() * (w / .2)), z = .52 + .3 * Math.floor(rnd() * ((h - .6) / .3)); qL(b, u, u + .2, z, z + .3, 'url(#gw)', { class: 'lit', 'fill-opacity': .85 }); }
        for (let i = 0; i < 9; i++) { const v = y + .2 * Math.floor(rnd() * (d / .2)), z = .52 + .3 * Math.floor(rnd() * ((h - .6) / .3)); qR(b, v, v + .2, z, z + .3, 'url(#gw)', { class: 'lit', 'fill-opacity': .8 }); }
        box(x + .35, y + .35, .55, .55, .32, M.steel, h); ac(x + .95, y + .3, h); ac(x + .3, y + .98, h);
        const [mx, my] = P(x + w * .55, y + d * .55, h);
        el('line', { x1: f1(mx), y1: f1(my), x2: f1(mx), y2: f1(my - 40), stroke: '#4a4f55', 'stroke-width': 1.6 });
        const bl = el('circle', { cx: f1(mx), cy: f1(my - 41), r: 2.6, fill: '#e5484d' }); el('animate', { attributeName: 'opacity', values: '1;.2;1', dur: '2s', repeatCount: 'indefinite' }, bl);
        box(x + .5, y2 - .02, .6, .3, .06, M.accent, .5, { l: M.accent[1] });
        door(b, x + .55, .5, .22, '#26292d', .55);
      },
      office(b) {
        const m = M[b.mat || 'render'];
        box(b.x, b.y, b.w, b.d, b.h, m); roofTop(b);
        windows(b, .52, b.h - .1, .26, .24, .2, .26);
        box(b.x + .25, b.y + b.d - .02, .62, .28, .05, M.dark, .48, { t: '#555a60' });
        box(b.x, b.y + b.d - .01, b.w, .08, .08, m, .0, { t: '#fff' });
        door(b, b.x + .35, .45, .38, '#2a2d31', .8);
        qL(b, b.x + .35, b.x + .8, 0, .38, 'url(#gl)', { 'fill-opacity': .8 });
        ac(b.x + b.w - .6, b.y + .3, b.h); ac(b.x + .3, b.y + .35, b.h);
        if (b.n === 'Purchasing') cyl(b.x + b.w * .65, b.y + .55, .22, .4, M.steel, b.h);
        if (b.n === 'Accounts') solar(b, b.x + .6, b.y + .5, 3, 3);
      },
      showroom(b) {
        box(b.x, b.y, b.w, b.d, b.h, M.render); roofTop(b);
        qL(b, b.x + .1, b.x + b.w - .1, .06, .72, 'url(#gl)', { ...PANE });
        for (let u = b.x + .4; u < b.x + b.w - .2; u += .4) ln([P(u, b.y + b.d, .06), P(u, b.y + b.d, .72)], { stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': .8 });
        for (let i = 0; i < 3; i++) qL(b, b.x + .22 + i * .5, b.x + .62 + i * .5, .1, .26, 'url(#gw)', { class: 'lit', 'fill-opacity': .8 });
        qL(b, b.x + .1, b.x + b.w - .1, .82, 1.06, M.accent[1], EDGE);
        windows(b, 1.14, b.h - .06, .26, .14, .2, .2);
        qR(b, b.y + .2, b.y + b.d - .2, .35, 1.1, 'url(#gr)', PANE);
        ac(b.x + .3, b.y + .3, b.h);
      },
      shop(b) {
        box(b.x, b.y, b.w, b.d, b.h, M.terra); roofTop(b, .08, '#d8d3c8');
        qL(b, b.x + .2, b.x + .85, .08, .78, 'url(#gl)', PANE); qL(b, b.x + 1.0, b.x + 1.4, 0, .82, '#26292d', { 'fill-opacity': .75 });
        awning(b, b.x + .1, b.x + b.w - .1, .98, 8, '#5a5bea', '#ffffff', .26);
        qL(b, b.x + .1, b.x + b.w - .1, 1.02, 1.14, M.render[0], EDGE);
        qR(b, b.y + .25, b.y + .75, .3, .85, 'url(#gr)', PANE);
        ac(b.x + b.w - .55, b.y + .25, b.h);
      },
      shed(b) {
        const { x, y, w, d, h } = b;
        box(x, y, w, d, h, M.conc); ribs(b, h);
        poly([P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)], '#dcdbd7', EDGE);
        for (let u = x + .3; u < x + w - .3; u += .55) poly([P(u, y + .3, h + .005), P(u + .32, y + .3, h + .005), P(u + .32, y + d - .3, h + .005), P(u, y + d - .3, h + .005)], '#b4d0de', { ...EDGE, 'stroke-opacity': .18 });
        const n = Math.floor((w - .3) / .75);
        for (let i = 0; i < n; i++) roller(b, x + .25 + i * .75, .5, .62);
        qL(b, x, x + w, h - .12, h, M.steel[1], EDGE);
        if (b.n === 'Warehouse') { cyl(x + w - .3, y + .45, .24, .5, M.steel, h); }
        if (b.n === 'Supplier') { solar({ h }, x + .5, y + .4, 5, 4); }
      },
      dock(b) {
        const { x, y, w, d, h } = b;
        box(x, y, w, d, h, M.conc); ribs(b, h); roofTop(b, .06, '#dcdbd7');
        for (let i = 0; i < 2; i++) roller(b, x + .2 + i * .8, .6, .62);
        box(x + .1, y + d - .02, w - .2, .4, .04, M.dark, 0, { t: '#5a5f66' });
        qL(b, x, x + w, h - .1, h, M.accent[1], EDGE);
      },
      plant(b) {
        const { x, y, w, d, h } = b, x2 = x + w, y2 = y + d;
        box(x, y, w, d, h, M.render);
        qL(b, x + .2, x + w - .2, .1, .62, '#9aa0a6', { 'fill-opacity': .5 });
        for (let i = 0; i < 3; i++) roller(b, x + .35 + i * .8, .55, .52);
        windows(b, .85, h - .5, .34, .16, .22, .22);
        box(x + .35, y + .45, w - .9, d - .9, .34, M.render, h);
        qL({ y: y + .45, d: d - .9 }, x + .5, x + w - .65, h + .06, h + .28, 'url(#gl)', PANE);
        qR({ x: x + w - .55, w: 0 }, y + .6, y + d - .6, h + .06, h + .28, 'url(#gr)', PANE);
        ac(x + w - .6, y2 - .55, h); ac(x + w - 1.0, y2 - .55, h);
        cyl(x2 + .22, y + .9, .26, 1.7, M.conc, 0); cyl(x2 + .22, y + .9, .26, .02, M.steel, 1.7);
        cyl(x + .5, y + .45, .17, 1.1, M.terra, h); cyl(x + 1.0, y + .45, .17, .9, M.terra, h);
        [[x + .5, y + .45, 2.5], [x + 1.0, y + .45, 2.3]].forEach(([sx, sy, z], i) => {
          const [cx, cy] = P(sx, sy, z + .05);
          for (let k = 0; k < 2; k++) { const c = el('circle', { cx: f1(cx), cy: f1(cy), r: 6, fill: '#fff', 'fill-opacity': .0, class: 'puff' }, world); el('animate', { attributeName: 'cy', values: `${f1(cy)};${f1(cy - 44)}`, dur: '4.4s', begin: `${i * 1.3 + k * 2.2}s`, repeatCount: 'indefinite' }, c); el('animate', { attributeName: 'fill-opacity', values: '0;.7;0', dur: '4.4s', begin: `${i * 1.3 + k * 2.2}s`, repeatCount: 'indefinite' }, c); el('animate', { attributeName: 'r', values: '4;13', dur: '4.4s', begin: `${i * 1.3 + k * 2.2}s`, repeatCount: 'indefinite' }, c); }
        });
      },
      bank(b) {
        const { x, y, w, d, h } = b, x2 = x + w, y2 = y + d;
        box(x - .1, y - .05, w + .2, d + .15, .1, M.sand); box(x - .05, y2 - .05, w + .1, .16, .06, M.sand, .1);
        box(x, y, w, d, h, M.sand, .1); roofTop({ x, y, w, d, h: h + .1 }, .1, '#e8dcc4');
        for (let u = x + .2; u < x2 - .1; u += .36) { qL(b, u, u + .14, .14, h - .02, '#f8f1e1', { stroke: '#1a1a1a', 'stroke-opacity': .18, 'stroke-width': .6 }); }
        poly([P(x, y2, h + .1), P(x2, y2, h + .1), P(x + w / 2, y2, h + .42)], M.sand[0], EDGE);
        poly([P(x2, y, h + .1), P(x2, y2, h + .1), P(x2, y2 - d * .05, h + .22)], M.sand[2], EDGE);
        const [fx, fy] = P(x + w / 2, y + d / 2, h + .1);
        el('line', { x1: f1(fx), y1: f1(fy), x2: f1(fx), y2: f1(fy - 30), stroke: '#4a4f55', 'stroke-width': 1.5 }); el('polygon', { points: `${f1(fx)},${f1(fy - 30)} ${f1(fx + 14)},${f1(fy - 26)} ${f1(fx)},${f1(fy - 22)}`, fill: '#5a5bea' });
      }
    };

    B.forEach((b) => scene.push([b.x + b.w + b.y + b.d, () => drawers[b.kind](b)]));
    /* props, depth by ground position */
    const at = (x, y, d, fn) => scene.push([x + y + d, fn]);
    [[.5, .6], [.9, 1.5], [.5, 2.1], [11.3, .6], [11.4, 2.2], [.5, 7.0], [.6, 8.3], [3.0, 8.7], [5.7, 8.7], [8.9, 8.7], [11.4, 7.6]].forEach(([x, y], i) => at(x, y, 0, () => palm(x, y, .85 + (i % 3) * .1)));
    [[.4, 1.1], [.9, 2.0], [.4, 6.6], [.7, 7.9], [11.1, 7.0], [11.4, 8.4], [3.5, 4.5], [4.05, 5.3], [9.5, 5.3], [9.0, 5.4]].forEach(([x, y]) => at(x, y, 0, () => shrub(x, y, 6 + rnd() * 2)));
    [[3.35, 2.4], [4.25, 3.3], [3.35, 5.45], [7.55, 5.45], [3.35, 8.5], [10.2, 2.45]].forEach(([x, y]) => at(x, y, 0, () => lamp(x, y)));
    [['#e8e5dc', 8.45, 7.6, 'y'], ['#5a5bea', 8.95, 7.6, 'y'], ['#c97a58', 9.45, 7.6, 'y'], ['#5f6570', 10.2, 7.8, 'y']].forEach(([c, x, y, a]) => at(x, y, .3, () => car(x, y, M[c === '#5a5bea' ? 'accent' : c === '#c97a58' ? 'terra' : c === '#5f6570' ? 'steel' : 'white'], a)));
    [[10.0, .7, 0], [10.0, .7, .36], [10.0, 1.15, 0], [10.95, .7, 0], [10.95, 1.15, 0], [10.95, 1.15, .36]].forEach(([x, y, z], i) => at(x, y, .6 + z, () => container(x, y, z, [M.teal, M.terra, M.mustard, M.blue][i % 4])));
    [[.55, 5.7], [.88, 5.7], [1.3, 5.72]].forEach(([x, y], i) => at(x, y, .3, () => pallet(x, y, .2 + i * .06, i % 2 ? M.mustard : M.teal)));
    at(1.9, 5.65, .3, () => forklift(1.9, 5.65));
    [[2.95, 6.65, '#5a5bea'], [3.3, 6.25, '#b7794f'], [5.9, 8.4, '#3f6f78'], [4.6, 8.3, '#7a5ea8'], [8.05, 3.0, '#c9503f'], [9.6, 2.8, '#5a5bea'], [7.35, 6.0, '#3f7f8f'], [2.3, 2.7, '#5a5bea']].forEach(([x, y, c]) => at(x, y, 0, () => person(x, y, c)));
    scene.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());

    /* vehicles that travel the roads while the system is on */
    const silhouette = (b) => [P(b.x, b.y + b.d, 0), P(b.x + b.w, b.y + b.d, 0), P(b.x + b.w, b.y, 0), P(b.x + b.w, b.y, b.h + .5), P(b.x, b.y, b.h + .5), P(b.x, b.y + b.d, b.h + .5)];
    let maskN = 0;
    const road = (a, b, dur, begin, drawFn, front) => {
      const id = 'vm' + (maskN++), mk = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1045, height: 588 }, defs);
      el('rect', { x: 0, y: 0, width: 1045, height: 588, fill: '#fff' }, mk);
      B.filter(front).forEach((fb) => el('polygon', { points: pts(silhouette(fb)), fill: '#000' }, mk));
      const wrap = el('g', { mask: `url(#${id})` }, world);
      const g = el('g', { class: 'veh', opacity: 0 }, wrap); cur = g; drawFn(); cur = world;
      const d = 'M' + P(...a).map(f1).join(' ') + ' L' + P(...b).map(f1).join(' ');
      el('animateMotion', { dur: dur + 's', begin: begin + 's', repeatCount: 'indefinite', path: d }, g);
      el('animate', { attributeName: 'opacity', values: '0;1;1;0', keyTimes: '0;.05;.95;1', dur: dur + 's', begin: begin + 's', repeatCount: 'indefinite' }, g);
    };
    if (!reduce.matches) {
      const trk = (c) => () => { const o = (x, y, z) => P0(x, y, z); const bx = (x, y, w, d, h, m, z0 = 0) => { const x2 = x + w, y2 = y + d, z1 = z0 + h; poly([o(x, y2, z0), o(x2, y2, z0), o(x2, y2, z1), o(x, y2, z1)], m[1], EDGE); poly([o(x2, y, z0), o(x2, y2, z0), o(x2, y2, z1), o(x2, y, z1)], m[2], EDGE); poly([o(x, y, z1), o(x2, y, z1), o(x2, y2, z1), o(x, y2, z1)], m[0], EDGE); }; bx(-.5, -.14, .9, .3, .42, c); bx(.4, -.12, .3, .26, .26, M.white); bx(.55, -.1, .15, .22, .14, M.white, .26); };
      const southOf = (yy) => (bb) => bb.y >= yy - .05;
      const eastOf = (xx) => (bb) => bb.x >= xx - .05;
      road([.4, 2.9, 0], [11.6, 2.9, 0], 20, 0, trk(M.accent), southOf(3));
      road([11.6, 2.7, 0], [.4, 2.7, 0], 24, 6, trk(M.teal), southOf(3));
      road([3.9, .4, 0], [3.9, 8.6, 0], 22, 3, trk(M.mustard), eastOf(4));
      road([.4, 6.0, 0], [11.6, 6.0, 0], 26, 11, trk(M.terra), southOf(6.2));
    }

    /* flow lines run over the model once it is drawn */
    const FLOWS = [
      [[10.4, 5.9], [10.4, 4.9]], [[10.4, 3.2], [10.4, 2.8], [3.8, 2.8]], [[3.8, 2.8], [3.8, 1.6], [3, 1.6]],
      [[8.3, 2.8], [8.3, 2.3]], [[5.8, 2.8], [5.8, 2.5]], [[5.6, 2.8], [5.6, 3]],
      [[3.8, 2.8], [3.8, 7.4]], [[3.8, 4.4], [3.3, 4.4]], [[3.8, 6.8], [4, 6.8]], [[3.8, 7.4], [3.2, 7.4]],
      [[7.2, 2.8], [7.2, 3.6], [7.6, 3.6]], [[3.8, 5.9], [7, 5.9], [7, 6.3]]
    ];
    const flowG = el('g', { class: 'flows' }, svg);
    FLOWS.forEach((f, i) => {
      const d = 'M' + f.map(([x, y]) => P(x, y, .03).map(f1).join(' ')).join(' L');
      el('path', { class: 'flow-glow', d }, flowG);
      el('path', { class: 'flow', d }, flowG);
      if (!reduce.matches) {
        const c = el('circle', { class: 'dot', r: 4 }, flowG);
        el('animateMotion', { dur: (2.2 + (i % 3) * .5) + 's', repeatCount: 'indefinite', path: d, begin: (i * .3) + 's' }, c);
      }
    });
    const [hx, hy] = P(3.8, 2.8, .03);
    el('circle', { class: 'hub-ring', cx: hx, cy: hy, r: 9 }, flowG); el('circle', { class: 'hub', cx: hx, cy: hy, r: 7 }, flowG);

    /* labels sit above each roof; the one whose turn it is lights up */
    const tags = B.map((b) => {
      const top = b.h + (b.kind === 'plant' ? .6 : b.kind === 'tower' ? .5 : b.kind === 'bank' ? .45 : .22);
      const [tx, ty] = P(b.x + b.w / 2, b.y + b.d / 2, top);
      const g = el('g', { class: 'tag' }, svg);
      const r = el('rect', { rx: 12, ry: 12, height: 24 }, g);
      const t = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t.textContent = b.n;
      return { g, r, t, tx, ty: ty - 14, name: b.n };
    });
    const layout = () => {
      tags.forEach(({ g, r, t, tx, ty }) => {
        const w = t.getComputedTextLength() + 22;
        r.setAttribute('width', w); r.setAttribute('x', -w / 2); r.setAttribute('y', -12);
        g.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)})`);
      });
    };
    /* what the same company looks like without one shared system: shown only in that state */
    const bld = (n) => B.find((b) => b.n === n);
    const ARTS = [
      { text: 'Chat: “is the 40 mm pipe in?”', short: 'Is the pipe in?', at: () => { const b = bld('Store room'); return P(b.x + b.w / 2 - .5, b.y + b.d / 2, b.h + 1.9); }, cls: 'art--chat' },
      { text: 'stock_v7_FINAL.xlsx', short: 'stock.xlsx', at: () => { const b = bld('Finance office'); return innerWidth <= 640 ? P(b.x - .2, b.y + b.d / 2 + .5, b.h + .6) : P(b.x + b.w / 2, b.y + b.d / 2, b.h + 1.35); }, cls: 'art--sheet' },
      { text: 'Stock does not match', short: 'Stock mismatch', at: () => { const a = bld('Showroom'), d = bld('Dispatch'); return P((a.x + d.x + d.w) / 2 - .1, a.y + a.d + .35, 1.1); }, cls: 'art--flag' }
    ].map((a) => {
      const g = el('g', { class: 'art ' + a.cls }, svg);
      const r = el('rect', { rx: 8, ry: 8, height: 24 }, g);
      const t = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g); t.textContent = a.text;
      return { ...a, g, r, t };
    });
    const layoutArts = () => ARTS.forEach(({ g, r, t, at, text, short }) => {
      t.textContent = innerWidth <= 640 ? short : text;
      const w = t.getComputedTextLength() + 20, [x, y] = at();
      r.setAttribute('width', w); r.setAttribute('x', -w / 2); r.setAttribute('y', -12);
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 8).toFixed(1)})`);
    });
    const fitView = () => svg.setAttribute('viewBox', innerWidth <= 640 ? '150 0 740 570' : '0 0 1045 588');
    fitView(); addEventListener('resize', fitView);
    layout(); document.fonts?.ready.then(layout); addEventListener('resize', layout);
    layoutArts(); document.fonts?.ready.then(layoutArts); addEventListener('resize', layoutArts);

    /* the owner's dashboard: example figures that move as the order moves */
    const dash = stage.querySelector('[data-dash]');
    const fmt = (n) => n.toLocaleString('en-US');
    const STEPS = [
      { on: 'Client', v: [18, 1240, 67200, 212300] }, { on: 'Showroom', v: [19, 1240, 67200, 212300] },
      { on: 'Shop floor', v: [19, 1220, 67200, 212300] }, { on: 'Store room', v: [19, 1180, 67200, 212300] },
      { on: 'Dispatch', v: [19, 1180, 72000, 212300] }, { on: 'Finance office', v: [19, 1180, 72000, 212300] },
      { on: 'Bank', v: [19, 1180, 72000, 217100] }
    ];
    const show = (i) => {
      const s = STEPS[i % STEPS.length];
      tags.forEach((t) => t.g.classList.toggle('on', stage.dataset.mode === 'with' && t.name === s.on));
      if (dash) dash.querySelectorAll('[data-k]').forEach((d, k) => { d.textContent = stage.dataset.mode === 'with' ? fmt(s.v[k]) : '–'; });
    };
    let step = 0; show(0);
    let paused = false;
    if (!reduce.matches) setInterval(() => { if (!paused) { step += 1; show(step); } }, 1500);
    const pauseBtn = stage.querySelector('[data-pause]');
    if (pauseBtn) pauseBtn.addEventListener('click', () => {
      paused = !paused; pauseBtn.setAttribute('aria-pressed', paused); pauseBtn.textContent = paused ? 'Play motion' : 'Pause motion';
      if (svg.pauseAnimations) paused ? svg.pauseAnimations() : svg.unpauseAnimations();
    });

    /* the switch */
    const modes = [...stage.querySelectorAll('.toggle button')];
    modes.forEach((b) => b.addEventListener('click', () => {
      stage.dataset.mode = b.dataset.mode;
      modes.forEach((x) => x.setAttribute('aria-pressed', x === b));
      show(step);
    }));
  }


  /* ---- Lead forms: post to window.MOLABS.lead when the page provides one ---- */
  document.querySelectorAll('form[data-endpoint]').forEach((f) => {
    const help = f.querySelector('[aria-live]');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [...f.querySelectorAll('input[required]')].find((i) => !i.checkValidity());
      f.querySelectorAll('input[required]').forEach((i) => i.toggleAttribute('aria-invalid', !i.checkValidity()));
      if (bad) {
        help.textContent = bad.type === 'email'
          ? 'That address looks incomplete. Write it as name@example.com.'
          : 'Enter the number of people who would use the system.';
        bad.focus();
        return;
      }
      const endpoint = f.dataset.endpoint || (window.MOLABS && window.MOLABS.lead) || '';
      if (!endpoint) { help.textContent = 'This preview is not connected to a mailbox yet, so nothing was sent.'; return; }
      const btn = f.querySelector('button[type="submit"]');
      const fail = () => { help.textContent = 'That did not go through. Please try again in a minute, or use the Contact page.'; if (btn) btn.disabled = false; };
      const fd = new FormData(f); fd.append('page', location.pathname);
      if (btn) btn.disabled = true;
      help.textContent = 'Sending…';
      fetch(endpoint, { method: 'POST', body: fd })
        .then((r) => { if (!r.ok) { fail(); return; } help.textContent = 'Received. We will reply to ' + (f.elements.email ? f.elements.email.value.trim() : 'you') + '.'; f.reset(); if (btn) btn.disabled = false; })
        .catch(fail);
    });
  });

  /* ---- VAT calculator ---- */
  const vat = document.querySelector('[data-vat]');
  if (vat) {
    const amt = vat.querySelector('#v-amt');
    const f2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const run = () => {
      const rate = parseFloat(vat.querySelector('input[name="v-c"]:checked').value) / 100;
      const mode = vat.querySelector('input[name="v-m"]:checked').value;
      const a = parseFloat(amt.value);
      amt.toggleAttribute('aria-invalid', !(a >= 0));
      if (!(a >= 0)) return;
      const net = mode === 'add' ? a : a / (1 + rate);
      const gross = mode === 'add' ? a * (1 + rate) : a;
      const set = (k, v) => { vat.querySelector(`[data-vat-out="${k}"]`).textContent = f2.format(v); };
      set('net', net); set('vat', gross - net); set('gross', gross);
    };
    vat.addEventListener('input', run);
    vat.addEventListener('submit', (e) => e.preventDefault());
    run();
  }

  /* ---- Readiness quiz ---- */
  const quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    quiz.addEventListener('submit', (e) => {
      e.preventDefault();
      const groups = [...quiz.querySelectorAll('fieldset.q')];
      const answered = groups.map((g) => g.querySelector('input:checked'));
      const missing = answered.findIndex((a) => !a);
      const out = quiz.querySelector('.quiz__out');
      if (missing >= 0) { groups[missing].querySelector('input').focus(); return; }
      const score = answered.reduce((s, a) => s + parseInt(a.value, 10), 0);
      const max = groups.length * 2;
      quiz.querySelector('[data-q-score]').textContent = `${score} out of ${max}`;
      quiz.querySelector('[data-q-text]').textContent = score >= max * 0.7
        ? 'You are well placed. The main work is choosing the modules and setting a date.'
        : score >= max * 0.4
          ? 'You have a good base. Agree who owns the project and clean your item and customer lists first.'
          : 'Start small: put your customers, items and stock in one place, then pick one process to move first.';
      out.hidden = false;
      out.scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
    });
  }

  /* ---- Blog filters ---- */
  const filters = document.querySelector('[data-filters]');
  if (filters) {
    const posts = [...document.querySelectorAll('.post[data-cat]')];
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('[data-f]');
      if (!b) return;
      filters.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      posts.forEach((p) => { p.hidden = b.dataset.f !== 'all' && p.dataset.cat !== b.dataset.f; });
    });
  }
})();
