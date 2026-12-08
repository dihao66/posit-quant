/* Calm scheme graphics: fixed positions, fade and stroke-draw only. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    bg: '#071525', deep: '#12304f', teal: '#2ec4b6', blue: '#3b82f6',
    green: '#3dbe6e', orange: '#f08a4b', red: '#e85d4c', pap: '#f4f7fb', dim: '#8aa0b5'
  };
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const sg = (t, a, b) => cl((t - a) / (b - a));
  const eo = (x) => 1 - (1 - x) ** 3;

  function E(n, a, p) {
    const e = document.createElementNS(NS, n);
    for (const k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function O(e, v) { e.setAttribute('opacity', v); }
  function TR(e, p) {
    const L = e._L || (e._L = e.getTotalLength ? e.getTotalLength() : 0);
    if (!L) return;
    e.style.strokeDasharray = L + ' ' + L;
    e.style.strokeDashoffset = String(L * (1 - p));
  }
  function txt(parent, str, x, y, size, fill, anchor) {
    const e = E('text', {
      x: x, y: y, fill: fill || C.pap, 'font-size': size,
      'text-anchor': anchor || 'middle',
      'font-family': "'Microsoft YaHei','Noto Sans SC',sans-serif",
      'font-weight': 700
    }, parent);
    e.textContent = str;
    return e;
  }

  function backdrop(svg) {
    E('rect', { width: 1280, height: 720, fill: C.bg }, svg);
    E('circle', { cx: 860, cy: 300, r: 280, fill: C.deep, opacity: 0.55 }, svg);
  }

  function spark(g) {
    let d = '';
    const ys = [80, 40, 90, 30, 70, 10, 55, -10, 35, -30, 20, -50];
    ys.forEach((y, i) => {
      const x = 160 + i * 80;
      d += (i ? 'L' : 'M') + x + ' ' + (360 - y);
    });
    const axis = E('path', { d: 'M120 470H1160', fill: 'none', stroke: C.dim, 'stroke-width': 2 }, g);
    const line = E('path', { d: d, fill: 'none', stroke: C.teal, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
    txt(g, '研究到投产', 640, 560, 28, C.pap);
    return function (t) {
      TR(axis, eo(sg(t, 0.2, 1.1)));
      TR(line, eo(sg(t, 0.5, 4.6)));
    };
  }

  function pains(g) {
    const items = [
      ['环境', C.blue], ['算力', C.teal], ['交付', C.green], ['复现', C.orange], ['合规', C.red]
    ];
    const cards = items.map((it, i) => {
      const x = 140 + i * 210;
      const c = E('g', {}, g);
      E('rect', { x: x, y: 250, width: 180, height: 160, rx: 18, fill: it[1] }, c);
      txt(c, it[0], x + 90, 342, 32, '#071525');
      return c;
    });
    txt(g, '五重压力', 640, 180, 28, C.pap);
    return function (t) {
      cards.forEach((c, i) => O(c, eo(sg(t, 0.3 + i * 0.7, 1.1 + i * 0.7))));
    };
  }

  function products(g) {
    const items = [
      ['Workbench', '研究', C.blue],
      ['Connect', '发布', C.teal],
      ['Package Manager', '治理', C.orange]
    ];
    const cards = items.map((it, i) => {
      const x = 150 + i * 360;
      const c = E('g', {}, g);
      E('rect', { x: x, y: 210, width: 300, height: 280, rx: 18, fill: it[2] }, c);
      txt(c, it[1], x + 150, 320, 28, '#071525');
      txt(c, it[0], x + 150, 390, 26, '#071525');
      return c;
    });
    return function (t) {
      cards.forEach((c, i) => O(c, eo(sg(t, 0.25 + i * 0.55, 1.05 + i * 0.55))));
    };
  }

  function steps(g) {
    const names = ['数据', '研究', '因子', '回测', '上线', '决策'];
    const line = E('path', { d: 'M160 360H1120', fill: 'none', stroke: C.teal, 'stroke-width': 4 }, g);
    const nodes = names.map((name, i) => {
      const x = 160 + i * 192;
      const n = E('g', {}, g);
      E('circle', { cx: x, cy: 360, r: 34, fill: C.deep, stroke: C.teal, 'stroke-width': 4 }, n);
      txt(n, name, x, 368, 18, C.pap);
      return n;
    });
    return function (t) {
      TR(line, eo(sg(t, 0.2, 2.4)));
      nodes.forEach((n, i) => O(n, eo(sg(t, 0.4 + i * 0.55, 1.1 + i * 0.55))));
    };
  }

  function play(svg, scenes, dur) {
    backdrop(svg);
    const built = scenes.map((fn) => {
      const g = E('g', {}, svg);
      return { g: g, step: fn(g) };
    });
    const total = dur * scenes.length;
    let T = 0, paused = true, last = performance.now();
    function render() {
      const i = Math.min(scenes.length - 1, Math.max(0, Math.floor(T / dur)));
      const t = T - i * dur;
      built.forEach((s, j) => {
        let o = 0;
        if (j === i) o = Math.min(eo(sg(t, 0, 0.45)), 1 - eo(sg(t, dur - 0.45, dur)));
        O(s.g, o);
      });
      built[i].step(t);
    }
    function frame(now) {
      if (!paused) T = (T + Math.min(0.05, (now - last) / 1000)) % total;
      last = now;
      render();
      requestAnimationFrame(frame);
    }
    svg.addEventListener('slide-deactivate', () => { paused = true; });
    svg.addEventListener('slide-activate', () => { T = 0; last = performance.now(); paused = false; });
    svg.addEventListener('click', () => { paused = !paused; });
    requestAnimationFrame(frame);
  }

  function toc(svg) {
    backdrop(svg);
    const names = ['产品', '值得', '优势', '落地'];
    const cols = [C.blue, C.teal, C.green, C.orange];
    const ring = E('circle', { cx: 640, cy: 360, r: 210, fill: 'none', stroke: C.teal, 'stroke-width': 4 }, svg);
    const nodes = names.map((name, i) => {
      const ang = -Math.PI / 2 + i * (Math.PI / 2);
      const x = 640 + Math.cos(ang) * 210;
      const y = 360 + Math.sin(ang) * 210;
      const n = E('g', {}, svg);
      E('circle', { cx: x, cy: y, r: 54, fill: cols[i] }, n);
      txt(n, name, x, y + 8, 22, '#071525');
      return n;
    });
    let T = 0, paused = true, last = performance.now();
    function render() {
      const len = 2 * Math.PI * 210;
      ring.style.strokeDasharray = len;
      ring.style.strokeDashoffset = String(len * (1 - eo(sg(T, 0.2, 1.8))));
      nodes.forEach((n, i) => O(n, eo(sg(T, 0.4 + i * 0.35, 1.1 + i * 0.35))));
    }
    function frame(now) {
      if (!paused) T = Math.min(6, T + Math.min(0.05, (now - last) / 1000));
      last = now;
      render();
      requestAnimationFrame(frame);
    }
    svg.addEventListener('slide-deactivate', () => { paused = true; });
    svg.addEventListener('slide-activate', () => { T = 0; paused = false; last = performance.now(); });
    svg.addEventListener('click', () => { paused = !paused; });
    requestAnimationFrame(frame);
  }

  function boot() {
    const cover = document.querySelector('svg[data-stage="cover"]');
    const dir = document.querySelector('svg[data-stage="toc"]');
    if (cover) play(cover, [spark, pains, products, steps], 6);
    if (dir) toc(dir);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
