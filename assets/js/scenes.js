/* Kernelography — animated scene engine.
   Each lesson names a scene type; the engine draws the mechanism with the four
   short labels the lesson supplies and walks through them. */
(function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg';
function mk(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function txt(svg, x, y, s, cls, size) {
  var t = mk('text', { x: x, y: y, class: cls || 'tick', 'font-size': size || 10.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, svg);
  t.textContent = s; return t;
}
function shorten(s, n) {
  s = String(s || '');
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

var LAYOUTS = {
  flow: function (svg, L) {
    var nodes = [], W = 520, y = 150, w = 104, h = 52, gap = (W - 40 - 4 * w) / 3;
    for (var i = 0; i < 4; i++) {
      var x = 20 + i * (w + gap);
      if (i > 0) mk('path', { class: 'lnk', d: 'M' + (x - gap + 2) + ' ' + y + 'H' + (x - 2), 'marker-end': '' }, svg);
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x, y: y - h / 2, width: w, height: h, rx: 8 }, g);
      var t = mk('text', { x: x + w / 2, y: y, class: 't', 'font-size': 10.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 16);
      nodes.push(g);
    }
    return { nodes: nodes, pulseAt: function (i) { return { x: 20 + i * (w + gap) + w / 2, y: y - h / 2 - 8 }; } };
  },
  pipeline: function (svg, L) {
    var nodes = [], lanes = [];
    for (var i = 0; i < 4; i++) {
      var y = 46 + i * 58;
      var lane = mk('rect', { class: 'lane', x: 96, y: y - 20, width: 400, height: 40, rx: 6 }, svg);
      txt(svg, 48, y, shorten(L[i], 12), 'tick');
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: 100, y: y - 16, width: 120, height: 32, rx: 5 }, g);
      var t = mk('text', { x: 160, y: y, class: 't', 'font-size': 10, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = 'stage ' + (i + 1);
      nodes.push(g); lanes.push({ y: y, lane: lane });
    }
    return {
      nodes: nodes,
      pulseAt: function (i) { return { x: 160 + 120 * (i + 1) * 0.6, y: lanes[i].y }; },
      tick: function (i, phase) { var n = nodes[i]; n.setAttribute('transform', 'translate(' + (phase * 90) + ',0)'); }
    };
  },
  cache: function (svg, L) {
    var nodes = [], cells = [];
    for (var i = 0; i < 4; i++) {
      for (var j = 0; j < 4; j++) {
        var x = 112 + j * 78, y = 70 + i * 46;
        var c = mk('rect', { class: 'grid-cell', x: x, y: y, width: 66, height: 34, rx: 4 }, svg);
        cells.push(c);
      }
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: 10, y: 74 + i * 46, width: 94, height: 26, rx: 5 }, g);
      var t = mk('text', { x: 57, y: 87 + i * 46, class: 't', 'font-size': 9.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 15);
      nodes.push(g);
    }
    return {
      nodes: nodes,
      pulseAt: function (i) { return { x: 112 + 3 * 78 + 33, y: 70 + i * 46 + 17 }; },
      tick: function (i) { cells.forEach(function (c, k) { c.classList.toggle('on', Math.floor(k / 4) === i && k % 4 === 0); }); }
    };
  },
  layers: function (svg, L) {
    var nodes = [];
    for (var i = 0; i < 4; i++) {
      var y = 240 - i * 52, w = 380 - i * 18, x = (520 - w) / 2;
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x, y: y - 20, width: w, height: 40, rx: 7 }, g);
      var t = mk('text', { x: 260, y: y, class: 't', 'font-size': 10.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 30);
      nodes.push(g);
    }
    return { nodes: nodes, pulseAt: function (i) { return { x: 40, y: 240 - i * 52 }; } };
  },
  timeline: function (svg, L) {
    var nodes = [];
    mk('line', { class: 'axis', x1: 40, y1: 200, x2: 480, y2: 200, 'stroke-width': 1 }, svg);
    for (var i = 0; i < 4; i++) {
      var x = 90 + i * 100;
      mk('line', { class: 'axis', x1: x, y1: 194, x2: x, y2: 206, 'stroke-width': 1 }, svg);
      txt(svg, x, 220, 't' + i, 'tick');
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x - 44, y: 96, width: 88, height: 54, rx: 6 }, g);
      var t = mk('text', { x: x, y: 123, class: 't', 'font-size': 9.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 18);
      mk('line', { class: 'lnk', x1: x, y1: 150, x2: x, y2: 196 }, svg);
      nodes.push(g);
    }
    var head = mk('line', { class: 'lnk on', x1: 90, y1: 70, x2: 90, y2: 210, 'stroke-width': 2 }, svg);
    return { nodes: nodes, pulseAt: function (i) { return { x: 90 + i * 100, y: 76 }; }, tick: function (i) { head.setAttribute('x1', 90 + i * 100); head.setAttribute('x2', 90 + i * 100); } };
  },
  tree: function (svg, L) {
    var nodes = [];
    var root = mk('g', { class: 'nd' }, svg);
    mk('rect', { x: 210, y: 34, width: 100, height: 40, rx: 7 }, root);
    var rt = mk('text', { x: 260, y: 54, class: 't', 'font-size': 10.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, root);
    rt.textContent = L.rootLabel || 'root';
    for (var i = 0; i < 4; i++) {
      var x = 44 + i * 122;
      mk('path', { class: 'lnk', d: 'M260 74 V110 H' + (x + 54) + ' V130' }, svg);
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x, y: 130, width: 108, height: 46, rx: 7 }, g);
      var t = mk('text', { x: x + 54, y: 153, class: 't', 'font-size': 9, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 18);
      nodes.push(g);
    }
    return { nodes: nodes, pulseAt: function (i) { return { x: 56 + i * 122 + 48, y: 120 }; } };
  },
  queue: function (svg, L) {
    var nodes = [];
    mk('rect', { class: 'lane', x: 30, y: 96, width: 460, height: 78, rx: 10 }, svg);
    for (var i = 0; i < 4; i++) {
      var x = 46 + i * 110;
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x, y: 112, width: 92, height: 46, rx: 6 }, g);
      var t = mk('text', { x: x + 46, y: 135, class: 't', 'font-size': 9.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 13);
      nodes.push(g);
    }
    txt(svg, 30, 196, 'head', 'tick'); txt(svg, 476, 196, 'tail', 'tick');
    var win = mk('rect', { x: 42, y: 106, width: 100, height: 58, rx: 8, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 1.6 }, svg);
    return { nodes: nodes, pulseAt: function (i) { return { x: 46 + i * 110 + 46, y: 96 }; }, tick: function (i) { win.setAttribute('x', 42 + i * 110); } };
  },
  bus: function (svg, L) {
    var nodes = [];
    mk('rect', { x: 30, y: 150, width: 460, height: 22, rx: 4, class: 'lane' }, svg);
    txt(svg, 260, 161, 'system bus', 'tick');
    for (var i = 0; i < 4; i++) {
      var x = 46 + i * 114;
      mk('line', { class: 'lnk', x1: x + 40, y1: 112, x2: x + 40, y2: 150 }, svg);
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x, y: 62, width: 84, height: 48, rx: 6 }, g);
      var t = mk('text', { x: x + 42, y: 86, class: 't', 'font-size': 9.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 12);
      nodes.push(g);
    }
    return { nodes: nodes, pulseAt: function (i) { return { x: 46 + i * 114 + 40, y: 161 }; } };
  },
  mem: function (svg, L) {
    var nodes = [];
    for (var i = 0; i < 4; i++) {
      var y = 44 + i * 56;
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: 60, y: y, width: 300, height: 44, rx: 5 }, g);
      var t = mk('text', { x: 210, y: y + 22, class: 't', 'font-size': 10, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 30);
      txt(svg, 40, y + 22, '0x' + (i * 4).toString(16).toUpperCase() + '000', 'tick');
      nodes.push(g);
    }
    var br = mk('rect', { x: 372, y: 44, width: 110, height: 220, rx: 6, fill: 'none', stroke: 'var(--line)', 'stroke-dasharray': '4 4' }, svg);
    txt(svg, 427, 154, 'physical', 'tick');
    return { nodes: nodes, pulseAt: function (i) { return { x: 400, y: 44 + i * 56 + 22 }; }, tick: function (i) { br.setAttribute('y', 44 + i * 56); br.setAttribute('height', 44); } };
  },
  stack: function (svg, L) {
    var nodes = [];
    for (var i = 0; i < 4; i++) {
      var y = 210 - i * 50;
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: 90, y: y, width: 340, height: 40, rx: 4 }, g);
      var t = mk('text', { x: 260, y: y + 20, class: 't', 'font-size': 10, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 32);
      nodes.push(g);
    }
    var sp = mk('text', { x: 446, y: 210, class: 'tick', 'font-size': 10, 'text-anchor': 'middle' }, svg);
    sp.textContent = 'SP';
    return { nodes: nodes, pulseAt: function (i) { return { x: 60, y: 210 - i * 50 + 20 }; }, tick: function (i) { sp.setAttribute('y', 230 - i * 50); } };
  },
  ring: function (svg, L) {
    var nodes = [];
    var cx = 260, cy = 155, r = 92;
    for (var i = 0; i < 4; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 2;
      var x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      var g = mk('g', { class: 'nd' }, svg);
      mk('circle', { cx: x, cy: y, r: 42 }, g);
      var t = mk('text', { x: x, y: y, class: 't', 'font-size': 9, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 11);
      nodes.push({ g: g, x: x, y: y });
    }
    mk('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: 'var(--line)', 'stroke-dasharray': '3 4' }, svg);
    return { nodes: nodes.map(function (n) { return n.g; }), pulseAt: function (i) { return { x: nodes[i].x, y: nodes[i].y - 50 }; } };
  },
  matrix: function (svg, L) {
    var nodes = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + (i % 2) * 240, y = 60 + Math.floor(i / 2) * 96;
      var g = mk('g', { class: 'nd' }, svg);
      mk('rect', { x: x, y: y, width: 200, height: 66, rx: 7 }, g);
      var t = mk('text', { x: x + 100, y: y + 33, class: 't', 'font-size': 10, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
      t.textContent = shorten(L[i], 24);
      nodes.push(g);
    }
    mk('path', { class: 'lnk', d: 'M240 93 H280 V156 H240' }, svg);
    mk('path', { class: 'lnk', d: 'M240 189 H280 V252 H240' }, svg);
    return { nodes: nodes, pulseAt: function (i) { return { x: 40 + (i % 2) * 240 + 100, y: 60 + Math.floor(i / 2) * 96 - 10 }; } };
  }
};

window.KS.scenes = {
  mount: function (root, lesson, opts) {
    opts = opts || {};
    if (!root) return { toggle: function () {}, replay: function () {}, playing: function () { return false; }, setStep: function () {} };
    var L = ((opts.lang === 'ar' ? (lesson.la || lesson.l) : lesson.l) || []).slice(0, 4);
    L.rootLabel = opts.lang === 'ar' ? 'الجذر' : 'root';
    while (L.length < 4) L.push('step ' + (L.length + 1));
    var svg = mk('svg', { viewBox: '0 0 520 290', class: 'scene-svg', role: 'img', 'aria-label': 'Animated diagram' });
    root.innerHTML = ''; root.appendChild(svg);
    var layout = (LAYOUTS[lesson.sc] || LAYOUTS.flow)(svg, L);
    var pulse = mk('circle', { class: 'pulse', r: 5, cx: 0, cy: 0 }, svg);
    pulse.style.transition = 'cx 500ms ease, cy 500ms ease';
    var step = 0, timer = null, playing = true;

    function paint(i) {
      step = i;
      layout.nodes.forEach(function (n, k) { n.classList.toggle('on', k === i); });
      if (layout.tick) layout.tick(i, 0);
      var p = layout.pulseAt(i);
      pulse.setAttribute('cx', p.x); pulse.setAttribute('cy', p.y);
      if (opts.onStep) opts.onStep(i);
    }
    function next() {
      if (!playing) return;
      if (step >= 3) { paint(3); playing = false; if (opts.onEnd) opts.onEnd(); return; }
      paint(step + 1);
    }
    function start() { clearInterval(timer); timer = setInterval(next, 2400); }
    paint(0); start();

    return {
      toggle: function () { playing = !playing; if (playing) { if (step >= 3) paint(0); start(); } else clearInterval(timer); },
      replay: function () { playing = true; paint(0); start(); },
      playing: function () { return playing; },
      setStep: function (i) { playing = false; clearInterval(timer); paint(i); }
    };
  }
};

window.KS.hero = {
  mount: function (ui, lang) {
    var slides = [
      { type: 'pipeline', lab: 'pipeline',
        labels: { en: ['fetch', 'decode', 'execute', 'write back'], ar: ['جلب', 'فك', 'تنفيذ', 'كتابة'] },
        cap: { en: 'Five stages, one instruction in flight per stage: the CPU overlaps work instead of finishing one instruction before starting the next.', ar: 'خمس مراحل، وتعليمة واحدة في كل مرحلة: يعالج المعالج عدة تعليمات في الوقت نفسه بدل إتمام واحدة قبل بدء التالية.' },
        name: { en: 'Pipeline', ar: 'خط الأنابيب' } },
      { type: 'cache', lab: 'cache',
        labels: { en: ['L1 hit', 'L2 hit', 'L3 hit', 'DRAM'], ar: ['إصابة L1', 'إصابة L2', 'إصابة L3', 'DRAM'] },
        cap: { en: 'A miss in one level becomes a request to the next. Latency grows by an order of magnitude at each step down.', ar: 'الفقدان في مستوى يصبح طلبًا للمستوى التالي، والكمون يزداد بمرتبة قدر عند كل خطوة لأسفل.' },
        name: { en: 'Cache hierarchy', ar: 'هرمية الذاكرة المخبئية' } },
      { type: 'flow', lab: 'tlb',
        labels: { en: ['virtual address', 'TLB lookup', 'page walk', 'physical address'], ar: ['عنوان افتراضي', 'بحث TLB', 'مشي الجدول', 'عنوان فعلي'] },
        cap: { en: 'Every load and store is translated first. The TLB caches that translation so most accesses never touch the page table.', ar: 'كل تحميل وتخزين يُترجم أولًا، ويخزّن TLB هذه الترجمة حتى لا تلمس معظم الوصولات جدول الصفحات.' },
        name: { en: 'Address translation', ar: 'ترجمة العناوين' } },
      { type: 'bus', lab: 'mesi',
        labels: { en: ['core 0', 'core 1', 'bus', 'memory'], ar: ['نواة 0', 'نواة 1', 'الناقل', 'الذاكرة'] },
        cap: { en: 'One cache line, two cores. A write in one core invalidates the copy in the other, and that traffic has a price.', ar: 'سطر واحد ونواتان. الكتابة في نواة تُبطل النسخة في الأخرى، ولهذه الحركة ثمن.' },
        name: { en: 'Cache coherence', ar: 'تماسك الذاكرة المخبئية' } }
    ];
    if (!ui || !ui.scene) return;
    var i = 0, step = 0, layout = null, pulse = null, timer = null;
    function draw() {
      var sl = slides[i];
      ui.scene.innerHTML = '';
      var svg = mk('svg', { viewBox: '0 0 520 290', class: 'scene-svg', role: 'img', 'aria-label': sl.name.en });
      ui.scene.appendChild(svg);
      layout = (LAYOUTS[sl.type] || LAYOUTS.flow)(svg, lang === 'ar' ? sl.labels.ar : sl.labels.en);
      pulse = mk('circle', { class: 'pulse', r: 5, cx: 0, cy: 0 }, svg);
      pulse.style.transition = 'cx 400ms ease, cy 400ms ease';
      if (ui.name) ui.name.textContent = lang === 'ar' ? sl.name.ar : sl.name.en;
      if (ui.cap) ui.cap.textContent = lang === 'ar' ? sl.cap.ar : sl.cap.en;
      if (ui.link) { ui.link.href = '#/lab/' + sl.lab; ui.link.textContent = (lang === 'ar' ? 'افتح المحاكي: ' : 'Open the simulation: ') + (lang === 'ar' ? sl.name.ar : sl.name.en) + ' →'; }
      if (ui.dots) {
        ui.dots.innerHTML = '';
        slides.forEach(function (s, k) {
          var b = document.createElement('button');
          b.className = k === i ? 'on' : '';
          b.setAttribute('aria-label', s.name.en);
          b.addEventListener('click', function () { i = k; step = 0; draw(); });
          ui.dots.appendChild(b);
        });
      }
      paint(0);
    }
    function paint(n) {
      step = n;
      if (!layout) return;
      layout.nodes.forEach(function (el2, k) { el2.classList.toggle('on', k === n); });
      if (layout.tick) layout.tick(n, 0);
      var p = layout.pulseAt(n);
      pulse.setAttribute('cx', p.x); pulse.setAttribute('cy', p.y);
    }
    function tick() {
      if (step >= 3) { step = 0; i = (i + 1) % slides.length; draw(); return; }
      paint(step + 1);
    }
    draw();
    timer = setInterval(tick, 1400);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { clearInterval(timer); }
  }
};

})();
