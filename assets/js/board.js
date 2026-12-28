/* Kernelography — the machine room.
   One isometric motherboard, assembled part by part, then booted in the order a
   real machine boots. Parts are hotspots: each opens the chapter that explains
   what it does. Static SVG plus a little JS; no WebGL, no libraries. */
(function () {
'use strict';
var Iso = window.KS.Iso;
var esc = window.KS.isoEsc;

/* ---------------- the two sequences ---------------- */
var ASSEMBLY = [
  { part: 'board', ch: 'ch01', t: { en: 'The board itself', ar: 'اللوحة نفسها' },
    d: { en: 'Six layers of copper and glass fibre. Every trace on it is a wire, and the chipset is the switchboard that decides which wire talks to which.',
         ar: 'ست طبقات من النحاس والألياف الزجاجية. كل مسار فيها سلك، والرقاقة الجسرية هي الموزّع الذي يقرر أي سلك يتحدث إلى أي سلك.' } },
  { part: 'cpu', ch: 'ch14', t: { en: 'The CPU in its socket', ar: 'المعالج في مقبسه' },
    d: { en: 'Line up the triangle, drop it in, close the lever. The socket carries the memory bus, the PCIe lanes and the power pins, so a bent pin is never just a pin.',
         ar: 'حاذِث المثلث، وأنزل المعالج، وأغلق الذراع. يحمل المقبس ناقل الذاكرة ومسارات PCIe وأطراف الطاقة، لذا فإن طرفًا منحنيًا ليس طرفًا بسيطًا.' } },
  { part: 'cooler', ch: 'ch24', t: { en: 'Cooler and thermal paste', ar: 'المبرد والمعجون الحراري' },
    d: { en: 'A thin layer of paste fills the microscopic gaps between the die and the cold plate. Without it the chip throttles within seconds, and that shows up as performance you cannot explain.',
         ar: 'طبقة رقيقة من المعجون تملأ الفراغات المجهرية بين الشريحة والصفيحة الباردة. بدونها يخنق المعالج نفسه في ثوانٍ، ويظهر ذلك كأداء لا تفسير له.' } },
  { part: 'ram', ch: 'ch16', t: { en: 'Two DIMMs, two channels', ar: 'شريحتا ذاكرة وقناتان' },
    d: { en: 'Slots A2 and B2 first: that is how the board reaches both memory channels. Push until both clips click, or you get a machine that posts with half its bandwidth.',
         ar: 'المقبسان A2 وB2 أولًا: هكذا تصل اللوحة إلى قناتي الذاكرة. ادفع حتى يطقطق المشبكان، وإلا حصلت على جهاز يعمل بنصف عرض النطاق.' } },
  { part: 'nvme', ch: 'ch18', t: { en: 'M.2 storage', ar: 'تخزين M.2' },
    d: { en: 'Four PCIe lanes straight into the chipset, no cable and no controller in between. That is why it answers in microseconds instead of milliseconds.',
         ar: 'أربعة مسارات PCIe مباشرة إلى الرقاقة الجسرية، بلا كابل ولا متحكم وسيط. لهذا يجيب في ميكروثوانٍ لا في مللي ثانية.' } },
  { part: 'gpu', ch: 'ch19', t: { en: 'The card in the x16 slot', ar: 'البطاقة في مقبس x16' },
    d: { en: 'Sixteen lanes, a slot that latches, and a power connector of its own. The card is a second computer with its own memory and its own scheduler.',
         ar: 'ستة عشر مسارًا، ومقبس يُقفل، وموصل طاقة خاص. البطاقة حاسوب ثانٍ بذاكرته ومجدوله.' } },
  { part: 'psu', ch: 'ch20', t: { en: 'Power: 24-pin and 8-pin', ar: 'الطاقة: ٢٤ و٨ أطراف' },
    d: { en: 'The 24-pin feeds the board, the 8-pin feeds the CPU alone. Nothing starts until the supply asserts PWR_OK, and nothing is measured until the rails are steady.',
         ar: 'موصل ٢٤ طرفًا يغذي اللوحة، و٨ أطراف تغذي المعالج وحده. لا شيء يبدأ حتى يؤكد المزود PWR_OK، ولا يُقاس شيء قبل استقرار الجهود.' } },
  { part: 'front', ch: 'ch20', t: { en: 'Front panel header', ar: 'موصل الواجهة الأمامية' },
    d: { en: 'Two pins for the power switch, two for the LED. The switch does not switch power: it shorts a signal the chipset watches, and the chipset starts the sequence.',
         ar: 'طرفان لمفتاح التشغيل وطرفان للمؤشر. المفتاح لا يقطع الطاقة: يقصر إشارة تراقبها الرقاقة الجسرية فتبدأ التسلسل.' } },
  { part: 'fan', ch: 'ch08', t: { en: 'Case airflow', ar: 'تدفق الهواء' },
    d: { en: 'Front in, rear out, positive pressure so dust settles on the filters instead of the fins. A blocked intake is a thermal problem that looks like a CPU problem.',
         ar: 'من الأمام إلى الخلف، بضغط موجب ليستقر الغبار على المرشحات لا على الزعانف. مدخل مسدود مشكلة حرارية تبدو كمشكلة معالج.' } }
];

var BOOT = [
  { parts: ['psu'], ch: 'ch20', t: { en: '1 · The rails come up', ar: '١ · الجهود تصعد' },
    d: { en: 'The switch pulls PS_ON# low. The supply brings 12 V, 5 V and 3.3 V into range and then asserts PWR_OK, which releases the board.',
         ar: 'يسحب المفتاح PS_ON# إلى الأسفل. يرفع المزود ١٢ و٥ و٣٫٣ فولت إلى مداها ثم يؤكد PWR_OK، فيتحرر اللوح.' } },
  { parts: ['cpu'], ch: 'ch13', t: { en: '2 · Reset released', ar: '٢ · تحرير إعادة الضبط' },
    d: { en: 'The CPU leaves reset and fetches its first instruction from the address the platform hardwires: the firmware entry point, not your operating system.',
         ar: 'يخرج المعالج من إعادة الضبط ويجلب أول تعليمة من العنوان الذي تثبته المنصة: مدخل البرنامج الثابت، لا نظام تشغيلك.' } },
  { parts: ['ram'], ch: 'ch16', t: { en: '3 · Memory trained', ar: '٣ · تدريب الذاكرة' },
    d: { en: 'The firmware reads the SPD chip on each DIMM, sets timings, and sweeps delays until reads come back clean. This is the longest silent part of a boot.',
         ar: 'يقرأ البرنامج الثابت شريحة SPD على كل وحدة، ويضبط التوقيتات، ويجرب التأخيرات حتى تعود القراءات سليمة. هذا أطول جزء صامت في الإقلاع.' } },
  { parts: ['cpu', 'gpu'], ch: 'ch20', t: { en: '4 · POST', ar: '٤ · الفحص الذاتي' },
    d: { en: 'Power-on self test: the CPU, the memory count, the buses. Option ROMs on the cards run next, which is why the display wakes before anything is drawn on it.',
         ar: 'فحص ذاتي عند التشغيل: المعالج وعدّ الذاكرة والنواقل. ثم تعمل برامج ROM على البطاقات، ولهذا تستيقظ الشاشة قبل أن يُرسم عليها شيء.' } },
  { parts: ['nvme'], ch: 'ch18', t: { en: '5 · Boot device', ar: '٥ · جهاز الإقلاع' },
    d: { en: 'The firmware walks the boot order and finds an EFI system partition. If it finds nothing it falls through the list, and that is the "no bootable device" message.',
         ar: 'يمر البرنامج الثابت على ترتيب الإقلاع فيجد قسم نظام EFI. وإن لم يجد شيئًا نزل في القائمة، وتلك هي رسالة "لا جهاز قابل للإقلاع".' } },
  { parts: ['nvme', 'ram'], ch: 'ch20', t: { en: '6 · Bootloader', ar: '٦ · محمّل الإقلاع' },
    d: { en: 'A small program reads the kernel image and the initramfs off the disk and puts them in memory. It is the last code that runs with the firmware still in charge.',
         ar: 'برنامج صغير يقرأ صورة النواة وinitramfs من القرص ويضعهما في الذاكرة. وهو آخر كود يعمل والبرنامج الثابت ما زال مسيطرًا.' } },
  { parts: ['cpu'], ch: 'ch12', t: { en: '7 · Verified and measured', ar: '٧ · التحقق والقياس' },
    d: { en: 'With Secure Boot on, each stage checks the signature of the next and extends a hash into a TPM register, so the machine can prove later what it booted.',
         ar: 'مع الإقلاع الآمن، تتحقق كل مرحلة من توقيع التالية وتمدّ بصمة إلى سجل TPM، فيستطيع الجهاز إثبات ما أقلعه لاحقًا.' } },
  { parts: ['cpu', 'ram'], ch: 'ch06', t: { en: '8 · Hand-off to the kernel', ar: '٨ · التسليم إلى النواة' },
    d: { en: 'ExitBootServices. The kernel takes the memory map, builds its own page tables, and from here the firmware is just data in RAM.',
         ar: 'ExitBootServices. تأخذ النواة خريطة الذاكرة وتبني جداول صفحاتها، ومن هنا يصبح البرنامج الثابت مجرد بيانات في الذاكرة.' } },
  { parts: ['board', 'nvme'], ch: 'ch08', t: { en: '9 · Drivers and root', ar: '٩ · التعريفات والجذر' },
    d: { en: 'The kernel probes the buses, binds a driver to each device it recognises, and mounts the root filesystem — the moment the disk becomes a filesystem.',
         ar: 'تستكشف النواة النواقل، وتربط تعريفًا بكل جهاز تعرفه، وتربط نظام الملفات الجذر: اللحظة التي يصبح فيها القرص نظام ملفات.' } },
  { parts: ['front'], ch: 'ch02', t: { en: '10 · init starts', ar: '١٠ · بدء init' },
    d: { en: 'Process 1 starts, reads its units, and the machine is up. Everything after this is ordinary processes competing for the same CPU.',
         ar: 'تبدأ العملية رقم ١، وتقرأ وحداتها، فيصبح الجهاز جاهزًا. وكل ما بعد ذلك عمليات عادية تتنافس على المعالج نفسه.' } }
];

/* ---------------- scene ---------------- */
function part(id, ch, inner, cls) {
  return '<g class="bp' + (cls ? ' ' + cls : '') + '" data-part="' + id + '" data-ch="' + ch + '">' + inner + '</g>';
}

function buildScene(t) {
  var iso = new Iso('board', 450, 296);
  var s = '';
  s += iso.shadow(-260, -200, 520, 400, { spread: 1.05 });
  /* board with traces */
  var bd = iso.box(-260, -200, 0, 520, 400, 10, 'pcb');
  for (var tr = 0; tr < 9; tr++) bd += iso.topPlate(-238, -170 + tr * 40, 10.4, 300 - (tr % 3) * 60, 2.4, 'gold');
  for (var v = 0; v < 5; v++) bd += iso.topPlate(150, -180 + v * 62, 10.4, 90, 2.4, 'gold');
  bd += iso.topText(-62, -134, 10.5, 'CPU0', { s: 10 });
  bd += iso.topText(62, -140, 10.5, 'DDR5  A1 A2 B1 B2', { s: 9 });
  bd += iso.topText(-74, 40, 10.5, 'PCIe 5.0 x16', { s: 9 });
  bd += iso.topText(-30, 2, 10.5, 'M.2_1', { s: 9 });
  bd += iso.topText(-196, 80, 10.5, 'ATX 24-PIN', { s: 9 });
  bd += iso.topText(-196, -198, 10.5, 'EPS 8-PIN', { s: 9 });
  bd += iso.topText(80, 176, 10.5, t('CHIPSET', 'الرقاقة الجسرية'), { s: 9 });
  bd += iso.topText(-222, 22, 10.5, t('F_PANEL', 'الواجهة'), { s: 8.5 });
  bd += iso.topText(196, 84, 10.5, 'SATA', { s: 9 });
  s += part('board', 'ch01', bd);
  /* screw holes and small components */
  [[-244, -184], [-244, 184], [244, -184], [244, 184]].forEach(function (h) {
    s += iso.cyl(h[0], h[1], 10, 7, 2, 'metal');
  });
  s += iso.box(-206, -128, 10, 26, 26, 8, 'graphite');
  s += iso.box(-206, -70, 10, 26, 26, 8, 'graphite');
  for (var cap = 0; cap < 6; cap++) s += iso.cyl(140 + (cap % 3) * 26, -60 + Math.floor(cap / 3) * 30, 10, 6, 14, 'graphite');
  /* rear I/O */
  s += iso.box(-258, -150, 10, 30, 180, 34, 'metal');
  /* socket */
  s += iso.box(-124, -116, 10, 124, 124, 9, 'graphite');
  s += iso.topPlate(-116, -108, 19.4, 108, 108, 'metal');
  /* DIMM slots */
  for (var i = 0; i < 4; i++) s += iso.box(18 + i * 28, -124, 10, 13, 168, 13, 'graphite');
  /* chipset + heatsink */
  s += iso.box(30, 88, 10, 100, 78, 9, 'graphite');
  s += iso.topPlate(36, 94, 19.4, 88, 66, 'metal');
  /* PCIe x16 */
  s += iso.box(-74, 50, 10, 210, 18, 15, 'graphite');
  s += iso.topPlate(-70, 53, 25.4, 202, 12, 'metal');
  /* M.2 slot */
  s += iso.box(-64, 10, 10, 136, 13, 7, 'graphite');
  /* power connectors */
  s += iso.box(-196, 92, 10, 78, 30, 19, 'graphite');
  s += iso.box(-196, -186, 10, 58, 26, 17, 'graphite');
  /* front panel */
  s += iso.box(-248, 36, 10, 48, 16, 11, 'gold');
  /* battery + sata + fan */
  s += iso.cyl(150, 24, 10, 16, 8, 'metal');
  s += iso.box(196, 92, 10, 44, 16, 13, 'graphite');
  s += iso.box(196, 118, 10, 44, 16, 13, 'graphite');
  s += iso.cyl(206, -150, 10, 46, 14, 'graphite');
  s += iso.cyl(206, -150, 24, 12, 6, 'metal');

  /* --- parts that arrive --- */
  var cpu = iso.box(-112, -104, 19, 100, 100, 8, 'metal');
  cpu += iso.topPlate(-104, -96, 27.4, 84, 84, 'gold');
  cpu += iso.topPlate(-96, -88, 27.9, 68, 68, 'graphite');
  s += part('cpu', 'ch14', cpu);

  var cool = iso.box(-128, -120, 28, 136, 136, 8, 'metal');
  for (var f = 0; f < 9; f++) cool += iso.box(-120 + f * 14, -112, 36, 5, 120, 32, 'metal');
  cool += iso.topPlate(-128, -120, 68.4, 136, 136, 'graphite');
  cool += iso.disc(-60, -52, 69, 40, 'xy', 'graphite');
  cool += iso.disc(-60, -52, 69.6, 12, 'xy', 'metal');
  s += part('cooler', 'ch24', cool);

  var ram = '';
  [[22, 'amber'], [78, 'blue']].forEach(function (r) {
    ram += iso.box(r[0], -118, 24, 9, 156, 62, 'pcb');
    ram += iso.topPlate(r[0] + 1, -110, 86.4, 7, 140, r[1]);
    ram += iso.box(r[0] + 2, -110, 60, 5, 40, 12, 'graphite');
  });
  s += part('ram', 'ch16', ram);

  var nv = iso.box(-60, 8, 18, 126, 18, 6, 'pcb');
  nv += iso.topPlate(-54, 12, 24.4, 40, 10, 'graphite');
  nv += iso.topPlate(-6, 12, 24.4, 30, 10, 'graphite');
  s += part('nvme', 'ch18', nv);

  var gpu = iso.box(-66, 54, 25, 186, 9, 66, 'pcb');
  gpu += iso.topPlate(-66, 54, 91.4, 186, 9, 'graphite');
  gpu += iso.disc(-30, 63, 56, 24, 'xz', 'graphite');
  gpu += iso.disc(40, 63, 56, 24, 'xz', 'graphite');
  gpu += iso.box(-66, 54, 25, 40, 9, 12, 'gold');
  s += part('gpu', 'ch19', gpu);

  var psu = iso.box(-190, 100, 30, 66, 18, 10, 'gold');
  psu += iso.box(-190, -178, 30, 46, 16, 8, 'gold');
  s += part('psu', 'ch20', psu);

  var fr = iso.box(-244, 40, 22, 40, 10, 6, 'amber');
  s += part('front', 'ch20', fr);

  var fan = iso.cyl(206, -150, 30, 44, 10, 'metal');
  fan += iso.cyl(206, -150, 40, 10, 4, 'graphite');
  s += part('fan', 'ch08', fan);

  var anchors = {};
  [['board', -60, -10, 10], ['cpu', -62, -54, 28], ['cooler', -62, -54, 60], ['ram', 50, -40, 72],
   ['nvme', 3, 16, 26], ['gpu', 30, 80, 58], ['psu', -156, 104, 44], ['front', -226, 44, 26], ['fan', 206, -150, 46]]
    .forEach(function (a) { var q = iso.p(a[1], a[2], a[3]); anchors[a[0]] = [Math.round(q[0]), Math.round(q[1])]; });
  var svg = iso.svg(900, 620, s, 'An isometric motherboard, assembled part by part')
    .replace('viewBox="0 0 900 620"', 'viewBox="44 54 812 492"');
  return { svg: svg, parts: ['board', 'cpu', 'cooler', 'ram', 'nvme', 'gpu', 'psu', 'front', 'fan'], anchors: anchors };
}

/* ---------------- controller ---------------- */
window.KS.board = {
  audit: function () {
    var out = { en: [], ar: [] };
    ASSEMBLY.concat(BOOT).forEach(function (s) {
      out.en.push(s.t.en, s.d.en); out.ar.push(s.t.ar, s.d.ar);
    });
    return out;
  },
  mount: function (host, opts) {
    if (!host) return;
    opts = opts || {};
    var lang = opts.lang || 'en';
    var t = function (o) { return lang === 'ar' ? o.ar : o.en; };
    var built = buildScene(function (en, ar) { return lang === 'ar' ? ar : en; });
    var mode = 'asm', idx = 0, timer = null;
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('bmode') === 'boot') mode = 'boot';
      if (q.get('bstep')) idx = Math.max(0, Math.min((mode === 'boot' ? BOOT : ASSEMBLY).length - 1, (+q.get('bstep') || 1) - 1));
    } catch (e) {}

    host.innerHTML =
      '<div class="board-grid">' +
        '<div class="board-stage">' + built.svg +
          '<div class="board-hint">' + (lang === 'ar' ? 'اضغط أي قطعة لتفتح فصلها' : 'Click any part to open its chapter') + '</div>' +
        '</div>' +
        '<aside class="board-side">' +
          '<div class="board-modes">' +
            '<button data-mode="asm" class="on">' + (lang === 'ar' ? 'التركيب' : 'Assembly') + '</button>' +
            '<button data-mode="boot">' + (lang === 'ar' ? 'الإقلاع' : 'Boot') + '</button>' +
          '</div>' +
          '<div class="board-read"><div class="board-step" id="bStep"></div><h3 id="bTitle"></h3><p id="bText"></p>' +
          '<a class="btn primary" id="bLink" href="#/ch/ch01">' + (lang === 'ar' ? 'افتح الفصل' : 'Open the chapter') + ' →</a></div>' +
          '<ol class="board-list" id="bList"></ol>' +
          '<div class="board-nav"><button class="btn" id="bPrev">' + (lang === 'ar' ? 'السابق' : 'Back') + '</button>' +
          '<button class="btn primary" id="bNext">' + (lang === 'ar' ? 'التالي' : 'Next') + '</button>' +
          '<button class="btn ghost" id="bPlay">' + (lang === 'ar' ? 'تشغيل تلقائي' : 'Play') + '</button></div>' +
        '</aside>' +
      '</div>';

    var svg = host.querySelector('svg');
    var stepEl = host.querySelector('#bStep'), titleEl = host.querySelector('#bTitle'),
        textEl = host.querySelector('#bText'), linkEl = host.querySelector('#bLink'),
        listEl = host.querySelector('#bList');

    function steps() { return mode === 'asm' ? ASSEMBLY : BOOT; }
    function cur() { return steps()[idx]; }
    function partsOf(step) { return mode === 'asm' ? [step.part] : step.parts; }

    function paint() {
      var seq = steps(), step = cur();
      var active = partsOf(step);
      var seated = {};
      if (mode === 'asm') {
        for (var i = 0; i <= idx; i++) seated[ASSEMBLY[i].part] = true;
      } else {
        built.parts.forEach(function (p) { seated[p] = true; });
      }
      Array.prototype.forEach.call(svg.querySelectorAll('.bp'), function (g) {
        var id = g.getAttribute('data-part');
        g.classList.toggle('on', !!seated[id]);
        g.classList.toggle('active', active.indexOf(id) !== -1);
        g.setAttribute('data-ch', (mode === 'asm' && id === step.part) || (mode === 'boot' && active.indexOf(id) !== -1)
          ? step.ch : (g.getAttribute('data-ch') || 'ch01'));
      });
      var tag = svg.querySelector('#bTag');
      if (tag) tag.remove();
      var an = built.anchors[active[0]];
      if (an) {
        var label = t(step.t).replace(/^\d+ · /, '');
        var w = label.length * (lang === 'ar' ? 8.2 : 7.4) + 26;
        var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('id', 'bTag');
        g.setAttribute('class', 'board-tag');
        g.innerHTML = '<rect x="' + (an[0] - w / 2) + '" y="' + (an[1] - 30) + '" width="' + w + '" height="24" rx="12"/>' +
          '<text x="' + an[0] + '" y="' + (an[1] - 17) + '" text-anchor="middle" dominant-baseline="middle">' + esc(label) + '</text>' +
          '<path d="M' + an[0] + ' ' + (an[1] - 6) + 'L' + an[0] + ' ' + (an[1] + 4) + '"/>';
        svg.appendChild(g);
      }
      stepEl.textContent = (mode === 'asm' ? (lang === 'ar' ? 'القطعة ' : 'Part ') : (lang === 'ar' ? 'المرحلة ' : 'Stage ')) + (idx + 1) + ' / ' + seq.length;
      titleEl.textContent = t(step.t);
      textEl.textContent = t(step.d);
      linkEl.setAttribute('href', '#/ch/' + step.ch);
      listEl.innerHTML = seq.map(function (s, i) {
        return '<li><button class="' + (i === idx ? 'on' : '') + (i < idx ? ' past' : '') + '" data-i="' + i + '">' +
          '<span class="n">' + (i + 1) + '</span>' + esc(t(s.t).replace(/^\d+ · /, '')) + '</button></li>';
      }).join('');
      host.querySelector('#bPrev').disabled = idx === 0;
      host.querySelector('#bNext').disabled = idx === seq.length - 1;
    }

    function go(n) { idx = Math.max(0, Math.min(steps().length - 1, n)); paint(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; var b = host.querySelector('#bPlay'); if (b) b.textContent = lang === 'ar' ? 'تشغيل' : 'Play'; } }

    host.addEventListener('click', function (e) {
      var part = e.target.closest('.bp');
      if (part && part.getAttribute('data-ch')) { location.hash = '#/ch/' + part.getAttribute('data-ch'); return; }
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.mode) {
        stop(); mode = b.dataset.mode; idx = 0;
        Array.prototype.forEach.call(host.querySelectorAll('.board-modes button'), function (x) { x.classList.toggle('on', x === b); });
        paint(); return;
      }
      if (b.dataset.i != null) { stop(); go(+b.dataset.i); return; }
      if (b.id === 'bNext') { stop(); go(idx + 1); return; }
      if (b.id === 'bPrev') { stop(); go(idx - 1); return; }
      if (b.id === 'bPlay') {
        if (timer) { stop(); return; }
        b.textContent = lang === 'ar' ? 'إيقاف' : 'Pause';
        timer = setInterval(function () { if (idx >= steps().length - 1) { stop(); return; } go(idx + 1); }, 2600);
      }
    });

    Array.prototype.forEach.call(host.querySelectorAll('.board-modes button'), function (x) {
      x.classList.toggle('on', x.dataset.mode === mode);
    });
    paint();
  }
};
})();
