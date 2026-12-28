/* Kernelography — chapter illustrations.
   Each chapter gets one isometric scene: the objects of the mechanism drawn as
   physical hardware on a plinth, with the labels sitting on the objects. */
(function () {
'use strict';
var Iso = window.KS.Iso;
var esc = window.KS.isoEsc;

function scene(uid, aria, fn) {
  var iso = new Iso(uid, 358, 292);
  return iso.svg(720, 500, fn(iso), aria);
}
function plinth(iso, cx, cy, w, d, label, mat) {
  var x = cx - w / 2, y = cy - d / 2;
  var s = iso.shadow(x, y, w, d, { spread: 1.08 });
  s += iso.box(x, y, 0, w, d, 16, mat || 'wood');
  if (label) s += iso.faceText(cx, y + d - 22, 8, label, { m: 'up', s: 12 });
  return s;
}

var FIGS = {

/* ---------- 1. what an operating system is ---------- */
ch01: {
  cap: {
    en: 'Three layers on one plinth. Programs sit in user mode on top, the kernel owns the middle layer, and only the kernel is allowed to touch the hardware below.',
    ar: 'ثلاث طبقات على قاعدة واحدة: البرامج في وضع المستخدم في الأعلى، والنواة تملك الطبقة الوسطى، وهي وحدها المسموح لها بلمس العتاد في الأسفل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 380, 380, t('SYSTEM', 'النظام'));
    s += iso.box(-132, -132, 20, 264, 264, 34, 'metal');
    s += iso.topPlate(-114, -114, 54.6, 228, 228, 'graphite');
    s += iso.faceText(0, 132, 37, t('hardware', 'العتاد'), { s: 15, ink: true });
    s += iso.box(-108, -108, 72, 216, 216, 28, 'amber');
    s += iso.topPlate(-92, -92, 100.6, 184, 184, 'gold');
    s += iso.faceText(0, 108, 86, t('kernel', 'النواة'), { s: 16, ink: true });
    s += iso.box(-76, -76, 122, 152, 152, 24, 'blue');
    s += iso.topPlate(-56, -56, 146.6, 112, 112, 'teal');
    s += iso.faceText(0, 76, 134, t('user programs', 'برامج المستخدم'), { s: 12.5, ink: true });
    s += iso.box(-44, -40, 147, 26, 26, 12, 'paper');
    s += iso.box(-12, -40, 147, 26, 26, 12, 'paper');
    s += iso.box(-44, -8, 147, 26, 26, 12, 'paper');
    s += iso.arrow([62, 62, 122], [62, 62, 100], 'blue');
    s += iso.arrow([62, 62, 100], [62, 62, 122], 'amber');
    s += iso.pill(600, 150, t('system call', 'نداء النظام'), { w: 106 });
    s += iso.sarrow(560, 152, 470, 168, 'blue', true);
    s += iso.pill(112, 96, t('ring 3', 'الحلقة 3'), { w: 66, h: 20, s: 11 });
    s += iso.sarrow(150, 96, 236, 116, 'teal', true);
    s += iso.pill(112, 210, t('ring 0', 'الحلقة 0'), { w: 66, h: 20, s: 11 });
    s += iso.sarrow(150, 210, 250, 186, 'gold', true);
    return s;
  }
},

/* ---------- 2. processes and threads ---------- */
ch02: {
  cap: {
    en: 'A process is a stack of segments on the plinth. Two threads in the same process share the code, data and heap plates and get a stack of their own.',
    ar: 'العملية رصة من المقاطع على القاعدة. الخيطان في العملية نفسها يشتركان في ألواح الكود والبيانات والكومة، ولكل منهما مكدس خاص.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 400, 200, t('PROCESSES', 'العمليات'));
    function proc(cx, threads) {
      var g = '';
      g += iso.box(cx - 78, -58, 16, 156, 116, 7, 'graphite');
      var plates = [['code', 'teal'], ['data', 'green'], ['heap', 'amber'], ['stack', 'blue']];
      plates.forEach(function (p, i) {
        g += iso.box(cx - 70, -50, 26 + i * 13, 140, 100, 10, p[1]);
      });
      for (var f = 0; f < 3; f++) g += iso.box(cx - 62, -42 + f * 18, 74.4, 124, 9, 1.2, 'graphite');
      if (threads) {
        g += iso.box(cx - 26, -18, 74, 12, 12, 44, 'blue');
        g += iso.box(cx + 12, -18, 74, 12, 12, 44, 'blue');
        g += iso.topPlate(cx - 27, -19, 118.4, 14, 14, 'teal');
        g += iso.topPlate(cx + 11, -19, 118.4, 14, 14, 'teal');
      }
      return g;
    }
    s += proc(-100, false);
    s += proc(100, true);
    var marks = [['stack', 'المكدس', 69, -34], ['heap', 'الكومة', 56, -12], ['data', 'البيانات', 43, 12], ['code', 'الكود', 30, 34]];
    marks.forEach(function (m) {
      s += iso.label(-178, -50, m[2], t(m[0], m[1]), { dx: -62, dy: m[3], a: 'end', leader: true, s: 12 });
    });
    s += iso.label(100, -18, 122, t('2 threads, 2 stacks', 'خيطان ومكدسان'), { dx: 0, dy: -16, s: 11.5, c: 'dim' });
    s += iso.label(100, 58, 16, t('one PCB each', 'PCB لكل عملية'), { dx: 0, dy: 30, s: 11.5, c: 'dim' });
    return s;
  }
},

/* ---------- 3. CPU scheduling ---------- */
ch03: {
  cap: {
    en: 'A ready queue feeding one CPU. The scheduler takes the process at the head, runs it for a quantum, and puts it back or blocks it.',
    ar: 'طابور جاهزية يغذّي معالجًا واحدًا. يأخذ المجدول العملية في المقدمة، ويشغّلها لشريحة زمنية، ثم يعيدها أو يحجبها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 350, 250, t('SCHEDULER', 'المجدول'));
    s += iso.box(-170, -80, 16, 196, 46, 10, 'graphite');
    s += iso.faceText(-72, -34, 21, t('ready queue', 'طابور الجاهزية'), { s: 10.5 });
    for (var i = 0; i < 4; i++) s += iso.box(-160 + i * 46, -74, 26, 34, 34, 30, i === 0 ? 'amber' : 'paper');
    s += iso.box(-170, 22, 16, 196, 46, 10, 'graphite');
    s += iso.faceText(-72, 68, 21, t('wait queue', 'طابور الانتظار'), { s: 10.5 });
    s += iso.box(-160, 28, 26, 34, 34, 30, 'blue');
    s += iso.box(-114, 28, 26, 34, 34, 30, 'blue');
    s += iso.box(70, -60, 16, 110, 110, 58, 'metal');
    s += iso.box(84, -46, 74, 82, 82, 8, 'amber');
    s += iso.faceText(125, 50, 46, 'CPU', { s: 15 });
    s += iso.arrow([-24, -57, 60], [66, -57, 46], 'amber');
    s += iso.label(20, -57, 74, t('dispatch', 'إرسال'), { dx: 0, dy: -20, c: 'mono', s: 11 });
    s += iso.arrow([120, 56, 30], [120, 96, 30], 'blue', { dash: true });
    s += iso.label(120, 100, 30, t('block on I/O', 'حجب على الإدخال'), { dx: 0, dy: 18, c: 'mono', s: 11 });
    s += iso.label(-160, -74, 58, t('one quantum = 2 ticks', 'شريحة واحدة = دورتان'), { dx: 26, dy: -30, a: 'start', c: 'dim', s: 11, leader: true });
    return s;
  }
},

/* ---------- 6. virtual memory ---------- */
ch06: {
  cap: {
    en: 'Each level of the page table is a slab, and the walk follows one highlighted entry at a time from the virtual address down to a physical frame.',
    ar: 'كل مستوى من جدول الصفحات لوح، والمشي يتبع مدخلًا واحدًا مضاءً في كل مرة من العنوان الافتراضي حتى إطار فعلي.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('PAGE TABLES', 'جداول الصفحات'));
    function table(x, y, z, w, d, label, hi) {
      var g = iso.box(x, y, z, w, d, 12, 'graphite');
      g += iso.topPlate(x + 7, y + 7, z + 12.4, w - 14, d - 14, 'metal');
      var cw = (w - 26) / 3, cd = (d - 26) / 3;
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        var on = (i === hi[0] && j === hi[1]);
        g += iso.topPlate(x + 13 + i * cw, y + 13 + j * cd, z + 13, cw - 5, cd - 5, on ? 'amber' : 'graphite');
      }
      g += iso.faceText(x + w / 2, y + d, z + 6, label, { s: 11.5, light: true });
      return g;
    }
    s += table(-190, -120, 20, 155, 155, 'PML4', [1, 1]);
    s += table(-72, -84, 74, 128, 128, 'PDPT', [2, 0]);
    s += table(30, -46, 122, 108, 108, 'PD', [0, 2]);
    s += iso.label(-190, -120, 34, 'PML4', { dx: -16, dy: -14, a: 'end', c: 'mono', s: 11.5 });
    s += iso.label(-72, -84, 88, 'PDPT', { dx: 0, dy: -30, c: 'mono', s: 11.5 });
    s += iso.label(30, -46, 136, 'PD', { dx: 34, dy: -22, a: 'start', c: 'mono', s: 11.5 });
    s += iso.box(70, 60, 16, 140, 105, 14, 'graphite');
    for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) {
      s += iso.topPlate(80 + i * 43, 70 + j * 46, 30.6, 36, 40, (i === 1 && j === 0) ? 'amber' : 'metal');
    }
    s += iso.label(140, 165, 30, t('physical frame', 'إطار فعلي'), { dx: 46, dy: 30, a: 'start', s: 11.5, leader: true });
    s += iso.box(-205, 30, 44, 50, 36, 7, 'blue');
    s += iso.box(-152, 30, 44, 50, 36, 7, 'green');
    s += iso.box(-99, 30, 44, 50, 36, 7, 'amber');
    s += iso.label(-180, 30, 51, 'L1', { dx: 0, dy: -14, s: 11, c: 'mono' });
    s += iso.label(-127, 30, 51, 'L2', { dx: 0, dy: -14, s: 11, c: 'mono' });
    s += iso.label(-74, 30, 51, 'off', { dx: 0, dy: -14, s: 11, c: 'mono' });
    s += iso.label(-152, 66, 44, t('virtual address', 'العنوان الافتراضي'), { dx: 0, dy: 26, s: 11.5, c: 'dim' });
    s += iso.arrow([-140, 30, 51], [-130, -60, 26], 'amber');
    s += iso.arrow([-100, -100, 32], [-96, -80, 66], 'amber');
    s += iso.arrow([20, -60, 78], [40, -50, 110], 'amber');
    s += iso.arrow([110, 45, 122], [120, 80, 32], 'amber');
    s += iso.label(-140, -120, 40, t('one entry per level', 'مدخل واحد لكل مستوى'), { dx: -30, dy: -18, s: 11, c: 'dim' });
    return s;
  }
},

/* ---------- 15. cache ---------- */
ch15: {
  cap: {
    en: 'A cache drawn as a tray of cells: four ways across, one set per row. The address picks the set, the tag picks the way, and the offset picks the byte.',
    ar: 'الذاكرة المخبئية صينية خلايا: أربع طرق عرضًا، ومجموعة في كل صف. يختار العنوان المجموعة، ويختار الوسم الطريقة، وتختار الإزاحة البايت.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 450, 290, t('CACHE', 'الذاكرة المخبئية'));
    s += iso.box(-180, -110, 16, 280, 210, 12, 'graphite');
    var cw = 58, cd = 44;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      var onSet = (r === 2), onWay = (r === 2 && c === 1);
      s += iso.box(-170 + c * (cw + 5), -100 + r * (cd + 5), 28, cw, cd, 15, onWay ? 'gold' : onSet ? 'amber' : 'metal');
    }
    s += iso.label(-170, -100, 44, t('one set', 'مجموعة واحدة'), { dx: -14, dy: 44, a: 'end', s: 11.5, leader: true });
    s += iso.label(20, 60, 50, t('4 ways', '٤ طرق'), { dx: 30, dy: 40, s: 11.5, leader: true });
    s += iso.label(-112, 40, 44, t('one line', 'سطر واحد'), { dx: 0, dy: 40, s: 11, c: 'dim', leader: true });
    s += iso.box(-190, -150, 130, 56, 34, 6, 'blue');
    s += iso.box(-128, -150, 130, 56, 34, 6, 'green');
    s += iso.box(-66, -150, 130, 56, 34, 6, 'amber');
    s += iso.label(-162, -150, 136, t('tag', 'الوسم'), { dx: -14, dy: -20, a: 'end', s: 11, c: 'mono' });
    s += iso.label(-100, -150, 136, t('set', 'المجموعة'), { dx: 0, dy: -22, s: 11, c: 'mono' });
    s += iso.label(-38, -150, 136, t('offset', 'الإزاحة'), { dx: 16, dy: -20, a: 'start', s: 11, c: 'mono' });
    s += iso.pill(120, 128, t('the address', 'العنوان'), { w: 92, h: 22, s: 11.5 });
    s += iso.arrow([-80, -140, 126], [-70, -110, 40], 'amber');
    s += iso.label(60, -100, 44, t('hit: tag matches', 'إصابة: الوسم مطابق'), { dx: 40, dy: -10, a: 'start', s: 11.5, leader: true });
    return s;
  }
},

/* ---------- 16. DRAM and the MMU ---------- */
ch16: {
  cap: {
    en: 'A DIMM standing in its socket: two ranks of DRAM chips on one board, contacts along the bottom edge, and the row buffer inside each chip doing the real work.',
    ar: 'شريحة ذاكرة قائمة في مقبسها: صفّان من رقائق DRAM على لوح واحد، وتماسات على الحافة السفلى، ومخزن الصف داخل كل رقاقة هو ما يعمل فعلًا.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 240, t('MEMORY', 'الذاكرة'));
    s += iso.box(-160, -40, 16, 320, 84, 18, 'graphite');
    s += iso.faceText(0, 44, 25, t('socket', 'المقبس'), { s: 11.5, light: true });
    s += iso.box(-150, -26, 34, 300, 14, 160, 'pcb');
    s += iso.faceText(0, -12, 52, 'DIMM', { s: 17, light: true });
    s += iso.box(-150, -12, 34, 300, 5, 14, 'gold');
    for (var i = 0; i < 4; i++) {
      s += iso.box(-134 + i * 72, -12, 74, 52, 7, 34, 'graphite');
      s += iso.box(-134 + i * 72, -12, 120, 52, 7, 34, 'graphite');
    }
    s += iso.label(-96, -26, 196, t('rank 0', 'الصف 0'), { dx: -6, dy: -14, s: 11.5 });
    s += iso.label(120, -26, 196, t('rank 1', 'الصف 1'), { dx: 6, dy: -14, s: 11.5 });
    s += iso.label(-150, -12, 41, t('contacts', 'التماسات'), { dx: -34, dy: 22, a: 'end', s: 11, c: 'dim', leader: true });
    s += iso.label(-134, -5, 137, t('DRAM chips', 'رقائق DRAM'), { dx: -54, dy: -26, a: 'end', s: 11, c: 'dim', leader: true });
    s += iso.label(150, -26, 34, t('one rank = 64 bits wide', 'الصف الواحد = ٦٤ بت عرضًا'), { dx: 62, dy: 46, a: 'start', s: 11, c: 'dim', leader: true });
    return s;
  }
},

/* ---------- 4. concurrency ---------- */
ch04: {
  cap: {
    en: 'Two cores, one counter. Each does read, add, write, and without a lock the two sequences interleave and one increment disappears.',
    ar: 'نواتان وعدّاد واحد. كل نواة تقرأ وتجمع وتكتب، وبدون قفل تتشابك المتتاليتان فيضيع تحديث.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 400, 250, t('TWO THREADS, ONE COUNTER', 'خيطان وعدّاد واحد'));
    s += iso.box(-160, -50, 16, 96, 96, 48, 'metal');
    s += iso.topPlate(-148, -38, 64.6, 72, 72, 'graphite');
    s += iso.box(64, -50, 16, 96, 96, 48, 'metal');
    s += iso.topPlate(76, -38, 64.6, 72, 72, 'graphite');
    s += iso.box(-38, -22, 16, 76, 76, 26, 'amber');
    s += iso.arrow([-62, -2, 62], [-20, -2, 46], 'amber');
    s += iso.arrow([64, -2, 62], [22, -2, 46], 'blue');
    s += iso.label(-112, -50, 68, t('thread 1', 'الخيط 1'), { dx: 0, dy: -14, s: 11.5 });
    s += iso.label(112, -50, 68, t('thread 2', 'الخيط 2'), { dx: 0, dy: -14, s: 11.5 });
    s += iso.label(0, 54, 42, t('ctr = 1', 'العدّاد = ١'), { dx: 0, dy: 30, mono: true, s: 12 });
    s += iso.box(-40, 92, 16, 80, 44, 22, 'gold');
    s += iso.label(0, 136, 27, t('mutex', 'قفل'), { dx: 0, dy: 26, s: 11.5 });
    s += iso.label(-118, 100, 26, t('lost update: both read 0', 'تحديث ضائع: كلاهما قرأ 0'), { dx: 0, dy: 30, s: 11.5, c: 'dim' });
    return s;
  }
},

/* ---------- 5. deadlock ---------- */
ch05: {
  cap: {
    en: 'Four objects on one plinth: two processes, two resources, and a ring of waits. The cycle is the deadlock.',
    ar: 'أربعة أجسام على قاعدة: عمليتان وموردان وحلقة انتظار. الدورة هي الجمود.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 400, 300, t('DEADLOCK', 'الجمود التام'));
    s += iso.box(-150, -110, 16, 96, 96, 54, 'amber');
    s += iso.box(54, -110, 16, 96, 96, 54, 'blue');
    s += iso.box(54, 20, 16, 96, 96, 40, 'metal');
    s += iso.box(-150, 20, 16, 96, 96, 40, 'metal');
    s += iso.label(-102, -110, 76, 'P1', { dx: 0, dy: -14, mono: true, s: 13 });
    s += iso.label(102, -110, 76, 'P2', { dx: 0, dy: -14, mono: true, s: 13 });
    s += iso.label(102, 116, 62, 'R2', { dx: 0, dy: 24, mono: true, s: 13 });
    s += iso.label(-102, 116, 62, 'R1', { dx: 0, dy: 24, mono: true, s: 13 });
    s += iso.arrow([-102, -14, 60], [-102, 20, 52], 'green');
    s += iso.arrow([-54, 68, 52], [54, 68, 52], 'red', { dash: true });
    s += iso.arrow([102, 20, 60], [102, -14, 60], 'green');
    s += iso.arrow([54, -14, 60], [-54, -14, 60], 'red', { dash: true });
    s += iso.pill(360, 200, t('circular wait', 'انتظار دائري'), { w: 116, h: 24 });
    return s;
  }
},

/* ---------- 7. file systems ---------- */
ch07: {
  cap: {
    en: 'The directory slab holds names, the inode slab holds the pointers, and the data blocks sit behind it. Everything a file is, is those three.',
    ar: 'لوح المجلد يحمل الأسماء، ولوح inode يحمل المؤشرات، وكتل البيانات خلفه. الملف هو هذه الثلاثة.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 280, t('FILE SYSTEM', 'نظام الملفات'));
    s += iso.box(-190, -60, 16, 120, 150, 14, 'graphite');
    for (var i = 0; i < 3; i++) s += iso.topPlate(-182, -50 + i * 46, 30.6, 104, 38, 'metal');
    s += iso.label(-130, -60, 34, t('directory', 'المجلد'), { dx: -8, dy: -26, s: 11.5 });
    s += iso.box(-40, -60, 16, 130, 150, 16, 'graphite');
    s += iso.topPlate(-30, -50, 32.6, 110, 130, 'gold');
    s += iso.label(25, -60, 36, t('inode', 'inode'), { dx: 0, dy: -26, s: 11.5 });
    for (var j = 0; j < 4; j++) s += iso.box(120 + j * 52, -20, 16, 40, 40, 30, j < 3 ? 'teal' : 'metal');
    s += iso.label(196, -20, 50, t('data blocks', 'كتل البيانات'), { dx: 0, dy: -22, s: 11.5 });
    s += iso.arrow([-70, 15, 30], [-44, 15, 32], 'amber');
    s += iso.arrow([90, 15, 32], [116, 0, 30], 'amber');
    s += iso.box(-190, 110, 16, 300, 34, 12, 'pcb');
    s += iso.faceText(-40, 144, 22, t('journal: begin, inode, bitmap, commit', 'السجل: بداية، inode، خريطة، التزام'), { s: 11, light: true });
    return s;
  }
},

/* ---------- 8. I/O ---------- */
ch08: {
  cap: {
    en: 'A device card on the plinth, a ring of descriptors in memory, and two arrows: one command out by register write, one completion back as an interrupt.',
    ar: 'بطاقة جهاز على القاعدة، وحلقة واصفات في الذاكرة، وسهمان: أمر يخرج بكتابة سجل، وإتمام يعود كمقاطعة.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 260, t('DEVICE I/O', 'إدخال وإخراج'));
    s += iso.box(-190, -70, 16, 140, 120, 10, 'pcb');
    s += iso.box(-176, -56, 26, 60, 50, 18, 'graphite');
    s += iso.box(-104, -56, 26, 40, 50, 14, 'graphite');
    s += iso.label(-120, -70, 40, t('device', 'الجهاز'), { dx: -10, dy: -20, s: 11.5 });
    s += iso.box(30, -50, 16, 150, 90, 12, 'graphite');
    s += iso.topPlate(40, -40, 28.6, 130, 70, 'metal');
    s += iso.label(105, -50, 32, t('memory: descriptor ring', 'الذاكرة: حلقة الواصفات'), { dx: 0, dy: -20, s: 11.5 });
    for (var i = 0; i < 4; i++) s += iso.box(44 + i * 32, -30, 29, 24, 24, 12, i === 0 ? 'amber' : 'paper');
    s += iso.arrow([-40, -20, 34], [26, -20, 34], 'amber');
    s += iso.arrow([60, 20, 40], [-40, 40, 46], 'red', { dash: true });
    s += iso.pill(360, 330, t('interrupt: done', 'مقاطعة: انتهى'), { w: 128, h: 24 });
    s += iso.label(105, 20, 24, t('DMA writes straight to memory', 'DMA يكتب مباشرة في الذاكرة'), { dx: 0, dy: 34, s: 11, c: 'dim' });
    return s;
  }
},

/* ---------- 9. system calls ---------- */
ch09: {
  cap: {
    en: 'A call becomes a trap: arguments in registers, the syscall instruction, a table lookup in the kernel, and a return value in rax.',
    ar: 'النداء يصبح مقاطعة: الوسائط في السجلات، وتعليمة syscall، وبحث في جدول داخل النواة، وقيمة عائدة في rax.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 400, 250, t('SYSTEM CALL', 'نداء النظام'));
    s += iso.box(-140, -80, 62, 280, 150, 20, 'blue');
    s += iso.faceText(0, 70, 72, t('user code', 'كود المستخدم'), { s: 13, ink: true });
    s += iso.box(-140, -80, 16, 280, 150, 34, 'amber');
    s += iso.faceText(0, 70, 33, t('kernel', 'النواة'), { s: 13, ink: true });
    s += iso.box(-110, 44, 100, 220, 26, 26, 'graphite');
    s += iso.label(0, 70, 113, t('trap gate', 'بوابة المقاطعة'), { dx: 0, dy: -18, s: 11.5, light: true });
    for (var i = 0; i < 4; i++) s += iso.box(-96 + i * 56, 20, 40, 44, 18, 14, i === 0 ? 'gold' : 'paper');
    s += iso.label(0, 38, 56, 'rax rdi rsi rdx', { dx: 0, dy: -20, mono: true, s: 10.5, c: 'dim' });
    s += iso.arrow([0, 60, 100], [0, 60, 68], 'blue');
    s += iso.arrow([40, 60, 50], [40, 60, 100], 'amber');
    s += iso.pill(600, 150, t('return value in rax', 'القيمة العائدة في rax'), { w: 150, h: 24 });
    return s;
  }
},

/* ---------- 10. IPC ---------- */
ch10: {
  cap: {
    en: 'A pipe is a buffer the kernel owns: one process writes at the tail, the other reads at the head, and the kernel copies both ways.',
    ar: 'الأنبوب مخزن تملكه النواة: عملية تكتب عند الذيل وأخرى تقرأ من الرأس، والنواة تنسخ في الاتجاهين.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 240, t('PIPE', 'الأنبوب'));
    s += iso.box(-190, -50, 16, 110, 110, 40, 'amber');
    s += iso.box(80, -50, 16, 110, 110, 40, 'blue');
    s += iso.label(-135, -50, 62, t('writer', 'الكاتب'), { dx: 0, dy: -14, s: 11.5 });
    s += iso.label(135, -50, 62, t('reader', 'القارئ'), { dx: 0, dy: -14, s: 11.5 });
    s += iso.box(-70, -18, 16, 140, 46, 30, 'graphite');
    for (var i = 0; i < 4; i++) s += iso.box(-62 + i * 34, -12, 20, 26, 34, 22, i < 2 ? 'paper' : 'metal');
    s += iso.arrow([-80, 5, 44], [-72, 5, 44], 'amber');
    s += iso.arrow([72, 5, 44], [80, 5, 44], 'blue');
    s += iso.label(0, 28, 52, t('kernel buffer', 'مخزن النواة'), { dx: 0, dy: 30, s: 11.5 });
    s += iso.pill(360, 350, t('head → tail: 2 copies, no shared memory', 'من الرأس إلى الذيل: نسختان بلا ذاكرة مشتركة'), { w: 300, h: 24 });
    return s;
  }
},

/* ---------- 11. containers ---------- */
ch11: {
  cap: {
    en: 'Three containers on one kernel. Each crate is an ordinary process with namespaces and a cgroup wrapped around it, not a machine of its own.',
    ar: 'ثلاث حاويات على نواة واحدة. كل صندوق عملية عادية يحيط بها فضاء أسماء ومجموعة تحكم، وليس آلة مستقلة.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 420, 250, t('CONTAINERS', 'الحاويات'));
    s += iso.box(-170, -80, 16, 340, 170, 30, 'amber');
    s += iso.faceText(0, 90, 31, t('one host kernel', 'نواة المضيف الواحدة'), { s: 13, ink: true });
    for (var i = 0; i < 3; i++) {
      var x = -150 + i * 108;
      s += iso.box(x, -60, 50, 88, 88, 56, 'blue');
      s += iso.topPlate(x + 10, -50, 106.6, 68, 68, 'teal');
      s += iso.faceText(x + 44, 28, 78, ['web', 'db', 'cache'][i], { s: 12, ink: true });
    }
    s += iso.label(-106, -60, 122, 'pid · net · mnt', { dx: 0, dy: -16, mono: true, s: 10.5, c: 'dim' });
    s += iso.label(2, -60, 122, 'pid · net · mnt', { dx: 0, dy: -16, mono: true, s: 10.5, c: 'dim' });
    s += iso.label(110, -60, 122, 'pid · net · mnt', { dx: 0, dy: -16, mono: true, s: 10.5, c: 'dim' });
    s += iso.pill(360, 350, t('no guest kernel, no emulated hardware', 'لا نواة ضيف ولا عتاد محاكى'), { w: 260, h: 24 });
    return s;
  }
},

/* ---------- 12. security model ---------- */
ch12: {
  cap: {
    en: 'Every request passes the reference monitor before it reaches the object. The monitor is small, always invoked, and impossible to skip.',
    ar: 'كل طلب يمر بالمراقب المرجعي قبل أن يصل إلى الهدف. المراقب صغير ويُستدعى دائمًا ولا يمكن تجاوزه.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 240, t('REFERENCE MONITOR', 'المراقب المرجعي'));
    s += iso.box(-190, -50, 16, 100, 100, 44, 'blue');
    s += iso.label(-140, -50, 66, t('subject', 'الفاعل'), { dx: 0, dy: -14, s: 11.5 });
    s += iso.box(-40, -40, 16, 34, 80, 70, 'gold');
    s += iso.box(26, -40, 16, 34, 80, 70, 'gold');
    s += iso.box(-40, -40, 86, 100, 80, 16, 'gold');
    s += iso.label(10, -40, 118, t('policy', 'السياسة'), { dx: 0, dy: -16, s: 11.5 });
    s += iso.box(120, -50, 16, 110, 110, 50, 'graphite');
    s += iso.box(134, -36, 26, 82, 82, 12, 'gold');
    s += iso.label(175, -50, 72, t('object', 'الهدف'), { dx: 0, dy: -14, s: 11.5, light: true });
    s += iso.arrow([-88, 0, 40], [-44, 0, 40], 'blue');
    s += iso.arrow([66, 0, 40], [116, 0, 40], 'green');
    s += iso.pill(150, 300, t('allowed', 'مسموح'), { w: 86, h: 22, s: 11 });
    s += iso.pill(560, 300, t('denied', 'مرفوض'), { w: 84, h: 22, s: 11 });
    return s;
  }
},

/* ---------- 13. digital logic ---------- */
ch13: {
  cap: {
    en: 'Gates on a board, chips on a board, and one clock. The waveform is what turns combinational logic into a machine that steps.',
    ar: 'بوابات على لوح، ورقائق على لوح، وساعة واحدة. الموجة هي ما يحوّل المنطق التوافقي إلى آلة تخطو.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 420, 250, t('LOGIC', 'المنطق'));
    s += iso.box(-180, -70, 16, 260, 160, 10, 'pcb');
    var chips = [[-160, -50, 70, 50], [-60, -50, 60, 50], [20, -50, 70, 50], [-160, 20, 90, 50], [-40, 20, 80, 50]];
    chips.forEach(function (c) {
      s += iso.box(c[0], c[1], 26, c[2], c[3], 16, 'graphite');
      s += iso.topPlate(c[0] + 6, c[1] + 6, 42.6, c[2] - 12, c[3] - 12, 'metal');
    });
    for (var i = 0; i < 6; i++) s += iso.box(-150 + i * 22, 80, 26, 10, 8, 6, 'gold');
    s += iso.label(-60, -70, 40, t('gates, adders, registers', 'بوابات وجوامع وسجلات'), { dx: 0, dy: -22, s: 11.5 });
    s += iso.box(110, -60, 16, 90, 120, 12, 'graphite');
    s += iso.topPlate(118, -52, 28.6, 74, 104, 'paper');
    s += '<polyline class="clk" points="430,150 452,150 452,128 474,128 474,150 496,150 496,128 518,128 518,150 540,150 540,128 562,128 562,150 584,150"/>';
    s += iso.pill(508, 172, 'CLK', { w: 56, h: 20, s: 11 });
    s += iso.label(155, -60, 40, t('clock', 'الساعة'), { dx: 0, dy: -22, s: 11.5 });
    return s;
  }
},

/* ---------- 14. pipeline ---------- */
ch14: {
  cap: {
    en: 'Five stations on one line. Each instruction is in a different station at the same time, and a hazard is a bubble that stops the line.',
    ar: 'خمس محطات على خط واحد. كل تعليمة في محطة مختلفة في اللحظة نفسها، والمخاطرة فقاعة توقف الخط.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 230, t('PIPELINE', 'خط الأنابيب'));
    s += iso.box(-200, -50, 16, 400, 90, 12, 'graphite');
    var stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
    for (var i = 0; i < 5; i++) {
      var x = -186 + i * 78;
      s += iso.box(x, -42, 28, 62, 74, 34, 'metal');
      s += iso.topPlate(x + 6, -36, 62.6, 50, 62, 'graphite');
      s += iso.faceText(x + 31, 32, 45, stages[i], { s: 13, light: true });
    }
    s += iso.box(-150, -30, 66, 34, 34, 26, 'amber');
    s += iso.box(-72, -30, 66, 34, 34, 26, 'amber');
    s += iso.box(6, -30, 66, 34, 34, 26, 'red');
    s += iso.label(23, -30, 100, t('load-use stall', 'تعثر تحميل-استخدام'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-200, 5, 20], [-160, 5, 20], 'amber');
    s += iso.pill(560, 320, t('CPI = cycles / instructions', 'دورة/تعليمة = الدورات ÷ التعليمات'), { w: 260, h: 24 });
    return s;
  }
},

/* ---------- 17. interrupts, DMA, PCIe ---------- */
ch17: {
  cap: {
    en: 'A card in a slot. Register writes go out over PCIe, DMA comes back into memory, and an interrupt tells the CPU the transfer finished.',
    ar: 'بطاقة في مقبس. كتابات السجلات تخرج عبر PCIe، ويعود DMA إلى الذاكرة، وتخبر المقاطعة المعالج بانتهاء النقل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 250, t('PCIe', 'PCIe'));
    s += iso.box(-200, -60, 16, 120, 120, 54, 'metal');
    s += iso.topPlate(-188, -48, 70.6, 96, 96, 'graphite');
    s += iso.label(-140, -60, 80, 'CPU', { dx: 0, dy: -14, mono: true, s: 13 });
    s += iso.box(-50, -30, 16, 90, 80, 30, 'gold');
    s += iso.label(-5, -30, 52, 'IOMMU', { dx: 0, dy: -14, s: 11.5, ink: true });
    s += iso.box(60, -60, 16, 150, 120, 10, 'pcb');
    s += iso.box(74, -46, 26, 56, 44, 16, 'graphite');
    s += iso.box(140, -46, 26, 40, 44, 12, 'graphite');
    s += iso.box(60, 60, 16, 150, 14, 12, 'gold');
    s += iso.label(135, -60, 44, t('device', 'الجهاز'), { dx: 0, dy: -20, s: 11.5 });
    s += iso.arrow([-56, -6, 34], [54, -6, 34], 'amber');
    s += iso.arrow([135, -46, 44], [-96, -50, 60], 'red', { dash: true });
    s += iso.pill(560, 330, t('MSI-X: the interrupt is a memory write', 'MSI-X: المقاطعة كتابة في الذاكرة'), { w: 300, h: 24 });
    return s;
  }
},

/* ---------- 18. storage ---------- */
ch18: {
  cap: {
    en: 'A spinning drive and a flash stick on the same plinth. One waits for a head to arrive; the other answers from a queue of parallel requests.',
    ar: 'قرص دوّار وشريحة فلاش على القاعدة نفسها: الأول ينتظر وصول الرأس، والثاني يجيب من طابور طلبات متوازية.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 450, 250, t('STORAGE', 'التخزين'));
    s += iso.box(-200, -70, 16, 170, 170, 18, 'graphite');
    for (var i = 0; i < 3; i++) s += iso.cyl(-115, 15, 34 + i * 13, 52, 7, 'metal');
    s += iso.cyl(-115, 15, 34, 12, 46, 'graphite');
    s += iso.box(-40, 40, 52, 90, 14, 10, 'metal');
    s += iso.label(-115, -70, 44, t('platters', 'الأقراص'), { dx: -30, dy: -22, s: 11.5 });
    s += iso.label(-30, 60, 66, t('head arm', 'ذراع الرأس'), { dx: 46, dy: -6, a: 'start', s: 11, c: 'dim' });
    s += iso.box(40, -60, 16, 170, 70, 8, 'pcb');
    for (var j = 0; j < 3; j++) s += iso.box(56 + j * 52, -50, 24, 40, 50, 12, 'graphite');
    s += iso.box(40, -6, 16, 170, 10, 8, 'gold');
    s += iso.label(125, -60, 44, t('NVMe: 64 queues, 64 K entries', 'NVMe: ٦٤ طابورًا و٦٤ ألف مدخل'), { dx: 0, dy: -20, s: 11 });
    s += iso.pill(360, 400, t('10 ms of seek versus 100 µs of flash', '١٠ مللي ثانية بحثًا مقابل ١٠٠ ميكروثانية فلاشًا'), { w: 340, h: 24 });
    return s;
  }
},

/* ---------- 19. GPUs ---------- */
ch19: {
  cap: {
    en: 'One card, many small cores. Each warp runs one instruction across 32 lanes, and the memory ladder decides whether they starve.',
    ar: 'بطاقة واحدة وأنوية صغيرة كثيرة. كل حزمة تنفّذ تعليمة واحدة على ٣٢ مسارًا، وسلّم الذاكرة يحدد إن كانت ستجوع.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 250, t('GPU', 'وحدة الرسوميات'));
    s += iso.box(-190, -80, 16, 300, 190, 10, 'pcb');
    for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) {
      s += iso.box(-176 + i * 72, -70 + j * 58, 26, 56, 44, 14, 'graphite');
      s += iso.topPlate(-170 + i * 72, -64 + j * 58, 40.6, 44, 32, i === 1 && j === 1 ? 'amber' : 'metal');
    }
    s += iso.label(0, -80, 50, t('streaming multiprocessors', 'معالجات تدفقية متعددة'), { dx: 0, dy: -22, s: 11.5 });
    for (var k = 0; k < 3; k++) s += iso.box(120, -40 + k * 40, 16, 60, 32, 20, 'violet');
    s += iso.label(150, 60, 40, 'HBM', { dx: 34, dy: 16, a: 'start', mono: true, s: 11 });
    s += iso.pill(360, 400, t('one instruction, 32 lanes', 'تعليمة واحدة و٣٢ مسارًا'), { w: 250, h: 24 });
    return s;
  }
},

/* ---------- 20. boot chain ---------- */
ch20: {
  cap: {
    en: 'A staircase from reset to init. Each step verifies the next before handing over, and each measurement lands in a TPM register.',
    ar: 'سلّم من إعادة الضبط إلى init. كل خطوة تتحقق من التالية قبل تسليم الأمر، وكل قياس يُسجَّل في سجل TPM.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 450, 240, t('BOOT CHAIN', 'سلسلة الإقلاع'));
    var steps = [['reset', 'إعادة الضبط', 'metal'], ['UEFI', 'UEFI', 'amber'], ['boot', 'الإقلاع', 'gold'], ['kernel', 'النواة', 'blue'], ['init', 'init', 'green']];
    steps.forEach(function (st, i) {
      var x = -190 + i * 78;
      var h = 24 + i * 22;
      s += iso.box(x, -30, 16, 66, 90, h, st[2]);
      s += iso.faceText(x + 33, 60, 16 + h / 2, t(st[0], st[1]), { s: 10.5, ink: i > 0 });
      if (i < 4) s += iso.arrow([x + 70, 0, 16 + h + 6], [x + 76, 0, 16 + h + 12], 'amber');
    });
    s += iso.box(-190, 80, 16, 120, 60, 20, 'graphite');
    s += iso.topPlate(-180, 90, 36.6, 100, 40, 'gold');
    s += iso.label(-130, 140, 26, 'TPM', { dx: 0, dy: 26, mono: true, s: 11.5, light: true });
    s += iso.label(60, -30, 120, t('each step measures the next', 'كل خطوة تقيس التالية'), { dx: 60, dy: -18, a: 'start', s: 11.5, c: 'dim', leader: true });
    return s;
  }
},

/* ---------- 21. observability ---------- */
ch21: {
  cap: {
    en: 'A flame graph in three dimensions: width is time on the CPU, height is the call stack, and the widest bar at the bottom is where the work really is.',
    ar: 'مخطط لهب في ثلاثة أبعاد: العرض هو الزمن على المعالج، والارتفاع هو مكدس الاستدعاء، وأعرض عمود في الأسفل هو مكان العمل الحقيقي.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 240, t('PROFILE', 'التتبع'));
    s += iso.box(-190, -40, 16, 380, 120, 18, 'amber');
    s += iso.faceText(0, 80, 25, t('main — 2.4 s', 'main — ٢٫٤ ث'), { s: 11.5, ink: true });
    s += iso.box(-170, -30, 40, 160, 90, 16, 'blue');
    s += iso.box(-40, -30, 62, 150, 90, 16, 'green');
    s += iso.box(120, -30, 84, 100, 90, 16, 'teal');
    s += iso.box(-160, -20, 86, 130, 70, 14, 'violet');
    s += iso.box(-30, -20, 106, 110, 70, 14, 'red');
    s += iso.label(-90, -20, 126, 'read', { dx: -30, dy: -14, mono: true, s: 11 });
    s += iso.label(30, -20, 126, 'write', { dx: 30, dy: -14, mono: true, s: 11 });
    s += iso.label(170, -30, 106, 'submit_bio', { dx: 60, dy: -12, a: 'start', mono: true, s: 10.5, c: 'dim', leader: true });
    s += iso.pill(360, 380, t('sample the stack, not the guess', 'خذ عينات من المكدس لا من التخمين'), { w: 300, h: 24 });
    return s;
  }
},

/* ---------- 22. memory safety ---------- */
ch22: {
  cap: {
    en: 'One stack frame, bottom to top: the buffer, then the canary, then the saved frame pointer, then the return address an overflow would overwrite.',
    ar: 'إطار مكدس واحد من الأسفل إلى الأعلى: المخزن، ثم الحارس، ثم مؤشر الإطار المحفوظ، ثم عنوان العودة الذي يطمسه الفيضان.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 380, 240, t('STACK FRAME', 'إطار المكدس'));
    s += iso.box(-90, -50, 16, 180, 100, 46, 'blue');
    s += iso.faceText(0, 50, 39, t('buffer[64]', 'المخزن ٦٤'), { s: 12, ink: true });
    s += iso.box(-90, -50, 64, 180, 100, 10, 'gold');
    s += iso.faceText(0, 50, 69, 'canary', { s: 11, ink: true });
    s += iso.box(-90, -50, 76, 180, 100, 14, 'metal');
    s += iso.faceText(0, 50, 83, 'saved rbp', { s: 11, ink: true });
    s += iso.box(-90, -50, 92, 180, 100, 12, 'red');
    s += iso.faceText(0, 50, 98, t('return address', 'عنوان العودة'), { s: 11.5, ink: true });
    s += iso.arrow([-60, -50, 30], [-60, -50, 100], 'red');
    s += iso.label(-60, -50, 110, t('overflow writes up', 'الفيضان يكتب صاعدًا'), { dx: -50, dy: -18, a: 'end', s: 11.5 });
    s += iso.pill(360, 350, 'canary · NX · ASLR · CFI', { w: 250, h: 24 });
    return s;
  }
},

/* ---------- 23. hardening ---------- */
ch23: {
  cap: {
    en: 'A syscall has to get through three gates before it touches anything: the seccomp filter, the LSM hooks, and the capability check.',
    ar: 'على نداء النظام أن يعبر ثلاث بوابات قبل أن يلمس شيئًا: مرشح seccomp، وخطافات LSM، وفحص القدرات.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 240, t('ATTACK SURFACE', 'سطح الهجوم'));
    s += iso.box(-190, -50, 16, 90, 100, 46, 'blue');
    s += iso.label(-145, -50, 68, t('syscall', 'نداء'), { dx: 0, dy: -14, s: 11.5 });
    [[-70, 'seccomp'], [0, 'LSM'], [70, 'caps']].forEach(function (g, i) {
      s += iso.box(g[0], -40, 16, 26, 80, 74, 'gold');
      s += iso.label(g[0] + 13, -40, 96, g[1], { dx: 0, dy: -16, mono: true, s: 10.5 });
    });
    s += iso.box(140, -40, 16, 90, 90, 40, 'graphite');
    s += iso.label(185, -40, 62, t('object', 'الهدف'), { dx: 0, dy: -14, s: 11, light: true });
    s += iso.arrow([-96, 0, 40], [-78, 0, 40], 'blue');
    s += iso.arrow([-44, 0, 40], [-4, 0, 40], 'green');
    s += iso.arrow([26, 0, 40], [66, 0, 40], 'green');
    s += iso.arrow([96, 0, 40], [136, 0, 40], 'green');
    s += iso.arrow([-96, 60, 30], [-80, 60, 30], 'red', { dash: true });
    s += iso.pill(120, 350, t('blocked: no capability', 'محجوب: لا قدرة'), { w: 190, h: 22, s: 11 });
    return s;
  }
},

/* ---------- 24. performance ---------- */
ch24: {
  cap: {
    en: 'The latency ladder, drawn as stairs. Every step up is an order of magnitude, and knowing where your code sits on it is most of performance work.',
    ar: 'سلّم الكمون مرسومًا كدرجات. كل درجة أعلى بمرتبة قدر، ومعرفة أين يقع كودك عليه هي معظم عمل الأداء.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 450, 240, t('LATENCY', 'الكمون'));
    var steps = [['L1', '1 ns', 'teal', 16], ['L2', '4 ns', 'green', 30], ['L3', '20 ns', 'amber', 46], ['DRAM', '80 ns', 'violet', 62], ['SSD', '100 µs', 'blue', 84], ['disk', '10 ms', 'red', 104]];
    steps.forEach(function (st, i) {
      var x = -190 + i * 62;
      s += iso.box(x, -30, 16, 56, 100, st[3], st[2]);
      s += iso.label(x + 28, 70, 16 + st[3] + 4, st[0] + ' · ' + st[1], { dx: 0, dy: -12, s: 10.5 });
    });
    s += iso.pill(360, 400, t('measure, then change one thing', 'قِس، ثم غيّر شيئًا واحدًا'), { w: 300, h: 24 });
    return s;
  }
},

/* ---------- 25. building a machine ---------- */
ch25: {
  cap: {
    en: 'A build on the bench: board, CPU, two sticks of memory and the supply, laid out in the order they get fitted.',
    ar: 'تجميع على الطاولة: اللوحة والمعالج وشريحتا ذاكرة والمزود، مرتبة بترتيب تركيبها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 260, t('BUILD BENCH', 'طاولة التجميع'));
    s += iso.box(-190, -80, 16, 200, 150, 10, 'pcb');
    s += iso.box(-176, -66, 26, 70, 70, 6, 'graphite');
    s += iso.topPlate(-170, -60, 32.4, 58, 58, 'metal');
    for (var i = 0; i < 4; i++) s += iso.box(-70 + i * 22, -70, 26, 10, 120, 10, 'graphite');
    s += iso.box(-74, 30, 26, 160, 14, 12, 'graphite');
    s += iso.label(-90, -80, 40, t('board', 'اللوحة'), { dx: 0, dy: -20, s: 11.5 });
    s += iso.box(40, -70, 16, 70, 60, 22, 'graphite');
    s += iso.topPlate(46, -64, 38.4, 58, 48, 'gold');
    s += iso.label(75, -70, 46, t('CPU', 'المعالج'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(130, -60, 16, 24, 90, 34, 'pcb');
    s += iso.topPlate(133, -52, 50.4, 18, 74, 'amber');
    s += iso.box(166, -60, 16, 24, 90, 34, 'pcb');
    s += iso.topPlate(169, -52, 50.4, 18, 74, 'blue');
    s += iso.label(160, -60, 58, t('memory', 'الذاكرة'), { dx: 26, dy: -18, a: 'start', s: 11.5 });
    s += iso.box(-150, 92, 16, 120, 70, 46, 'metal');
    s += iso.topPlate(-140, 100, 62.4, 100, 54, 'graphite');
    s += iso.label(-90, 92, 70, t('power supply', 'مزود الطاقة'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.pill(360, 420, t('bench first, case last', 'الطاولة أولًا والصندوق آخرًا'), { w: 230, h: 24 });
    return s;
  }
},

/* ---------- 26. what IT work actually is ---------- */
ch26: {
  cap: {
    en: 'A person on the left, a ticket in the middle, a system on the right, and the arrows that make them one job: the person reports, the ticket records, the system changes, and the answer goes back.',
    ar: 'شخص على اليسار، وتذكرة في الوسط، ونظام على اليمين، والأسهم التي تجعلها عملًا واحدًا: الشخص يبلّغ، والتذكرة تسجل، والنظام يتغير، والجواب يعود.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('IT WORK', 'عمل تقنية المعلومات'));
    s += iso.box(-200, -120, 16, 110, 96, 52, 'graphite');
    s += iso.topPlate(-190, -110, 62, 90, 76, 'metal');
    s += iso.label(-145, -120, 72, t('people', 'الناس'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-50, -120, 16, 120, 96, 28, 'blue');
    s += iso.faceText(10, -80, 46, t('ticket', 'التذكرة'), { s: 11, light: true });
    s += iso.box(110, -120, 16, 110, 96, 56, 'teal');
    s += iso.topPlate(120, -110, 62, 90, 76, 'gold');
    s += iso.label(165, -120, 76, t('system', 'النظام'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-88, -40, 34], [-52, -40, 34], 'amber');
    s += iso.arrow([72, -40, 34], [108, -40, 34], 'amber');
    s += iso.arrow([165, 20, 30], [-145, 20, 30], 'green', { dash: true });
    s += iso.pill(588, 40, t('fix it, then write it down', 'أصلحها ثم اكتبها'), { w: 210, h: 24 });
    return s;
  }
},

/* ---------- 27. hardware, software and firmware ---------- */
ch27: {
  cap: {
    en: 'Three layers on one plinth: a hardware slab at the bottom, a firmware chip sitting on it, and a software plate above. The same machine, three different owners of the fault.',
    ar: 'ثلاث طبقات على قاعدة: لوح العتاد في الأسفل، وشريحة البرنامج الثابت عليه، ولوح البرمجيات فوقهما. الجهاز نفسه، وثلاثة مالكين مختلفين للعطل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE MACHINE', 'جهاز واحد'));
    s += iso.box(-200, -140, 16, 400, 210, 18, 'graphite');
    s += iso.faceText(-130, 50, 36, t('hardware', 'العتاد'), { s: 12, light: true });
    s += iso.box(-60, 6, 34, 116, 78, 14, 'gold');
    s += iso.faceText(0, 45, 50, t('firmware', 'البرنامج الثابت'), { s: 10.5, ink: true });
    s += iso.box(-150, -150, 56, 300, 150, 16, 'blue');
    s += iso.label(0, -150, 74, t('software', 'البرمجيات'), { dx: 0, dy: -20, s: 11.5 });
    s += iso.arrow([150, 40, 34], [150, -10, 58], 'amber');
    s += iso.pill(578, 40, t('which layer owns this?', 'أي طبقة تملك هذا؟'), { w: 200, h: 24 });
    return s;
  }
},

/* ---------- 28. the systems you will meet ---------- */
ch28: {
  cap: {
    en: 'Four shapes on one plinth: a server standing tall, a switch lying flat, a router between networks, and a laptop at the edge. Recognising the shape is most of the first look.',
    ar: 'أربعة أشكال على قاعدة: خادم قائم، ومبدّل مستلقٍ، وموجّه بين شبكتين، وحاسوب محمول على الحافة. ومعرفة الشكل معظم النظرة الأولى.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE ROOM', 'الغرفة'));
    s += iso.box(-200, -130, 16, 86, 86, 96, 'graphite');
    s += iso.topPlate(-190, -120, 100, 66, 66, 'metal');
    s += iso.label(-157, -130, 116, t('server', 'خادم'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-80, -130, 16, 130, 56, 24, 'metal');
    s += iso.label(-15, -130, 42, t('switch', 'مبدّل'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(70, -130, 16, 110, 76, 34, 'amber');
    s += iso.label(125, -130, 52, t('router', 'موجّه'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-190, 30, 16, 140, 80, 12, 'blue');
    s += iso.topPlate(-180, 40, 8, 120, 60, 'graphite');
    s += iso.faceText(-120, 106, 30, t('laptop', 'محمول'), { s: 11, light: true });
    s += iso.arrow([-78, -60, 30], [-94, -60, 30], 'green');
    s += iso.arrow([70, -60, 30], [48, -60, 30], 'green');
    s += iso.pill(580, 40, t('name the shape first', 'سمِّ الشكل أولًا'), { w: 190, h: 24 });
    return s;
  }
},

/* ---------- 29. networks in one chapter ---------- */
ch29: {
  cap: {
    en: 'Two hosts, a switch between them, and one way out to everything else. An address gets a packet to the right machine, a name gets a person to the right address, and a route gets it off this wire.',
    ar: 'مضيفان بينهما مبدّل، ومخرج واحد إلى ما عدا ذلك. العنوان يوصل الحزمة إلى الجهاز الصحيح، والاسم يوصل الشخص إلى العنوان الصحيح، والمسار يخرجها من هذا السلك.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE CHAPTER', 'فصل واحد'));
    s += iso.box(-205, -110, 16, 80, 80, 46, 'blue');
    s += iso.label(-165, -110, 66, t('host', 'مضيف'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-55, -110, 16, 110, 60, 26, 'metal');
    s += iso.label(0, -110, 44, t('switch', 'مبدّل'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(100, -110, 16, 80, 80, 46, 'blue');
    s += iso.label(140, -110, 66, t('host', 'مضيف'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-60, 60, 16, 170, 84, 26, 'graphite');
    s += iso.faceText(25, 102, 44, t('the rest of the world', 'بقية العالم'), { s: 10.5, light: true });
    s += iso.arrow([-165, -30, 34], [-58, -30, 34], 'green');
    s += iso.arrow([55, -30, 34], [100, -30, 34], 'green');
    s += iso.arrow([0, -30, 34], [0, 56, 30], 'amber', { dash: true });
    s += iso.pill(590, 40, t('address, name, route', 'عنوان واسم ومسار'), { w: 190, h: 24 });
    return s;
  }
},

/* ---------- 30. certifications and the road in ---------- */
ch30: {
  cap: {
    en: 'Three steps on one plinth, each higher than the last: the entry certificate, then the network one, then the security one. The height is the depth of the material, not the value of the paper.',
    ar: 'ثلاث درجات على قاعدة، كل واحدة أعلى من سابقتها: شهادة الدخول، ثم الشبكات، ثم الأمن. الارتفاع عمق المادة لا قيمة الورقة.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE ROAD IN', 'الطريق إلى الدخول'));
    s += iso.box(-200, -120, 16, 110, 100, 24, 'graphite');
    s += iso.topPlate(-190, -110, 34, 90, 80, 'metal');
    s += iso.label(-145, -120, 44, t('entry', 'الدخول'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-60, -120, 16, 110, 100, 48, 'blue');
    s += iso.topPlate(-50, -110, 58, 90, 80, 'gold');
    s += iso.label(-5, -120, 68, t('network', 'الشبكات'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(80, -120, 16, 110, 100, 76, 'teal');
    s += iso.topPlate(90, -110, 86, 90, 80, 'gold');
    s += iso.label(135, -120, 96, t('security', 'الأمن'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-88, -20, 26], [-62, -20, 30], 'amber');
    s += iso.arrow([52, -20, 50], [78, -20, 60], 'amber');
    s += iso.pill(584, 40, t('depth, not paper', 'عمق لا ورق'), { w: 168, h: 24 });
    return s;
  }
},

/* ---------- 31. what a network is ---------- */
ch31: {
  cap: {
    en: 'Two machines and one cable between them, with a packet in flight. A network is that, repeated until it reaches everything else.',
    ar: 'جهازان وكابل بينهما، وحزمة في الطريق. الشبكة هي ذلك، مكررًا حتى يبلغ كل شيء آخر.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('A NETWORK', 'شبكة'));
    s += iso.box(-205, -110, 16, 110, 110, 54, 'blue');
    s += iso.topPlate(-195, -100, 64, 90, 90, 'graphite');
    s += iso.label(-150, -110, 74, t('one machine', 'جهاز'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(95, -110, 16, 110, 110, 54, 'blue');
    s += iso.topPlate(105, -100, 64, 90, 90, 'graphite');
    s += iso.label(150, -110, 74, t('another', 'آخر'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-70, -40, 20, 140, 24, 10, 'metal');
    s += iso.box(-30, -46, 30, 46, 36, 18, 'amber');
    s += iso.label(0, -46, 54, t('packet', 'حزمة'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-100, -28, 30], [-96, -28, 30], 'green');
    s += iso.arrow([92, -28, 30], [96, -28, 30], 'green');
    s += iso.pill(586, 40, t('two ends, one path', 'طرفان ومسار'), { w: 186, h: 24 });
    return s;
  }
},

/* ---------- 32. ethernet, frames and switches ---------- */
ch32: {
  cap: {
    en: 'One frame laid out: a header at the front, the payload in the middle, a trailer at the back. The switch reads the header and forwards the frame out of one port, not all of them.',
    ar: 'إطار واحد ممدود: ترويسة في المقدمة، وحمولة في الوسط، وذيل في المؤخرة. والمبدّل يقرأ الترويسة ويمرر الإطار من منفذ واحد لا من كلها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('A FRAME', 'إطار'));
    s += iso.box(-205, -120, 16, 110, 90, 30, 'amber');
    s += iso.faceText(-150, -75, 48, t('header', 'ترويسة'), { s: 10.5, ink: true });
    s += iso.box(-85, -120, 16, 150, 90, 30, 'metal');
    s += iso.faceText(-10, -75, 48, t('payload', 'حمولة'), { s: 10.5, ink: true });
    s += iso.box(75, -120, 16, 70, 90, 30, 'graphite');
    s += iso.faceText(110, -75, 48, t('trailer', 'ذيل'), { s: 10, light: true });
    s += iso.box(-40, 60, 16, 130, 70, 34, 'teal');
    s += iso.label(25, 60, 52, t('switch', 'مبدّل'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-10, 20, 30], [-6, 56, 30], 'green');
    s += iso.arrow([40, 56, 30], [96, 34, 30], 'green');
    s += iso.arrow([40, 56, 30], [64, 34, 30], 'green', { dash: true });
    s += iso.pill(580, 40, t('read the header, pick a port', 'اقرأ الترويسة واختر منفذًا'), { w: 230, h: 24 });
    return s;
  }
},

/* ---------- 33. ip addresses and subnets ---------- */
ch33: {
  cap: {
    en: 'One address bar, split where the mask splits it: the network part on the left, the host part on the right. Two machines are neighbours when the left halves match.',
    ar: 'شريط عنوان واحد، مقسوم حيث يقسمه القناع: جزء الشبكة على اليسار، وجزء المضيف على اليمين. والجهازان جاران حين يتطابق النصفان الأيسران.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('AN ADDRESS', 'عنوان'));
    s += iso.box(-210, -140, 16, 210, 100, 26, 'blue');
    s += iso.faceText(-105, -90, 44, t('network', 'الشبكة'), { s: 11.5, light: true });
    s += iso.box(0, -140, 16, 210, 100, 26, 'metal');
    s += iso.faceText(105, -90, 44, t('host', 'المضيف'), { s: 11.5, ink: true });
    s += iso.box(-210, 22, 16, 420, 58, 14, 'graphite');
    s += iso.faceText(0, 51, 32, t('subnet mask', 'قناع الشبكة'), { s: 11, light: true });
    s += iso.box(-200, 80, 16, 120, 70, 34, 'teal');
    s += iso.label(-140, 80, 52, t('neighbour', 'جار'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(80, 80, 16, 120, 70, 34, 'teal');
    s += iso.label(140, 80, 52, t('neighbour', 'جار'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-78, 100, 30], [76, 100, 30], 'green', { dash: true });
    s += iso.pill(586, 40, t('same left half, same subnet', 'نفس النصف الأيسر، نفس الشبكة'), { w: 250, h: 24 });
    return s;
  }
},

/* ---------- 34. routing between networks ---------- */
ch34: {
  cap: {
    en: 'Two networks on one plinth with a router standing between them. Inside a network the switch delivers by hardware address; between networks every packet goes to the router first.',
    ar: 'شبكتان على قاعدة وموجّه بينهما. داخل الشبكة يوصّل المبدّل بعنوان العتاد، وبين الشبكات تمر كل حزمة بالموجّه أولًا.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('BETWEEN NETWORKS', 'بين الشبكتين'));
    s += iso.box(-205, -120, 16, 130, 90, 24, 'blue');
    s += iso.label(-140, -120, 44, t('network A', 'الشبكة أ'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(80, -120, 16, 130, 90, 24, 'blue');
    s += iso.label(145, -120, 44, t('network B', 'الشبكة ب'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-55, -110, 16, 110, 110, 62, 'amber');
    s += iso.topPlate(-45, -100, 72, 90, 90, 'gold');
    s += iso.label(0, -110, 82, t('router', 'موجّه'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-72, -60, 26], [-58, -60, 30], 'green');
    s += iso.arrow([58, -60, 30], [76, -60, 26], 'green');
    s += iso.arrow([0, -10, 30], [0, 60, 30], 'blue', { dash: true });
    s += iso.box(-40, 60, 16, 110, 70, 26, 'graphite');
    s += iso.faceText(15, 96, 44, t('one default gateway', 'بوابة واحدة'), { s: 10.5, light: true });
    s += iso.pill(586, 40, t('inside is a switch, between is a router', 'الداخل مبدّل والخارج موجّه'), { w: 268, h: 24 });
    return s;
  }
},

/* ---------- 35. names and addresses ---------- */
ch35: {
  cap: {
    en: 'A name on the left, a resolver in the middle, an address on the right, and a lease card below that hands an address out. One answers what a name means, the other decides who gets a number.',
    ar: 'اسم على اليسار، ومحلّل في الوسط، وعنوان على اليمين، وبطاقة إجارة في الأسفل تمنح عنوانًا. أحدهما يجيب ما معنى الاسم، والآخر يقرر من يأخذ رقمًا.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('NAME AND ADDRESS', 'الاسم والعنوان'));
    s += iso.box(-205, -120, 16, 100, 90, 30, 'blue');
    s += iso.faceText(-155, -75, 48, t('a name', 'اسم'), { s: 11, light: true });
    s += iso.box(-60, -120, 16, 110, 90, 48, 'metal');
    s += iso.label(-5, -120, 68, t('resolver', 'المحلّل'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(85, -120, 16, 110, 90, 30, 'teal');
    s += iso.faceText(140, -75, 48, t('an address', 'عنوان'), { s: 11, light: true });
    s += iso.arrow([-102, -60, 30], [-62, -60, 34], 'amber');
    s += iso.arrow([52, -60, 34], [84, -60, 30], 'green');
    s += iso.box(-120, 60, 16, 240, 80, 22, 'graphite');
    s += iso.faceText(0, 100, 40, t('a lease with an expiry', 'إجارة لها انتهاء'), { s: 10.5, light: true });
    s += iso.arrow([-5, 20, 30], [-5, 56, 30], 'blue', { dash: true });
    s += iso.pill(588, 40, t('ask for a name, be given a number', 'اسأل عن اسم تُمنح رقمًا'), { w: 262, h: 24 });
    return s;
  }
},

/* ---------- 36. tcp, udp and ports ---------- */
ch36: {
  cap: {
    en: 'One machine at the back and four numbered doors in front of it. The port is which door the packet knocks on, and whether the door answers is a different question from whether it is open.',
    ar: 'جهاز في الخلف وأربعة أبواب مرقمة أمامه. المنفذ هو الباب الذي تقرعه الحزمة، وهل يجيب الباب سؤال آخر غير هل هو مفتوح.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('PORTS', 'المنافذ'));
    s += iso.box(-150, -150, 16, 300, 76, 54, 'graphite');
    s += iso.topPlate(-140, -140, 62, 280, 56, 'metal');
    s += iso.label(0, -150, 76, t('one machine', 'جهاز واحد'), { dx: 0, dy: -18, s: 11.5 });
    var nums = ['22', '53', '443', '8080'];
    for (var i = 0; i < 4; i++) {
      s += iso.box(-146 + i * 76, 26, 16, 54, 62, 20 + (i % 2) * 12, i < 2 ? 'teal' : 'amber');
      s += iso.label(-119 + i * 76, 88, 40, nums[i], { dx: 0, dy: 22, s: 11, c: 'dim' });
    }
    s += iso.arrow([-92, -30, 30], [-92, 24, 30], 'green');
    s += iso.arrow([90, -30, 30], [90, 24, 30], 'red', { dash: true });
    s += iso.pill(582, 40, t('which door, and does it answer', 'أي باب، وهل يجيب'), { w: 244, h: 24 });
    return s;
  }
},

/* ---------- 37. segmentation and firewalls ---------- */
ch37: {
  cap: {
    en: 'A wall across the plinth with one gate in it. Everything on the left can talk to everything on the left; crossing to the right means passing the gate, and the gate is a rule you can read.',
    ar: 'جدار عبر القاعدة فيه بوابة واحدة. كل ما على اليسار يكلم ما على اليسار، والعبور إلى اليمين يعني المرور بالبوابة، والبوابة قاعدة تستطيع قراءتها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE WALL', 'الجدار'));
    s += iso.box(-205, -130, 16, 110, 90, 34, 'blue');
    s += iso.label(-150, -130, 54, t('inside', 'الداخل'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(95, -130, 16, 110, 90, 34, 'blue');
    s += iso.label(150, -130, 54, t('outside', 'الخارج'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-30, -150, 16, 60, 300, 76, 'graphite');
    s += iso.label(0, -150, 84, t('firewall', 'جدار الحماية'), { dx: 0, dy: -14, s: 11 });
    s += iso.box(-30, -30, 60, 60, 56, 26, 'gold');
    s += iso.label(0, -30, 104, t('the gate', 'البوابة'), { dx: 0, dy: -18, s: 11 });
    s += iso.arrow([-92, -60, 34], [-34, -60, 40], 'green');
    s += iso.arrow([30, -60, 40], [92, -60, 34], 'green');
    s += iso.arrow([-92, 40, 34], [-34, 40, 40], 'red', { dash: true });
    s += iso.pill(578, 40, t('one gate, one rule to read', 'بوابة واحدة وقاعدة تُقرأ'), { w: 240, h: 24 });
    return s;
  }
},

/* ---------- 38. wireless ---------- */
ch38: {
  cap: {
    en: 'An access point with its coverage spread out around it, one client inside the ring and one at the edge. Signal is shared, so the far client costs everyone airtime.',
    ar: 'نقطة وصول ومنطقتها حولها، وعميل داخل الحلقة وآخر على الحافة. والهوائي مشترك، فالعميل البعيد يكلف الجميع وقت الهواء.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('WIRELESS', 'اللاسلكي'));
    s += iso.disc(0, 0, 18, 176, 'xy', '', 'iso-ring');
    s += iso.disc(0, 0, 19, 116, 'xy', '', 'iso-ring');
    s += iso.disc(0, 0, 20, 58, 'xy', '', 'iso-ring');
    s += iso.box(-26, -150, 20, 52, 52, 56, 'teal');
    s += iso.topPlate(-16, -140, 76, 32, 32, 'gold');
    s += iso.label(0, -150, 98, t('access point', 'نقطة وصول'), { dx: 0, dy: -16, s: 11.5 });
    s += iso.box(-130, -30, 20, 60, 60, 30, 'blue');
    s += iso.label(-100, -30, 52, t('near', 'قريب'), { dx: 0, dy: -18, s: 11 });
    s += iso.box(120, 80, 20, 60, 60, 30, 'blue');
    s += iso.label(150, 80, 52, t('far', 'بعيد'), { dx: 0, dy: -18, s: 11 });
    s += iso.pill(586, 40, t('shared airtime', 'وقت هواء مشترك'), { w: 180, h: 24 });
    return s;
  }
},

/* ---------- 39. troubleshooting a network ---------- */
ch39: {
  cap: {
    en: 'Five rungs from the wire up to the service. You climb from the bottom and stop at the first rung that fails, because everything above it depends on it.',
    ar: 'خمس درجات من السلك إلى الخدمة. تصعد من الأسفل وتقف عند أول درجة تفشل، فكل ما فوقها يعتمد عليها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('FIVE RUNGS', 'خمس درجات'));
    var names = [t('link', 'الوصلة'), t('address', 'العنوان'), t('name', 'الاسم'), t('route', 'المسار'), t('service', 'الخدمة')];
    var mats = ['metal', 'blue', 'blue', 'red', 'graphite'];
    for (var i = 0; i < 5; i++) {
      var h = 18 + i * 16;
      s += iso.box(-200 + i * 82, -110, 16, 66, 96, h, mats[i]);
      s += iso.label(-167 + i * 82, -110, 16 + h + 10, names[i], { dx: 0, dy: -16, s: 10.5 });
    }
    s += iso.arrow([-118, -30, 34], [-84, -30, 42], 'amber');
    s += iso.arrow([-36, -30, 42], [-2, -30, 58], 'amber');
    s += iso.pill(586, 40, t('stop at the first failure', 'قف عند أول فشل'), { w: 226, h: 24 });
    return s;
  }
},

/* ---------- 40. your first month ---------- */
ch40: {
  cap: {
    en: 'Three things on the desk in the first month: listen to what breaks, write down what exists, and fix one small thing end to end so people see it work.',
    ar: 'ثلاثة أشياء على المكتب في الشهر الأول: اسمع ما يتعطل، واكتب ما هو موجود، وأصلح شيئًا صغيرًا من أوله إلى آخره ليرى الناس أنه عمل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('FIRST MONTH', 'الشهر الأول'));
    s += iso.box(-200, -120, 16, 110, 90, 34, 'graphite');
    s += iso.topPlate(-190, -110, 44, 90, 70, 'metal');
    s += iso.label(-145, -120, 62, t('listen', 'اسمع'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-60, -120, 16, 120, 90, 22, 'blue');
    s += iso.faceText(0, -75, 42, t('inventory', 'جرد'), { s: 11, light: true });
    s += iso.box(100, -120, 16, 110, 90, 46, 'teal');
    s += iso.topPlate(110, -110, 58, 90, 70, 'gold');
    s += iso.label(155, -120, 74, t('one small fix', 'إصلاح صغير'), { dx: 0, dy: -18, s: 11 });
    s += iso.arrow([-88, -50, 26], [-62, -50, 26], 'amber');
    s += iso.arrow([62, -50, 26], [98, -50, 26], 'amber');
    s += iso.box(-100, 60, 16, 220, 70, 12, 'graphite');
    s += iso.faceText(10, 95, 30, t('write it down as you go', 'اكتبها وأنت تسير'), { s: 10.5, light: true });
    s += iso.pill(590, 40, t('small, finished, visible', 'صغير ومنتهٍ ومرئي'), { w: 208, h: 24 });
    return s;
  }
},

/* ---------- 41. the tools on the desk ---------- */
ch41: {
  cap: {
    en: 'Three of the tools that earn their space: a terminal that reaches every machine, a tester that proves a cable, and a labeller that stops the next person guessing.',
    ar: 'ثلاثة من الأدوات التي تستحق مكانها: طرفية تبلغ كل جهاز، واختبار يثبت سلامة الكابل، وملصق يمنع الشخص التالي من التخمين.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE DESK', 'المكتب'));
    s += iso.box(-200, -130, 16, 120, 92, 40, 'graphite');
    s += iso.topPlate(-190, -120, 52, 100, 72, 'metal');
    s += iso.label(-140, -130, 68, t('terminal', 'طرفية'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-50, -130, 16, 120, 92, 26, 'amber');
    s += iso.faceText(10, -84, 46, t('cable tester', 'اختبار كابل'), { s: 10.5, ink: true });
    s += iso.box(100, -130, 16, 100, 92, 40, 'teal');
    s += iso.topPlate(110, -120, 52, 80, 72, 'gold');
    s += iso.label(150, -130, 68, t('labels', 'ملصقات'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-70, 60, 16, 170, 66, 14, 'graphite');
    s += iso.faceText(15, 93, 32, t('a notebook you keep', 'دفتر تحتفظ به'), { s: 10.5, light: true });
    s += iso.pill(584, 40, t('reach it, test it, label it', 'ابلغها واختبرها وسمّها'), { w: 226, h: 24 });
    return s;
  }
},

/* ---------- 42. getting the job ---------- */
ch42: {
  cap: {
    en: 'Two sheets on the plinth: a page that says what you did, and a table where you say it out loud. Both are the same facts, and both are judged by whether the listener can repeat them back.',
    ar: 'ورقتان على القاعدة: صفحة تقول ما فعلت، وطاولة تقولها بصوتك. كلتاهما الحقائق نفسها، وكلتاهما تُقاس بأن يستطيع السامع إعادتها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE DOOR', 'الباب'));
    s += iso.box(-200, -130, 16, 150, 110, 18, 'paper');
    s += iso.faceText(-125, -75, 36, t('what you did', 'ما فعلت'), { s: 11, ink: true });
    s += iso.box(-30, -130, 16, 90, 110, 34, 'graphite');
    s += iso.label(15, -130, 52, t('a person', 'شخص'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(80, -130, 16, 130, 110, 18, 'metal');
    s += iso.faceText(145, -75, 36, t('the table', 'الطاولة'), { s: 11, ink: true });
    s += iso.arrow([-46, -60, 26], [-32, -60, 40], 'amber');
    s += iso.arrow([62, -60, 40], [78, -60, 26], 'amber');
    s += iso.box(-110, 60, 16, 240, 70, 12, 'graphite');
    s += iso.faceText(10, 95, 30, t('one story, told twice', 'حكاية واحدة تُروى مرتين'), { s: 10.5, light: true });
    s += iso.pill(586, 40, t('short, specific, repeatable', 'قصير ومحدد ويُعاد'), { w: 232, h: 24 });
    return s;
  }
},

/* ---------- 43. services and the boot chain ---------- */
ch43: {
  cap: {
    en: 'A chain of stages from the power button to a login prompt, each handing the next one the machine. A service that will not start belongs to one link, and finding the link is the whole job.',
    ar: 'سلسلة مراحل من زر التشغيل إلى دعوة الدخول، كل مرحلة تسلّم التالية الجهاز. والخدمة التي لا تبدأ تخص حلقة واحدة، وإيجاد الحلقة هو العمل كله.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE CHAIN', 'السلسلة'));
    var names = [t('firmware', 'البرنامج الثابت'), t('loader', 'المحمّل'), t('kernel', 'النواة'), t('init', 'البداية'), t('login', 'الدخول')];
    for (var i = 0; i < 5; i++) {
      s += iso.box(-205 + i * 82, -110, 16, 66, 96, 22 + i * 10, i === 2 ? 'blue' : (i === 4 ? 'teal' : 'graphite'));
      s += iso.label(-172 + i * 82, -110, 30 + i * 10, names[i], { dx: 0, dy: -16, s: 10 });
    }
    s += iso.arrow([-118, -30, 30], [-84, -30, 34], 'amber');
    s += iso.arrow([-36, -30, 40], [-2, -30, 46], 'amber');
    s += iso.arrow([46, -30, 52], [80, -30, 58], 'amber');
    s += iso.pill(586, 40, t('which link stopped?', 'أي حلقة توقفت؟'), { w: 200, h: 24 });
    return s;
  }
},

/* ---------- 44. users, groups and permissions ---------- */
ch44: {
  cap: {
    en: 'Two users on the left, a group holding them together in the middle, and one file on the right with its owner, its group and its mode. Permission is a question asked three times: who are you, which group, and what does the mode say.',
    ar: 'مستخدمان على اليسار، ومجموعة تضمهما في الوسط، وملف على اليمين له مالكه ومجموعته ونمطه. والإذن سؤال يُطرح ثلاث مرات: من أنت، وأي مجموعة، وماذا يقول النمط.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('WHO MAY', 'من يحق له'));
    s += iso.box(-205, -130, 16, 80, 80, 34, 'blue');
    s += iso.label(-165, -130, 52, t('user', 'مستخدم'), { dx: 0, dy: -18, s: 11 });
    s += iso.box(-205, -20, 16, 80, 80, 34, 'blue');
    s += iso.label(-165, -20, 52, t('user', 'مستخدم'), { dx: 0, dy: -18, s: 11 });
    s += iso.box(-70, -110, 16, 110, 150, 26, 'teal');
    s += iso.faceText(-15, -35, 44, t('group', 'مجموعة'), { s: 11.5, light: true });
    s += iso.box(90, -110, 16, 110, 130, 46, 'graphite');
    s += iso.topPlate(100, -100, 62, 90, 110, 'gold');
    s += iso.label(145, -110, 76, t('one file', 'ملف واحد'), { dx: 0, dy: -18, s: 11 });
    s += iso.arrow([-118, -60, 30], [-72, -60, 30], 'green');
    s += iso.arrow([-118, 10, 30], [-72, 10, 30], 'green');
    s += iso.arrow([46, -40, 30], [88, -40, 40], 'amber');
    s += iso.pill(586, 40, t('owner, group, mode', 'مالك ومجموعة ونمط'), { w: 206, h: 24 });
    return s;
  }
},

/* ---------- 45. packages and updates ---------- */
ch45: {
  cap: {
    en: 'Packages stacking into a system, each one signed and each one naming what it needs. An update is a new stack, and the rollback is the old one kept whole.',
    ar: 'حزم تتراكم إلى نظام، كل واحدة موقعة وتسمي ما تحتاجه. والتحديث مكدس جديد، والتراجع هو القديم محفوظًا كاملًا.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE STACK', 'المكدس'));
    for (var i = 0; i < 4; i++) {
      s += iso.box(-150, -120 + i * 6, 16 + i * 20, 300 - i * 30, 120 - i * 14, 18, i === 3 ? 'gold' : 'metal');
    }
    s += iso.label(0, -120, 110, t('what the system is made of', 'ما يتكون منه النظام'), { dx: 0, dy: -18, s: 11 });
    s += iso.box(-200, 40, 16, 120, 80, 26, 'graphite');
    s += iso.faceText(-140, 80, 44, t('signature', 'توقيع'), { s: 10.5, light: true });
    s += iso.box(60, 40, 16, 120, 80, 26, 'teal');
    s += iso.faceText(120, 80, 44, t('dependencies', 'تبعيات'), { s: 10.5, light: true });
    s += iso.arrow([-80, 80, 30], [-56, 60, 26], 'amber');
    s += iso.arrow([58, 80, 26], [40, 60, 26], 'amber');
    s += iso.pill(586, 40, t('signed, named, reversible', 'موقعة ومسمّاة وقابلة للتراجع'), { w: 258, h: 24 });
    return s;
  }
},

/* ---------- 46. logs and finding out what happened ---------- */
ch46: {
  cap: {
    en: 'A stack of written lines with one line pulled out and held up. The work is not reading everything, it is knowing which line to pull and in what order the lines happened.',
    ar: 'مكدس من أسطر مكتوبة وسطر واحد مسحوب إلى الأعلى. والعمل ليس قراءة كل شيء، بل معرفة أي سطر تسحب وبأي ترتيب حدثت الأسطر.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('WHAT HAPPENED', 'ما حدث'));
    for (var i = 0; i < 4; i++) {
      s += iso.box(-170, -120 + i * 26, 16 + i * 8, 340, 22, 8, i === 2 ? 'gold' : 'metal');
    }
    s += iso.box(-60, -150, 60, 200, 26, 10, 'amber');
    s += iso.label(40, -150, 82, t('the line that matters', 'السطر الذي يهم'), { dx: 0, dy: -18, s: 11 });
    s += iso.arrow([20, -110, 40], [20, -60, 52], 'green');
    s += iso.box(-190, 60, 16, 150, 70, 24, 'graphite');
    s += iso.faceText(-115, 96, 42, t('the clock', 'الساعة'), { s: 10.5, light: true });
    s += iso.pill(586, 40, t('order first, then the line', 'الترتيب أولًا ثم السطر'), { w: 232, h: 24 });
    return s;
  }
},

/* ---------- 47. disks, mounts and space ---------- */
ch47: {
  cap: {
    en: 'A disk on the left with its platters, a mount point in the middle where it becomes a directory, and the space it holds on the right. Unmounted is not the same as empty.',
    ar: 'قرص على اليسار بأقراصه، ونقطة وصل في الوسط يصبح عندها مجلدًا، والمساحة التي يحملها على اليمين. وغير الموصول ليس كالفارغ.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('SPACE', 'المساحة'));
    s += iso.cyl(-140, -40, 16, 72, 44, 'metal');
    s += iso.label(-140, -40, 66, t('a disk', 'قرص'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-30, -110, 16, 100, 100, 26, 'graphite');
    s += iso.faceText(20, -60, 44, t('/mnt/data', '/mnt/data'), { s: 10.5, light: true });
    s += iso.label(20, -110, 44, t('a directory', 'مجلد'), { dx: 0, dy: -18, s: 11 });
    s += iso.box(90, -110, 16, 110, 100, 58, 'teal');
    s += iso.topPlate(100, -100, 76, 90, 80, 'gold');
    s += iso.label(145, -110, 88, t('how full', 'كم امتلأ'), { dx: 0, dy: -18, s: 11 });
    s += iso.arrow([-62, -20, 30], [-32, -20, 30], 'amber');
    s += iso.arrow([76, -60, 30], [88, -60, 40], 'green');
    s += iso.pill(586, 40, t('attach it, then measure it', 'وصّله ثم قِسه'), { w: 226, h: 24 });
    return s;
  }
},

/* ---------- 48. windows in an organisation ---------- */
ch48: {
  cap: {
    en: 'One controller at the top holding the accounts, and the machines below it that ask it who may sign in. Pull the top out and every machine below keeps working, with no one able to prove who they are.',
    ar: 'متحكم واحد في الأعلى يحمل الحسابات، وأجهزة تحته تسأله من يحق له الدخول. اسحب الأعلى فيستمر كل جهاز تحته في العمل، ولا أحد يستطيع إثبات من هو.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE DIRECTORY', 'دليل واحد'));
    s += iso.box(-70, -150, 16, 140, 80, 54, 'graphite');
    s += iso.topPlate(-60, -140, 70, 120, 60, 'gold');
    s += iso.label(0, -150, 82, t('the accounts', 'الحسابات'), { dx: 0, dy: -18, s: 11.5 });
    for (var i = 0; i < 3; i++) {
      s += iso.box(-190 + i * 130, -10, 16, 100, 80, 26, 'blue');
      s += iso.label(-140 + i * 130, -10, 44, t('a machine', 'جهاز'), { dx: 0, dy: -18, s: 10.5 });
      s += iso.arrow([-140 + i * 130, -60, 26], [-100 + i * 40, -66, 40], 'amber', { dash: true });
    }
    s += iso.pill(586, 40, t('ask the directory', 'اسأل الدليل'), { w: 176, h: 24 });
    return s;
  }
},

/* ---------- 49. laptops and mobile devices ---------- */
ch49: {
  cap: {
    en: 'A laptop opened on the plinth: a base with the battery and the keyboard, a lid with the panel, and a hinge that is the first thing to break. The battery is the part that decides the machine age.',
    ar: 'حاسوب محمول مفتوح على القاعدة: جسم فيه البطارية ولوحة المفاتيح، وغطاء فيه الشاشة، ومفصل هو أول ما يتعطل. والبطارية هي ما يحدد عمر الجهاز.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE LAPTOP', 'الحاسوب المحمول'));
    s += iso.box(-180, -30, 16, 300, 150, 20, 'metal');
    s += iso.faceText(-30, 45, 38, t('keyboard and battery', 'لوحة المفاتيح والبطارية'), { s: 10.5, ink: true });
    s += iso.box(-180, -140, 40, 300, 110, 10, 'graphite');
    s += iso.faceText(-30, -85, 52, t('the panel', 'الشاشة'), { s: 11, light: true });
    s += iso.box(-180, -32, 30, 300, 8, 8, 'gold');
    s += iso.box(-190, 130, 16, 120, 60, 30, 'teal');
    s += iso.label(-130, 130, 48, t('the phone', 'الهاتف'), { dx: 0, dy: -18, s: 11 });
    s += iso.pill(586, 40, t('hinge, battery, panel', 'المفصل والبطارية والشاشة'), { w: 240, h: 24 });
    return s;
  }
},

/* ---------- 50. printers and peripherals ---------- */
ch50: {
  cap: {
    en: 'A printer with its paper path and its queue beside it. A job that stays in the queue never reached the printer, and a test page from the panel proves the printer alone.',
    ar: 'طابعة بمسار ورقها وطابورها بجانبها. والمهمة التي تبقى في الطابور لم تبلغ الطابعة، وصفحة اختبار من لوحة الطابعة تثبت الطابعة وحدها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('PAPER', 'الورق'));
    s += iso.box(-190, -130, 16, 180, 140, 70, 'graphite');
    s += iso.topPlate(-180, -120, 88, 160, 120, 'metal');
    s += iso.label(-100, -130, 100, t('the printer', 'الطابعة'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-150, 20, 16, 120, 30, 12, 'paper');
    s += iso.faceText(-90, 44, 30, t('the sheet', 'الورقة'), { s: 10.5, ink: true });
    s += iso.box(40, -110, 16, 150, 120, 26, 'teal');
    s += iso.faceText(115, -60, 44, t('the queue', 'الطابور'), { s: 11, light: true });
    s += iso.arrow([10, -60, 26], [-8, -60, 26], 'amber');
    s += iso.arrow([-90, 20, 26], [-90, -6, 30], 'green');
    s += iso.pill(584, 40, t('queue, then printer', 'الطابور ثم الطابعة'), { w: 206, h: 24 });
    return s;
  }
},

/* ---------- 53. accounts, passwords and mfa ---------- */
osi: {
  cap: {
    en: 'Seven slabs on one plinth, top to bottom. Each one hands the work down a level and wraps it once, and the wire at the bottom knows nothing about what the bytes mean.',
    ar: 'سبع ألواح على قاعدة، من الأعلى إلى الأسفل. كل لوح يسلّم العمل طبقةً إلى الأسفل ويغلفه مرة، والسلك في الأسفل لا يعرف شيئًا عن معنى البايتات.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE STACK', 'المكدس'));
    var rows = [
      ['application', 'التطبيق', 'paper'],
      ['presentation', 'العرض', 'gold'],
      ['session', 'الجلسة', 'teal'],
      ['transport', 'النقل', 'blue'],
      ['network', 'الشبكة', 'graphite'],
      ['data link', 'ربط البيانات', 'metal'],
      ['physical', 'الفيزيائية', 'metal']
    ];
    var i, z, y;
    for (i = 0; i < rows.length; i++) {
      z = 16 + (6 - i) * 15;
      y = -140 + i * 27;
      s += iso.box(-170, y, z, 250, 140, 15, rows[i][2]);
    }
    for (i = 0; i < rows.length; i++) {
      z = 16 + (6 - i) * 15;
      y = -140 + i * 27;
      s += iso.label(80, y + 140, z + 15, t(rows[i][0], rows[i][1]), { dx: 26, dy: -2, s: 12, a: 'start', leader: true });
    }
    s += iso.arrow([-196, 20, 170], [-196, 20, 24], 'amber');
    return s;
  }
},

cables: {
  cap: {
    en: 'Three runs on one plinth: a copper pair that carries voltage, a glass strand that carries light, and the plug where eight wires are put in a fixed order.',
    ar: 'ثلاث وصلات على قاعدة: زوج نحاسي يحمل جهدًا، وليف زجاجي يحمل ضوءًا، والموصل الذي تُرتَّب فيه ثمانية أسلاك بترتيب ثابت.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE RUN', 'الوصلة'));
    var i;
    for (i = 0; i < 4; i++) {
      s += iso.box(-200, -120 + i * 22, 16, 150, 12, 8, i % 2 ? 'gold' : 'amber');
    }
    s += iso.label(-125, 40, 30, t('copper pair', 'زوج نحاسي'), { dx: -6, dy: 26, s: 11.5 });
    s += iso.box(-30, -120, 16, 150, 14, 9, 'teal');
    s += iso.label(45, -40, 34, t('glass strand', 'ليف زجاجي'), { dx: 10, dy: -20, s: 11.5 });
    s += iso.box(150, -110, 16, 74, 96, 34, 'graphite');
    for (i = 0; i < 4; i++) {
      s += iso.topPlate(158, -100 + i * 22, 50, 58, 10, i % 2 ? 'gold' : 'metal');
    }
    s += iso.label(187, 10, 60, t('the plug', 'الموصل'), { dx: 30, dy: -10, s: 11.5 });
    return s;
  }
},

dynroute: {
  cap: {
    en: 'Three routers on one plinth, each announcing what it can reach. The path on the left is two hops over a slow line, the path on the right is three hops over a fast one, and the two protocols would not agree on which wins.',
    ar: 'ثلاثة موجّهات على قاعدة، كل منها يعلن ما يبلغه. والطريق على اليسار قفزتان على خط بطيء، وعلى اليمين ثلاث على خط سريع، والبروتوكولان لا يتفقان على أي الطريقين يفوز.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE CHOICE', 'الاختيار'));
    s += iso.box(-190, -120, 16, 90, 90, 56, 'graphite');
    s += iso.topPlate(-180, -110, 74, 70, 70, 'metal');
    s += iso.label(-145, -30, 80, t('A', 'أ'), { dx: 0, dy: -20, s: 13 });
    s += iso.box(-40, 40, 16, 90, 90, 56, 'graphite');
    s += iso.topPlate(-30, 50, 74, 70, 70, 'metal');
    s += iso.label(5, 130, 80, t('B', 'ب'), { dx: 0, dy: 22, s: 13 });
    s += iso.box(110, -120, 16, 90, 90, 56, 'graphite');
    s += iso.topPlate(120, -110, 74, 70, 70, 'metal');
    s += iso.label(155, -30, 80, t('C', 'ج'), { dx: 0, dy: -20, s: 13 });
    s += iso.arrow([-100, -75, 70], [-40, 85, 70], 'amber');
    s += iso.arrow([-40, 130, 70], [110, -75, 70], 'teal');
    s += iso.arrow([-100, -75, 40], [110, -75, 40], 'violet');
    s += iso.label(5, -160, 40, t('two hops, slow', 'قفزتان، بطيء'), { dx: 0, dy: -14, s: 11 });
    return s;
  }
},

ipv6: {
  cap: {
    en: 'One address on one plinth: eight groups of four hex digits, a run of zeros folded into a double colon, and a prefix that says which half is the network.',
    ar: 'عنوان واحد على قاعدة: ثماني مجموعات من أربعة أرقام ست عشرية، ومجموعة أصفار طويت إلى نقطتين مزدوجتين، وبادئة تقول أي نصف هو الشبكة.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE ADDRESS', 'عنوان واحد'));
    var mats = ['paper', 'paper', 'gold', 'gold', 'teal', 'teal', 'violet', 'violet'];
    var i, x;
    for (i = 0; i < 8; i++) {
      x = -210 + i * 52;
      s += iso.box(x, -110, 16, 42, 120, 26, mats[i]);
    }
    s += iso.label(-189, 20, 46, t('2001', '2001'), { dx: 0, dy: 20, s: 10 });
    s += iso.label(-33, 20, 46, t(':', ':'), { dx: 0, dy: 20, s: 12 });
    s += iso.box(-60, -40, 70, 150, 90, 22, 'graphite');
    s += iso.faceText(15, 5, 92, t('::', '::'), { s: 15, light: true });
    s += iso.label(15, 50, 96, t('a run of zeros, once', 'مجموعة أصفار، مرة واحدة'), { dx: 0, dy: -22, s: 11 });
    s += iso.label(150, -160, 40, t('prefix 64', 'بادئة 64'), { dx: 0, dy: -14, s: 11.5 });
    return s;
  }
},

services: {
  cap: {
    en: 'One server on the plinth and four doors in it: the web port, the mail port, the file-sharing port and the name port. Each door is a program, and a fault is usually one door rather than the whole machine.',
    ar: 'خادم واحد على القاعدة وأربعة أبواب فيه: منفذ الويب، ومنفذ البريد، ومنفذ مشاركة الملفات، ومنفذ الأسماء. كل باب برنامج، والعطل غالبًا باب واحد لا الجهاز كله.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE DOORS', 'الأبواب'));
    s += iso.box(-150, -110, 16, 300, 180, 70, 'graphite');
    s += iso.topPlate(-140, -100, 88, 280, 160, 'metal');
    var doors = [
      ['web 443', 'الويب 443', -120, 'teal'],
      ['mail 25', 'البريد 25', -20, 'gold'],
      ['files 445', 'الملفات 445', 80, 'violet']
    ];
    for (var i = 0; i < doors.length; i++) {
      s += iso.box(doors[i][2], 70, 30, 70, 20, 46, doors[i][3]);
      s += iso.label(doors[i][2] + 35, 96, 80, t(doors[i][0], doors[i][1]), { dx: 0, dy: 22, s: 10.5 });
    }
    s += iso.box(170, -60, 16, 90, 110, 40, 'paper');
    s += iso.label(215, 70, 60, t('name 53', 'الأسماء 53'), { dx: 0, dy: 20, s: 10.5 });
    return s;
  }
},

ios: {
  cap: {
    en: 'A device on the plinth with four ways in: the console cable, the remote line, the privileged mode and the saved copy that brings it back after a restart. Each way in has its own lock.',
    ar: 'جهاز على القاعدة له أربعة مداخل: كابل الطرفية، وخط الاتصال البعيد، والنمط المميز، والنسخة المحفوظة التي تعيده بعد إعادة التشغيل. ولكل مدخل قفله.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE DEVICE', 'الجهاز'));
    s += iso.box(-120, -110, 16, 260, 170, 34, 'graphite');
    s += iso.topPlate(-110, -100, 50, 240, 150, 'metal');
    var ports = [['console', 'الطرفية'], ['vty', 'البعيد'], ['enable', 'المميز'], ['saved', 'المحفوظ']];
    var mats = ['teal', 'gold', 'violet', 'paper'];
    for (var i = 0; i < ports.length; i++) {
      s += iso.box(-100 + i * 58, -80, 50, 40, 34, 16, mats[i]);
      s += iso.label(-80 + i * 58, -46, 66, t(ports[i][0], ports[i][1]), { dx: 0, dy: 20, s: 10 });
    }
    s += iso.box(-120, 80, 16, 260, 26, 12, 'wood');
    s += iso.label(10, 106, 30, t('one lock per way in', 'قفل لكل مدخل'), { dx: 0, dy: 18, s: 10.5 });
    return s;
  }
},

vlan: {
  cap: {
    en: 'One switch split into three numbered segments, each a colour of its own, and a single trunk leaving the switch carrying all three with a tag on every frame.',
    ar: 'مبدّل واحد مقسوم إلى ثلاثة أجزاء مرقمة، لكل جزء لونه، ووصلة رئيسية واحدة تغادر المبدّل تحمل الثلاثة بوسم على كل إطار.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE BOX, THREE SEGMENTS', 'صندوق واحد، ثلاثة أجزاء'));
    s += iso.box(-170, -110, 16, 300, 170, 40, 'graphite');
    s += iso.topPlate(-160, -100, 56, 280, 150, 'metal');
    var groups = [
      ['vlan 10', 'الشبكة 10', -140, 'teal'],
      ['vlan 20', 'الشبكة 20', -40, 'gold'],
      ['vlan 40', 'الشبكة 40', 60, 'violet']
    ];
    for (var i = 0; i < groups.length; i++) {
      s += iso.box(groups[i][2], -80, 56, 80, 110, 14, groups[i][3]);
      s += iso.label(groups[i][2] + 40, 30, 74, t(groups[i][0], groups[i][1]), { dx: 0, dy: 20, s: 10.5 });
    }
    s += iso.box(150, -100, 16, 40, 150, 60, 'paper');
    s += iso.label(170, 60, 80, t('trunk', 'الوصلة'), { dx: 26, dy: 14, s: 11 });
    return s;
  }
},

intervlan: {
  cap: {
    en: 'One device between three segments, with an address in each. Take that address away from a segment and the segment stops reaching anything but itself.',
    ar: 'جهاز واحد بين ثلاثة أجزاء، له عنوان في كل جزء. أزل ذلك العنوان من جزء فيتوقف الجزء عن بلوغ أي شيء غير نفسه.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('BETWEEN THEM', 'بينها'));
    var segs = [
      ['staff', 'الموظفون', -170, 'teal'],
      ['servers', 'الخوادم', 40, 'gold'],
      ['guests', 'الزوار', -170, 'violet']
    ];
    var i;
    for (i = 0; i < segs.length; i++) {
      s += iso.box(segs[i][2], i === 2 ? 60 : -120, 16, 110, 90, 30, segs[i][3]);
      s += iso.label(segs[i][2] + 55, (i === 2 ? 150 : -30), 52, t(segs[i][0], segs[i][1]), { dx: 0, dy: -18, s: 11 });
    }
    s += iso.box(-30, -30, 16, 100, 110, 64, 'graphite');
    s += iso.topPlate(-20, -20, 82, 80, 90, 'metal');
    s += iso.label(20, 80, 92, t('the router', 'الموجّه'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-60, -75, 40], [-30, -30, 60], 'amber');
    s += iso.arrow([70, -75, 40], [40, -30, 60], 'amber');
    s += iso.arrow([-60, 105, 40], [-30, 60, 60], 'amber');
    return s;
  }
},

stp: {
  cap: {
    en: 'Four switches in a square with one link held blocked. The tree is the set of links that forward, and the blocked one is the spare that takes over when a working link fails.',
    ar: 'أربعة مبدّلات في مربع ورابط واحد محجوب. والشجرة هي الوصلات التي تمرر، والمحجوب هو الاحتياطي الذي يتولى حين يسقط رابط عامل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE TREE', 'الشجرة'));
    var pts = [[-140, -110], [90, -110], [90, 60], [-140, 60]];
    var names = [['root', 'الجذر'], ['', ''], ['', ''], ['', '']];
    for (var i = 0; i < 4; i++) {
      s += iso.box(pts[i][0], pts[i][1], 16, 100, 80, 44, i === 0 ? 'teal' : 'graphite');
      s += iso.topPlate(pts[i][0] + 10, pts[i][1] + 10, 60, 80, 60, 'metal');
    }
    s += iso.label(-90, -70, 74, t('root', 'الجذر'), { dx: 0, dy: -20, s: 11.5 });
    s += iso.arrow([-40, -70, 40], [90, -70, 40], 'amber');
    s += iso.arrow([140, -30, 40], [140, 60, 40], 'amber');
    s += iso.arrow([90, 100, 40], [-40, 100, 40], 'amber');
    s += iso.arrow([-140, 20, 40], [-140, -70, 40], 'red');
    s += iso.label(-140, -20, 46, t('blocked', 'محجوب'), { dx: -34, dy: 0, s: 11 });
    return s;
  }
},

etherchannel: {
  cap: {
    en: 'Four cables on the plinth between two switches, bound into one logical link. Above them the loop prevention protocol sees a single port, so nothing is blocked and nothing is wasted.',
    ar: 'أربعة كابلات على القاعدة بين مبدّلين، مربوطة في رابط منطقي واحد. وفوقها يرى بروتوكول منع الحلقات منفذًا واحدًا، فلا يُحجب شيء ولا يُهدر شيء.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE LINK', 'رابط واحد'));
    s += iso.box(-200, -120, 16, 90, 200, 46, 'graphite');
    s += iso.topPlate(-190, -110, 62, 70, 180, 'metal');
    s += iso.label(-155, 80, 66, t('switch A', 'المبدّل أ'), { dx: 0, dy: 20, s: 11 });
    s += iso.box(110, -120, 16, 90, 200, 46, 'graphite');
    s += iso.topPlate(120, -110, 62, 70, 180, 'metal');
    s += iso.label(155, 80, 66, t('switch B', 'المبدّل ب'), { dx: 0, dy: 20, s: 11 });
    var mats = ['amber', 'gold', 'teal', 'violet'];
    for (var i = 0; i < 4; i++) {
      s += iso.box(-110, -100 + i * 48, 20, 220, 14, 10, mats[i]);
    }
    s += iso.label(0, 130, 40, t('four members, one logical port', 'أربعة أعضاء، منفذ منطقي واحد'), { dx: 0, dy: 18, s: 10.5 });
    return s;
  }
},

fhrp: {
  cap: {
    en: 'Two routers on the plinth sharing one address that neither of them owns. The hosts on the left point at that address, so the day one router dies nothing on the segment has to change.',
    ar: 'موجّهان على القاعدة يتقاسمان عنوانًا لا يملكه أحدهما. والأجهزة على اليسار تشير إلى ذلك العنوان، فيوم يموت أحد الموجّهين لا يتغير شيء في المقطع.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('ONE ADDRESS', 'عنوان واحد'));
    s += iso.box(-200, -60, 16, 90, 120, 40, 'paper');
    s += iso.label(-155, 80, 60, t('the hosts', 'الأجهزة'), { dx: 0, dy: 18, s: 10.5 });
    s += iso.box(-40, -120, 16, 110, 90, 52, 'teal');
    s += iso.topPlate(-30, -110, 70, 90, 70, 'metal');
    s += iso.label(15, -30, 78, t('active', 'عامل'), { dx: 0, dy: -20, s: 11 });
    s += iso.box(-40, 30, 16, 110, 90, 52, 'graphite');
    s += iso.topPlate(-30, 40, 70, 90, 70, 'metal');
    s += iso.label(15, 120, 78, t('standby', 'مستعد'), { dx: 0, dy: 20, s: 11 });
    s += iso.box(140, -30, 16, 90, 120, 34, 'gold');
    s += iso.label(185, 90, 54, t('one virtual address', 'عنوان افتراضي واحد'), { dx: 0, dy: 20, s: 10.5 });
    s += iso.arrow([-110, 0, 40], [-40, -60, 50], 'amber');
    s += iso.arrow([-110, 0, 40], [-40, 60, 50], 'violet');
    return s;
  }
},

design: {
  cap: {
    en: 'Three tiers on one plinth: access switches at the desks, the distribution pair that routes and filters, and a core that does nothing but move traffic between them.',
    ar: 'ثلاث طبقات على قاعدة: مبدّلات الوصول عند المكاتب، وزوج التوزيع الذي يوجّه ويفلتر، ونواة لا تفعل إلا نقل الحركة بينها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THREE TIERS', 'ثلاث طبقات'));
    var i;
    for (i = 0; i < 3; i++) {
      s += iso.box(-190 + i * 80, 40, 16, 62, 70, 26, 'paper');
    }
    s += iso.label(-100, 110, 46, t('access', 'الوصول'), { dx: 0, dy: 20, s: 11 });
    s += iso.box(-150, -40, 16, 120, 60, 40, 'teal');
    s += iso.box(-20, -40, 16, 120, 60, 40, 'teal');
    s += iso.label(-25, 20, 60, t('distribution', 'التوزيع'), { dx: 0, dy: 20, s: 11 });
    s += iso.box(40, -120, 16, 110, 60, 52, 'graphite');
    s += iso.topPlate(50, -110, 70, 90, 40, 'metal');
    s += iso.label(95, -60, 76, t('core', 'النواة'), { dx: 0, dy: -20, s: 11 });
    s += iso.arrow([-100, 40, 30], [-90, -40, 40], 'amber');
    s += iso.arrow([-90, -40, 46], [60, -90, 60], 'amber');
    return s;
  }
},

acl: {
  cap: {
    en: 'A list read from the top: each rule is a gate, the first one that matches decides, and the last gate is closed even though nobody built it.',
    ar: 'قائمة تُقرأ من الأعلى: كل قاعدة بوابة، وأول بوابة تطابق هي التي تقرر، والبوابة الأخيرة مغلقة مع أن أحدًا لم يبنها.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('READ IN ORDER', 'تُقرأ بالترتيب'));
    var gates = [
      ['permit 443', 'اسمح 443', 'teal'],
      ['permit 53', 'اسمح 53', 'gold'],
      ['deny internal', 'ارفض الداخلي', 'red'],
      ['deny any', 'ارفض الكل', 'graphite']
    ];
    var i, x;
    for (i = 0; i < gates.length; i++) {
      x = -200 + i * 108;
      s += iso.box(x, -70, 16, 84, 140, 60, gates[i][2]);
      s += iso.label(x + 42, 70, 80, t(gates[i][0], gates[i][1]), { dx: 0, dy: 20, s: 10 });
    }
    s += iso.arrow([-220, 0, 34], [200, 0, 34], 'amber');
    s += iso.label(0, -140, 40, t('first match wins', 'أول مطابقة تفوز'), { dx: 0, dy: -14, s: 11 });
    return s;
  }
},

wan: {
  cap: {
    en: 'Two sites and a carrier network between them, drawn as one long path. The customer owns the cable up to the handoff and the carrier owns everything past it, which is the line that decides who you call.',
    ar: 'موقعان وشبكة مشغل بينهما، مرسومة كطريق طويل واحد. والعميل يملك الكابل حتى التسليم، والمشغل يملك كل ما بعده، وهو الخط الذي يقرر بمن تتصل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE HANDOFF', 'التسليم'));
    s += iso.box(-210, -90, 16, 90, 110, 40, 'paper');
    s += iso.label(-165, 40, 60, t('site A', 'الموقع أ'), { dx: 0, dy: 18, s: 11 });
    s += iso.box(120, -90, 16, 90, 110, 40, 'paper');
    s += iso.label(165, 40, 60, t('site B', 'الموقع ب'), { dx: 0, dy: 18, s: 11 });
    var i;
    for (i = 0; i < 3; i++) {
      s += iso.box(-60 + i * 60, -40, 16, 46, 80, 22, 'graphite');
    }
    s += iso.label(0, 60, 44, t('the carrier', 'المشغل'), { dx: 0, dy: 18, s: 11 });
    s += iso.arrow([-120, -35, 30], [-60, -35, 30], 'amber');
    s += iso.arrow([120, -35, 30], [60, -35, 30], 'amber');
    s += iso.box(-124, -60, 16, 12, 110, 34, 'teal');
    s += iso.label(-118, 70, 56, t('handoff', 'التسليم'), { dx: 0, dy: 16, s: 10 });
    return s;
  }
},

vpn: {
  cap: {
    en: 'A tunnel between two sites drawn over the network between them. What travels inside is unreadable on the way, and the two ends had to agree on four things before the first byte moved.',
    ar: 'نفق بين موقعين مرسوم فوق الشبكة بينهما. وما يسير في داخله غير مقروء في الطريق، وعلى الطرفين أن يتفقا على أربعة أشياء قبل أن يتحرك أول بايت.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE TUNNEL', 'النفق'));
    s += iso.box(-210, -90, 16, 80, 120, 46, 'paper');
    s += iso.label(-170, 60, 66, t('site A', 'الموقع أ'), { dx: 0, dy: 18, s: 11 });
    s += iso.box(130, -90, 16, 80, 120, 46, 'paper');
    s += iso.label(170, 60, 66, t('site B', 'الموقع ب'), { dx: 0, dy: 18, s: 11 });
    s += iso.box(-60, -60, 16, 180, 60, 18, 'graphite');
    s += iso.label(30, 10, 40, t('the network between', 'الشبكة بينهما'), { dx: 0, dy: 18, s: 10.5 });
    s += iso.box(-110, -80, 46, 220, 100, 22, 'teal');
    s += iso.label(0, 20, 76, t('sealed', 'مغلق'), { dx: 0, dy: 18, s: 11 });
    s += iso.arrow([-150, -50, 60], [-120, -50, 60], 'amber');
    s += iso.arrow([150, -50, 60], [120, -50, 60], 'amber');
    return s;
  }
},

qos: {
  cap: {
    en: 'One link with four queues in front of it. The call at the front is small and must not wait; the copy behind it is large and can wait all night without anybody noticing.',
    ar: 'رابط واحد أمامه أربعة طوابير. المكالمة في المقدمة صغيرة ولا يجوز أن تنتظر، والنسخ خلفها كبير ويمكن أن ينتظر الليل كله دون أن يلاحظ أحد.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('WHO GOES FIRST', 'من يمر أولًا'));
    var qs = [
      ['voice', 'الصوت', 'teal'],
      ['video', 'الفيديو', 'gold'],
      ['business', 'العمل', 'blue'],
      ['default', 'الباقي', 'graphite']
    ];
    var i;
    for (i = 0; i < qs.length; i++) {
      s += iso.box(-200 + i * 92, -110, 16, 74, 150, 24 + i * 8, qs[i][2]);
      s += iso.label(-163 + i * 92, 40, 50 + i * 8, t(qs[i][0], qs[i][1]), { dx: 0, dy: 20, s: 10 });
    }
    s += iso.box(170, -110, 16, 60, 150, 56, 'paper');
    s += iso.label(200, 40, 80, t('the link', 'الرابط'), { dx: 0, dy: 18, s: 10.5 });
    s += iso.arrow([-140, -60, 70], [160, -60, 70], 'amber');
    return s;
  }
},

timesync: {
  cap: {
    en: 'A clock on the plinth fed from a time server, and a monitoring station asking the same device questions on a schedule. One keeps the logs comparable, the other notices when a device stops answering.',
    ar: 'ساعة على القاعدة يغذيها خادم وقت، ومحطة رصد تسأل الجهاز نفسه وفق جدول. الأولى تُبقي السجلات قابلة للمقارنة، والثانية تلاحظ حين يتوقف جهاز عن الإجابة.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('TIME AND WATCH', 'الوقت والرصد'));
    s += iso.box(-190, -110, 16, 110, 110, 44, 'paper');
    s += iso.label(-135, 40, 64, t('the clock', 'الساعة'), { dx: 0, dy: 18, s: 11 });
    s += iso.box(-20, -110, 16, 110, 110, 44, 'graphite');
    s += iso.label(35, 40, 64, t('the device', 'الجهاز'), { dx: 0, dy: 18, s: 11 });
    s += iso.box(150, -110, 16, 90, 110, 44, 'teal');
    s += iso.label(195, 40, 64, t('monitoring', 'الرصد'), { dx: 0, dy: 18, s: 11 });
    s += iso.arrow([-80, -60, 46], [-20, -60, 46], 'amber');
    s += iso.arrow([150, -60, 46], [90, -60, 46], 'violet');
    return s;
  }
},

ch53: {
  cap: {
    en: 'Three things on one plinth: the account that names a person, the password that proves the claim, and the second device that proves it again. Take any one away and the door is weaker than it looks.',
    ar: 'ثلاثة أشياء على قاعدة: الحساب الذي يسمي شخصًا، وكلمة المرور التي تثبت الادعاء، والجهاز الثاني الذي يثبته مرة أخرى. أزل واحدًا فيصبح الباب أضعف مما يبدو.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('WHO YOU ARE', 'من أنت'));
    s += iso.box(-200, -130, 16, 120, 96, 22, 'paper');
    s += iso.faceText(-140, -82, 40, t('the account', 'الحساب'), { s: 11, ink: true });
    s += iso.box(-50, -130, 16, 120, 96, 40, 'blue');
    s += iso.topPlate(-40, -120, 58, 100, 76, 'gold');
    s += iso.label(10, -130, 74, t('the password', 'كلمة المرور'), { dx: 0, dy: -18, s: 11 });
    s += iso.box(100, -130, 16, 96, 96, 60, 'teal');
    s += iso.topPlate(110, -120, 78, 76, 76, 'graphite');
    s += iso.label(148, -130, 92, t('the second device', 'الجهاز الثاني'), { dx: 0, dy: -18, s: 10.5 });
    s += iso.arrow([-78, -60, 26], [-52, -60, 34], 'amber');
    s += iso.arrow([72, -60, 34], [98, -60, 44], 'amber');
    s += iso.box(-80, 60, 16, 180, 70, 12, 'graphite');
    s += iso.faceText(10, 95, 30, t('one person, one account', 'شخص واحد وحساب واحد'), { s: 10.5, light: true });
    s += iso.pill(586, 40, t('prove it twice', 'أثبتها مرتين'), { w: 170, h: 24 });
    return s;
  }
},

/* ---------- 54. ransomware and the recovery plan ---------- */
ch54: {
  cap: {
    en: 'The files under a lock on the left, a door that was shut across the middle, and the copy that was behind it on the right. The recovery plan is that closed door, and the restore you have already timed.',
    ar: 'الملفات تحت قفل على اليسار، وباب كان مغلقًا في الوسط، والنسخة التي كانت خلفه على اليمين. وخطة التعافي هي ذلك الباب المغلق، والاستعادة التي قستها من قبل.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 440, 300, t('THE BAD DAY', 'اليوم السيئ'));
    for (var i = 0; i < 3; i++) {
      s += iso.box(-205, -130 + i * 30, 16, 150, 26, 10, 'metal');
    }
    s += iso.box(-160, -96, 30, 90, 96, 40, 'red');
    s += iso.topPlate(-150, -86, 74, 70, 76, 'graphite');
    s += iso.label(-70, -96, 88, t('locked', 'مقفل'), { dx: 0, dy: -16, s: 11.5 });
    s += iso.box(-20, -150, 16, 34, 300, 72, 'graphite');
    s += iso.label(-3, -150, 92, t('shut', 'مغلق'), { dx: 0, dy: -14, s: 10.5 });
    s += iso.box(80, -130, 16, 120, 110, 26, 'graphite');
    s += iso.topPlate(90, -120, 42, 100, 90, 'gold');
    s += iso.label(140, -130, 56, t('offline copy', 'نسخة منفصلة'), { dx: 0, dy: -18, s: 10.5 });
    s += iso.pill(578, 40, t('what was shut survives', 'ما كان مغلقًا ينجو'), { w: 216, h: 24 });
    return s;
  }
},

/* ---------- 51. backups ---------- */
ch51: {
  cap: {
    en: 'A full copy on the plinth, three incrementals stacked behind it, an archive sealed on the right, and a dashed line to the copy that leaves the building. The restore drill is the arrow that comes back.',
    ar: 'نسخة كاملة على القاعدة، وثلاث تزايديات مكدسة خلفها، وأرشيف مغلق على اليمين، وخط متقطع إلى النسخة التي تخرج من المبنى. وتمرين الاستعادة هو السهم العائد.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 300, t('BACKUP', 'النسخ الاحتياطي'));
    s += iso.box(-200, -120, 16, 120, 96, 46, 'graphite');
    s += iso.topPlate(-190, -110, 62, 100, 76, 'gold');
    s += iso.label(-140, -120, 66, t('full', 'كاملة'), { dx: 0, dy: -18, s: 11.5 });
    for (var i = 0; i < 3; i++) {
      s += iso.box(-40, -120 + i * 34, 16, 90, 26, 20 + i * 8, i === 2 ? 'amber' : 'metal');
    }
    s += iso.label(5, -120, 52, t('incremental', 'تزايدية'), { dx: 6, dy: -22, s: 11.5 });
    s += iso.box(80, -120, 16, 90, 96, 40, 'teal');
    s += iso.label(125, -120, 60, t('archive', 'أرشيف'), { dx: 22, dy: -18, s: 11.5 });
    s += iso.arrow([-30, -30, 30], [72, -30, 30], 'amber');
    s += iso.box(60, 60, 16, 150, 70, 34, 'graphite');
    s += iso.faceText(135, 96, 52, t('offsite copy', 'نسخة بعيدة'), { s: 11, light: true });
    s += iso.arrow([125, -20, 34], [90, 58, 30], 'blue', { dash: true });
    s += iso.pill(592, 40, t('restore drill', 'تمرين الاستعادة'), { w: 158, h: 24 });
    return s;
  }
},

/* ---------- 52. monitoring ---------- */
ch52: {
  cap: {
    en: 'A check runs on a schedule, writes one line whether it passed or failed, and only the failure crosses the line to the person on call. The watcher has its own heartbeat so its silence is not mistaken for calm.',
    ar: 'فحص يعمل بجدول، ويكتب سطرًا نجح أو فشل، ولا يعبر الخط إلى الشخص المناوب إلا الفشل. وللمراقب نبضه الخاص كي لا يُفهم صمته كهدوء.'
  },
  draw: function (iso, t) {
    var s = plinth(iso, 0, 0, 430, 300, t('MONITORING', 'المراقبة'));
    s += iso.box(-200, -120, 16, 110, 90, 52, 'graphite');
    s += iso.topPlate(-190, -110, 62, 90, 70, 'teal');
    s += iso.label(-145, -120, 70, t('check', 'الفحص'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.box(-60, -120, 16, 130, 90, 30, 'metal');
    s += iso.faceText(5, -80, 48, t('measure', 'قياس'), { s: 11, light: true });
    s += iso.label(5, -120, 48, t('threshold', 'الحد'), { dx: 20, dy: -18, s: 11.5 });
    s += iso.box(110, -120, 16, 110, 90, 44, 'amber');
    s += iso.topPlate(120, -110, 58, 90, 70, 'gold');
    s += iso.label(165, -120, 62, t('alert', 'التنبيه'), { dx: 0, dy: -18, s: 11.5 });
    s += iso.arrow([-88, -40, 34], [-62, -40, 34], 'amber');
    s += iso.arrow([72, -40, 34], [108, -40, 34], 'red', { dash: true });
    s += iso.box(-120, 50, 16, 130, 66, 26, 'graphite');
    s += iso.faceText(-55, 84, 44, t('PASS or FAIL', 'نجح أو فشل'), { s: 11, light: true });
    s += iso.box(60, 50, 16, 120, 66, 26, 'graphite');
    s += iso.faceText(120, 84, 44, t('watch the watcher', 'راقب المراقب'), { s: 10.5, light: true });
    s += iso.pill(586, 40, t('one line, every run', 'سطر واحد في كل مرة'), { w: 178, h: 24 });
    return s;
  }
}

};

window.KS.figures = {
  ids: Object.keys(FIGS),
  svg: function (id, lang) {
    var f = FIGS[id]; if (!f) return '';
    var t = function (en, ar) { return lang === 'ar' ? ar : en; };
    var uid = id + (lang === 'ar' ? 'A' : 'E');
    return scene(uid, lang === 'ar' ? f.cap.ar : f.cap.en, function (iso) { return f.draw(iso, t); });
  },
  audit: function () {
    var out = { en: [], ar: [] };
    Object.keys(FIGS).forEach(function (id) {
      var f = FIGS[id];
      out.en.push(f.cap.en); out.ar.push(f.cap.ar);
      var stub = {};
      ['box', 'topPlate', 'disc', 'plate', 'cyl', 'poly', 'faceText', 'label', 'pill', 'arrow', 'sarrow', 'topText', 'shadow', 'svg', 'pt', 'p', 'add'].forEach(function (k) { stub[k] = function () { return ''; }; });
      try { f.draw(stub, function (en, ar) { out.en.push(en); out.ar.push(ar); return ''; }); } catch (e) {}
    });
    return out;
  },
  caption: function (id, lang) {
    var f = FIGS[id]; if (!f) return '';
    return lang === 'ar' ? f.cap.ar : f.cap.en;
  }
};
})();
