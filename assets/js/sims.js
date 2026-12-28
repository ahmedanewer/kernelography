/* Kernelography — simulations, part 1 (chapters 2–6). */
(function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg';
function sv(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function opt(values, labels) {
  var s = el('select');
  values.forEach(function (v, i) { var o = el('option', null, labels ? labels[i] : v); o.value = v; s.appendChild(o); });
  return s;
}
function btn(label, fn, cls) { var b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); return b; }
function label(text, node) { var l = el('label'); l.appendChild(el('span', null, text)); if (node) l.appendChild(node); return l; }
function stats(host, pairs) {
  var g = el('div', 'sim-out');
  pairs.forEach(function (p) { var d = el('div'); d.appendChild(el('b', null, p[1])); d.appendChild(el('span', null, p[0])); g.appendChild(d); });
  host.appendChild(g); return g;
}
function logger(host) {
  var box = el('div', 'log'); host.appendChild(box);
  return { add: function (msg, cls) { var d = el('div', cls || '', msg); box.appendChild(d); box.scrollTop = box.scrollHeight; if (box.children.length > 200) box.removeChild(box.firstChild); }, clear: function () { box.innerHTML = ''; } };
}
function L(ctx, en, ar) { return ctx.lang === 'ar' ? ar : en; }

/* ================= 1. process state machine ================= */
window.KS.sims.procstates = {
  title: { en: 'Process state machine', ar: 'آلة حالات العملية' },
  desc: { en: 'Drive one process through its life and watch the queues and the PCB.', ar: 'قُد عملية واحدة عبر حياتها وراقب الطوابير وحقول PCB.' },
  mount: function (root, ctx) {
    var st = { state: 'new', pid: 1042, pc: 0x4005A0, ticks: 0, ready: ['P1043 (init)', 'P1044 (sshd)'], wait: [] };
    var panel = el('div'); root.appendChild(panel);
    var bar = el('div', 'controls'); root.appendChild(bar);
    var out = el('div'); root.appendChild(out);
    var log = logger(root);
    var names = { new: L(ctx, 'New', 'جديدة'), ready: L(ctx, 'Ready', 'جاهزة'), running: L(ctx, 'Running', 'قيد التنفيذ'), waiting: L(ctx, 'Waiting', 'منتظرة'), terminated: L(ctx, 'Terminated', 'منتهية') };
    function allowed() {
      var s = st.state;
      if (s === 'new') return ['admit'];
      if (s === 'ready') return ['dispatch'];
      if (s === 'running') return ['timeout', 'wait', 'exit'];
      if (s === 'waiting') return ['wake'];
      return ['reset'];
    }
    function act(a) {
      st.ticks++;
      if (a === 'admit') { st.state = 'ready'; st.ready.push('P' + st.pid); log.add('admit: PCB allocated, state=new→ready, queued'); }
      if (a === 'dispatch') { st.state = 'running'; st.ready.shift(); log.add('dispatch: scheduler picks P' + st.pid + ', ready→running'); }
      if (a === 'timeout') { st.state = 'ready'; st.ready.push('P' + st.pid); st.pc += 4; log.add('timer interrupt: quantum expired, running→ready'); }
      if (a === 'wait') { st.state = 'waiting'; st.wait.push('P' + st.pid); st.pc += 4; log.add('blocking read(): running→waiting, CPU given up'); }
      if (a === 'wake') { st.state = 'ready'; st.wait = []; st.ready.push('P' + st.pid); log.add('I/O completion interrupt: waiting→ready'); }
      if (a === 'exit') { st.state = 'terminated'; log.add('exit(): resources released, parent notified'); }
      if (a === 'reset') { st.state = 'new'; st.ticks = 0; st.pc = 0x4005A0; st.ready = ['P1043 (init)', 'P1044 (sshd)']; st.wait = []; log.clear(); }
      paint();
    }
    var btns = {};
    ['admit', 'dispatch', 'timeout', 'wait', 'wake', 'exit', 'reset'].forEach(function (a) {
      var lbl = { admit: L(ctx, 'Admit', 'اقبل'), dispatch: L(ctx, 'Dispatch', 'نفّذ'), timeout: L(ctx, 'Quantum expires', 'انتهاء الشريحة'), wait: L(ctx, 'Block on I/O', 'انتظار إدخال'), wake: L(ctx, 'I/O completes', 'انتهاء الإدخال'), exit: L(ctx, 'Exit', 'إنهاء'), reset: L(ctx, 'Reset', 'تصفير') }[a];
      btns[a] = btn(lbl, function () { act(a); });
      bar.appendChild(btns[a]);
    });
    function paint() {
      Object.keys(btns).forEach(function (a) { btns[a].disabled = allowed().indexOf(a) === -1; });
      out.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 520 300' });
      var states = [['new', 60, 60], ['ready', 210, 60], ['running', 370, 60], ['waiting', 370, 210], ['terminated', 210, 210]];
      var edges = [['new', 'ready', 'admit'], ['ready', 'running', 'dispatch'], ['running', 'ready', 'timeout'], ['running', 'waiting', 'block'], ['waiting', 'ready', 'wake'], ['running', 'terminated', 'exit']];
      var pos = {}; states.forEach(function (s) { pos[s[0]] = [s[1], s[2]]; });
      edges.forEach(function (e) {
        var a = pos[e[0]], b = pos[e[1]];
        var ln = sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'var(--line)', 'stroke-width': 1.4 }, svg);
        if (e[0] === st.state || e[1] === st.state) ln.setAttribute('stroke', 'var(--accent)');
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        var t = sv('text', { x: mx, y: my - 6, fill: 'var(--muted)', 'font-size': 9, 'text-anchor': 'middle' }, svg); t.textContent = e[2];
      });
      states.forEach(function (s) {
        var g = sv('g', {}, svg);
        var on = s[0] === st.state;
        sv('circle', { cx: s[1], cy: s[2], r: 40, fill: on ? 'color-mix(in srgb,var(--accent) 18%,var(--panel-2))' : 'var(--panel-2)', stroke: on ? 'var(--accent)' : 'var(--line)', 'stroke-width': 1.5 }, g);
        var t = sv('text', { x: s[1], y: s[2], fill: on ? 'var(--text)' : 'var(--text-2)', 'font-size': 11, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
        t.textContent = names[s[0]];
      });
      panel.innerHTML = ''; panel.appendChild(svg);
      stats(panel, [
        [L(ctx, 'state', 'الحالة'), names[st.state]],
        [L(ctx, 'pid', 'المعرّف'), String(st.pid)],
        [L(ctx, 'program counter', 'عدّاد البرنامج'), '0x' + st.pc.toString(16).toUpperCase()],
        [L(ctx, 'ready queue', 'طابور الجاهزية'), String(st.ready.length)],
        [L(ctx, 'wait queue', 'طابور الانتظار'), String(st.wait.length)],
        [L(ctx, 'ticks', 'الدورات'), String(st.ticks)]
      ]);
    }
    paint();
  }
};

/* ================= 2. CPU scheduling ================= */
window.KS.sims.sched = {
  title: { en: 'CPU scheduling lab', ar: 'معمل جدولة المعالج' },
  desc: { en: 'Compare scheduling algorithms on a workload you define.', ar: 'قارن خوارزميات الجدولة على حمل عمل تحدده.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var inp = el('input'); inp.type = 'text'; inp.value = '7,4,1,4,3'; inp.size = 14;
    var algo = opt(['FCFS', 'SJF', 'SRTF', 'RR', 'Priority'], ['FCFS', 'SJF (non-preemptive)', 'SRTF (preemptive)', 'Round robin', 'Priority (lower number first)']);
    var q = el('input'); q.type = 'number'; q.value = 2; q.min = 1; q.max = 8; q.style.width = '64px';
    bar.appendChild(label(L(ctx, 'Burst times', 'أزمنة التنفيذ'), inp));
    bar.appendChild(label(L(ctx, 'Algorithm', 'الخوارزمية'), algo));
    bar.appendChild(label(L(ctx, 'Quantum', 'الشريحة'), q));
    var run = btn(L(ctx, 'Run', 'شغّل'), function () { go(); }, 'primary'); bar.appendChild(run);
    var host = el('div'); root.appendChild(host);
    var log = logger(root);

    function parse() {
      var a = inp.value.split(/[,\s]+/).map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x > 0 && x < 30; });
      return a.length ? a.slice(0, 8) : [5, 3, 8];
    }
    function go() {
      var bursts = parse();
      var procs = bursts.map(function (b, i) { return { id: 'P' + (i + 1), burst: b, rem: b, prio: i + 1, start: -1, end: 0 }; });
      var timeline = [], clock = 0, algoV = algo.value, quantum = Math.max(1, +q.value || 2), guard = 0;
      if (algoV === 'FCFS') {
        procs.forEach(function (p) { p.start = clock; for (var i = 0; i < p.burst; i++) { timeline.push(p.id); clock++; } p.end = clock; });
      } else if (algoV === 'SJF') {
        var left = procs.slice();
        while (left.length) { left.sort(function (a, b) { return a.burst - b.burst || a.prio - b.prio; }); var p = left.shift(); p.start = clock; for (var i = 0; i < p.burst; i++) { timeline.push(p.id); clock++; } p.end = clock; }
      } else if (algoV === 'SRTF' || algoV === 'Priority') {
        while (procs.some(function (p) { return p.rem > 0; }) && guard++ < 400) {
          var ready = procs.filter(function (p) { return p.rem > 0; });
          ready.sort(algoV === 'SRTF' ? function (a, b) { return a.rem - b.rem || a.prio - b.prio; } : function (a, b) { return a.prio - b.prio; });
          var p = ready[0];
          if (p.start < 0) p.start = clock;
          timeline.push(p.id); p.rem--; clock++;
          if (p.rem === 0) p.end = clock;
        }
      } else {
        var queue = procs.slice(), tq = quantum, cur = null;
        while ((queue.length || cur) && guard++ < 400) {
          if (!cur) { cur = queue.shift(); tq = quantum; if (cur.start < 0) cur.start = clock; }
          timeline.push(cur.id); cur.rem--; tq--; clock++;
          if (cur.rem === 0) { cur.end = clock; cur = null; }
          else if (tq === 0) { queue.push(cur); cur = null; }
        }
      }
      var waitSum = 0, turnSum = 0, respSum = 0;
      procs.forEach(function (p) { var turn = p.end; var wait = turn - p.burst; p.wait = wait; waitSum += wait; turnSum += turn; respSum += (p.start < 0 ? 0 : p.start); });
      host.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 560 150' });
      var x0 = 40, w = Math.max(6, Math.min(30, 480 / Math.max(1, timeline.length)));
      sv('line', { x1: x0, y1: 96, x2: x0 + 480, y2: 96, stroke: 'var(--line)' }, svg);
      var colors = ['var(--accent)', 'var(--accent-2)', 'var(--good)', 'var(--bad)', '#b48ef0', '#5cc9d6', '#e0894a', '#9aa7b5'];
      timeline.forEach(function (id, i) {
        var idx = +id.slice(1) - 1;
        sv('rect', { x: x0 + i * w, y: 46, width: w - 1, height: 34, fill: colors[idx % colors.length], opacity: 0.82 }, svg);
        if (i % 4 === 0) { var t = sv('text', { x: x0 + i * w + w / 2, y: 108, fill: 'var(--muted)', 'font-size': 9, 'text-anchor': 'middle' }, svg); t.textContent = i; }
        if (w > 16) { var t2 = sv('text', { x: x0 + i * w + w / 2, y: 63, fill: '#0b0f14', 'font-size': 9, 'text-anchor': 'middle' }, svg); t2.textContent = id; }
      });
      var t3 = sv('text', { x: x0 + 480, y: 108, fill: 'var(--muted)', 'font-size': 9, 'text-anchor': 'middle' }, svg); t3.textContent = clock;
      var cap = sv('text', { x: x0, y: 24, fill: 'var(--text-2)', 'font-size': 11 }, svg); cap.textContent = algoV + (algoV === 'RR' ? ' q=' + quantum : '') + ' — ' + timeline.length + ' ticks';
      host.appendChild(svg);
      stats(host, [
        [L(ctx, 'avg waiting', 'متوسط الانتظار'), (waitSum / procs.length).toFixed(2)],
        [L(ctx, 'avg turnaround', 'متوسط الإنجاز'), (turnSum / procs.length).toFixed(2)],
        [L(ctx, 'avg response', 'متوسط الاستجابة'), (respSum / procs.length).toFixed(2)],
        [L(ctx, 'context switches', 'تبديلات السياق'), String(timeline.filter(function (v, i) { return i && v !== timeline[i - 1]; }).length)]
      ]);
      var tb = el('table'); tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Process', 'العملية') + '</th><th>' + L(ctx, 'Burst', 'التنفيذ') + '</th><th>' + L(ctx, 'Waiting', 'الانتظار') + '</th><th>' + L(ctx, 'Turnaround', 'الإنجاز') + '</th></tr></thead><tbody>' +
        procs.map(function (p) { return '<tr><td>' + p.id + '</td><td>' + p.burst + '</td><td>' + p.wait + '</td><td>' + p.end + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      log.add(L(ctx, 'Ran ', 'شُغّل ') + algoV + ' on ' + procs.length + ' processes, ' + timeline.length + ' ticks total.');
    }
    go();
  }
};

/* ================= 3. MLFQ vs round robin ================= */
window.KS.sims.mlfq = {
  title: { en: 'MLFQ versus fair queueing', ar: 'MLFQ مقابل الجدولة العادلة' },
  desc: { en: 'Same jobs, two schedulers. Compare completion times and see who gets punished.', ar: 'نفس المهام، مجدولان مختلفان. قارن أزمنة الإنجاز ولاحظ من يُعاقب.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var inp = el('input'); inp.type = 'text'; inp.value = '20,12,8,4,2'; inp.size = 16;
    var boost = el('input'); boost.type = 'number'; boost.value = 20; boost.min = 5; boost.max = 60; boost.style.width = '64px';
    bar.appendChild(label(L(ctx, 'CPU totals', 'إجمالي التنفيذ'), inp));
    bar.appendChild(label(L(ctx, 'Priority boost every', 'تعزيز الأولوية كل'), boost));
    var run = btn(L(ctx, 'Run', 'شغّل'), function () { go(); }, 'primary'); bar.appendChild(run);
    var host = el('div'); root.appendChild(host);

    function mlfq(jobs, boostEvery) {
      var qs = [[], [], []], t = 0, out = [], quantum = [2, 4, 8], done = 0, guard = 0;
      jobs.forEach(function (j) { qs[0].push(j); });
      while (done < jobs.length && guard++ < 4000) {
        if (boostEvery > 0 && t % boostEvery === 0 && t > 0) { var all = qs[0].concat(qs[1], qs[2]); qs = [[], [], []]; all.forEach(function (j) { qs[0].push(j); }); }
        var level = -1;
        for (var i = 0; i < 3; i++) if (qs[i].length) { level = i; break; }
        if (level < 0) { t++; continue; }
        var job = qs[level].shift();
        var slice = Math.min(quantum[level], job.rem);
        for (var k = 0; k < slice; k++) { out.push(job.id); t++; }
        job.rem -= slice;
        if (job.rem === 0) { job.end = t; done++; }
        else if (slice === quantum[level]) { qs[Math.min(2, level + 1)].push(job); }
        else { qs[level].push(job); }
      }
      return { timeline: out, ticks: t };
    }
    function rr(jobs, quantum) {
      var q = jobs.slice(), t = 0, out = [], guard = 0, cur = null, left = 0;
      while (q.some(function (j) { return j.rem > 0; }) && guard++ < 4000) {
        if (!cur) { cur = q.shift(); q.push(cur); left = quantum; }
        out.push(cur.id); cur.rem--; t++; left--;
        if (cur.rem === 0) { cur.end = t; cur = null; }
        else if (left === 0) { cur = null; }
      }
      return { timeline: out, ticks: t };
    }
    function go() {
      var sizes = inp.value.split(/[,\s]+/).map(Number).filter(function (x) { return x > 0 && x < 60; }).slice(0, 6);
      if (!sizes.length) sizes = [20, 12, 8, 4, 2];
      var mkJobs = function () { return sizes.map(function (s, i) { return { id: 'J' + (i + 1), total: s, rem: s, end: 0 }; }); };
      var a = mlfq(mkJobs(), +boost.value || 20);
      var b = rr(mkJobs(), 4);
      host.innerHTML = '';
      [['MLFQ (3 levels, boost every ' + (+boost.value || 20) + ')', a], ['Round robin, quantum 4', b]].forEach(function (pair) {
        var svg = sv('svg', { viewBox: '0 0 560 110' });
        var w = Math.max(2, 500 / Math.max(1, pair[1].timeline.length));
        var colors = ['var(--accent)', 'var(--accent-2)', 'var(--good)', 'var(--bad)', '#b48ef0', '#5cc9d6'];
        pair[1].timeline.forEach(function (id, i) {
          sv('rect', { x: 30 + i * w, y: 40, width: Math.max(1, w - 0.6), height: 26, fill: colors[(+id.slice(1) - 1) % colors.length], opacity: 0.8 }, svg);
        });
        var t = sv('text', { x: 30, y: 24, fill: 'var(--text-2)', 'font-size': 11 }, svg); t.textContent = pair[0];
        var t2 = sv('text', { x: 30 + 500, y: 88, fill: 'var(--muted)', 'font-size': 9, 'text-anchor': 'end' }, svg); t2.textContent = pair[1].ticks + ' ticks';
        host.appendChild(svg);
      });
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Job', 'المهمة') + '</th><th>' + L(ctx, 'CPU', 'المعالج') + '</th><th>MLFQ ' + L(ctx, 'finish', 'الانتهاء') + '</th><th>RR ' + L(ctx, 'finish', 'الانتهاء') + '</th></tr></thead><tbody>' +
        sizes.map(function (s, i) { return '<tr><td>J' + (i + 1) + '</td><td>' + s + '</td><td>' + a.timeline.length + '</td><td>' + b.timeline.length + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      host.appendChild(el('p', 'small', L(ctx, 'MLFQ punishes jobs that use their whole quantum by demoting them, and repairs the damage with periodic priority boosts. A plain round-robin has no such penalty, so long jobs finish at the same time as short ones but the short ones wait behind them.', 'يعاقب MLFQ المهام التي تستهلك شريحتها كاملة بإنزالها مستوى، ويُصلح الضرر بتعزيز دوري للأولوية. أما التوزيع الدائري البسيط فلا يعاقب أحدًا، لكن المهام القصيرة تنتظر خلف الطويلة.')));
    }
    go();
  }
};

/* ================= 4. race conditions ================= */
window.KS.sims.locks = {
  title: { en: 'Race conditions and locks', ar: 'حالات التسابق والأقفال' },
  desc: { en: 'Two threads, one counter, and the interleaving that breaks it.', ar: 'خيطان وعدّاد واحد وترتيب تنفيذ يكسر النتيجة.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var n = el('input'); n.type = 'number'; n.value = 6; n.min = 1; n.max = 50; n.style.width = '64px';
    var useLock = el('input'); useLock.type = 'checkbox';
    bar.appendChild(label(L(ctx, 'Iterations per thread', 'التكرارات لكل خيط'), n));
    bar.appendChild(label(L(ctx, 'Use a mutex', 'استخدم قفلًا'), useLock));
    var run = btn(L(ctx, 'Run', 'شغّل'), function () { go(); }, 'primary'); bar.appendChild(run);
    var host = el('div'); root.appendChild(host);
    var log = logger(root);

    function go() {
      var iters = Math.max(1, Math.min(50, +n.value || 6));
      var counter = 0, lost = 0, trace = [], locked = useLock.checked;
      for (var i = 0; i < iters; i++) {
        ['T1', 'T2'].forEach(function (t) {
          if (locked) { trace.push(t + ': lock'); var v = counter; trace.push(t + ': read ' + v); v = v + 1; trace.push(t + ': write ' + v); counter = v; trace.push(t + ': unlock'); }
          else {
            var r1 = counter; trace.push(t + ': read ' + r1);
            if (Math.random() < 0.55) { var other = counter; counter = other + 1; trace.push(t + ': write ' + counter); trace.push('switch'); var v2 = r1 + 1; counter = v2; trace.push(t + ': write ' + v2); lost++; }
            else { counter = r1 + 1; trace.push(t + ': write ' + counter); }
          }
        });
      }
      host.innerHTML = '';
      var expect = iters * 2;
      stats(host, [
        [L(ctx, 'expected', 'المتوقع'), String(expect)],
        [L(ctx, 'final value', 'القيمة النهائية'), String(counter)],
        [L(ctx, 'lost updates', 'تحديثات ضائعة'), String(expect - counter)],
        [L(ctx, 'mutex', 'القفل'), locked ? L(ctx, 'on', 'مفعّل') : L(ctx, 'off', 'متوقف')]
      ]);
      host.appendChild(el('p', 'small', L(ctx,
        'Each thread does read → add → write. Without a lock the two sequences interleave and one write overwrites the other: the read-modify-write is not atomic. The lock makes the three steps one critical section.',
        'كل خيط ينفّذ قراءة ثم جمعًا ثم كتابة. بدون قفل تتشابك المتتاليتان فتمحو كتابةٌ الأخرى: عملية القراءة والتعديل والكتابة ليست ذرّية. القفل يجعل الخطوات الثلاث قسمًا حرجًا واحدًا.')));
      log.clear();
      trace.slice(0, 40).forEach(function (line) { log.add(line, line.indexOf('switch') === 0 ? 'bad' : ''); });
      if (trace.length > 40) log.add('…');
    }
    go();
  }
};

/* ================= 5. bounded buffer ================= */
window.KS.sims.producer = {
  title: { en: 'Bounded buffer with semaphores', ar: 'المخزن المحدود بالسبتومترات' },
  desc: { en: 'Producers and consumers on a fixed buffer: watch blocking appear when it fills.', ar: 'منتجون ومستهلكون على مخزن ثابت: راقب الحجب عند الامتلاء.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var size = el('input'); size.type = 'number'; size.value = 4; size.min = 1; size.max = 8; size.style.width = '60px';
    var prodRate = opt(['1', '2', '3'], ['1', '2', '3']);
    var consRate = opt(['1', '2'], ['1', '2']);
    bar.appendChild(label(L(ctx, 'Buffer size', 'حجم المخزن'), size));
    bar.appendChild(label(L(ctx, 'Producers / tick', 'منتجون/دورة'), prodRate));
    bar.appendChild(label(L(ctx, 'Consumers / tick', 'مستهلكون/دورة'), consRate));
    var step = btn(L(ctx, 'Step', 'خطوة'), function () { tick(); }, 'primary'); bar.appendChild(step);
    var run = btn(L(ctx, 'Run 10', 'شغّل ١٠'), function () { for (var i = 0; i < 10; i++) tick(); }); bar.appendChild(run);
    var reset = btn(L(ctx, 'Reset', 'تصفير'), function () { buf = []; t = 0; produced = consumed = blockedP = blockedC = 0; log.clear(); paint(); }); bar.appendChild(reset);
    var host = el('div'); root.appendChild(host);
    var log = logger(root);
    var buf = [], t = 0, produced = 0, consumed = 0, blockedP = 0, blockedC = 0;

    function tick() {
      t++;
      var cap = Math.max(1, +size.value || 4);
      for (var p = 0; p < +prodRate.value; p++) {
        if (buf.length < cap) { buf.push('item ' + (++produced)); log.add('t' + t + ' produce → ' + buf.length + '/' + cap); }
        else { blockedP++; log.add('t' + t + ' producer blocked (empty=0 → waits on a slot)', 'bad'); }
      }
      for (var c = 0; c < +consRate.value; c++) {
        if (buf.length > 0) { var it = buf.shift(); consumed++; log.add('t' + t + ' consume ' + it + ' → ' + buf.length + '/' + cap); }
        else { blockedC++; log.add('t' + t + ' consumer blocked (full=0 → waits on an item)', 'bad'); }
      }
      paint();
    }
    function paint() {
      host.innerHTML = '';
      var cap = Math.max(1, +size.value || 4);
      var slots = el('div', 'controls');
      for (var i = 0; i < cap; i++) {
        var d = el('div', 'card');
        d.style.cssText = 'min-width:64px;padding:10px;text-align:center;font-family:var(--font-mono);font-size:12px;' + (buf[i] ? 'border-color:var(--accent)' : 'opacity:.55');
        d.textContent = buf[i] || '—';
        slots.appendChild(d);
      }
      host.appendChild(slots);
      stats(host, [
        [L(ctx, 'produced', 'أُنتج'), String(produced)],
        [L(ctx, 'consumed', 'استُهلك'), String(consumed)],
        [L(ctx, 'in buffer', 'في المخزن'), buf.length + '/' + cap],
        [L(ctx, 'producer blocks', 'حجب المنتج'), String(blockedP)],
        [L(ctx, 'consumer blocks', 'حجب المستهلك'), String(blockedC)]
      ]);
    }
    paint();
  }
};

/* ================= 6. deadlock / banker ================= */
window.KS.sims.deadlock = {
  title: { en: 'Deadlock and Banker’s algorithm', ar: 'الجمود التام وخوارزمية المصرفي' },
  desc: { en: 'Allocation, requests and a safety check on a tiny system.', ar: 'تخصيص وطلبات وفحص أمان على نظام صغير.' },
  mount: function (root, ctx) {
    var host = el('div'); root.appendChild(host);
    var log = logger(root);
    var alloc = [[1, 0], [0, 1], [0, 0]];
    var max = [[1, 1], [0, 1], [1, 0]];
    var avail = [0, 0];
    function render() {
      host.innerHTML = '';
      var tb = el('table');
      var head = '<thead><tr><th>' + L(ctx, 'Process', 'العملية') + '</th><th>R1 ' + L(ctx, 'held', 'محجوز') + '</th><th>R2 ' + L(ctx, 'held', 'محجوز') + '</th><th>R1 max</th><th>R2 max</th></tr></thead>';
      var rows = alloc.map(function (a, i) {
        return '<tr><td>P' + (i + 1) + '</td><td>' + a[0] + '</td><td>' + a[1] + '</td><td>' + max[i][0] + '</td><td>' + max[i][1] + '</td></tr>';
      }).join('');
      tb.innerHTML = head + '<tbody>' + rows + '</tbody>';
      host.appendChild(tb);
      var bar = el('div', 'controls');
      bar.appendChild(label('R1 ' + L(ctx, 'available', 'متاح'), (function () { var i = el('input'); i.type = 'number'; i.value = avail[0]; i.min = 0; i.max = 3; i.style.width = '56px'; i.onchange = function () { avail[0] = +i.value; render(); }; return i; })()));
      bar.appendChild(label('R2 ' + L(ctx, 'available', 'متاح'), (function () { var i = el('input'); i.type = 'number'; i.value = avail[1]; i.min = 0; i.max = 3; i.style.width = '56px'; i.onchange = function () { avail[1] = +i.value; render(); }; return i; })()));
      host.appendChild(bar);
      var b2 = el('div', 'controls');
      b2.appendChild(btn(L(ctx, 'Banker’s safety check', 'فحص أمان المصرفي'), function () { safe(); }));
      b2.appendChild(btn(L(ctx, 'Add a circular wait', 'أضف انتظارًا دائريًا'), function () { alloc = [[1, 0], [0, 1], [0, 0]]; max = [[1, 1], [1, 1], [0, 1]]; avail = [0, 0]; log.add(L(ctx, 'P1 holds R1 and wants R2; P2 holds R2 and wants R1 — a cycle.', 'P1 يحجز R1 ويريد R2، وP2 يحجز R2 ويريد R1: دورة.'), 'bad'); render(); }));
      b2.appendChild(btn(L(ctx, 'Reset', 'تصفير'), function () { alloc = [[1, 0], [0, 1], [0, 0]]; max = [[1, 1], [0, 1], [1, 0]]; avail = [0, 0]; log.clear(); render(); }));
      host.appendChild(b2);
    }
    function safe() {
      var work = avail.slice(), finish = [false, false, false], order = [], guard = 0;
      while (finish.some(function (f) { return !f; }) && guard++ < 10) {
        var moved = false;
        for (var i = 0; i < 3; i++) {
          if (finish[i]) continue;
          var need = [max[i][0] - alloc[i][0], max[i][1] - alloc[i][1]];
          if (need[0] <= work[0] && need[1] <= work[1]) {
            work = [work[0] + alloc[i][0], work[1] + alloc[i][1]];
            finish[i] = true; order.push('P' + (i + 1)); moved = true;
            log.add('P' + (i + 1) + ' need (' + need + ') ≤ work (' + work + ') → run and release');
          }
        }
        if (!moved) break;
      }
      if (finish.every(Boolean)) log.add(L(ctx, 'Safe state. Safe sequence: ', 'حالة آمنة. تسلسل آمن: ') + order.join(' → '), 'ok');
      else log.add(L(ctx, 'Unsafe: no process can finish with the resources available. ', 'غير آمنة: لا عملية تستطيع الإنهاء بالموارد المتاحة. ') + finish.map(function (f, i) { return 'P' + (i + 1) + (f ? '✓' : '✗'); }).join(' '), 'bad');
    }
    render();
    safe();
  }
};

/* ================= 7. page replacement ================= */
window.KS.sims.pagerepl = {
  title: { en: 'Page replacement', ar: 'استبدال الصفحات' },
  desc: { en: 'FIFO, LRU, Clock and optimal replacement on your own reference string.', ar: 'FIFO وLRU والساعة والاستبدال الأمثل على سلسلة مراجع تختارها.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var refs = el('input'); refs.type = 'text'; refs.value = '7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1'; refs.size = 34;
    var frames = el('input'); frames.type = 'number'; frames.value = 3; frames.min = 1; frames.max = 6; frames.style.width = '60px';
    var algo = opt(['FIFO', 'LRU', 'OPT', 'CLOCK'], ['FIFO', 'LRU', 'Optimal (Belady)', 'Clock (second chance)']);
    bar.appendChild(label(L(ctx, 'Reference string', 'سلسلة المراجع'), refs));
    bar.appendChild(label(L(ctx, 'Frames', 'الإطارات'), frames));
    bar.appendChild(label(L(ctx, 'Policy', 'السياسة'), algo));
    var run = btn(L(ctx, 'Run', 'شغّل'), function () { go(); }, 'primary'); bar.appendChild(run);
    var host = el('div'); root.appendChild(host);

    function go() {
      var seq = refs.value.split(/[,\s]+/).map(Number).filter(function (x) { return x >= 0 && x < 10; });
      var nf = Math.max(1, Math.min(6, +frames.value || 3));
      var fr = [], faults = 0, hits = 0, rows = [], ptr = 0, bits = [];
      var lastUse = {};
      seq.forEach(function (page, i) {
        var hit = fr.indexOf(page) !== -1;
        var victim = null;
        if (hit) { hits++; bits[fr.indexOf(page)] = 1; }
        else {
          faults++;
          if (fr.length < nf) { fr.push(page); bits[fr.length - 1] = 1; }
          else {
            if (algo.value === 'FIFO') { victim = 0; fr[0] = page; fr.push(fr.shift()); }
            else if (algo.value === 'LRU') {
              var lru = 0;
              for (var k = 1; k < fr.length; k++) if ((lastUse[fr[k]] || -1) < (lastUse[fr[lru]] || -1)) lru = k;
              fr[lru] = page;
            } else if (algo.value === 'OPT') {
              var far = -1, idx = 0;
              for (var k2 = 0; k2 < fr.length; k2++) {
                var nx = seq.indexOf(fr[k2], i + 1);
                if (nx === -1) { idx = k2; far = Infinity; break; }
                if (nx > far) { far = nx; idx = k2; }
              }
              fr[idx] = page;
            } else {
              while (bits[ptr] === 1) { bits[ptr] = 0; ptr = (ptr + 1) % nf; }
              fr[ptr] = page; bits[ptr] = 1; ptr = (ptr + 1) % nf;
            }
          }
        }
        lastUse[page] = i;
        rows.push({ page: page, hit: hit, snap: fr.slice() });
      });
      host.innerHTML = '';
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'ref', 'المرجع') + '</th>' + Array.apply(null, Array(nf)).map(function (_, i) { return '<th>F' + i + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td class="mono">' + r.page + '</td>' + Array.apply(null, Array(nf)).map(function (_, i) { return '<td class="mono">' + (r.snap[i] != null ? r.snap[i] : '·') + '</td>'; }).join('') + '<td>' + (r.hit ? '<span style="color:var(--good)">hit</span>' : '<span style="color:var(--bad)">fault</span>') + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      stats(host, [
        [L(ctx, 'page faults', 'أخطاء الصفحات'), String(faults)],
        [L(ctx, 'hits', 'إصابات'), String(hits)],
        [L(ctx, 'hit rate', 'نسبة الإصابة'), (hits / seq.length * 100).toFixed(1) + '%'],
        [L(ctx, 'policy', 'السياسة'), algo.value]
      ]);
      host.appendChild(el('p', 'small', L(ctx, 'Optimal replacement needs the future, so no real system can run it; it exists to show how much a real policy leaves on the table. Clock is what many kernels actually use because it approximates LRU with one reference bit per page.', 'الاستبدال الأمثل يحتاج معرفة المستقبل، لذا لا يستخدمه نظام حقيقي؛ وجوده لبيان ما تخسره السياسات الواقعية. والساعة هي ما تستخدمه أنوية كثيرة لأنها تقارب LRU ببت مرجعي واحد لكل صفحة.')));
    }
    go();
  }
};

/* ================= 8. TLB and page walk ================= */
window.KS.sims.tlb = {
  title: { en: 'TLB and page table walk', ar: 'TLB ومشي جدول الصفحات' },
  desc: { en: 'Split an address, look up the TLB, and walk a two-level table on a miss.', ar: 'قسّم العنوان، وابحث في TLB، وامشِ جدولًا من مستويين عند الفقدان.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var gen = btn(L(ctx, 'New address', 'عنوان جديد'), function () { step(); }, 'primary'); bar.appendChild(gen);
    var host = el('div'); root.appendChild(host);
    var log = logger(root);
    var tlb = [], entries = 4, hits = 0, misses = 0;

    function step() {
      var va = Math.floor(Math.random() * 0x400000) * 4096 + (Math.floor(Math.random() * 4096));
      var vpn = Math.floor(va / 4096), off = va % 4096;
      var l1 = (vpn >> 10) & 0x3FF, l2 = vpn & 0x3FF;
      var found = tlb.filter(function (e) { return e.vpn === vpn; })[0];
      var hit = !!found;
      if (hit) { hits++; found.used = Date.now(); }
      else {
        misses++;
        var pfn = 0x1000 + ((l1 * 37 + l2 * 11) % 0x8000);
        tlb.unshift({ vpn: vpn, pfn: pfn, used: Date.now() });
        if (tlb.length > entries) tlb.pop();
        found = tlb[0];
      }
      var pa = found.pfn * 4096 + off;
      host.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 560 170' });
      var bits = [['VPN[1] 10 bits', l1.toString(2).padStart(10, '0')], ['VPN[0] 10 bits', l2.toString(2).padStart(10, '0')], ['offset 12 bits', off.toString(2).padStart(12, '0')]];
      var x = 20;
      bits.forEach(function (b, i) {
        var w = [150, 150, 180][i];
        sv('rect', { x: x, y: 30, width: w, height: 44, rx: 5, fill: 'var(--panel-2)', stroke: i === 0 ? 'var(--accent-2)' : 'var(--line)' }, svg);
        var t = sv('text', { x: x + w / 2, y: 46, fill: 'var(--muted)', 'font-size': 9, 'text-anchor': 'middle' }, svg); t.textContent = b[0];
        var t2 = sv('text', { x: x + w / 2, y: 63, fill: 'var(--text)', 'font-size': 10, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)' }, svg); t2.textContent = b[1];
        x += w + 6;
      });
      var t1 = sv('text', { x: 20, y: 100, fill: 'var(--text-2)', 'font-size': 11 }, svg);
      t1.textContent = 'VA 0x' + va.toString(16).toUpperCase().padStart(8, '0') + ' → VPN 0x' + vpn.toString(16).toUpperCase() + ', offset 0x' + off.toString(16).toUpperCase();
      var t2 = sv('text', { x: 20, y: 124, fill: hit ? 'var(--good)' : 'var(--bad)', 'font-size': 11 }, svg);
      t2.textContent = hit ? L(ctx, 'TLB hit — one lookup, no memory reference', 'إصابة TLB: بحث واحد بلا مرجع ذاكرة') : L(ctx, 'TLB miss — walk L1, then L2, then the data page', 'فقدان TLB: امشِ L1 ثم L2 ثم صفحة البيانات');
      var t3 = sv('text', { x: 20, y: 148, fill: 'var(--text-2)', 'font-size': 11, 'font-family': 'var(--font-mono)' }, svg);
      t3.textContent = 'PA 0x' + pa.toString(16).toUpperCase().padStart(8, '0');
      host.appendChild(svg);
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'TLB entry', 'مدخل TLB') + '</th><th>VPN</th><th>PFN</th></tr></thead><tbody>' +
        tlb.map(function (e, i) { return '<tr><td>' + i + '</td><td class="mono">0x' + e.vpn.toString(16).toUpperCase() + '</td><td class="mono">0x' + e.pfn.toString(16).toUpperCase() + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      stats(host, [
        [L(ctx, 'TLB hits', 'إصابات TLB'), String(hits)],
        [L(ctx, 'TLB misses', 'فقدان TLB'), String(misses)],
        [L(ctx, 'hit rate', 'نسبة الإصابة'), hits + misses ? (hits / (hits + misses) * 100).toFixed(1) + '%' : '—'],
        [L(ctx, 'entries', 'المداخل'), String(entries)]
      ]);
      log.add((hit ? 'HIT ' : 'MISS ') + 'VA 0x' + va.toString(16) + ' → PA 0x' + pa.toString(16), hit ? 'ok' : 'bad');
    }
    step();
  }
};

/* ================= 9. page fault handler ================= */
window.KS.sims.pagefault = {
  title: { en: 'Demand paging and page faults', ar: 'الترقيم عند الطلب وأخطاء الصفحات' },
  desc: { en: 'Step through the fault handler, including the write-back that makes it slow.', ar: 'امشِ في معالج الخطأ خطوة بخطوة، بما فيه الكتابة العكسية التي تجعله بطيئًا.' },
  mount: function (root, ctx) {
    var framesN = 3, frames = [], ptes = {}, t = 0;
    var bar = el('div', 'controls'); root.appendChild(bar);
    var next = btn(L(ctx, 'Next access', 'وصول تالٍ'), function () { access(); }, 'primary'); bar.appendChild(next);
    var write = btn(L(ctx, 'Write instead', 'كتابة بدلًا من قراءة'), function () { access(true); }); bar.appendChild(write);
    var reset = btn(L(ctx, 'Reset', 'تصفير'), function () { frames = []; ptes = {}; t = 0; log.clear(); paint(); }); bar.appendChild(reset);
    var host = el('div'); root.appendChild(host);
    var log = logger(root);

    function access(isWrite) {
      t++;
      var page = Math.floor(Math.random() * 6);
      var pte = ptes[page] || (ptes[page] = { valid: false, dirty: false, ref: false, frame: null });
      if (pte.valid) {
        pte.ref = true; if (isWrite) pte.dirty = true;
        log.add('t' + t + ' ' + (isWrite ? 'write' : 'read') + ' page ' + page + ' → present, frame ' + pte.frame + ' (no fault)', 'ok');
      } else {
        log.add('t' + t + ' ' + (isWrite ? 'write' : 'read') + ' page ' + page + ' → page fault: trap to the kernel');
        if (frames.length < framesN) {
          pte.frame = frames.length; frames.push(page);
          log.add('   free frame ' + pte.frame + ' allocated');
        } else {
          var victim = frames[0];
          var vpte = ptes[victim];
          frames.shift();
          if (vpte.dirty) log.add('   victim page ' + victim + ' is dirty → write back to disk', 'bad');
          else log.add('   victim page ' + victim + ' is clean → dropped');
          vpte.valid = false; vpte.frame = null; vpte.ref = false; vpte.dirty = false;
          pte.frame = framesN - 1; frames.push(page);
        }
        pte.valid = true; pte.ref = true; pte.dirty = !!isWrite;
        log.add('   PTE updated, instruction restarted');
      }
      paint();
    }
    function paint() {
      host.innerHTML = '';
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Page', 'الصفحة') + '</th><th>valid</th><th>dirty</th><th>ref</th><th>' + L(ctx, 'frame', 'الإطار') + '</th></tr></thead><tbody>' +
        Object.keys(ptes).sort().map(function (p) { var e = ptes[p]; return '<tr><td class="mono">' + p + '</td><td>' + (e.valid ? '1' : '0') + '</td><td>' + (e.dirty ? '1' : '0') + '</td><td>' + (e.ref ? '1' : '0') + '</td><td>' + (e.frame == null ? '—' : e.frame) + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      stats(host, [[L(ctx, 'frames used', 'إطارات مستخدمة'), frames.length + '/' + framesN], [L(ctx, 'resident pages', 'صفحات مقيمة'), String(frames.length)], [L(ctx, 'accesses', 'عمليات الوصول'), String(t)]]);
      host.appendChild(el('p', 'small', L(ctx, 'A page fault is not an error: it is the normal cost of a page that is not in memory yet. It only becomes expensive when the victim is dirty, because the kernel must write it to disk before reusing the frame.', 'خطأ الصفحة ليس خطأً فعليًا: هو الثمن الطبيعي لصفحة ليست في الذاكرة بعد. ويصبح مكلفًا فقط عندما تكون الضحية متسخة، لأن النواة يجب أن تكتبها إلى القرص قبل إعادة استخدام الإطار.')));
    }
    paint();
  }
};

/* ================= 10. address space ================= */
window.KS.sims.vmspace = {
  title: { en: 'Address space map', ar: 'خريطة فضاء العناوين' },
  desc: { en: 'Heap up, stack down, and a mapped file in the middle.', ar: 'الكومة تصعد والمكدس ينزل وملف مربوط في المنتصف.' },
  mount: function (root, ctx) {
    var heapMB = 1, stackKB = 8, mapped = 0, mmaps = [];
    var host = el('div'); root.appendChild(host);
    var bar = el('div', 'controls'); root.appendChild(bar);
    bar.appendChild(btn('malloc 1 MiB', function () { heapMB++; paint(); }));
    bar.appendChild(btn(L(ctx, 'Recurse 8 KiB', 'استدعاء متداخل ٨ ك.ب'), function () { stackKB += 8; paint(); }));
    bar.appendChild(btn(L(ctx, 'mmap a file', 'اربط ملفًا'), function () { mmaps.push(4); paint(); }));
    bar.appendChild(btn(L(ctx, 'Reset', 'تصفير'), function () { heapMB = 1; stackKB = 8; mmaps = []; paint(); }));

    function paint() {
      host.innerHTML = '';
      var total = 128;
      var regions = [
        { name: L(ctx, 'kernel', 'النواة'), size: 16, color: 'var(--muted)' },
        { name: L(ctx, 'stack', 'المكدس'), size: Math.min(20, stackKB / 8 * 2), color: 'var(--accent-2)', grows: 'down' },
        { name: L(ctx, 'shared libraries + mmaps', 'المكتبات والملفات'), size: 6 + mmaps.length * 4, color: '#b48ef0' },
        { name: L(ctx, 'heap', 'الكومة'), size: Math.min(28, heapMB * 2), color: 'var(--accent)', grows: 'up' },
        { name: L(ctx, 'BSS + data', 'البيانات'), size: 6, color: 'var(--good)' },
        { name: L(ctx, 'text (code)', 'الكود'), size: 8, color: '#5cc9d6' }
      ];
      var used = regions.reduce(function (a, r) { return a + r.size; }, 0);
      var gap = Math.max(2, total - used);
      var svg = sv('svg', { viewBox: '0 0 560 320' });
      var y = 10;
      regions.forEach(function (r) {
        var h = r.size * 2.2;
        sv('rect', { x: 90, y: y, width: 300, height: h, rx: 3, fill: r.color, opacity: 0.22, stroke: r.color }, svg);
        var t = sv('text', { x: 240, y: y + h / 2, fill: 'var(--text)', 'font-size': 10.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, svg);
        t.textContent = r.name;
        y += h + 2;
        if (r.name.indexOf('stack') !== -1) {
          sv('rect', { x: 90, y: y, width: 300, height: gap * 2.2, rx: 3, fill: 'none', stroke: 'var(--line)', 'stroke-dasharray': '4 4' }, svg);
          var g = sv('text', { x: 240, y: y + gap * 1.1, fill: 'var(--muted)', 'font-size': 10, 'text-anchor': 'middle' }, svg);
          g.textContent = L(ctx, 'unmapped gap (guard page below the stack)', 'فراغ غير مربوط (صفحة حماية تحت المكدس)');
          y += gap * 2.2 + 2;
        }
      });
      host.appendChild(svg);
      stats(host, [
        [L(ctx, 'heap', 'الكومة'), heapMB + ' MiB'],
        [L(ctx, 'stack', 'المكدس'), stackKB + ' KiB'],
        [L(ctx, 'mappings', 'الروابط'), String(mmaps.length)],
        [L(ctx, 'virtual size', 'الحجم الافتراضي'), (16 + heapMB + stackKB / 1024 + 12).toFixed(2) + ' MiB']
      ]);
      host.appendChild(el('p', 'small', L(ctx, 'Every process gets this shape. The addresses are virtual: the MMU translates them, and the physical frames behind them are wherever the kernel found room. The gap between stack and heap is what makes a stack overflow hit an unmapped page instead of silently corrupting the heap.', 'كل عملية تأخذ هذا الشكل. العناوين افتراضية يترجمها MMU، والإطارات الفعلية حيث وجدت النواة مكانًا. والفراغ بين المكدس والكومة هو ما يجعل فيضان المكدس يصطدم بصفحة غير مربوطة بدلًا من إفساد الكومة بصمت.')));
    }
    paint();
  }
};
})();
