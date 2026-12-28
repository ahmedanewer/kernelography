/* Kernelography — simulations, part 2 (chapters 7–15). */
(function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg';
function sv(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function opt(values, labels) { var s = el('select'); values.forEach(function (v, i) { var o = el('option', null, labels ? labels[i] : v); o.value = v; s.appendChild(o); }); return s; }
function btn(label, fn, cls) { var b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); return b; }
function label(text, node) { var l = el('label'); l.appendChild(el('span', null, text)); if (node) l.appendChild(node); return l; }
function stats(host, pairs) { var g = el('div', 'sim-out'); pairs.forEach(function (p) { var d = el('div'); d.appendChild(el('b', null, p[1])); d.appendChild(el('span', null, p[0])); g.appendChild(d); }); host.appendChild(g); return g; }
function logger(host) { var box = el('div', 'log'); host.appendChild(box); return { add: function (m, c) { var d = el('div', c || '', m); box.appendChild(d); box.scrollTop = box.scrollHeight; if (box.children.length > 200) box.removeChild(box.firstChild); }, clear: function () { box.innerHTML = ''; } }; }
function L(ctx, en, ar) { return ctx.lang === 'ar' ? ar : en; }

/* ================= 11. heap allocation ================= */
window.KS.sims.alloc = {
  title: { en: 'Heap allocation and fragmentation', ar: 'تخصيص الكومة والتشظي' },
  desc: { en: 'First-fit, best-fit and buddy allocation over a 512-byte heap.', ar: 'first-fit وbest-fit ونظام الرفيق على كومة ٥١٢ بايت.' },
  mount: function (root, ctx) {
    var HEAP = 512, blocks, strat;
    var bar = el('div', 'controls'); root.appendChild(bar);
    strat = opt(['first', 'best', 'buddy'], [L(ctx, 'First fit', 'أول ملائم'), L(ctx, 'Best fit', 'أفضل ملائم'), L(ctx, 'Buddy system', 'نظام الرفيق')]);
    var size = el('input'); size.type = 'number'; size.value = 48; size.min = 8; size.max = 128; size.step = 8; size.style.width = '70px';
    bar.appendChild(label(L(ctx, 'Strategy', 'الاستراتيجية'), strat));
    bar.appendChild(label(L(ctx, 'Block size', 'حجم الكتلة'), size));
    bar.appendChild(btn(L(ctx, 'Allocate', 'خصّص'), function () { allocate(); }, 'primary'));
    bar.appendChild(btn(L(ctx, 'Free a block', 'حرّر كتلة'), function () { freeOne(); }));
    bar.appendChild(btn(L(ctx, 'Reset', 'تصفير'), function () { reset(); }));
    var host = el('div'); root.appendChild(host);
    var log = logger(root);

    function reset() { blocks = [{ size: HEAP, used: false }]; log.clear(); paint(); }
    function allocate() {
      var want = Math.max(8, Math.min(128, Math.round((+size.value || 48) / 8) * 8));
      if (strat.value === 'buddy') want = Math.pow(2, Math.ceil(Math.log2(want)));
      var idx = -1;
      for (var i = 0; i < blocks.length; i++) {
        if (!blocks[i].used && blocks[i].size >= want) { if (strat.value === 'best') { if (idx === -1 || blocks[i].size < blocks[idx].size) idx = i; } else { idx = i; break; } }
      }
      if (idx === -1) { log.add(L(ctx, 'No free block fits ' + want + ' bytes — allocation fails.', 'لا توجد كتلة حرة تكفي ' + want + ' بايت: يفشل التخصيص.'), 'bad'); paint(); return; }
      var b = blocks[idx];
      var rest = b.size - want;
      b.used = true; b.size = want;
      if (rest > 0) blocks.splice(idx + 1, 0, { size: rest, used: false });
      if (strat.value === 'buddy' && rest > 0) { /* buddy keeps power-of-two splits */ }
      log.add(L(ctx, 'alloc ' + want + 'B at offset ' + blocks.slice(0, idx).reduce(function (a, x) { return a + x.size; }, 0), 'تخصيص ' + want + ' بايت عند الإزاحة ' + blocks.slice(0, idx).reduce(function (a, x) { return a + x.size; }, 0)), 'ok');
      paint();
    }
    function freeOne() {
      var used = blocks.map(function (b, i) { return b.used ? i : -1; }).filter(function (i) { return i >= 0; });
      if (!used.length) return;
      var i = used[Math.floor(Math.random() * used.length)];
      blocks[i].used = false;
      var merged = 0;
      for (var k = blocks.length - 1; k > 0; k--) if (!blocks[k].used && !blocks[k - 1].used) { blocks[k - 1].size += blocks[k].size; blocks.splice(k, 1); merged++; }
      log.add(L(ctx, 'free block, coalesced ' + merged + ' neighbour(s)', 'تحرير كتلة، ودُمج ' + merged + ' مجاورة'), merged ? 'ok' : '');
      paint();
    }
    function paint() {
      host.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 560 120' });
      var x = 10, scale = 540 / HEAP;
      blocks.forEach(function (b, i) {
        var w = b.size * scale;
        sv('rect', { x: x, y: 30, width: w - 1, height: 50, rx: 2, fill: b.used ? 'color-mix(in srgb,var(--accent) 30%,var(--panel-2))' : 'var(--panel-2)', stroke: b.used ? 'var(--accent)' : 'var(--line)' }, svg);
        if (w > 26) { var t = sv('text', { x: x + w / 2, y: 55, fill: 'var(--text-2)', 'font-size': 9, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, svg); t.textContent = b.size + (b.used ? 'B' : ' free'); }
        x += w;
      });
      host.appendChild(svg);
      var freeBlocks = blocks.filter(function (b) { return !b.used; });
      var freeBytes = freeBlocks.reduce(function (a, b) { return a + b.size; }, 0);
      var largest = freeBlocks.reduce(function (a, b) { return Math.max(a, b.size); }, 0);
      stats(host, [
        [L(ctx, 'free bytes', 'بايتات حرة'), String(freeBytes)],
        [L(ctx, 'free blocks', 'كتل حرة'), String(freeBlocks.length)],
        [L(ctx, 'largest free', 'أكبر كتلة حرة'), largest + 'B'],
        [L(ctx, 'fragmentation', 'التشظي'), freeBytes ? (100 - largest / freeBytes * 100).toFixed(0) + '%' : '—']
      ]);
      host.appendChild(el('p', 'small', L(ctx, 'External fragmentation is free memory that exists but is not contiguous, so a request cannot use it. Coalescing on free is what keeps it from growing without bound.', 'التشظي الخارجي ذاكرة حرة موجودة لكنها غير متصلة، فلا يستفيد منها الطلب. ودمج الكتل عند التحرير هو ما يمنع تضخمه بلا حد.')));
    }
    reset();
  }
};

/* ================= 12. file system layout ================= */
window.KS.sims.fslayout = {
  title: { en: 'File system layout', ar: 'تخطيط نظام الملفات' },
  desc: { en: 'Resolve a path inode by inode and read where the data blocks live.', ar: 'حلّ المسار عقدة بعقدة واقرأ موضع كتل البيانات.' },
  mount: function (root, ctx) {
    var fs = {
      '/': { ino: 2, type: 'dir', entries: { etc: 3, home: 4, var: 5 } },
      'etc': { ino: 3, type: 'dir', entries: { 'passwd': 9, 'hosts': 10 } },
      'home': { ino: 4, type: 'dir', entries: { ahmed: 6 } },
      'home/ahmed': { ino: 6, type: 'dir', entries: { 'notes.txt': 7, 'kernel.c': 8 } },
      'var': { ino: 5, type: 'dir', entries: { log: 11 } }
    };
    var files = {
      'notes.txt': { ino: 7, size: 3082, mode: '-rw-r--r--', links: 1, blocks: [401, 402], indirect: false },
      'kernel.c': { ino: 8, size: 184320, mode: '-rw-r--r--', links: 1, blocks: [512, 513, 514, 515, 516, 517], indirect: true },
      'passwd': { ino: 9, size: 2211, mode: '-rw-r--r--', links: 1, blocks: [620], indirect: false },
      'hosts': { ino: 10, size: 224, mode: '-rw-r--r--', links: 1, blocks: [621], indirect: false }
    };
    var host = el('div'); root.appendChild(host);
    var log = logger(root);
    var bar = el('div', 'controls'); root.appendChild(bar);
    Object.keys(files).forEach(function (f) {
      bar.appendChild(btn(f, function () { resolve(f); }));
    });
    function resolve(name) {
      log.clear();
      var path = null;
      Object.keys(fs).forEach(function (p) { if (fs[p].entries && fs[p].entries[name]) path = p; });
      if (!path) return;
      var steps = ['/', path === '/' ? '' : path].filter(Boolean);
      log.add(L(ctx, 'open("' + name + '") → path resolution starts at inode 2 (root)', 'open("' + name + '") ← يبدأ حل المسار من العقدة 2 (الجذر)'));
      var cur = '/';
      var segs = (path === '/' ? '' : path).split('/').filter(Boolean);
      segs.forEach(function (s) {
        var ino = fs[cur].ino;
        log.add(L(ctx, '  read dir inode ' + ino + ' → find "' + s + '" → inode ' + fs[cur].entries[s], '  اقرأ عقدة المجلد ' + ino + ' ← جد "' + s + '" ← العقدة ' + fs[cur].entries[s]));
        cur = cur === '/' ? s : cur + '/' + s;
      });
      var ino = fs[cur].entries[name];
      var f = files[name];
      log.add(L(ctx, '  found ' + name + ' → inode ' + ino + ', mode ' + f.mode + ', ' + f.size + ' bytes', '  وُجد ' + name + ' ← العقدة ' + ino + '، الوضع ' + f.mode + '، الحجم ' + f.size + ' بايت'), 'ok');
      host.innerHTML = '';
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Inode field', 'حقل العقدة') + '</th><th>' + L(ctx, 'Value', 'القيمة') + '</th></tr></thead><tbody>' +
        '<tr><td>inode</td><td class="mono">' + f.ino + '</td></tr>' +
        '<tr><td>mode</td><td class="mono">' + f.mode + '</td></tr>' +
        '<tr><td>size</td><td class="mono">' + f.size + '</td></tr>' +
        '<tr><td>links</td><td class="mono">' + f.links + '</td></tr>' +
        '<tr><td>' + L(ctx, 'direct blocks', 'كتل مباشرة') + '</td><td class="mono">' + f.blocks.slice(0, 4).join(', ') + '</td></tr>' +
        '<tr><td>' + L(ctx, 'indirect block', 'كتلة غير مباشرة') + '</td><td class="mono">' + (f.indirect ? f.blocks.slice(4).join(', ') + ' (' + L(ctx, 'via a pointer block', 'عبر كتلة مؤشرات') + ')' : '—') + '</td></tr>' +
        '</tbody>';
      host.appendChild(tb);
      host.appendChild(el('p', 'small', L(ctx, 'The inode holds metadata and block pointers, not the name. The name lives in the directory entry that points at the inode, which is why a hard link is just a second name for the same inode and why deleting a file only decrements the link count.', 'العقدة تحمل البيانات الوصفية ومؤشرات الكتل، لا الاسم. الاسم في مدخل المجلد الذي يشير إلى العقدة، ولهذا يكون الرابط الصلب اسمًا ثانيًا لنفس العقدة، ولهذا لا يزيد حذف الملف إلا بإنقاص عدد الروابط.')));
    }
    resolve('notes.txt');
  }
};

/* ================= 13. disk scheduling ================= */
window.KS.sims.disk = {
  title: { en: 'I/O scheduling', ar: 'جدولة الإدخال والإخراج' },
  desc: { en: 'Head movement for FCFS, SSTF, SCAN and C-SCAN on the same queue.', ar: 'حركة الرأس في FCFS وSSTF وSCAN وC-SCAN على نفس الطابور.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var reqs = el('input'); reqs.type = 'text'; reqs.value = '98,183,37,122,14,124,65,67'; reqs.size = 30;
    var head = el('input'); head.type = 'number'; head.value = 53; head.min = 0; head.max = 199; head.style.width = '70px';
    bar.appendChild(label(L(ctx, 'Request queue', 'طابور الطلبات'), reqs));
    bar.appendChild(label(L(ctx, 'Head position', 'موضع الرأس'), head));
    var host = el('div'); root.appendChild(host);
    var log = logger(root);

    function go() {
      var q = reqs.value.split(/[,\s]+/).map(Number).filter(function (x) { return x >= 0 && x < 200; });
      var h0 = Math.max(0, Math.min(199, +head.value || 0));
      var algos = {
        FCFS: function () { return q.slice(); },
        SSTF: function () {
          var left = q.slice(), cur = h0, order = [];
          while (left.length) { left.sort(function (a, b) { return Math.abs(a - cur) - Math.abs(b - cur); }); var n = left.shift(); order.push(n); cur = n; }
          return order;
        },
        SCAN: function () {
          var left = q.slice().sort(function (a, b) { return a - b; });
          var right = left.filter(function (x) { return x >= h0; }), lft = left.filter(function (x) { return x < h0; }).reverse();
          return right.concat(lft);
        },
        'C-SCAN': function () {
          var left = q.slice().sort(function (a, b) { return a - b; });
          var right = left.filter(function (x) { return x >= h0; }), lft = left.filter(function (x) { return x < h0; });
          return right.concat(lft);
        }
      };
      host.innerHTML = ''; log.clear();
      var results = [];
      Object.keys(algos).forEach(function (name) {
        var order = algos[name](), cur = h0, move = 0;
        order.forEach(function (r) { move += Math.abs(r - cur); cur = r; });
        results.push({ name: name, order: order, move: move });
      });
      var svg = sv('svg', { viewBox: '0 0 560 ' + (70 + results.length * 70) });
      var scale = 500 / 200;
      results.forEach(function (r, ri) {
        var y = 46 + ri * 70;
        sv('line', { x1: 30, y1: y, x2: 530, y2: y, stroke: 'var(--line)' }, svg);
        var cur = h0;
        r.order.forEach(function (v, i) {
          var x1 = 30 + cur * scale, x2 = 30 + v * scale;
          sv('line', { x1: x1, y1: y - 14, x2: x2, y2: y - 14, stroke: i === 0 ? 'var(--accent-2)' : 'var(--accent)', 'stroke-width': 1.2, opacity: 0.85 }, svg);
          sv('circle', { cx: x2, cy: y - 14, r: 2.6, fill: 'var(--accent)' }, svg);
          cur = v;
        });
        var t = sv('text', { x: 30, y: y - 24, fill: 'var(--text-2)', 'font-size': 10 }, svg);
        t.textContent = r.name + ' — ' + r.move + ' ' + L(ctx, 'cylinders', 'أسطوانة');
      });
      host.appendChild(svg);
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Algorithm', 'الخوارزمية') + '</th><th>' + L(ctx, 'Total head movement', 'إجمالي حركة الرأس') + '</th><th>' + L(ctx, 'Average per request', 'المتوسط للطلب') + '</th></tr></thead><tbody>' +
        results.map(function (r) { return '<tr><td>' + r.name + '</td><td class="mono">' + r.move + '</td><td class="mono">' + (r.move / Math.max(1, q.length)).toFixed(1) + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      host.appendChild(el('p', 'small', L(ctx, 'SSTF always takes the nearest request, which minimises movement now and starves far requests forever. SCAN sweeps like an elevator, and C-SCAN wraps back to the start so every cylinder gets bounded service. Real kernels use variants of these plus merging and plugging of adjacent requests.', 'يأخذ SSTF أقرب طلب دائمًا فيقلل الحركة الآن ويجوّع الطلبات البعيدة. وSCAN يمسح كالمصعد، وC-SCAN يعود إلى البداية فيضمن خدمة محدودة لكل أسطوانة. والأنوية الحقيقية تستخدم صورًا منها مع دمج الطلبات المتجاورة.')));
    }
    go();
  }
};

/* ================= 14. syscall tracer ================= */
window.KS.sims.syscall = {
  title: { en: 'System call tracer', ar: 'متتبع نداءات النظام' },
  desc: { en: 'Follow a program across the user/kernel boundary, one call at a time.', ar: 'تابع برنامجًا يعبر حدود المستخدم والنواة، نداءً بعد نداء.' },
  mount: function (root, ctx) {
    var program = [
      { c: 'open("notes.txt", O_RDONLY)', nr: 2, ret: '3', note: 'fd 3 returned' },
      { c: 'read(3, buf, 4096)', nr: 0, ret: '3082', note: 'bytes read into buf' },
      { c: 'write(1, buf, 3082)', nr: 1, ret: '3082', note: 'written to stdout' },
      { c: 'close(3)', nr: 3, ret: '0', note: 'fd released' },
      { c: 'exit(0)', nr: 60, ret: '—', note: 'process terminates' }
    ];
    var i = 0;
    var host = el('div'); root.appendChild(host);
    var bar = el('div', 'controls'); root.appendChild(bar);
    var nextB = btn(L(ctx, 'Step', 'خطوة'), function () { step(); }, 'primary'); bar.appendChild(nextB);
    bar.appendChild(btn(L(ctx, 'Reset', 'تصفير'), function () { i = 0; paint(); }));
    var log = logger(root);

    function step() {
      if (i >= program.length) { log.add(L(ctx, 'Program finished.', 'انتهى البرنامج.'), 'ok'); return; }
      var p = program[i];
      log.add(L(ctx, 'user mode → syscall instruction → kernel mode', 'وضع المستخدم ← تعليمة syscall ← وضع النواة'));
      log.add('  ' + p.c + '   rax=' + p.nr + '  → ' + p.ret + '   (' + p.note + ')', 'ok');
      i++;
      paint();
    }
    function paint() {
      host.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 560 190' });
      sv('rect', { x: 20, y: 20, width: 520, height: 60, rx: 6, fill: 'var(--panel-2)', stroke: 'var(--line)' }, svg);
      sv('rect', { x: 20, y: 110, width: 520, height: 60, rx: 6, fill: 'color-mix(in srgb,var(--accent) 10%,var(--panel-2))', stroke: 'var(--accent)' }, svg);
      var a = sv('text', { x: 40, y: 50, fill: 'var(--text-2)', 'font-size': 11 }, svg); a.textContent = L(ctx, 'user mode — your program', 'وضع المستخدم — برنامجك');
      var b = sv('text', { x: 40, y: 140, fill: 'var(--text-2)', 'font-size': 11 }, svg); b.textContent = L(ctx, 'kernel mode — sys_call_table', 'وضع النواة — جدول نداءات النظام');
      var arrow = sv('line', { x1: 300, y1: 80, x2: 300, y2: 110, stroke: 'var(--accent)', 'stroke-width': 2 }, svg);
      var t = sv('text', { x: 308, y: 96, fill: 'var(--accent)', 'font-size': 10 }, svg); t.textContent = 'syscall / sysret';
      host.appendChild(svg);
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>#</th><th>' + L(ctx, 'Call', 'النداء') + '</th><th>rax</th><th>' + L(ctx, 'Return', 'المُعاد') + '</th></tr></thead><tbody>' +
        program.map(function (p, k) { return '<tr' + (k < i ? ' style="opacity:.55"' : '') + '><td>' + (k + 1) + '</td><td class="mono">' + p.c + '</td><td class="mono">' + p.nr + '</td><td class="mono">' + (k < i ? p.ret : '') + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      stats(host, [[L(ctx, 'calls made', 'نداءات نُفّذت'), i + '/' + program.length], [L(ctx, 'mode switches', 'تحولات الوضع'), String(i * 2)]]);
      host.appendChild(el('p', 'small', L(ctx, 'The syscall number in rax selects the kernel function; the arguments ride in rdi, rsi, rdx, r10, r8 and r9. The kernel validates every pointer before touching it, because it cannot trust anything the user process passes in.', 'رقم النداء في rax يحدد دالة النواة، والوسائط في rdi وrsi وrdx وr10 وr8 وr9. وتتحقق النواة من كل مؤشر قبل استخدامه لأنها لا تثق بشيء يمرره المستخدم.')));
    }
    paint();
  }
};

/* ================= 15. IPC cost ================= */
window.KS.sims.ipc = {
  title: { en: 'IPC cost comparison', ar: 'مقارنة تكلفة التواصل' },
  desc: { en: 'Copies, syscalls and switches for three ways to move a message.', ar: 'النسخ والنداءات والتحولات لثلاث طرق لنقل رسالة.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var size = el('input'); size.type = 'number'; size.value = 4096; size.min = 64; size.max = 1048576; size.step = 64; size.style.width = '100px';
    bar.appendChild(label(L(ctx, 'Message size (bytes)', 'حجم الرسالة (بايت)'), size));
    var host = el('div'); root.appendChild(host);
    var log = logger(root);
    function go() {
      var n = Math.max(64, +size.value || 4096);
      var rows = [
        { name: L(ctx, 'pipe', 'أنبوب'), copies: 2, syscalls: 2, switches: 2, note: L(ctx, 'write() copies into the pipe buffer; read() copies out. Both ends are file descriptors.', 'write() ينسخ إلى مخزن الأنبوب، وread() ينسخ خارجه. الطرفان واصفات ملفات.') },
        { name: L(ctx, 'Unix socket', 'مقبس يونكس'), copies: 2, syscalls: 2, switches: 2, note: L(ctx, 'Same copies, plus socket bookkeeping; can carry file descriptors with SCM_RIGHTS.', 'نفس النسخ مع إدارة مقبس، ويمكنه نقل واصفات ملفات عبر SCM_RIGHTS.') },
        { name: L(ctx, 'shared memory', 'ذاكرة مشتركة'), copies: 0, syscalls: 2, switches: 0, note: L(ctx, 'mmap() once, then both processes read the same physical pages. Synchronisation is your problem.', 'mmap() مرة واحدة، ثم يقرأ الطرفان نفس الصفحات الفعلية. أما المزامنة فعليك.') }
      ];
      host.innerHTML = ''; log.clear();
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Mechanism', 'الآلية') + '</th><th>' + L(ctx, 'Copies', 'النسخ') + '</th><th>' + L(ctx, 'Syscalls', 'النداءات') + '</th><th>' + L(ctx, 'Mode switches', 'تحولات الوضع') + '</th><th>' + L(ctx, 'Bytes copied', 'بايتات منسوخة') + '</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + r.name + '</td><td class="mono">' + r.copies + '</td><td class="mono">' + r.syscalls + '</td><td class="mono">' + r.switches + '</td><td class="mono">' + (r.copies * n).toLocaleString() + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      rows.forEach(function (r) { log.add(r.name + ': ' + r.note); });
      host.appendChild(el('p', 'small', L(ctx, 'A pipe is a kernel buffer: every byte crosses the boundary twice. Shared memory removes the copies entirely, which is why databases and browsers use it for large payloads and keep a pipe or socket only for notification.', 'الأنبوب مخزن في النواة: كل بايت يعبر الحدود مرتين. والذاكرة المشتركة تلغي النسخ تمامًا، ولهذا تستخدمها قواعد البيانات والمتصفحات للحمولات الكبيرة وتُبقي أنبوبًا أو مقبسًا للإشعار فقط.')));
    }
    go();
  }
};

/* ================= 16. container anatomy ================= */
window.KS.sims.containers = {
  title: { en: 'Container anatomy', ar: 'تشريح الحاوية' },
  desc: { en: 'Turn an ordinary process into a container, one primitive at a time.', ar: 'حوّل عملية عادية إلى حاوية، بدائية بعد الأخرى.' },
  mount: function (root, ctx) {
    var state = { pid: false, mnt: false, net: false, uts: false, user: false, cg: false };
    var host = el('div'); root.appendChild(host);
    var bar = el('div', 'controls'); root.appendChild(bar);
    var names = { pid: 'PID', mnt: 'mount', net: 'network', uts: 'UTS', user: 'user', cg: 'cgroup v2' };
    Object.keys(state).forEach(function (k) {
      var cb = el('input'); cb.type = 'checkbox';
      cb.addEventListener('change', function () { state[k] = cb.checked; paint(); });
      bar.appendChild(label(names[k], cb));
    });
    function paint() {
      host.innerHTML = '';
      var rows = [
        [L(ctx, 'hostname', 'اسم المضيف'), state.uts ? 'container-7f3a' : 'build-host-01'],
        [L(ctx, 'PID of this process', 'معرّف هذه العملية'), state.pid ? '1' : '48213'],
        [L(ctx, 'visible processes', 'العمليات المرئية'), state.pid ? '3' : '214'],
        [L(ctx, 'network interfaces', 'واجهات الشبكة'), state.net ? 'eth0 172.17.0.2/16' : 'eth0, wlan0, docker0, lo (shared)'],
        [L(ctx, 'filesystem root', 'جذر نظام الملفات'), state.mnt ? '/var/lib/…/merged (overlay)' : '/ (host root)'],
        [L(ctx, 'uid 0 maps to', 'المستخدم 0 يُقابل'), state.user ? 'uid 100999 on the host' : 'uid 0 on the host'],
        [L(ctx, 'memory limit', 'حد الذاكرة'), state.cg ? '512 MiB (memory.max)' : 'unlimited']
      ];
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'What the process sees', 'ما تراه العملية') + '</th><th>' + L(ctx, 'Value', 'القيمة') + '</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="mono">' + r[1] + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      var on = Object.keys(state).filter(function (k) { return state[k]; }).length;
      stats(host, [[L(ctx, 'primitives on', 'بدائيات مفعّلة'), on + '/6'], [L(ctx, 'kernel shared', 'نواة مشتركة'), L(ctx, 'yes', 'نعم')], [L(ctx, 'hypervisor', 'هايبرفايزر'), L(ctx, 'none', 'لا يوجد')]]);
      host.appendChild(el('p', 'small', L(ctx, 'A container is a process with a different view of the machine: namespaces change what it can see, cgroups change how much it can use, and the overlay filesystem changes what it sees as /. There is no second kernel, which is why containers start in milliseconds and why a kernel bug is shared by everything on the host.', 'الحاوية عملية ترى الجهاز بشكل مختلف: مساحات الأسماء تغيّر ما تراه، ومجموعات التحكم تغيّر ما تستطيع استهلاكه، ونظام الملفات المتراكب يغيّر ما تراه كجذر /. ولا توجد نواة ثانية، ولهذا تبدأ الحاويات في أجزاء من الثانية، ولهذا تصيب ثغرة النواة كل شيء على المضيف.')));
    }
    paint();
  }
};

/* ================= 17. pipeline ================= */
window.KS.sims.pipeline = {
  title: { en: 'Pipeline simulator', ar: 'محاكي خط الأنابيب' },
  desc: { en: 'Five stages, hazards, forwarding and a branch. Count the wasted cycles.', ar: 'خمس مراحل ومخاطر وتوجيه وتفرع. عُدّ الدورات المهدورة.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var fwd = el('input'); fwd.type = 'checkbox'; fwd.checked = true;
    var predict = opt(['not-taken', 'taken'], [L(ctx, 'predict not taken', 'تنبؤ بعدم الأخذ'), L(ctx, 'predict taken', 'تنبؤ بالأخذ')]);
    bar.appendChild(label(L(ctx, 'Forwarding', 'التوجيه'), fwd));
    bar.appendChild(label(L(ctx, 'Branch prediction', 'التنبؤ بالتفرع'), predict));
    bar.appendChild(btn(L(ctx, 'Run', 'شغّل'), function () { go(); }, 'primary'));
    var host = el('div'); root.appendChild(host);

    function go() {
      var prog = [
        { t: 'lw  r4, 0(r1)', kind: 'load', dst: 'r4', src: ['r1'] },
        { t: 'add r5, r4, r2', kind: 'alu', dst: 'r5', src: ['r4', 'r2'] },
        { t: 'sub r6, r5, r3', kind: 'alu', dst: 'r6', src: ['r5', 'r3'] },
        { t: 'beq r6, r0, +8', kind: 'branch', dst: null, src: ['r6', 'r0'], taken: true },
        { t: 'add r7, r6, r1', kind: 'alu', dst: 'r7', src: ['r6', 'r1'] },
        { t: 'sw  r7, 4(r1)', kind: 'store', dst: null, src: ['r7', 'r1'] }
      ];
      var rows = [], cycle = 0, stalls = 0;
      prog.forEach(function (ins, i) {
        var start = cycle;
        if (i > 0) {
          var prev = prog[i - 1];
          if (prev.dst && ins.src.indexOf(prev.dst) !== -1) {
            var penalty = prev.kind === 'load' ? (fwd.checked ? 1 : 2) : (fwd.checked ? 0 : 2);
            start += penalty; stalls += penalty;
          }
        }
        if (i > 0 && prog[i - 1].kind === 'branch') {
          var mispredict = (predict.value === 'not-taken') === prog[i - 1].taken;
          if (mispredict) { start += 2; stalls += 2; }
        }
        cycle = start + 1;
        rows.push({ ins: ins, start: start });
      });
      var total = rows[rows.length - 1].start + 5;
      host.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 600 ' + (60 + rows.length * 30) });
      var cw = Math.min(26, 480 / total);
      var stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
      rows.forEach(function (r, ri) {
        var y = 40 + ri * 30;
        var t = sv('text', { x: 4, y: y + 12, fill: 'var(--text-2)', 'font-size': 10, 'font-family': 'var(--font-mono)' }, svg);
        t.textContent = r.ins.t;
        stages.forEach(function (s, si) {
          sv('rect', { x: 150 + (r.start + si) * cw, y: y, width: cw - 1, height: 20, rx: 2, fill: 'color-mix(in srgb,var(--accent) 26%,var(--panel-2))', stroke: 'var(--accent)' }, svg);
          if (cw > 18) { var tt = sv('text', { x: 150 + (r.start + si) * cw + cw / 2, y: y + 11, fill: 'var(--text-2)', 'font-size': 8, 'text-anchor': 'middle' }, svg); tt.textContent = s; }
        });
      });
      host.appendChild(svg);
      stats(host, [
        [L(ctx, 'instructions', 'التعليمات'), String(prog.length)],
        [L(ctx, 'cycles', 'الدورات'), String(total)],
        [L(ctx, 'CPI', 'دورة/تعليمة'), (total / prog.length).toFixed(2)],
        [L(ctx, 'stall cycles', 'دورات تعطل'), String(stalls)]
      ]);
      host.appendChild(el('p', 'small', L(ctx, 'Forwarding passes a result from one stage to the next without waiting for the register write, so most ALU-to-ALU dependencies cost nothing. A load followed immediately by a use still costs one cycle, because the data only arrives at the end of MEM. A mispredicted branch throws away the instructions already fetched.', 'التوجيه يمرر النتيجة من مرحلة إلى التالية دون انتظار كتابة السجل، فمعظم التبعيات بين تعليمات الحساب لا تكلف شيئًا. لكن تحميلًا يتبعه استخدام مباشر يكلف دورة، لأن البيانات تصل في نهاية MEM. والتنبؤ الخاطئ بالتفرع يهدر التعليمات التي جُلبت بالفعل.')));
    }
    go();
  }
};

/* ================= 18. cache simulator ================= */
window.KS.sims.cache = {
  title: { en: 'Cache simulator', ar: 'محاكي الذاكرة المخبئية' },
  desc: { en: 'Sets, ways, block size and an address stream.', ar: 'مجموعات وطرق وحجم كتلة وسلسلة عناوين.' },
  mount: function (root, ctx) {
    var bar = el('div', 'controls'); root.appendChild(bar);
    var sets = el('input'); sets.type = 'number'; sets.value = 64; sets.min = 8; sets.max = 256; sets.step = 8; sets.style.width = '70px';
    var ways = opt(['1', '2', '4', '8'], ['direct-mapped (1)', '2-way', '4-way', '8-way']);
    var bsz = opt(['16', '32', '64'], ['16 B', '32 B', '64 B']);
    var pat = opt(['seq', 'stride', 'random'], [L(ctx, 'sequential', 'متسلسل'), L(ctx, 'stride 4 KiB', 'خطوة ٤ ك.ب'), L(ctx, 'random', 'عشوائي')]);
    bar.appendChild(label(L(ctx, 'Sets', 'المجموعات'), sets));
    bar.appendChild(label(L(ctx, 'Associativity', 'الترابط'), ways));
    bar.appendChild(label(L(ctx, 'Block size', 'حجم الكتلة'), bsz));
    bar.appendChild(label(L(ctx, 'Pattern', 'النمط'), pat));
    bar.appendChild(btn(L(ctx, 'Run 2000 accesses', 'شغّل ٢٠٠٠ وصول'), function () { go(); }, 'primary'));
    var host = el('div'); root.appendChild(host);

    function go() {
      var S = Math.max(8, Math.min(256, +sets.value || 64)), W = +ways.value, B = +bsz.value;
      var cache = [], lru = [], hits = 0, misses = 0, trace = [];
      for (var i = 0; i < S; i++) { cache.push([]); lru.push([]); }
      var addr = 0;
      for (var k = 0; k < 2000; k++) {
        if (pat.value === 'seq') addr += B;
        else if (pat.value === 'stride') addr += 4096;
        else addr = Math.floor(Math.random() * 1 << 24);
        var block = Math.floor(addr / B), idx = block % S, tag = Math.floor(block / S);
        var set = cache[idx], hit = set.indexOf(tag) !== -1;
        if (hit) { hits++; lru[idx].splice(lru[idx].indexOf(tag), 1); lru[idx].push(tag); }
        else {
          misses++;
          if (set.length >= W) { var victim = lru[idx].shift(); set.splice(set.indexOf(victim), 1); }
          set.push(tag); lru[idx].push(tag);
        }
        if (k < 10) trace.push({ addr: addr, tag: tag, idx: idx, off: addr % B, hit: hit });
      }
      host.innerHTML = '';
      var tb = el('table');
      tb.innerHTML = '<thead><tr><th>' + L(ctx, 'Address', 'العنوان') + '</th><th>tag</th><th>set</th><th>offset</th><th></th></tr></thead><tbody>' +
        trace.map(function (r) { return '<tr><td class="mono">0x' + r.addr.toString(16) + '</td><td class="mono">0x' + r.tag.toString(16) + '</td><td class="mono">' + r.idx + '</td><td class="mono">' + r.off + '</td><td>' + (r.hit ? '<span style="color:var(--good)">hit</span>' : '<span style="color:var(--bad)">miss</span>') + '</td></tr>'; }).join('') + '</tbody>';
      host.appendChild(tb);
      stats(host, [
        [L(ctx, 'hit rate', 'نسبة الإصابة'), (hits / 2000 * 100).toFixed(1) + '%'],
        [L(ctx, 'hits', 'إصابات'), String(hits)],
        [L(ctx, 'misses', 'فقدان'), String(misses)],
        [L(ctx, 'capacity', 'السعة'), (S * W * B / 1024).toFixed(0) + ' KiB']
      ]);
      host.appendChild(el('p', 'small', L(ctx, 'A sequential stream of full blocks hits every time after the first access: the block you need is the block you just fetched. A 4 KiB stride over a 4 KiB cache evicts every line before you come back to it — the classic cache-thrashing pattern behind array traversal in the wrong order.', 'السلسلة المتسلسلة على كتل كاملة تُصيب كل مرة بعد الأولى، لأن الكتلة المطلوبة هي التي جلبتها للتو. أما خطوة ٤ ك.ب على ذاكرة ٤ ك.ب فتطرد كل سطر قبل عودتك إليه، وهو نمط تقطيع الذاكرة المخبئية الكلاسيكي وراء اجتياز المصفوفات بترتيب خاطئ.')));
    }
    go();
  }
};

/* ================= 19. MESI ================= */
window.KS.sims.mesi = {
  title: { en: 'MESI coherence traffic', ar: 'حركة تماسك MESI' },
  desc: { en: 'Two cores, one cache line, and every invalidation between them.', ar: 'نواتان وسطر واحد وكل إبطال بينهما.' },
  mount: function (root, ctx) {
    var state = { c0: 'I', c1: 'I' }, bus = 0, ops = 0;
    var host = el('div'); root.appendChild(host);
    var bar = el('div', 'controls'); root.appendChild(bar);
    var log = logger(root);
    function op(core, write) {
      ops++;
      var me = core === 0 ? 'c0' : 'c1', other = core === 0 ? 'c1' : 'c0';
      var s = state[me], o = state[other];
      if (!write) {
        if (s === 'M') { state[other] = 'S'; state[me] = 'S'; bus++; log.add(core + ' read: was M, write back and share → both S (bus traffic)'); }
        else if (s === 'E') { state[me] = 'S'; log.add(core + ' read: was E, another sharer appears → S'); }
        else if (s === 'S') { log.add(core + ' read: hit in S'); }
        else {
          if (o === 'M') { state[other] = 'S'; bus++; log.add(core + ' read miss: other core was M → flush and share, both S'); }
          else if (o === 'E' || o === 'S') { state[other] = 'S'; bus++; log.add(core + ' read miss: shared line fetched → S'); }
          else { log.add(core + ' read miss: nobody has it → E (clean, exclusive)'); }
          state[me] = o === 'I' ? 'E' : 'S';
        }
      } else {
        if (s === 'M') { log.add(core + ' write: hit in M, silent'); }
        else if (s === 'E') { state[me] = 'M'; log.add(core + ' write: hit in E, upgrade to M with no bus traffic'); }
        else {
          if (o !== 'I') { bus++; log.add(core + ' write: invalidate the other core (bus RdX) → ' + other + ' goes I', 'bad'); }
          else log.add(core + ' write miss: fetch for ownership → M');
          state[other] = 'I'; state[me] = 'M';
        }
      }
      paint();
    }
    [[0, false, 'C0 read'], [0, true, 'C0 write'], [1, false, 'C1 read'], [1, true, 'C1 write']].forEach(function (b) {
      bar.appendChild(btn(b[2], function () { op(b[0], b[1]); }));
    });
    bar.appendChild(btn(L(ctx, 'Reset', 'تصفير'), function () { state = { c0: 'I', c1: 'I' }; bus = 0; ops = 0; log.clear(); paint(); }));

    function paint() {
      host.innerHTML = '';
      var svg = sv('svg', { viewBox: '0 0 520 200' });
      [['c0', 110], ['c1', 340]].forEach(function (c) {
        var st = state[c[0]];
        var col = st === 'M' ? 'var(--bad)' : st === 'E' ? 'var(--good)' : st === 'S' ? 'var(--accent-2)' : 'var(--muted)';
        sv('rect', { x: c[1], y: 40, width: 140, height: 70, rx: 8, fill: 'var(--panel-2)', stroke: col, 'stroke-width': 2 }, svg);
        var t = sv('text', { x: c[1] + 70, y: 65, fill: 'var(--text-2)', 'font-size': 11, 'text-anchor': 'middle' }, svg);
        t.textContent = c[0].toUpperCase() + ' cache';
        var t2 = sv('text', { x: c[1] + 70, y: 90, fill: col, 'font-size': 18, 'text-anchor': 'middle', 'font-family': 'var(--font-mono)' }, svg);
        t2.textContent = st;
      });
      sv('line', { x1: 110, y1: 140, x2: 480, y2: 140, stroke: 'var(--line)', 'stroke-width': 2 }, svg);
      var t3 = sv('text', { x: 295, y: 160, fill: 'var(--muted)', 'font-size': 10, 'text-anchor': 'middle' }, svg);
      t3.textContent = L(ctx, 'shared bus — invalidations travel here', 'الناقل المشترك — تمر عليه الإبطالات');
      host.appendChild(svg);
      stats(host, [[L(ctx, 'C0 line', 'سطر C0'), state.c0], [L(ctx, 'C1 line', 'سطر C1'), state.c1], [L(ctx, 'bus transactions', 'معاملات الناقل'), String(bus)], [L(ctx, 'operations', 'العمليات'), String(ops)]]);
      host.appendChild(el('p', 'small', L(ctx, 'M = modified and unique, E = clean and unique, S = clean and possibly shared, I = invalid. A write only stays silent when the line is already M or E; sharing is what costs bus traffic, and that is why two threads writing different variables on the same cache line run far slower than they should.', 'M معدّل وحصري، وE نظيف وحصري، وS نظيف وقد يكون مشتركًا، وI باطل. الكتابة تصمت فقط عندما يكون السطر M أو E، والمشاركة هي ما يكلف معاملات ناقل، ولهذا يعمل خيطان يكتبان متغيرين مختلفين في نفس السطر أبطأ بكثير مما ينبغي.')));
    }
    paint();
  }
};
})();
