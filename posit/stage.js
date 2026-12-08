/* Cover + contents animations for the Posit deck. Each runs only while its slide is active. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    navy: '#213d4f', ink: '#17212b', blue: '#447099', vib: '#3276b5', b1: '#a2b8cb', b0: '#d1dbe5', b10: '#ebedf4',
    org: '#ee6331', grn: '#72994e', teal: '#419599', bur: '#9a4665', yel: '#f4c540', gray: '#5e6b78'
  };
  const FF = "'Open Sans','PingFang SC','Microsoft YaHei',sans-serif";
  const MONO = "'Source Code Pro',Consolas,monospace";
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const sg = (t, a, b) => cl((t - a) / (b - a));
  const eo = (x) => 1 - (1 - x) ** 3;
  const eb = (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
  const rn = (i) => ((Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1 + 1) % 1;

  function E(n, a, p) { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function T(p, s, x, y, o) {
    o = o || {};
    const e = E('text', { x, y, fill: o.fill || '#fff', 'font-size': o.size || 20, 'font-weight': o.w || 700, 'text-anchor': o.a || 'middle', 'font-family': o.mono ? MONO : FF }, p);
    if (o.ls) e.setAttribute('letter-spacing', o.ls);
    e.textContent = s;
    return e;
  }
  function O(e, v) { e.setAttribute('opacity', v < 0.002 ? 0 : v > 1 ? 1 : v); }
  function draw(e, p) { const L = e._L || (e._L = e.getTotalLength()); e.style.strokeDasharray = L + ' ' + L; e.style.strokeDashoffset = String(L * (1 - cl(p))); }
  function hexD(cx, cy, r) {
    let d = '';
    for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); d += (k ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); }
    return d + 'Z';
  }
  function popT(e, x, y, p) { e.setAttribute('transform', `translate(${x} ${y}) scale(${0.5 + 0.5 * p})`); O(e, Math.min(1, p * 1.6)); }

  /* runs fn(t) while the svg's slide is active; t restarts on activation */
  function loop(svg, fn) {
    let T0 = 0, paused = true, last = performance.now();
    svg.addEventListener('slide-activate', () => { T0 = 0; last = performance.now(); paused = false; });
    svg.addEventListener('slide-deactivate', () => { paused = true; });
    (function tick(now) {
      if (!paused) T0 += Math.min(0.05, (now - last) / 1000);
      last = now;
      fn(T0);
      requestAnimationFrame(tick);
    })(performance.now());
  }

  /* ---------------- cover: four cycling vignettes on navy ---------------- */
  /* viewBox is 800×900 with meet; backgrounds bleed past it so any panel shape is filled */
  function bleed(svg, fill) { E('rect', { x: -2000, y: -2000, width: 4800, height: 4900, fill }, svg); }

  function cover(svg) {
    bleed(svg, C.navy);
    const pat = E('pattern', { id: 'cv-dots', width: 26, height: 26, patternUnits: 'userSpaceOnUse' }, E('defs', {}, svg));
    E('circle', { cx: 2, cy: 2, r: 1.4, fill: 'rgba(255,255,255,.08)' }, pat);
    bleed(svg, 'url(#cv-dots)');
    const DUR = 6.5;
    const scenes = [];

    /* 1. factor curve */
    (function () {
      const g = E('g', {}, svg);
      T(g, '因子研究', 400, 190, { size: 38, w: 800 });
      T(g, 'FACTOR RESEARCH', 400, 232, { size: 16, mono: true, fill: C.b1, ls: '0.2em', w: 600 });
      for (let i = 0; i < 5; i++) E('path', { d: `M80 ${330 + i * 75}H720`, stroke: 'rgba(255,255,255,.08)', 'stroke-width': 1.5 }, g);
      const lines = [0, 1, 2].map((k) => {
        let d = '', y = 0;
        for (let i = 0; i <= 64; i++) { y += (2.2 - k * 1.4) + (rn(i * 3 + k * 17) - 0.5) * 9; d += (i ? 'L' : 'M') + (80 + i * 10) + ' ' + (520 - y).toFixed(1); }
        return E('path', { d, fill: 'none', stroke: [C.grn, C.b1, C.org][k], 'stroke-width': k ? 2.5 : 4, 'stroke-linejoin': 'round' }, g);
      });
      const tags = [['● 多头组', C.grn, 230], ['● 基准', C.b1, 400], ['● 空头组', C.org, 570]].map(([s, c, x]) => T(g, s, x, 690, { size: 18, fill: c }));
      const num = T(g, 'IC 0.000', 400, 780, { size: 34, mono: true, w: 700 });
      scenes.push((t) => {
        lines.forEach((l, k) => draw(l, eo(sg(t, 0.4 + k * 0.25, 3.6))));
        tags.forEach((e, k) => O(e, eo(sg(t, 3.0 + k * 0.2, 3.6))));
        num.textContent = 'IC ' + (0.052 * eo(sg(t, 0.5, 3.6))).toFixed(3);
      });
      scenes[scenes.length - 1].g = g;
    })();

    /* 2. three products */
    (function () {
      const g = E('g', {}, svg);
      T(g, 'Posit Team', 400, 190, { size: 38, w: 800, mono: true });
      T(g, '一个平台 · 三大产品', 400, 232, { size: 18, fill: C.b1, w: 600 });
      const P = [['Workbench', '研究', C.blue, 282, 420], ['Connect', '发布', C.teal, 518, 420], ['Package Manager', '治理', C.org, 400, 624]].map(([n, r, c, x, y]) => {
        const h = E('g', {}, g);
        E('path', { d: hexD(0, 0, 118), fill: c }, h);
        T(h, r, 0, -6, { size: 40, w: 800 });
        T(h, n, 0, 34, { size: n.length > 10 ? 17 : 21, mono: true, w: 600 });
        return { h, x, y };
      });
      scenes.push((t) => { P.forEach((p, i) => popT(p.h, p.x, p.y, t < 0.3 + i * 0.35 ? 0 : eb(sg(t, 0.3 + i * 0.35, 0.95 + i * 0.35)))); });
      scenes[scenes.length - 1].g = g;
    })();

    /* 3. research -> publish */
    (function () {
      const g = E('g', {}, svg);
      T(g, '研究成果 · 一键投产', 400, 190, { size: 38, w: 800 });
      T(g, 'RESEARCH → PRODUCTION', 400, 232, { size: 16, mono: true, fill: C.b1, ls: '0.2em', w: 600 });
      const src = E('g', {}, g);
      E('path', { d: hexD(400, 370, 84), fill: C.blue }, src);
      T(src, '研究', 400, 364, { size: 30, w: 800 }); T(src, 'Workbench', 400, 396, { size: 17, mono: true, w: 600 });
      const hub = E('g', {}, g);
      E('path', { d: hexD(400, 576, 84), fill: C.teal }, hub);
      T(hub, '发布', 400, 570, { size: 30, w: 800 }); T(hub, 'Connect', 400, 602, { size: 17, mono: true, w: 600 });
      const OX = [170, 400, 630];
      const outs = [['因子日报', OX[0]], ['投研看板', OX[1]], ['模型 API', OX[2]]].map(([s, x]) => {
        const o = E('g', {}, g);
        E('rect', { x: x - 100, y: 746, width: 200, height: 64, rx: 14, fill: '#fff' }, o);
        T(o, s, x, 786, { size: 22, w: 800, fill: C.navy });
        return o;
      });
      const paths = OX.map((x) => E('path', { d: `M400 660C400 704 ${x} 700 ${x} 746`, fill: 'none', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 3 }, g));
      const link = E('path', { d: 'M400 454V492', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 3 }, g);
      const dots = [0, 1, 2, 3, 4, 5].map(() => E('circle', { r: 7, fill: C.yel }, g));
      scenes.push((t) => {
        O(src, eo(sg(t, 0.2, 0.7))); O(hub, eo(sg(t, 0.6, 1.1)));
        draw(link, eo(sg(t, 0.5, 1.1)));
        paths.forEach((p, i) => draw(p, eo(sg(t, 1.1 + i * 0.15, 1.8 + i * 0.15))));
        outs.forEach((o, i) => O(o, eo(sg(t, 1.6 + i * 0.25, 2.1 + i * 0.25))));
        dots.forEach((d, i) => {
          const q = ((t - 1.8) * 0.45 + i / 6) % 1;
          if (t < 1.8) { O(d, 0); return; }
          let x, y;
          if (q < 0.45) { x = 400; y = 454 + (q / 0.45) * 206; } else {
            const p = paths[i % 3], L = p._L || p.getTotalLength(), pt = p.getPointAtLength(L * (q - 0.45) / 0.55);
            x = pt.x; y = pt.y;
          }
          d.setAttribute('cx', x); d.setAttribute('cy', y); O(d, 1);
        });
      });
      scenes[scenes.length - 1].g = g;
    })();

    /* 4. inside the private network */
    (function () {
      const g = E('g', {}, svg);
      T(g, '私有化部署 · 安全可控', 400, 190, { size: 38, w: 800 });
      T(g, 'ON-PREMISES · AIR-GAPPED', 400, 232, { size: 16, mono: true, fill: C.b1, ls: '0.2em', w: 600 });
      const box = E('rect', { x: 90, y: 310, width: 620, height: 380, rx: 26, fill: 'rgba(255,255,255,.05)', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '14 10' }, g);
      const lk = E('g', {}, g);
      E('path', { d: 'M382 304V286A18 18 0 0 1 418 286V304', fill: 'none', stroke: C.yel, 'stroke-width': 6 }, lk);
      E('rect', { x: 370, y: 300, width: 60, height: 46, rx: 8, fill: C.yel }, lk);
      const parts = [];
      for (let i = 0; i < 24; i++) {
        const c = E('circle', { r: 6 + rn(i) * 6, fill: [C.blue, C.teal, C.grn, C.org, C.b1][i % 5] }, g);
        c._x = 130 + rn(i + 1) * 540; c._y = 370 + rn(i + 2) * 280; c._vx = (rn(i + 3) - 0.5) * 200; c._vy = (rn(i + 4) - 0.5) * 200;
        parts.push(c);
      }
      const labels = ['数据不出内网', '代码集中存放', '操作全程留痕'].map((s, i) => T(g, s, 175 + i * 225, 770, { size: 22, w: 800, fill: i === 1 ? '#fff' : C.b0 }));
      scenes.push((t) => {
        draw(box, eo(sg(t, 0.1, 1.4)));
        O(lk, eo(sg(t, 1.0, 1.4)));
        parts.forEach((c) => {
          let x = c._x + c._vx * t, y = c._y + c._vy * t;
          const w = 580 - 30, h = 330 - 30;
          x = 110 + 15 + Math.abs(((x - 125) % (2 * w) + 2 * w) % (2 * w) - w);
          y = 350 + 15 + Math.abs(((y - 365) % (2 * h) + 2 * h) % (2 * h) - h);
          c.setAttribute('cx', x); c.setAttribute('cy', y); O(c, eo(sg(t, 0.8, 1.6)));
        });
        labels.forEach((l, i) => O(l, eo(sg(t, 1.6 + i * 0.3, 2.1 + i * 0.3))));
      });
      scenes[scenes.length - 1].g = g;
    })();

    const dots = scenes.map((_, i) => E('rect', { x: 317 + i * 44, y: 864, width: 34, height: 5, rx: 2.5, fill: 'rgba(255,255,255,.25)' }, svg));
    loop(svg, (t) => {
      const total = DUR * scenes.length, tt = t % total, k = Math.floor(tt / DUR), lt = tt - k * DUR;
      scenes.forEach((fn, i) => {
        const on = i === k;
        const v = on ? Math.min(eo(sg(lt, 0, 0.5)), 1 - eo(sg(lt, DUR - 0.5, DUR))) : 0;
        O(fn.g, v);
        fn.g.style.display = v > 0 ? '' : 'none';
        if (on) fn(lt);
        dots[i].setAttribute('fill', on ? C.yel : 'rgba(255,255,255,.25)');
      });
    });
  }

  /* ---------------- contents: quant workflow ring on light ---------------- */
  function toc(svg) {
    bleed(svg, C.b10);
    const cx = 400, cy = 470, R = 240;
    T(svg, '量化工作流 · 端到端闭环', 400, 120, { size: 30, w: 800, fill: C.navy });
    const ring = E('circle', { cx, cy, r: R, fill: 'none', stroke: C.b0, 'stroke-width': 10 }, svg);
    const arc = E('circle', { cx, cy, r: R, fill: 'none', stroke: C.blue, 'stroke-width': 10, 'stroke-linecap': 'round', transform: `rotate(-90 ${cx} ${cy})` }, svg);
    const core = E('g', {}, svg);
    [[0, -38, C.blue], [-33, 19, C.org], [33, 19, C.grn]].forEach(([x, y, c]) => E('path', { d: hexD(cx + x, cy - 22 + y, 36), fill: c }, core));
    T(core, 'Posit Team', cx, cy + 92, { size: 24, mono: true, fill: C.navy });
    const dot = E('circle', { r: 11, fill: C.yel, stroke: '#fff', 'stroke-width': 3 }, svg);
    const N = [['数据获取', '行情 · 基本面', C.gray], ['研究探索', 'Workbench', C.blue], ['因子开发', '集群并行', C.teal],
      ['回测评审', 'Quarto · Git', C.grn], ['部署上线', 'Connect', C.org], ['监控决策', '投委会 · 风控', C.bur]];
    const nodes = N.map(([a, b, c], i) => {
      const ang = -Math.PI / 2 + i * Math.PI / 3;
      const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
      const g = E('g', {}, svg);
      const bg = E('circle', { cx: x, cy: y, r: 58, fill: '#fff', stroke: c, 'stroke-width': 5 }, g);
      T(g, a, x, y + 2, { size: 19, w: 800, fill: C.navy });
      T(g, b, x, y + 26, { size: 13, w: 600, fill: C.gray });
      return { g, bg, c, x, y };
    });
    T(svg, '绩效归因与监控反馈 → 驱动策略迭代', 400, 830, { size: 19, w: 700, fill: C.gray });
    loop(svg, (t) => {
      const L = 2 * Math.PI * R;
      arc.style.strokeDasharray = L + ' ' + L;
      arc.style.strokeDashoffset = String(L * (1 - eo(sg(t, 0.2, 2.2))));
      O(core, eo(sg(t, 0.3, 0.9)));
      const q = t < 2.6 ? -1 : ((t - 2.6) / 1.1) % 6;
      nodes.forEach((n, i) => {
        const p = t < 0.4 + i * 0.25 ? 0 : eb(sg(t, 0.4 + i * 0.25, 0.9 + i * 0.25));
        n.g.setAttribute('transform', `translate(${n.x} ${n.y}) scale(${0.5 + 0.5 * p}) translate(${-n.x} ${-n.y})`);
        O(n.g, Math.min(1, p * 1.6));
        const on = q >= 0 && Math.floor(q) === i;
        n.bg.setAttribute('fill', on ? n.c : '#fff');
        n.g.querySelectorAll('text').forEach((e, j) => e.setAttribute('fill', on ? '#fff' : j ? C.gray : C.navy));
      });
      if (q < 0) { O(dot, 0); return; }
      const ang = -Math.PI / 2 + q * Math.PI / 3;
      dot.setAttribute('cx', cx + Math.cos(ang) * R); dot.setAttribute('cy', cy + Math.sin(ang) * R); O(dot, 1);
    });
  }

  function boot() {
    const a = document.querySelector('svg[data-stage="cover"]');
    const b = document.querySelector('svg[data-stage="toc"]');
    if (a) cover(a);
    if (b) toc(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
