/* Kernelography — application shell: routing, language, search, progress, quiz engine. */
(function () {
'use strict';
var B = window.KS_BRAND || { name: 'Kernelography', repo: 'kernelography', github: 'ahmedanewer' };
var MAN = window.KS_MANIFEST || [];
var PARTS = window.KS_PARTS || [];
var SIMM = window.KS_SIM_MANIFEST || [];
var KEY = 'kernelography.v1';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ---------------- UI strings ---------------- */
var T = {
  en: {
    home: 'Home', chapters: 'Chapters', lessons: 'lessons', lesson: 'Lesson', simulations: 'Simulations',
    search: 'Search', searchPh: 'Search lessons, chapters, simulations', searchPhShort: 'Search', noResults: 'Nothing matched. Try a shorter word.',
    startHere: 'Start with chapter 1', labs: 'Simulation labs', progress: 'Progress', glossary: 'Glossary', about: 'About',
    references: 'References and further reading', next: 'Next', prev: 'Previous', markDone: 'Mark as read', done: 'Read',
    minutes: 'min read', chapter: 'Chapter', of: 'of', quiz: 'Chapter quiz', quizIntro: 'Six questions. Answers are checked immediately and explained.',
    checkAll: 'Check answers', score: 'Score', retry: 'Try again', correct: 'Correct', wrong: 'Not quite',
    exercise: 'Chapter lab', exerciseIntro: 'One small program to write yourself. The solution is there when you are stuck.',
    showSolution: 'Show solution', hint: 'Hint', markLab: 'Mark lab done', labDone: 'Lab done',
    allChapters: 'All chapters', readTime: 'Reading time', readCount: 'read', reset: 'Reset progress',
    resetConfirm: 'Reset all saved progress on this device?', aboutBody: 'About',
    labsIntro: 'Every simulation runs in your browser with no dependencies. Change the parameters, watch the system respond.',
    openLab: 'Open lab', fromChapter: 'Used in', yourProgress: 'Your progress', lessonsRead: 'Lessons read',
    quizzes: 'Quizzes taken', labsDone: 'Labs done', overall: 'Overall', contents: 'Contents',
    searchKbd: 'Press / to search', glossaryIntro: 'Short definitions of the terms used across the course.',
    footer: 'Built and maintained by', licence: 'Licence', source: 'Source code', howTo: 'How to use this site',
    track: 'Track', viewChapter: 'Open chapter', lessonsIn: 'lessons in this chapter', emptyState: 'Pick a chapter from the contents.'
  },
  ar: {
    home: 'الرئيسية', chapters: 'الفصول', lessons: 'درسًا', lesson: 'الدرس', simulations: 'المحاكيات',
    search: 'بحث', searchPh: 'ابحث في الدروس والفصول والمحاكيات', searchPhShort: 'ابحث', noResults: 'لا توجد نتيجة مطابقة. جرّب كلمة أقصر.',
    startHere: 'ابدأ بالفصل الأول', labs: 'معامل المحاكاة', progress: 'التقدّم', glossary: 'المصطلحات', about: 'عن الموقع',
    references: 'المراجع وقراءات إضافية', next: 'التالي', prev: 'السابق', markDone: 'تحديد كمقروء', done: 'مقروء',
    minutes: 'دقيقة قراءة', chapter: 'الفصل', of: 'من', quiz: 'اختبار الفصل', quizIntro: 'ستة أسئلة، تُصحَّح فورًا مع شرح لكل إجابة.',
    checkAll: 'تصحيح الإجابات', score: 'النتيجة', retry: 'إعادة المحاولة', correct: 'صحيح', wrong: 'غير صحيح',
    exercise: 'معمل الفصل', exerciseIntro: 'برنامج صغير تكتبه بنفسك، والحل موجود إن توقفت.',
    showSolution: 'إظهار الحل', hint: 'تلميح', markLab: 'تحديد المعمل كمنتهٍ', labDone: 'المعمل منتهٍ',
    allChapters: 'كل الفصول', readTime: 'زمن القراءة', readCount: 'مقروء', reset: 'تصفير التقدّم',
    resetConfirm: 'هل تريد تصفير كل التقدّم المحفوظ على هذا الجهاز؟', aboutBody: 'عن الموقع',
    labsIntro: 'كل المحاكيات تعمل داخل المتصفح بلا أي اعتماد خارجي. غيّر المعطيات وراقب استجابة النظام.',
    openLab: 'افتح المعمل', fromChapter: 'يُستخدم في', yourProgress: 'تقدّمك', lessonsRead: 'دروس مقروءة',
    quizzes: 'اختبارات مُنجزة', labsDone: 'معامل منجزة', overall: 'الإجمالي', contents: 'المحتويات',
    searchKbd: 'اضغط / للبحث', glossaryIntro: 'تعريفات قصيرة للمصطلحات المستخدمة في الموقع.',
    footer: 'إعداد وصيانة', licence: 'الترخيص', source: 'الكود المصدري', howTo: 'كيف تستخدم الموقع',
    track: 'المسار', viewChapter: 'افتح الفصل', lessonsIn: 'درسًا في هذا الفصل', emptyState: 'اختر فصلًا من المحتويات.'
  }
};
function t(k) { return (T[lang] && T[lang][k]) || T.en[k] || k; }
function pick(o) { if (!o) return ''; return (lang === 'ar' ? o.ar : o.en) || o.en || o.ar || ''; }

/* ---------------- state ---------------- */
var lang = 'en', theme = 'dark';
var prog = { lessons: {}, quiz: {}, ex: {}, labs: {} };
var index = null;

function load() {
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (raw.prog) prog = Object.assign({ lessons: {}, quiz: {}, ex: {}, labs: {} }, raw.prog);
    if (raw.lang) lang = raw.lang;
    if (raw.theme) theme = raw.theme;
    else theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch (e) {
    lang = (navigator.language || 'en').indexOf('ar') === 0 ? 'ar' : 'en';
  }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ prog: prog, lang: lang, theme: theme })); } catch (e) {} }

function chapters() { return MAN.map(function (m) { return window.KS.byId[m.id]; }).filter(Boolean); }
function partChapters(p) {
  if (!p) return [];
  return chapters().filter(function (c) { return p.track ? c.track === p.track : (p.ch || []).indexOf(c.id) >= 0; });
}
function partOf(chId) {
  var c = chapterOf(chId); if (!c) return null;
  for (var i = 0; i < PARTS.length; i++) { if (partChapters(PARTS[i]).some(function (x) { return x.id === c.id; })) return PARTS[i]; }
  return null;
}
function firstChapterId() {
  var p = liveParts()[0]; var chs = p ? partChapters(p) : [];
  return chs.length ? chs[0].id : 'ch01';
}
function liveParts() { return PARTS.filter(function (p) { return partChapters(p).length > 0; }); }
function orderPath() {
  if (!PARTS.length) return;
  var out = [], ordered = [];
  PARTS.forEach(function (p) { partChapters(p).forEach(function (c) { ordered.push(c); (c.lessons || []).forEach(function (l) { out.push(l); }); }); });
  if (out.length === window.KS.lessons.length) window.KS.lessons = out;
  /* display numbers follow reading order: a chapter added to an earlier part
     takes the next number in that part, not a number from the end of the path */
  if (ordered.length && ordered.length === MAN.length) {
    ordered.forEach(function (c, i) {
      var real = window.KS.byId[c.id];
      if (real) real.n = i + 1;
      MAN.forEach(function (m) { if (m.id === c.id) m.n = i + 1; });
    });
  }
}
function chapterOf(id) { return window.KS.byId[id]; }
function totalLessons() { return window.KS.lessons.length; }
function readCount(chId) {
  var ch = chapterOf(chId); if (!ch) return 0;
  return (ch.lessons || []).filter(function (l) { return prog.lessons[l.id]; }).length;
}
function overallPct() {
  var tot = totalLessons(); if (!tot) return 0;
  return Math.round(Object.keys(prog.lessons).length / tot * 100);
}
function chapterPct(chId) {
  var ch = chapterOf(chId); if (!ch || !ch.lessons.length) return 0;
  return Math.round(readCount(chId) / ch.lessons.length * 100);
}
function markLesson(id) {
  if (!prog.lessons[id]) { prog.lessons[id] = Date.now(); save(); paintProgress(); }
}
function paintProgress() {
  var pct = overallPct();
  var bar = $('#topProgress'); if (bar) bar.style.width = pct + '%';
  var arc = $('#progressArc');
  if (arc) {
    var r = 8.4, c = 2 * Math.PI * r;
    arc.setAttribute('stroke-dasharray', (c * pct / 100).toFixed(2) + ' ' + c.toFixed(2));
    arc.setAttribute('d', 'M12 3.6a8.4 8.4 0 010 16.8');
    arc.style.stroke = 'var(--accent)';
  }
  paintToc();
}

/* ---------------- theme / language ---------------- */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(KEY, JSON.stringify({ prog: prog, lang: lang, theme: theme })); } catch (e) {}
}
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var lb = $('.lang-label'); if (lb) lb.textContent = lang === 'ar' ? 'EN' : 'ع';
  var si = $('#searchInput'); if (si) si.placeholder = window.innerWidth < 560 ? t('searchPhShort') : t('searchPh');
  document.title = B.name + (lang === 'ar' ? ' — أنظمة التشغيل والعتاد وأمن الأنظمة' : ' — Operating Systems, Hardware and Systems Security');
}

/* ---------------- navigation chrome ---------------- */
function paintToc() {
  var nav = $('#toc'); if (!nav) return;
  var cur = (location.hash || '').split('/')[2] || '';
  var html = '';
  liveParts().forEach(function (p) {
    var chs = partChapters(p);
    var read = chs.filter(function (c) { return chapterPct(c.id) === 100; }).length;
    html += '<div class="track"><div class="track-head"><span>' + esc(pick(p.title)) + '</span><em>' + read + '/' + chs.length + '</em></div>';
    chs.forEach(function (c) {
      var m = MAN.filter(function (x) { return x.id === c.id; })[0] || {};
      var pct = chapterPct(c.id);
      html += '<a class="toc-ch' + (c.id === cur ? ' active' : '') + (pct === 100 ? ' done' : '') + '" href="#/ch/' + c.id + '">' +
        '<span class="num">' + String(m.n).padStart(2, '0') + '</span>' + esc(pick(c.title)) +
        '<span class="ch-prog">' + (pct ? pct + '%' : '') + '</span></a>';
    });
    html += '</div>';
  });
  var next = PARTS.filter(function (p) { return partChapters(p).length === 0; })[0];
  if (next) {
    html += '<div class="track track-next"><div class="track-head"><span>' + esc(pick(next.title)) + '</span><em>' + (lang === 'ar' ? 'قريبًا' : 'next') + '</em></div>' +
      '<a class="toc-ch" href="#/path">' + esc(lang === 'ar' ? 'خطة المسار كاملة' : 'The whole path') + '</a></div>';
  }
  nav.innerHTML = html;
}

function setHash(h) { if (location.hash === h) route(); else location.hash = h; }

/* ---------------- search ---------------- */
function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').trim();
}
function buildIndex() {
  if (index) return index;
  index = window.KS.lessons.map(function (l) {
    var ch = chapterOf(l.ch);
    return {
      id: l.id, ch: l.ch, chTitle: pick(ch && ch.title),
      t: l.t, ta: l.ta, s: l.s, sa: l.sa,
      hay: norm([l.t, l.ta, l.s, l.sa, (l.p || []).join(' '), (l.pa || []).join(' '), pick(ch && ch.title)].join(' '))
    };
  });
  return index;
}
function doSearch(q) {
  var box = $('#searchResults'); if (!box) return;
  var n = norm(q);
  if (!n) { box.hidden = true; box.innerHTML = ''; return; }
  var terms = n.split(' ').filter(Boolean);
  var hits = buildIndex().filter(function (r) { return terms.every(function (w) { return r.hay.indexOf(w) !== -1; }); }).slice(0, 9);
  if (!hits.length) { box.innerHTML = '<div class="sr-empty">' + esc(t('noResults')) + '</div>'; box.hidden = false; return; }
  box.innerHTML = hits.map(function (r) {
    var title = lang === 'ar' ? (r.ta || r.t) : r.t;
    return '<a class="sr-item" role="option" href="#/ch/' + r.ch + '/l/' + r.id + '"><b>' + esc(title) + '</b><small>' + esc(r.chTitle) + '</small></a>';
  }).join('');
  box.hidden = false;
}

function figureFor(chId, lang, cls) {
  if (!window.KS.figures) return '';
  var svg = window.KS.figures.svg(chId, lang);
  if (!svg) return '';
  var cap = window.KS.figures.caption(chId, lang);
  return '<figure class="' + cls + '">' + svg + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
}

/* ---------------- views ---------------- */
function mountBoard() {
  var host = $('#boardMount');
  if (!host) return;
  if (window.KS3D && window.KS3D.mount) {
    var live = window.KS3D.mount(host, { lang: lang });
    if (live) return;
  }
  if (window.KS.board) window.KS.board.mount(host, { lang: lang });
}
function mountNet() {
  var host = $('#netMount');
  if (!host) return;
  if (window.KS3D_NET && window.KS3D_NET.mount) window.KS3D_NET.mount(host, { lang: lang });
}
function viewNet() {
  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / ' + (lang === 'ar' ? 'الشبكة' : 'The network') + '</div>';
  html += '<h1 class="page-title">' + (lang === 'ar' ? 'الشبكة' : 'The network') + '</h1>';
  html += '<p class="lede">' + (lang === 'ar'
    ? 'أربعة أجهزة على مسرح واحد، وحزمة تتحرك فعلًا. اختر وضعًا: إطار يعبر مبدّلًا، أو رسالة تتحول إلى إطار طبقة بعد طبقة، أو ARP يسأل من يملك العنوان، أو مسار يُختار قفزة بقفزة، أو إشارة تضعف في الكابل. اضغط أي جهاز لتقرأ ما يفعله وكيف يفشل.'
    : 'Four devices on one stage and a packet that actually moves. Pick a mode: a frame crossing a switch, a message becoming a frame layer by layer, ARP asking who owns an address, a route chosen hop by hop, or signal fading in a cable. Click any device to read what it does and how it fails.') + '</p>';
  html += '<div id="netMount"></div>';
  html += foot();
  return html;
}
function viewBoard() {
  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / ' + (lang === 'ar' ? 'الجهاز' : 'The machine') + '</div>';
  html += '<h1 class="page-title">' + (lang === 'ar' ? 'داخل الجهاز' : 'Inside the machine') + '</h1>' +
    '<p class="lede">' + (lang === 'ar'
      ? 'لوحة أم واحدة بكل قطعها. ركّبها قطعة قطعة، أو شغّل الطاقة وشاهد تسلسل الإقلاع الحقيقي مرحلة بعد مرحلة.'
      : 'One motherboard with everything on it. Assemble it part by part, or press power and follow the real boot sequence stage by stage.') + '</p>' +
    '<div id="boardMount"></div>';
  html += foot();
  return html;
}

function viewHome() {
  var totL = totalLessons();
  var featured = ['sched', 'cache', 'tlb', 'pagerepl', 'pipeline', 'mesi'];
  var html = '<section class="brandplate">' +
    '<div class="brandplate-logo"><img src="assets/img/darknode.jpg" alt="DARKNODE" width="1254" height="1254" decoding="async"></div>' +
    '<div class="brandplate-die">' + (window.KS.die ? window.KS.die.svg() : '') + '</div>' +
    '</section>';
  html += '<section class="hero hero-split">' +
    '<div class="hero-copy"><div class="eyebrow">' + esc(B.name) + ' · ' + (lang === 'ar' ? 'نسخة ١٫٠' : 'v1.0') + '</div>' +
    '<h1>' + (lang === 'ar' ? 'كيف يعمل الحاسوب <em>فعلًا</em>' : 'How a computer <em>actually</em> runs') + '</h1>' +
    '<p class="lede">' + esc(pick(B.tagline)) + '</p>' +
    '<div class="hero-actions">' +
    '<a class="btn primary" href="#/lab/sched">' + esc(t('labs')) + ' →</a>' +
    '<a class="btn" href="#/ch/' + firstChapterId() + '">' + esc(t('startHere')) + '</a>' +
    '<a class="btn ghost" href="#/progress">' + esc(t('yourProgress')) + '</a>' +
    '</div>' +
    '<div class="stats">' +
    '<div class="stat"><b>' + MAN.length + '</b><span>' + esc(t('chapters')) + '</span></div>' +
    '<div class="stat"><b>' + totL + '</b><span>' + esc(t('lessons')) + '</span></div>' +
    '<div class="stat"><b>' + SIMM.length + '</b><span>' + esc(t('simulations')) + '</span></div>' +
    '<div class="stat"><b>' + MAN.length + '</b><span>' + (lang === 'ar' ? 'اختبار ومعمل' : 'quizzes + labs') + '</span></div>' +
    '</div></div>' +
    '<div class="hero-demo"><div class="scene-head"><span>' + (lang === 'ar' ? 'عرض حي' : 'live demo') + '</span><span id="heroName"></span></div>' +
    '<div class="scene-body" id="heroScene"></div><div class="scene-cap" id="heroCap"></div><div class="hero-dots" id="heroDots"></div>' +
    '<a class="demo-link" id="heroLink" href="#/labs"></a></div></section>';

  html += '<section class="board-hero"><div class="eyebrow">' + (lang === 'ar' ? 'داخل الجهاز' : 'Inside the machine') + '</div>' +
    '<h2>' + (lang === 'ar' ? 'لوحة واحدة: ركّبها ثم شغّلها' : 'One board: assemble it, then power it on') + '</h2>' +
    '<p class="lede">' + (lang === 'ar'
      ? 'اللوحة الأم نفسها، قطعة قطعة. ركّب المعالج والذاكرة والقرص، ثم شغّل الجهاز وشاهد تسلسل الإقلاع الحقيقي: الجهود، ثم تحرير إعادة الضبط، ثم الفحص الذاتي، ثم محمّل الإقلاع، ثم تسليم النواة. اضغط أي قطعة لتفتح فصلها.'
      : 'The motherboard itself, part by part. Seat the CPU, the memory and the drive, then power it on and watch the real boot order play out: rails, reset, POST, bootloader, kernel hand-off. Click any part to open the chapter behind it.') + '</p>' +
    '<div id="boardMount"></div></section>';

  html += '<section class="lab-strip"><h2>' + (lang === 'ar' ? 'ابدأ بمحاكاة' : 'Start with a simulation') + '</h2>' +
    '<p>' + (lang === 'ar' ? 'كل محاكاة تعمل في متصفحك مباشرة: غيّر الأرقام وشاهد النظام يستجيب.' : 'Every simulation runs right in your browser. Change the numbers and watch the system respond.') + '</p><div class="lab-cards">';
  featured.forEach(function (id) {
    var s = SIMM.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    html += '<a class="lab-card" href="#/lab/' + s.id + '"><b>' + esc(pick(s.title)) + '</b><span>' + esc(pick(s.desc)).slice(0, 96) + '…</span><div class="mini"></div></a>';
  });
  html += '</div><p style="margin-top:14px"><a href="#/labs">' + (lang === 'ar' ? 'كل المحاكيات (' + SIMM.length + ')' : 'All ' + SIMM.length + ' simulations') + ' →</a></p></section>';

  var figIds = (window.KS.figures && window.KS.figures.ids ? window.KS.figures.ids : []).filter(function (id) {
    return window.KS.figures.svg(id, lang);
  }).slice(0, 4);
  if (figIds.length) {
    html += '<h2 style="margin-top:38px">' + (lang === 'ar' ? 'كل فصل برسمه' : 'Every chapter, drawn') + '</h2>' +
      '<p class="small" style="max-width:64ch;margin-top:-4px">' + (lang === 'ar'
        ? 'كل مفهوم مرسوم كجهاز مادي على قاعدة: العمليات، وجداول الصفحات، والذاكرة المخبئية، والأقراص.'
        : 'Each mechanism drawn as physical hardware on a plinth: processes, page tables, cache sets, drives.') + '</p><div class="fig-strip">';
    figIds.forEach(function (id) {
      var ch = chapterOf(id); if (!ch) return;
      var m = MAN.filter(function (x) { return x.id === id; })[0] || { n: 0 };
      html += '<a href="#/ch/' + id + '">' + window.KS.figures.svg(id, lang) +
        '<span class="cap"><b>' + esc(pick(ch.title)) + '</b><span>' + String(m.n).padStart(2, '0') + '</span></span></a>';
    });
    html += '</div>';
  }
  html += '<hr class="rule"><div class="track-grid">';
  PARTS.forEach(function (p) {
    var chs = partChapters(p);
    html += '<div class="track-card' + (chs.length ? '' : ' is-next') + '"><span class="tag">' + esc(chs.length ? (chs.length + ' ' + t('chapters')) : (lang === 'ar' ? 'قريبًا' : 'next')) + '</span>' +
      '<h3>' + esc(pick(p.title)) + '</h3><p>' + esc(pick(p.note)) + '</p><div class="ch-list">' +
      (chs.length ? chs.map(function (c) { return esc(pick(c.title)); }).join(' · ') : esc(pick(p.covers))) + '</div></div>';
  });
  html += '</div>';
  html += '<p style="margin-top:14px"><a href="#/path">' + (lang === 'ar' ? 'المسار كاملًا، من الأساسيات إلى العمل' : 'The whole path, foundations to the job') + ' →</a></p>';

  html += '<h2 style="margin-top:36px">' + esc(t('contents')) + '</h2><div class="cards two">';
  chapters().forEach(function (c) {
    var m = MAN.filter(function (x) { return x.id === c.id; })[0];
    html += '<a class="card" href="#/ch/' + c.id + '"><span class="tag">' + esc(t('chapter')) + ' ' + m.n + ' · ' + c.lessons.length + ' ' + esc(t('lessons')) + '</span>' +
      '<h3>' + esc(pick(c.title)) + '</h3><p>' + esc(pick(c.blurb)) + '</p></a>';
  });
  html += '</div>';
  html += foot();
  return html;
}

function viewPath() {
  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / ' + (lang === 'ar' ? 'المسار' : 'The path') + '</div>';
  html += '<h1 class="page-title">' + (lang === 'ar' ? 'المسار كاملًا' : 'The whole path') + '</h1>';
  html += '<p class="lede">' + (lang === 'ar'
    ? 'ستة أجزاء تنقلك من الصفر إلى شخص يستطيع أن يعمل فعلًا: الأساسيات، ثم العتاد، ثم أنظمة التشغيل، ثم الشبكات، ثم الأمن، ثم العمل نفسه. كل جزء مبني على ما قبله، وفي كل فصل معمل واختبار.'
    : 'Six parts that take you from nothing to someone who can do the job: foundations, then hardware, then operating systems, then networking, then security, then the work itself. Each part builds on the one before it, and every chapter carries a quiz and a lab.') + '</p>';
  html += '<div class="path-list">';
  PARTS.forEach(function (p, i) {
    var chs = partChapters(p);
    var done = chs.length === 0;
    html += '<section class="path-part' + (done ? ' is-next' : '') + '">' +
      '<div class="path-head"><span class="path-n">' + (i + 1) + '</span>' +
      '<div><h2>' + esc(pick(p.title)) + '</h2><p>' + esc(pick(p.note)) + '</p></div>' +
      '<span class="path-state">' + (done ? (lang === 'ar' ? 'قيد الكتابة' : 'in preparation') : (chs.length + ' ' + t('chapters'))) + '</span></div>';
    if (done) {
      html += '<p class="path-covers">' + esc(pick(p.covers)) + '</p>';
    } else {
      html += '<ul class="path-chs">';
      chs.forEach(function (c) {
        var m = MAN.filter(function (x) { return x.id === c.id; })[0] || {};
        var pct = chapterPct(c.id);
        html += '<li><a href="#/ch/' + c.id + '"><span class="num">' + String(m.n).padStart(2, '0') + '</span>' + esc(pick(c.title)) +
          (pct === 100 ? '<span class="ok">✓</span>' : '') + '</a></li>';
      });
      html += '</ul>';
    }
    html += '</section>';
  });
  html += '</div>';
  html += foot();
  return html;
}

function viewChapter(chId) {
  var c = chapterOf(chId); if (!c) return viewHome();
  var m = MAN.filter(function (x) { return x.id === c.id; })[0] || { n: 0 };
  var pct = chapterPct(c.id);
  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / <a href="#/home">' + esc(t('chapters')) + '</a> / ' + esc(pick(c.title)) + '</div>';
  html += '<header class="ch-head"><div class="ch-meta"><span>' + esc(t('chapter')) + ' ' + m.n + '</span><span class="dot"></span><span>' + c.lessons.length + ' ' + esc(t('lessons')) + '</span>' +
    '<span class="dot"></span><span>' + pct + '% ' + esc(t('readCount')) + '</span></div>' +
    '<h1 class="page-title">' + esc(pick(c.title)) + '</h1><p class="lede">' + esc(pick(c.blurb)) + '</p>' +
    '<div class="ch-actions"><a class="btn primary" href="#/ch/' + c.id + '/l/' + c.lessons[0].id + '">' + (lang === 'ar' ? 'ابدأ الفصل' : 'Start chapter') + ' →</a>' +
    (c.sims && c.sims.length ? '<a class="btn" href="#/lab/' + c.sims[0] + '">' + esc(t('openLab')) + '</a>' : '') +
    '<a class="btn ghost" href="#/ch/' + c.id + '/quiz">' + esc(t('quiz')) + '</a></div></header>';
  html += figureFor(c.id, lang, 'ch-figure');

  html += '<ol class="lesson-list">';
  c.lessons.forEach(function (l, i) {
    var read = !!prog.lessons[l.id];
    html += '<li><a href="#/ch/' + c.id + '/l/' + l.id + '"><span class="n">' + (i + 1) + '</span>' +
      '<span class="t">' + esc(lang === 'ar' ? (l.ta || l.t) : l.t) + '</span>' +
      '<span class="s' + (read ? ' read' : '') + '">' + (read ? '✓' : '') + '</span></a></li>';
  });
  html += '</ol>';

  if (c.quiz && c.quiz.length) {
    html += '<section class="quiz" id="quiz"><h2>' + esc(t('quiz')) + '</h2><p class="q-sub">' + esc(t('quizIntro')) + '</p><div id="quizBody"></div><div class="quiz-foot"><span class="score" id="quizScore"></span><button class="btn" id="quizRetry">' + esc(t('retry')) + '</button></div></section>';
  }
  if (c.ex) {
    html += '<section class="ex" id="exercise"><h2>' + esc(t('exercise')) + '</h2><div class="ex-meta">' + esc(c.ex.lang || 'C') + ' · ' + esc(pick(c.ex.title)) + '</div>' +
      '<p>' + esc(pick(c.ex.prompt)) + '</p>' +
      '<pre><code>' + esc(c.ex.starter || '') + '</code></pre>' +
      '<details><summary>' + esc(t('hint')) + '</summary><p>' + esc(pick(c.ex.hint)) + '</p></details>' +
      '<details><summary>' + esc(t('showSolution')) + '</summary><pre><code>' + esc(c.ex.solution || '') + '</code></pre></details>' +
      '<div class="done-row"><button class="btn" id="exDone">' + (prog.ex[c.id] ? '✓ ' + esc(t('labDone')) : esc(t('markLab'))) + '</button></div></section>';
  }
  html += foot();
  return html;
}

function viewLesson(chId, lId) {
  var c = chapterOf(chId); if (!c) return viewHome();
  var l = (c.lessons || []).filter(function (x) { return x.id === lId; })[0];
  if (!l) return viewChapter(chId);
  var idx = window.KS.lessons.indexOf(l);
  var prev = window.KS.lessons[idx - 1], next = window.KS.lessons[idx + 1];
  var steps = lang === 'ar' ? (l.pa || l.p) : l.p;
  var labels = lang === 'ar' ? (l.la || l.l) : l.l;
  var m = MAN.filter(function (x) { return x.id === c.id; })[0] || { n: 0 };
  var words = ((l.s || '') + ' ' + (l.p || []).join(' ')).split(/\s+/).length;
  var mins = Math.max(2, Math.round(words / 45));

  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / <a href="#/ch/' + c.id + '">' + esc(pick(c.title)) + '</a> / ' + esc(t('lesson')) + ' ' + l.n + '</div>';
  html += '<header class="lesson-head"><div class="eyebrow">' + esc(t('chapter')) + ' ' + m.n + ' · ' + esc(t('lesson')) + ' ' + l.n + ' ' + esc(t('of')) + ' ' + c.lessons.length + ' · ' + mins + ' ' + esc(t('minutes')) + '</div>' +
    '<h1>' + esc(lang === 'ar' ? (l.ta || l.t) : l.t) + '</h1>' +
    '<p class="lesson-summary">' + esc(lang === 'ar' ? (l.sa || l.s) : l.s) + '</p></header>';

  html += '<div class="split"><div><ol class="steps" id="steps">';
  steps.forEach(function (s, i) { html += '<li data-i="' + i + '">' + esc(s) + '</li>'; });
  html += '</ol></div>';
  html += '<div class="scene-panel"><div class="scene-head"><span>' + esc(l.sc || 'diagram') + '</span><div class="scene-btns">' +
    '<button data-scene="toggle">' + (lang === 'ar' ? 'إيقاف' : 'Pause') + '</button>' +
    '<button data-scene="replay">' + (lang === 'ar' ? 'إعادة' : 'Replay') + '</button></div></div>' +
    '<div class="scene-body" id="sceneBody"></div><div class="scene-cap" id="sceneCap"></div></div></div>';
  html += figureFor(c.id, lang, 'ch-figure lesson-figure');

  if (l.r && l.r.length) {
    html += '<section class="refs"><h3>' + esc(t('references')) + '</h3><ul>';
    l.r.forEach(function (k) {
      var ref = window.KS_REFS[k];
      if (!ref) return;
      html += '<li><a href="' + esc(ref.u) + '" target="_blank" rel="noopener">' + esc(ref.t) + '</a></li>';
    });
    html += '</ul></section>';
  }

  html += '<div class="done-row"><button class="btn" id="markDone">' + (prog.lessons[l.id] ? '✓ ' + esc(t('done')) : esc(t('markDone'))) + '</button>' +
    '<span class="small">' + esc(pick(c.title)) + '</span></div>';

  html += '<aside class="authormark" aria-label="' + esc(B.author) + '"><span class="authormark-pin" aria-hidden="true"></span>' +
    '<span class="authormark-text"><span class="authormark-name">AHMED ANWER</span>' +
    '<span class="authormark-title">BUSINESS CYBER SECURITY &amp; AI ENGINEER</span>' +
    (B.phone ? '<a class="authormark-phone" href="tel:' + esc(B.phone) + '">' + esc(B.phone) + '</a>' : '') +
    '</span></aside>';

  html += '<nav class="lesson-nav">';
  html += prev ? '<a href="#/ch/' + prev.ch + '/l/' + prev.id + '"><span>← ' + esc(t('prev')) + '</span><b>' + esc(lang === 'ar' ? (prev.ta || prev.t) : prev.t) + '</b></a>' : '<span></span>';
  html += next ? '<a class="next" href="#/ch/' + next.ch + '/l/' + next.id + '"><span>' + esc(t('next')) + ' →</span><b>' + esc(lang === 'ar' ? (next.ta || next.t) : next.t) + '</b></a>' : '<a class="next" href="#/ch/' + c.id + '/quiz"><span>' + esc(t('next')) + ' →</span><b>' + esc(t('quiz')) + '</b></a>';
  html += '</nav>';
  return html;
}

function viewLabs() {
  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / ' + esc(t('labs')) + '</div>';
  html += '<h1 class="page-title">' + esc(t('labs')) + '</h1><p class="lede">' + esc(t('labsIntro')) + '</p><div class="cards two" style="margin-top:24px">';
  SIMM.forEach(function (s) {
    var ch = chapterOf(s.ch);
    html += '<a class="card" href="#/lab/' + s.id + '"><span class="tag">' + esc(t('fromChapter')) + ' ' + (ch ? pick(ch.title) : '') + '</span>' +
      '<h3>' + esc(pick(s.title)) + '</h3><p>' + esc(pick(s.desc)) + '</p></a>';
  });
  html += '</div>' + foot();
  return html;
}

function viewLab(id) {
  var meta = SIMM.filter(function (s) { return s.id === id; })[0];
  var sim = window.KS.sims[id];
  if (!sim) return viewLabs();
  var html = '<div class="crumbs"><a href="#/home">' + esc(t('home')) + '</a> / <a href="#/labs">' + esc(t('labs')) + '</a> / ' + esc(pick(meta ? meta.title : sim.title)) + '</div>';
  html += '<section class="sim"><h2>' + esc(pick(sim.title || (meta && meta.title))) + '</h2><p class="sim-sub">' + esc(pick(sim.desc || (meta && meta.desc))) + '</p><div id="simRoot"></div></section>';
  var ch = meta ? chapterOf(meta.ch) : null;
  if (ch) html += '<p class="small" style="margin-top:18px">' + esc(t('fromChapter')) + ': <a href="#/ch/' + ch.id + '">' + esc(pick(ch.title)) + '</a></p>';
  html += foot();
  return html;
}

function viewProgress() {
  var pct = overallPct();
  var quizN = Object.keys(prog.quiz).length, labN = Object.keys(prog.labs).length;
  var html = '<h1 class="page-title">' + esc(t('yourProgress')) + '</h1>';
  html += '<div class="stats"><div class="stat"><b>' + pct + '%</b><span>' + esc(t('overall')) + '</span></div>' +
    '<div class="stat"><b>' + Object.keys(prog.lessons).length + '/' + totalLessons() + '</b><span>' + esc(t('lessonsRead')) + '</span></div>' +
    '<div class="stat"><b>' + quizN + '/' + MAN.length + '</b><span>' + esc(t('quizzes')) + '</span></div>' +
    '<div class="stat"><b>' + labN + '/' + SIMM.length + '</b><span>' + esc(t('labsDone')) + '</span></div></div>';
  html += '<h2 style="margin-top:30px">' + esc(t('allChapters')) + '</h2>';
  chapters().forEach(function (c) {
    var m = MAN.filter(function (x) { return x.id === c.id; })[0];
    var p = chapterPct(c.id);
    var q = prog.quiz[c.id];
    html += '<div class="progress-ch"><span class="mono small" style="min-width:2.4em">' + String(m.n).padStart(2, '0') + '</span>' +
      '<a href="#/ch/' + c.id + '" style="flex:0 0 auto;max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(pick(c.title)) + '</a>' +
      '<span class="bar"><i style="width:' + p + '%"></i></span>' +
      '<span class="pct">' + p + '%</span>' +
      '<span class="pct" title="quiz">' + (q ? '✓ ' + q.best + '/' + q.total : '—') + '</span></div>';
  });
  html += '<div class="done-row" style="margin-top:24px"><button class="btn" id="resetBtn">' + esc(t('reset')) + '</button></div>';
  html += foot();
  return html;
}

function viewGlossary() {
  var g = window.KS_GLOSSARY || [];
  var html = '<h1 class="page-title">' + esc(t('glossary')) + '</h1><p class="lede">' + esc(t('glossaryIntro')) + '</p>';
  html += '<table><thead><tr><th>' + (lang === 'ar' ? 'المصطلح' : 'Term') + '</th><th>' + (lang === 'ar' ? 'التعريف' : 'Definition') + '</th></tr></thead><tbody>';
  g.forEach(function (x) { html += '<tr><td class="mono">' + esc(x.t) + '</td><td>' + esc(pick(x.d)) + '</td></tr>'; });
  html += '</tbody></table>' + foot();
  return html;
}

function viewAbout() {
  var html = '<h1 class="page-title">' + esc(B.name) + '</h1><p class="lede">' + esc(pick(B.tagline)) + '</p>';
  html += '<div class="dl">' +
    '<div><dt>' + esc(t('author')) + '</dt><dd><a href="' + esc(B.authorUrl) + '" target="_blank" rel="noopener">' + esc(B.author) + '</a></dd></div>' +
    '<div><dt>' + esc(t('licence')) + '</dt><dd>' + esc(B.license) + ' — reuse the text and code, keep the attribution.</dd></div>' +
    '<div><dt>' + esc(t('source')) + '</dt><dd><a href="https://github.com/' + esc(B.github) + '/' + esc(B.repo) + '" target="_blank" rel="noopener">github.com/' + esc(B.github) + '/' + esc(B.repo) + '</a></dd></div>' +
    '<div><dt>' + esc(t('chapters')) + '</dt><dd>' + MAN.length + '</dd></div>' +
    '<div><dt>' + esc(t('lessons')) + '</dt><dd>' + totalLessons() + '</dd></div>' +
    '<div><dt>' + esc(t('simulations')) + '</dt><dd>' + SIMM.length + '</dd></div></div>';
  html += '<h2>' + esc(t('howTo')) + '</h2>';
  html += '<p>' + (lang === 'ar'
    ? 'اختر مسارًا من ثلاثة: نواة نظام التشغيل، ثم عتاد الحاسوب، ثم أمن الأنظمة والمعامل. كل درس صفحة واحدة: ملخص، وأربع خطوات مشروحة، ورسم متحرك يوضح الحركة، ومراجع حقيقية. في نهاية كل فصل اختبار قصير ومعمل برمجي.'
    : 'Pick one of three tracks: the operating system core, then computer hardware, then systems security and labs. Every lesson is one page: a summary, four explained steps, an animated diagram of the mechanism, and real references. Each chapter closes with a short quiz and a coding lab.') + '</p>';
  html += '<p class="small">' + (lang === 'ar'
    ? 'التقدّم يُحفظ في متصفحك فقط، ولا يُرسل إلى أي مكان. لا حسابات ولا تتبع.'
    : 'Progress is stored in your browser only. No accounts, no tracking, no server.') + '</p>';
  html += foot();
  return html;
}

function foot() {
  return '<footer class="foot"><span>© ' + B.year + ' <a href="' + esc(B.authorUrl) + '" target="_blank" rel="noopener">' + esc(B.author) + '</a> · ' + esc(B.license) + '</span>' +
    '<span><a href="#/about">' + esc(t('about')) + '</a> · <a href="#/labs">' + esc(t('labs')) + '</a> · <a href="#/glossary">' + esc(t('glossary')) + '</a></span></footer>';
}

/* ---------------- quiz engine ---------------- */
function paintQuiz(chId) {
  var c = chapterOf(chId); var body = $('#quizBody'); if (!c || !c.quiz || !body) return;
  var saved = prog.quiz[chId];
  body.innerHTML = c.quiz.map(function (q, qi) {
    var opts = lang === 'ar' ? (q.oa || q.o) : q.o;
    return '<div class="q" data-q="' + qi + '"><div class="qtext">' + (qi + 1) + '. ' + esc(lang === 'ar' ? (q.qa || q.q) : q.q) + '</div><div class="opts">' +
      opts.map(function (o, oi) {
        return '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"><span>' + esc(o) + '</span></label>';
      }).join('') + '</div><p class="q-explain">' + esc(lang === 'ar' ? (q.ea || q.e) : q.e) + '</p></div>';
  }).join('');
  var answered = 0, right = 0;
  body.addEventListener('change', function (ev) {
    var inp = ev.target; if (inp.type !== 'radio') return;
    var qEl = inp.closest('.q'); var qi = +qEl.dataset.q; var q = c.quiz[qi];
    if (qEl.classList.contains('answered')) return;
    qEl.classList.add('answered');
    var chosen = +inp.value;
    $$('.opt', qEl).forEach(function (lab, i) {
      if (i === q.a) lab.classList.add('correct');
      if (i === chosen && chosen !== q.a) lab.classList.add('wrong');
    });
    answered++; if (chosen === q.a) right++;
    var scoreEl = $('#quizScore');
    if (scoreEl) scoreEl.textContent = right + ' / ' + answered;
    if (answered === c.quiz.length) {
      var prev = prog.quiz[chId];
      var best = prev ? Math.max(prev.best, right) : right;
      prog.quiz[chId] = { best: best, total: c.quiz.length, ts: Date.now() };
      save(); paintProgress();
      if (scoreEl) scoreEl.textContent = right + ' / ' + c.quiz.length + '  ·  ' + (lang === 'ar' ? 'أفضل نتيجة ' : 'best ') + best;
    }
  });
}

/* ---------------- routing ---------------- */
function route() {
  var view = $('#view'); if (!view) return;
  var raw = (location.hash || '').replace(/^#\/?/, '');
  var p = raw.split('/').filter(Boolean);
  var head = p[0] || 'home';
  var html = '', after = null;

  if (head === 'ch' && p[1]) {
    if (p[2] === 'l' && p[3]) {
      html = viewLesson(p[1], p[3]);
      after = function () {
        var l = window.KS.lesson(p[3]);
        var steps = $$('#steps li');
        var cap = $('#sceneCap');
        var ctrl = null;
        if (l && window.KS.scenes) {
          ctrl = window.KS.scenes.mount($('#sceneBody'), l, {
            lang: lang,
            onStep: function (i) {
              steps.forEach(function (s, si) { s.classList.toggle('on', si === i); });
              var texts = (lang === 'ar' ? (l.pa || l.p) : l.p) || [];
              if (cap) cap.textContent = texts[i] || '';
            },
            onEnd: function () { markLesson(l.id); var b = $('#markDone'); if (b) b.textContent = '✓ ' + t('done'); }
          });
        }
        $$('[data-scene]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (!ctrl) return;
            if (b.dataset.scene === 'toggle') { ctrl.toggle(); b.textContent = ctrl.playing() ? (lang === 'ar' ? 'إيقاف' : 'Pause') : (lang === 'ar' ? 'تشغيل' : 'Play'); }
            else ctrl.replay();
          });
        });
        var md = $('#markDone');
        if (md) md.addEventListener('click', function () { markLesson(l.id); md.textContent = '✓ ' + t('done'); });
      };
    } else if (p[2] === 'quiz') {
      html = viewChapter(p[1]);
      after = function () { paintQuiz(p[1]); var q = $('#quiz'); if (q) q.scrollIntoView({ block: 'start' }); };
    } else {
      html = viewChapter(p[1]);
      after = function () {
        if (window.KS.byId[p[1]] && window.KS.byId[p[1]].quiz) paintQuiz(p[1]);
        var exd = $('#exDone');
        if (exd) exd.addEventListener('click', function () {
          prog.ex[p[1]] = Date.now(); save(); exd.textContent = '✓ ' + t('labDone');
        });
      };
    }
  } else if (head === 'lab' && p[1]) {
    html = viewLab(p[1]);
    after = function () {
      var sim = window.KS.sims[p[1]];
      if (sim) {
        sim.mount($('#simRoot'), { lang: lang, t: t, esc: esc });
        prog.labs[p[1]] = Date.now(); save();
      }
    };
  } else if (head === 'labs') html = viewLabs();
  else if (head === 'progress') { html = viewProgress(); after = function () { var r = $('#resetBtn'); if (r) r.addEventListener('click', function () { if (confirm(t('resetConfirm'))) { prog = { lessons: {}, quiz: {}, ex: {}, labs: {} }; save(); paintProgress(); route(); } }); }; }
  else if (head === 'glossary') html = viewGlossary();
  else if (head === 'about') html = viewAbout();
  else if (head === 'board') { html = viewBoard(); after = function () { mountBoard(); }; }
  else if (head === 'path') { html = viewPath(); }
  else if (head === 'net') { html = viewNet(); after = function () { mountNet(); }; }
  else { html = viewHome(); after = function () { if (window.KS.hero) window.KS.hero.mount({ scene: $('#heroScene'), cap: $('#heroCap'), dots: $('#heroDots'), link: $('#heroLink'), name: $('#heroName') }, lang); mountBoard(); }; }

  view.innerHTML = html;
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  paintToc();
  if (after) after();
  var main = $('#main'); if (main) main.focus({ preventScroll: true });
  document.title = (head === 'home' ? B.name : B.name) + (lang === 'ar' ? ' — أنظمة التشغيل والعتاد وأمن الأنظمة' : ' — Operating systems, hardware and security');
}

/* ---------------- events ---------------- */
function wire() {
  window.addEventListener('hashchange', route);

  var si = $('#searchInput');
  if (si) {
    si.addEventListener('input', function () { doSearch(si.value); });
    si.addEventListener('focus', function () { if (si.value) doSearch(si.value); });
    si.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { si.blur(); $('#searchResults').hidden = true; }
      if (e.key === 'Enter') {
        var first = $('#searchResults .sr-item');
        if (first) { location.hash = first.getAttribute('href'); si.value = ''; $('#searchResults').hidden = true; }
      }
    });
  }
  document.addEventListener('click', function (e) {
    var sr = $('#searchResults');
    if (sr && !sr.hidden && !e.target.closest('.search-wrap')) sr.hidden = true;
    if (e.target.closest('[data-close-kbd]')) $('#kbdHelp').hidden = true;
  });

  $('#themeBtn').addEventListener('click', function () { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); });
  $('#langBtn').addEventListener('click', function () { lang = lang === 'ar' ? 'en' : 'ar'; save(); applyLang(); route(); });
  $('#navToggle').addEventListener('click', function () {
    var sb = $('#sidebar'); var open = sb.classList.toggle('open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('#sidebar a')) { $('#sidebar').classList.remove('open'); $('#navToggle').setAttribute('aria-expanded', 'false'); }
  });

  var gPressed = false;
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if (e.key === 'Escape') { $('#kbdHelp').hidden = true; $('#searchResults').hidden = true; }
    if (typing) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k === '/') { e.preventDefault(); $('#searchInput').focus(); return; }
    if (k === 't') { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); return; }
    if (k === 'l') { lang = lang === 'ar' ? 'en' : 'ar'; save(); applyLang(); route(); return; }
    if (k === 'p') { location.hash = '#/progress'; return; }
    if (k === '?') { var kh = $('#kbdHelp'); kh.hidden = !kh.hidden; return; }
    if (k === 'g') { gPressed = true; setTimeout(function () { gPressed = false; }, 900); return; }
    if (k === 'h' && gPressed) { location.hash = '#/home'; gPressed = false; return; }
    if (k === 'j' || k === 'k') {
      var m = (location.hash || '').match(/#\/ch\/([^/]+)\/l\/([^/]+)/);
      if (!m) return;
      var cur = window.KS.lesson(m[2]); var i = window.KS.lessons.indexOf(cur);
      var target = window.KS.lessons[k === 'j' ? i + 1 : i - 1];
      if (target) location.hash = '#/ch/' + target.ch + '/l/' + target.id;
    }
  });
}

function mergeManifest() {
  MAN.forEach(function (m) {
    var c = window.KS.byId[m.id];
    if (!c) return;
    c.title = c.title || m.title;
    c.blurb = c.blurb || m.blurb;
    c.track = c.track || m.track;
    c.n = c.n || m.n;
    c.sims = m.sims || [];
  });
}

function boot() {
  mergeManifest();
  load();
  orderPath();
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('theme') === 'dark' || q.get('theme') === 'light') theme = q.get('theme');
    if (q.get('lang') === 'ar' || q.get('lang') === 'en') lang = q.get('lang');
  } catch (e) {}
  applyTheme(); applyLang(); wire();
  if (!location.hash) location.hash = '#/home';
  route(); paintProgress();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
