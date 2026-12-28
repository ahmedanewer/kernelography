/* Kernelography — the machine room in three dimensions.
   A motherboard built from primitives, with orbit controls, component
   hotspots, an assembly sequence and the ten boot stages. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const PARTS = [
  { id: 'board', ch: 'ch01', pos: [0, 0, 0],
    t: { en: 'The motherboard', ar: 'اللوحة الأم' },
    what: { en: 'A layered glass-fibre board with six or more copper layers, a socket, memory slots and the buses that connect them.',
            ar: 'لوح من الألياف الزجاجية بعدة طبقات نحاسية، عليه المقبس وفتحات الذاكرة والنواقل التي تربطها.' },
    does: { en: 'It carries every signal in the machine: power from the supply, data between the CPU, memory, cards and storage, and the chipset that routes between them.',
            ar: 'يحمل كل إشارة في الجهاز: الطاقة من المزود، والبيانات بين المعالج والذاكرة والبطاقات والتخزين، والرقاقة الجسرية التي توجّه بينها.' },
    why: { en: 'The board decides what you can build: socket, chipset and memory generation are fixed before you buy a single part.',
           ar: 'اللوحة تحدد ما يمكنك تجميعه: المقبس والرقاقة الجسرية وجيل الذاكرة تُحدد قبل أن تشتري أي قطعة.' },
    fail: { en: 'No power at all, dead USB ports, or a board that posts only with one memory stick: bent socket pins, a cracked trace, or a short under a standoff.',
            ar: 'لا طاقة إطلاقًا، أو منافذ ميتة، أو لوحة لا تقلع إلا بشريحة ذاكرة واحدة: أطراف مقبس منحنية أو مسار مقطوع أو قصر تحت عمود التثبيت.' } },
  { id: 'cpu', ch: 'ch14',
    t: { en: 'The CPU and its socket', ar: 'المعالج ومقبسه' },
    what: { en: 'A silicon die with several cores on a package, seated in a socket with hundreds of contacts and a retention lever.',
            ar: 'شريحة سيليكون بعدة أنوية في غلاف، مستقرة في مقبس بمئات التماسات وذراع تثبيت.' },
    does: { en: 'It fetches instructions, decodes them, executes them out of order across several cores, and talks to memory through its own controller.',
            ar: 'يجلب التعليمات ويفكها وينفذها خارج الترتيب على عدة أنوية، ويتحدث إلى الذاكرة عبر متحكمه الخاص.' },
    why: { en: 'Everything else exists to feed it. Its socket also carries the memory channels and the PCIe lanes, so a seating fault looks like a memory or graphics fault.',
           ar: 'كل ما عداه موجود لإطعامه. ومقبسه يحمل أيضًا قنوات الذاكرة ومسارات PCIe، لذا يبدو خطأ تثبيته كعطل ذاكرة أو رسوميات.' },
    fail: { en: 'No display, a fan that spins for a second and stops, or a board that never leaves reset: bent pins, uneven cooler pressure, or a CPU the firmware does not know.',
            ar: 'لا صورة، أو مروحة تدور لحظة ثم تتوقف، أو لوحة لا تخرج من إعادة الضبط: أطراف منحنية أو ضغط مبرد غير متساوٍ أو معالج لا يعرفه البرنامج الثابت.' } },
  { id: 'cooler', ch: 'ch24',
    t: { en: 'The CPU cooler', ar: 'مبرد المعالج' },
    what: { en: 'A metal cold plate, heat pipes and a stack of fins, with a fan pushing air through them.',
            ar: 'صفيحة معدنية باردة وأنابيب حرارية ورصة من الزعانف، مع مروحة تدفع الهواء عبرها.' },
    does: { en: 'It moves heat from a die of a few square centimetres into the air, through paste, metal and airflow in that order.',
            ar: 'ينقل الحرارة من شريحة بمساحة سنتيمترات قليلة إلى الهواء، عبر المعجون ثم المعدن ثم تدفق الهواء بهذا الترتيب.' },
    why: { en: 'Modern CPUs throttle within seconds without it, and throttling looks exactly like a slow machine rather than a broken one.',
           ar: 'معالجات اليوم تخنق نفسها في ثوانٍ بدونه، والخنق يبدو كجهاز بطيء لا كجهاز معطوب.' },
    fail: { en: 'Idle temperatures above sixty degrees, fans at full speed at idle, or shutdowns under load: dried paste, a loose mount, or a fan header on the wrong pin.',
            ar: 'حرارة خاملة فوق الستين، أو مراوح بأقصى سرعة في الخمول، أو إطفاء تحت الحمل: معجون جاف أو تثبيت مرتخٍ أو موصل مروحة في الطرف الخطأ.' } },
  { id: 'ram', ch: 'ch16',
    t: { en: 'Memory and its slots', ar: 'الذاكرة وفتحاتها' },
    what: { en: 'Two or four slots wired as two channels, holding DIMMs of DRAM chips on a small board with a serial presence detect chip.',
            ar: 'فتحتان أو أربع موصولة كقناتين، تحمل وحدات ذاكرة من رقائق DRAM على لوح صغير مع شريحة تعريف تسلسلي.' },
    does: { en: 'It holds everything the CPU is working on, and the memory controller reads the SPD chip at boot to learn the timings the module can run.',
            ar: 'تحتفظ بكل ما يعمل عليه المعالج، ويقرأ متحكم الذاكرة شريحة التعريف عند الإقلاع ليعرف التوقيتات التي تدعمها الوحدة.' },
    why: { en: 'Capacity decides what fits in memory at once; channels decide bandwidth; timings decide latency. Wrong slots cost you half the bandwidth silently.',
           ar: 'السعة تحدد ما يتسع في الذاكرة، والقنوات تحدد عرض النطاق، والتوقيتات تحدد الكمون. والفتحات الخاطئة تسلبك نصف العرض بصمت.' },
    fail: { en: 'Random blue screens, a machine that posts with half the capacity, or memory test errors in the same address range: a badly seated stick or a failing module.',
            ar: 'شاشات زرقاء عشوائية، أو جهاز يقلع بنصف السعة، أو أخطاء اختبار ذاكرة في النطاق نفسه: شريحة غير مثبتة جيدًا أو وحدة تالفة.' } },
  { id: 'gpu', ch: 'ch19',
    t: { en: 'The card in the x16 slot', ar: 'البطاقة في مقبس x16' },
    what: { en: 'A second computer on a card: its own processor, its own memory, its own power connectors, seated in a sixteen-lane slot.',
            ar: 'حاسوب ثانٍ على بطاقة: معالجه وذاكرته وموصلات طاقته، مستقرة في مقبس بستة عشر مسارًا.' },
    does: { en: 'It renders frames and runs parallel work, and the slot gives it sixteen PCIe lanes straight into the CPU or chipset.',
            ar: 'يرسم الإطارات وينفذ عملًا متوازيًا، ويمنحه المقبس ستة عشر مسار PCIe مباشرة إلى المعالج أو الرقاقة الجسرية.' },
    why: { en: 'It is the part most likely to be limited by power and by airflow, and the part whose failure most often looks like a fault elsewhere.',
           ar: 'هي القطعة الأكثر عرضة للتقييد بالطاقة وتدفق الهواء، والأكثر تكرارًا في أن يبدو عطلها كعطل في مكان آخر.' },
    fail: { en: 'No display but fans spinning, artefacts, or reboots only under load: a card not fully latched, a missing auxiliary power cable, or a failing supply.',
            ar: 'لا صورة مع دوران المراوح، أو تشوهات، أو إعادة تشغيل تحت الحمل فقط: بطاقة غير مثبتة تمامًا أو كابل طاقة ناقص أو مزود ضعيف.' } },
  { id: 'nvme', ch: 'ch18',
    t: { en: 'M.2 storage', ar: 'تخزين M.2' },
    what: { en: 'A small board with flash chips and a controller, screwed flat into an M.2 slot that carries four PCIe lanes.',
            ar: 'لوح صغير فيه رقائق فلاش ومتحكم، يُثبَّت ببرغي في مقبس M.2 يحمل أربعة مسارات PCIe.' },
    does: { en: 'It answers reads and writes from a queue of parallel requests in microseconds, with no cable and no separate controller in between.',
            ar: 'يجيب عن القراءة والكتابة من طابور طلبات متوازية في ميكروثوانٍ، بلا كابل ولا متحكم منفصل بينهما.' },
    why: { en: 'It is where the operating system, the swap and your files live, so its health is the difference between a fast machine and a lost week.',
           ar: 'هو موضع نظام التشغيل والملفات، لذا فإن حالته هي الفرق بين جهاز سريع وأسبوع ضائع.' },
    fail: { en: 'A drive that disappears from the firmware list, file system errors, or a machine that hangs on writes: worn flash cells or a slot that needs reseating.',
            ar: 'قرص يختفي من قائمة البرنامج الثابت، أو أخطاء نظام ملفات، أو توقف عند الكتابة: خلايا فلاش مستهلكة أو مقبس يحتاج إعادة تثبيت.' } },
  { id: 'psu', ch: 'ch20',
    t: { en: 'Power connectors', ar: 'موصلات الطاقة' },
    what: { en: 'The 24-pin block feeding the board and the 8-pin block feeding the CPU, both keyed so they only fit one way.',
            ar: 'موصل ٢٤ طرفًا يغذي اللوحة وموصل ٨ أطراف يغذي المعالج، وكلاهما مُفتَّح ليدخل باتجاه واحد فقط.' },
    does: { en: 'They deliver 12 V, 5 V and 3.3 V from the supply, and the board waits for PWR_OK before it releases the CPU from reset.',
            ar: 'ينقلان ١٢ و٥ و٣٫٣ فولت من المزود، وتنتظر اللوحة إشارة PWR_OK قبل أن تحرر المعالج من إعادة الضبط.' },
    why: { en: 'A partly seated connector works at idle and fails under load, which is the hardest kind of fault to chase.',
           ar: 'الموصل نصف المدخل يعمل في الخمول ويفشل تحت الحمل، وهو أصعب أنواع الأعطال تتبعًا.' },
    fail: { en: 'Random shutdowns, a burning smell at the connector, or a machine that starts only when the cable is wiggled: a melted pin from a loose fit.',
            ar: 'إطفاء عشوائي، أو رائحة احتراق عند الموصل، أو جهاز يعمل فقط عند تحريك الكابل: طرف منصهر من تثبيت مرتخٍ.' } },
  { id: 'chipset', ch: 'ch08',
    t: { en: 'The chipset', ar: 'الرقاقة الجسرية' },
    what: { en: 'A chip under a heatsink that owns the slower buses: SATA, USB, extra PCIe lanes and the firmware link.',
            ar: 'رقاقة تحت مشع تملك النواقل الأبطأ: SATA وUSB ومسارات PCIe الإضافية وصلة البرنامج الثابت.' },
    does: { en: 'It routes traffic that does not need to go straight to the CPU, and it is the piece that starts the machine when the power switch is pressed.',
            ar: 'توجّه الحركة التي لا تحتاج المرور مباشرة إلى المعالج، وهي التي تبدأ الجهاز عند ضغط مفتاح التشغيل.' },
    why: { en: 'Its heatsink is not decoration: a hot chipset drops USB devices and storage links under sustained load.',
           ar: 'مشعها ليس زينة: الرقاقة الساخنة تُسقط أجهزة USB ووصلات التخزين تحت الحمل المستمر.' },
    fail: { en: 'USB devices that drop and return, storage that disappears under load, or a board that needs a full power cycle to boot.',
            ar: 'أجهزة USB تنقطع وتعود، أو تخزين يختفي تحت الحمل، أو لوحة تحتاج قطع الطاقة تمامًا لتقلع.' } }
];

const BOOT = [
  { parts: ['psu'], ch: 'ch20', t: { en: '1 · The rails come up', ar: '١ · الجهود تصعد' },
    d: { en: 'The power switch pulls PS_ON# low. The supply brings 12 V, 5 V and 3.3 V into range and asserts PWR_OK.',
         ar: 'يسحب المفتاح PS_ON# إلى الأسفل، فيرفع المزود الجهود إلى مداها ثم يؤكد PWR_OK.' } },
  { parts: ['cpu'], ch: 'ch13', t: { en: '2 · Reset released', ar: '٢ · تحرير إعادة الضبط' },
    d: { en: 'The CPU leaves reset and fetches its first instruction from the firmware entry point, not from your operating system.',
         ar: 'يخرج المعالج من إعادة الضبط ويجلب أول تعليمة من مدخل البرنامج الثابت لا من نظام تشغيلك.' } },
  { parts: ['ram'], ch: 'ch16', t: { en: '3 · Memory trained', ar: '٣ · تدريب الذاكرة' },
    d: { en: 'The firmware reads the SPD chip on each module, sets timings, and sweeps delays until reads come back clean.',
         ar: 'يقرأ البرنامج الثابت شريحة التعريف في كل وحدة، ويضبط التوقيتات، ويجرب التأخيرات حتى تعود القراءات سليمة.' } },
  { parts: ['cpu', 'gpu'], ch: 'ch20', t: { en: '4 · POST', ar: '٤ · الفحص الذاتي' },
    d: { en: 'Power-on self test: the CPU, the memory count, the buses. Option ROMs on the cards run next.',
         ar: 'فحص ذاتي: المعالج وعدّ الذاكرة والنواقل، ثم تعمل برامج ROM على البطاقات.' } },
  { parts: ['nvme'], ch: 'ch18', t: { en: '5 · Boot device', ar: '٥ · جهاز الإقلاع' },
    d: { en: 'The firmware walks the boot order and finds an EFI system partition on the drive.',
         ar: 'يمر البرنامج الثابت على ترتيب الإقلاع فيجد قسم نظام EFI على القرص.' } },
  { parts: ['nvme', 'ram'], ch: 'ch20', t: { en: '6 · Bootloader', ar: '٦ · محمّل الإقلاع' },
    d: { en: 'A small program reads the kernel image and the initramfs off the disk and puts them in memory.',
         ar: 'برنامج صغير يقرأ صورة النواة وinitramfs من القرص ويضعهما في الذاكرة.' } },
  { parts: ['cpu', 'chipset'], ch: 'ch12', t: { en: '7 · Verified and measured', ar: '٧ · التحقق والقياس' },
    d: { en: 'With Secure Boot on, each stage checks the signature of the next and extends a hash into a TPM register.',
         ar: 'مع الإقلاع الآمن، تتحقق كل مرحلة من توقيع التالية وتمدّ بصمة إلى سجل TPM.' } },
  { parts: ['cpu', 'ram'], ch: 'ch06', t: { en: '8 · Hand-off to the kernel', ar: '٨ · التسليم إلى النواة' },
    d: { en: 'ExitBootServices. The kernel takes the memory map and builds its own page tables.',
         ar: 'ExitBootServices. تأخذ النواة خريطة الذاكرة وتبني جداول صفحاتها.' } },
  { parts: ['board', 'nvme', 'chipset'], ch: 'ch08', t: { en: '9 · Drivers and root', ar: '٩ · التعريفات والجذر' },
    d: { en: 'The kernel probes the buses, binds a driver to each device, and mounts the root filesystem.',
         ar: 'تستكشف النواة النواقل، وتربط تعريفًا بكل جهاز، وتربط نظام الملفات الجذر.' } },
  { parts: ['board'], ch: 'ch02', t: { en: '10 · init starts', ar: '١٠ · بدء init' },
    d: { en: 'Process 1 starts, reads its units, and the machine is up. Everything after this is ordinary processes.',
         ar: 'تبدأ العملية رقم ١ وتقرأ وحداتها فيصبح الجهاز جاهزًا، وكل ما بعد ذلك عمليات عادية.' } }
];

/* ---------- procedural PCB texture ---------- */
function pcbTexture(renderer) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1640;
  const g = c.getContext('2d');
  g.fillStyle = '#0d3d27';
  g.fillRect(0, 0, c.width, c.height);
  const grad = g.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, 'rgba(255,255,255,0.045)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.05)');
  grad.addColorStop(1, 'rgba(255,255,255,0.03)');
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  /* traces */
  g.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * c.width, y = Math.random() * c.height;
    const len = 60 + Math.random() * 420;
    const dir = Math.random() > 0.5 ? 1 : -1;
    g.strokeStyle = Math.random() > 0.82 ? 'rgba(214,178,86,0.5)' : 'rgba(38,120,82,0.75)';
    g.lineWidth = Math.random() > 0.9 ? 4 : 2;
    g.beginPath();
    g.moveTo(x, y);
    if (Math.random() > 0.5) { g.lineTo(x + len * dir, y); g.lineTo(x + len * dir, y + 40 * dir); }
    else { g.lineTo(x, y + len * dir); g.lineTo(x + 40 * dir, y + len * dir); }
    g.stroke();
  }
  /* vias */
  for (let i = 0; i < 420; i++) {
    g.fillStyle = 'rgba(198,164,78,0.55)';
    g.beginPath();
    g.arc(Math.random() * c.width, Math.random() * c.height, 3.2, 0, Math.PI * 2);
    g.fill();
  }
  /* silkscreen */
  g.fillStyle = 'rgba(232,238,240,0.8)';
  g.font = '600 26px monospace';
  const marks = ['CPU0', 'DDR5_A1', 'DDR5_A2', 'DDR5_B1', 'DDR5_B2', 'PCIEX16_1', 'M.2_1', 'ATX_24PIN', 'EPS_8PIN', 'SATA_1', 'F_PANEL', 'CHIPSET', 'CPU_FAN'];
  marks.forEach((m, i) => {
    g.save();
    g.translate(160 + (i % 4) * 470, 220 + Math.floor(i / 4) * 300);
    g.rotate(-0.06);
    g.fillText(m, 0, 0);
    g.restore();
  });
  for (let i = 0; i < 40; i++) {
    g.fillStyle = 'rgba(232,238,240,0.5)';
    g.fillRect(Math.random() * c.width, Math.random() * c.height, 30 + Math.random() * 60, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- materials ---------- */
function mat(color, metalness, roughness) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

const M = {
  pcb: null,
  metal: mat(0x8e99a6, 0.78, 0.42),
  darkMetal: mat(0x4d5661, 0.82, 0.44),
  graphite: mat(0x232a33, 0.35, 0.72),
  plastic: mat(0x15181d, 0.1, 0.85),
  gold: mat(0xd8ab4a, 1.0, 0.28),
  copper: mat(0xb06a3a, 0.95, 0.35),
  green: mat(0x2f7d54, 0.2, 0.75),
  accent: mat(0xf0b429, 0.35, 0.45)
};

function ownMaterials(group) {
  const map = new Map();
  group.traverse((o) => {
    if (o.isMesh && o.material) {
      if (!map.has(o.material)) map.set(o.material, o.material.clone());
      o.material = map.get(o.material);
    }
  });
  return group;
}
function box(w, h, d, m, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function cyl(r, h, m, x, y, z, seg) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 24), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/* ---------- scene ---------- */
function buildBoard(renderer) {
  const root = new THREE.Group();
  const parts = {};

  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTexture(renderer), color: 0xffffff, metalness: 0.2, roughness: 0.55
  });

  /* board */
  const board = new THREE.Group();
  const slab = box(30.5, 0.22, 24.4, pcbMat, 0, 0, 0);
  board.add(slab);
  [[-13.4, -10.6], [13.4, -10.6], [-13.4, 10.6], [13.4, 10.6]].forEach(p => {
    board.add(cyl(0.45, 0.3, M.gold, p[0], 0, p[1], 16));
    board.add(cyl(0.26, 0.34, M.plastic, p[0], 0, p[1], 16));
  });
  parts.board = board;
  root.add(board);

  /* socket + cpu */
  const socket = new THREE.Group();
  socket.add(box(5.6, 0.24, 5.6, M.darkMetal, -6.2, 0.23, -4.4));
  socket.add(box(4.9, 0.16, 4.9, M.graphite, -6.2, 0.4, -4.4));
  parts.socketFrame = socket;
  root.add(socket);

  const cpu = new THREE.Group();
  cpu.add(box(4.4, 0.18, 4.4, M.metal, -6.2, 0.56, -4.4));
  cpu.add(box(3.4, 0.06, 3.4, M.gold, -6.2, 0.68, -4.4));
  cpu.position.y = 0;
  parts.cpu = cpu;
  root.add(cpu);

  /* cooler: cold plate, heat pipes, fin stack, fan on the side */
  const cooler = new THREE.Group();
  cooler.add(box(4.9, 0.35, 4.9, M.copper, -6.2, 0.78, -4.4));
  cooler.add(box(5.1, 0.12, 5.1, M.metal, -6.2, 0.98, -4.4));
  [[-7.9, -6.1], [-4.5, -6.1], [-7.9, -2.7], [-4.5, -2.7]].forEach(([x, z]) => {
    cooler.add(cyl(0.26, 3.0, M.copper, x, 2.4, z, 12));
  });
  for (let i = 0; i < 18; i++) {
    cooler.add(box(5.4, 0.08, 5.2, M.metal, -6.2, 1.15 + i * 0.17, -4.4));
  }
  cooler.add(box(5.5, 0.16, 5.3, M.darkMetal, -6.2, 4.25, -4.4));
  const cf = box(0.9, 5.0, 5.0, M.plastic, -3.0, 2.6, -4.4);
  cooler.add(cf);
  const chub = cyl(1.7, 0.3, M.darkMetal, -2.55, 2.6, -4.4, 28);
  chub.rotation.z = Math.PI / 2;
  cooler.add(chub);
  for (let i = 0; i < 7; i++) {
    const blade = box(0.08, 4.4, 0.85, M.graphite, -2.9, 2.6, -4.4);
    blade.rotation.x = i * Math.PI / 3.5;
    cooler.add(blade);
  }
  parts.cooler = cooler;
  root.add(cooler);

  /* dimm slots + sticks */
  const slots = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const x = 3.2 + i * 1.6;
    slots.add(box(0.62, 0.9, 13.2, i === 1 || i === 3 ? M.accent : M.darkMetal, x, 0.45, -1.2));
    slots.add(box(0.62, 0.12, 12.6, M.plastic, x, 0.92, -1.2));
  }
  parts.slots = slots;
  root.add(slots);

  const ram = new THREE.Group();
  [[4.8, 0x2a7fbf], [8.0, 0xd8ab4a]].forEach(([x, col]) => {
    const stick = box(0.34, 3.1, 13.0, M.green, x, 2.5, -1.2);
    ram.add(stick);
    ram.add(box(0.4, 0.5, 12.6, mat(col, 0.4, 0.4), x, 4.1, -1.2));
    for (let k = 0; k < 8; k++) ram.add(box(0.42, 1.1, 1.0, M.graphite, x, 2.5, -6.6 + k * 1.7));
  });
  parts.ram = ram;
  root.add(ram);

  /* pcie slots + card */
  const pcie = new THREE.Group();
  pcie.add(box(17.0, 0.75, 0.9, M.darkMetal, -4.0, 0.38, 5.6));
  pcie.add(box(0.9, 0.9, 0.9, M.accent, 4.9, 0.45, 5.6));
  pcie.add(box(9.0, 0.6, 0.8, M.darkMetal, -8.0, 0.3, 8.4));
  pcie.add(box(4.0, 0.6, 0.8, M.darkMetal, 8.0, 0.3, 8.4));
  parts.pcie = pcie;
  root.add(pcie);

  const gpu = new THREE.Group();
  /* a card stands in the slot: length along x, height along y, thin along z */
  gpu.add(box(16.6, 7.6, 1.2, M.plastic, -4.2, 4.9, 7.6));
  gpu.add(box(16.6, 0.18, 1.3, M.darkMetal, -4.2, 8.78, 7.6));
  gpu.add(box(16.2, 0.16, 1.1, M.graphite, -4.2, 1.06, 7.6));
  /* bracket at the rear edge, and the gold edge connector */
  gpu.add(box(0.24, 8.2, 1.9, M.metal, -12.6, 4.9, 7.6));
  gpu.add(box(0.26, 1.6, 1.5, M.darkMetal, -12.62, 8.2, 7.6));
  gpu.add(box(9.4, 0.5, 1.0, M.gold, -5.0, 0.62, 7.6));
  [-9.2, -3.6].forEach((x) => {
    const f = cyl(2.5, 0.3, M.darkMetal, x, 4.7, 6.85, 40);
    f.rotation.x = Math.PI / 2;
    gpu.add(f);
    const hub = cyl(0.75, 0.36, M.metal, x, 4.7, 6.78, 24);
    hub.rotation.x = Math.PI / 2;
    gpu.add(hub);
    for (let i = 0; i < 6; i++) {
      const blade = box(2.2, 0.06, 0.5, M.graphite, x, 4.7, 6.9);
      blade.rotation.z = i * Math.PI / 3;
      gpu.add(blade);
    }
  });
  gpu.add(box(1.1, 0.5, 0.7, M.accent, -11.4, 8.5, 7.6));
  parts.gpu = gpu;
  root.add(gpu);

  /* m.2 */
  const m2 = new THREE.Group();
  m2.add(box(11.0, 0.5, 0.7, M.darkMetal, -3.0, 0.25, 1.6));
  m2.add(box(10.4, 0.3, 2.4, M.green, -3.0, 0.62, 1.6));
  m2.add(box(3.0, 0.34, 1.8, M.graphite, -6.0, 0.78, 1.6));
  m2.add(box(3.0, 0.34, 1.8, M.graphite, -0.6, 0.78, 1.6));
  parts.nvme = m2;
  root.add(m2);

  /* power connectors */
  const psu = new THREE.Group();
  psu.add(box(5.4, 1.4, 1.2, M.plastic, -13.0, 0.8, 8.0));
  psu.add(box(5.0, 0.35, 0.9, M.gold, -13.0, 1.55, 8.0));
  psu.add(box(2.6, 1.2, 1.0, M.plastic, -13.0, 0.7, -9.4));
  psu.add(box(2.3, 0.3, 0.8, M.gold, -13.0, 1.35, -9.4));
  parts.psu = psu;
  root.add(psu);

  /* chipset + heatsink */
  const chipset = new THREE.Group();
  chipset.add(box(5.2, 0.35, 4.6, M.darkMetal, 6.4, 0.28, 8.2));
  chipset.add(box(4.8, 1.5, 4.2, M.metal, 6.4, 1.2, 8.2));
  for (let i = 0; i < 7; i++) chipset.add(box(4.6, 1.1, 0.22, M.darkMetal, 6.4, 1.6, 6.5 + i * 0.55));
  parts.chipset = chipset;
  root.add(chipset);

  /* rear io, sata, fan, small parts */
  root.add(box(3.0, 3.4, 11.0, M.darkMetal, -14.6, 1.8, -6.0));
  root.add(box(0.6, 2.6, 9.6, M.metal, -15.6, 1.8, -6.0));
  [[11.6, 10.2], [11.6, 11.6]].forEach(p => root.add(box(3.4, 1.0, 1.0, M.plastic, p[0], 0.6, p[1])));
  const rearFan = new THREE.Group();
  const fanRing = cyl(3.2, 0.7, M.plastic, 11.4, 0.45, -8.4, 36);
  rearFan.add(fanRing);
  for (let i = 0; i < 6; i++) {
    const b = box(5.6, 0.1, 0.9, M.darkMetal, 11.4, 0.5, -8.4);
    b.rotation.y = i * Math.PI / 3;
    rearFan.add(b);
  }
  parts.fan = rearFan;
  root.add(rearFan);

  for (let i = 0; i < 12; i++) {
    root.add(cyl(0.42, 1.5, M.graphite, -2.4 + (i % 6) * 2.1, 0.85, -10.6 + Math.floor(i / 6) * 1.4, 16));
  }
  for (let i = 0; i < 6; i++) root.add(box(1.1, 1.0, 1.1, M.graphite, 10.6 + (i % 3) * 1.5, 0.6, -2.0 + Math.floor(i / 3) * 1.6));


  /* vrm chokes and capacitors along the top edge */
  const vrm = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    vrm.add(box(1.15, 0.95, 1.15, M.graphite, -10.6 + i * 1.5, 0.6, -9.2));
    vrm.add(box(0.5, 0.16, 1.15, M.copper, -10.6 + i * 1.5, 1.12, -9.2));
  }
  for (let i = 0; i < 9; i++) {
    vrm.add(cyl(0.34, 1.25, M.darkMetal, -11.4 + i * 1.35, 0.72, -7.9, 14));
  }
  root.add(vrm);

  /* cmos battery, fan header, sata ports, front panel pins */
  root.add(cyl(0.92, 0.22, M.metal, 7.4, 0.24, -7.4, 28));
  root.add(box(1.5, 0.5, 0.7, M.plastic, 1.2, 0.35, -9.6));
  const sata = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    sata.add(box(2.0, 0.8, 1.1, M.plastic, 9.4, 0.5, 1.0 + i * 1.35));
    sata.add(box(2.0, 0.3, 0.9, M.graphite, 9.4, 0.95, 1.0 + i * 1.35));
  }
  root.add(sata);
  const fp = new THREE.Group();
  for (let i = 0; i < 8; i++) fp.add(box(0.16, 0.7, 0.16, M.gold, 12.2 + i * 0.34, 0.45, 8.6));
  fp.add(box(3.0, 0.3, 1.2, M.plastic, 13.4, 0.2, 8.6));
  root.add(fp);

  /* small passives scattered over the free board area */
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const smd = new THREE.Group();
  for (let i = 0; i < 90; i++) {
    const x = -13 + rnd() * 26, z = -10 + rnd() * 20;
    if (Math.abs(x + 6.2) < 4 && Math.abs(z + 4.4) < 4) continue;
    const w = 0.22 + rnd() * 0.5, d = 0.16 + rnd() * 0.4;
    smd.add(box(w, 0.16 + rnd() * 0.2, d, rnd() > 0.72 ? M.graphite : M.darkMetal, x, 0.2, z));
  }
  root.add(smd);

  Object.keys(parts).forEach((k) => ownMaterials(parts[k]));
  return { root, parts };
}

window.KS3D = { PARTS, BOOT, buildBoard };

/* ---------- controller ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function mount(host, opts) {
  if (!host) return false;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return false; }
  if (!renderer.getContext()) return false;

  const lang = (opts && opts.lang) || 'en';
  const t = (o) => (lang === 'ar' ? o.ar : o.en);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  host.innerHTML =
    '<div class="board-grid">' +
      '<div class="board-stage board3d" id="b3stage">' +
        '<div class="board-hint">' + (lang === 'ar' ? 'اسحب للدوران، عجلة الفأرة للتقريب، واضغط أي قطعة' : 'Drag to orbit, scroll to zoom, click any part') + '</div>' +
        '<button class="btn ghost board-reset" id="b3reset">' + (lang === 'ar' ? 'إعادة الزاوية' : 'Reset view') + '</button>' +
      '</div>' +
      '<aside class="board-side">' +
        '<div class="board-modes"><button data-mode="asm" class="on">' + (lang === 'ar' ? 'التركيب' : 'Assembly') + '</button>' +
        '<button data-mode="boot">' + (lang === 'ar' ? 'الإقلاع' : 'Boot') + '</button></div>' +
        '<div class="board-read"><div class="board-step" id="b3step"></div><h3 id="b3title"></h3>' +
        '<div id="b3desc"></div><a class="btn primary" id="b3link" href="#/ch/ch01">' + (lang === 'ar' ? 'افتح الفصل' : 'Open the chapter') + ' →</a></div>' +
        '<ol class="board-list" id="b3list"></ol>' +
        '<div class="board-nav"><button class="btn" id="b3prev">' + (lang === 'ar' ? 'السابق' : 'Back') + '</button>' +
        '<button class="btn primary" id="b3next">' + (lang === 'ar' ? 'التالي' : 'Next') + '</button>' +
        '<button class="btn ghost" id="b3play">' + (lang === 'ar' ? 'تشغيل' : 'Play') + '</button></div>' +
      '</aside>' +
    '</div>';

  const stage = host.querySelector('#b3stage');
  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 400);
  const HOME = new THREE.Vector3(24, 33, 44);
  camera.position.copy(HOME);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 24;
  controls.maxDistance = 110;
  controls.minPolarAngle = 0.16;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.target.set(0, 3, 0);
  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 0.9;
  controls.update();
  controls.saveState();

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;
  const frontFill = new THREE.DirectionalLight(0xc6dcff, 0.45);
  frontFill.position.set(12, 10, 26);
  scene.add(frontFill);
  scene.add(new THREE.HemisphereLight(0xdce9ff, 0x0a1016, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(20, 30, 16);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -26; key.shadow.camera.right = 26;
  key.shadow.camera.top = 26; key.shadow.camera.bottom = -26;
  key.shadow.camera.far = 90;
  key.shadow.bias = -0.0009;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x86baff, 0.9);
  rim.position.set(-22, 14, -24);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(4, 9, -34);
  scene.add(fill);

  const bench = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x0d1319, roughness: 0.95, metalness: 0.05 }));
  bench.rotation.x = -Math.PI / 2;
  bench.position.y = -1.7;
  bench.receiveShadow = true;
  scene.add(bench);
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: 0.42 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = -1.68;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  const built = buildBoard(renderer);
  scene.add(built.root);
  const groups = built.parts;
  const pickables = [];
  Object.keys(groups).forEach((id) => {
    groups[id].traverse((o) => {
      if (o.isMesh) { o.userData.part = id; pickables.push(o); }
    });
  });

  /* state */
  let mode = 'asm', idx = 0, timer = null, selected = null, hovered = null;
  const entering = new Map();
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('bmode') === 'boot') mode = 'boot';
    if (q.get('bstep')) idx = Math.max(0, Math.min((mode === 'boot' ? BOOT : PARTS).length - 1, (+q.get('bstep') || 1) - 1));
  } catch (e) {}

  const asmPartIds = PARTS.map((p) => p.id);

  function baseEmissive(group, color, intensity) {
    group.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.userData.baseEmissive) o.userData.baseEmissive = o.material.emissive ? o.material.emissive.clone() : new THREE.Color(0x000000);
      if (!o.material.emissive) return;
      o.material.emissive.copy(o.userData.baseEmissive);
      if (color) o.material.emissive.lerp(new THREE.Color(color), intensity);
    });
  }

  function setVisible(id, on) {
    const g = groups[id];
    if (!g) return;
    g.visible = on;
  }

  function paint() {
    const seq = mode === 'asm' ? PARTS : BOOT;
    const step = seq[idx];
    const active = mode === 'asm' ? [step.id] : step.parts;

    asmPartIds.forEach((id) => {
      if (mode === 'asm') {
        const order = asmPartIds.indexOf(id);
        setVisible(id, order <= idx);
      } else setVisible(id, true);
    });
    Object.keys(groups).forEach((id) => baseEmissive(groups[id], null, 0));
    active.forEach((id) => {
      if (groups[id]) baseEmissive(groups[id], 0xffb62e, id === 'board' ? 0.1 : 0.5);
    });
    if (selected && groups[selected]) baseEmissive(groups[selected], 0x4da3ff, 0.5);

    const desc = host.querySelector('#b3desc');
    const part = mode === 'asm' ? PARTS.find((p) => p.id === step.id) : PARTS.find((p) => p.id === active[0]);
    host.querySelector('#b3step').textContent =
      (mode === 'asm' ? (lang === 'ar' ? 'القطعة ' : 'Part ') : (lang === 'ar' ? 'المرحلة ' : 'Stage ')) + (idx + 1) + ' / ' + seq.length;
    host.querySelector('#b3title').textContent = t(step.t);
    if (mode === 'asm' && part) {
      desc.innerHTML =
        '<dl class="part-dl">' +
        '<dt>' + (lang === 'ar' ? 'ما هي' : 'What it is') + '</dt><dd>' + esc(t(part.what)) + '</dd>' +
        '<dt>' + (lang === 'ar' ? 'ما تفعله' : 'What it does') + '</dt><dd>' + esc(t(part.does)) + '</dd>' +
        '<dt>' + (lang === 'ar' ? 'لماذا تهم' : 'Why it matters') + '</dt><dd>' + esc(t(part.why)) + '</dd>' +
        '<dt>' + (lang === 'ar' ? 'أعراض العطل' : 'Failure symptoms') + '</dt><dd>' + esc(t(part.fail)) + '</dd>' +
        '</dl>';
    } else {
      desc.innerHTML = '<p>' + esc(t(step.d)) + '</p>';
    }
    host.querySelector('#b3link').setAttribute('href', '#/ch/' + step.ch);
    host.querySelector('#b3list').innerHTML = seq.map((s, i) =>
      '<li><button class="' + (i === idx ? 'on' : '') + (i < idx ? ' past' : '') + '" data-i="' + i + '">' +
      '<span class="n">' + (i + 1) + '</span>' + esc(t(s.t).replace(/^\d+ · /, '')) + '</button></li>').join('');
    host.querySelector('#b3prev').disabled = idx === 0;
    host.querySelector('#b3next').disabled = idx === seq.length - 1;
  }

  function select(id) {
    selected = id;
    const part = PARTS.find((p) => p.id === id);
    if (!part) return;
    host.querySelector('#b3title').textContent = t(part.t);
    host.querySelector('#b3step').textContent = lang === 'ar' ? 'قطعة مختارة' : 'Selected part';
    host.querySelector('#b3desc').innerHTML =
      '<dl class="part-dl">' +
      '<dt>' + (lang === 'ar' ? 'ما هي' : 'What it is') + '</dt><dd>' + esc(t(part.what)) + '</dd>' +
      '<dt>' + (lang === 'ar' ? 'ما تفعله' : 'What it does') + '</dt><dd>' + esc(t(part.does)) + '</dd>' +
      '<dt>' + (lang === 'ar' ? 'لماذا تهم' : 'Why it matters') + '</dt><dd>' + esc(t(part.why)) + '</dd>' +
      '<dt>' + (lang === 'ar' ? 'أعراض العطل' : 'Failure symptoms') + '</dt><dd>' + esc(t(part.fail)) + '</dd>' +
      '</dl>';
    host.querySelector('#b3link').setAttribute('href', '#/ch/' + part.ch);
    Object.keys(groups).forEach((k) => baseEmissive(groups[k], null, 0));
    baseEmissive(groups[id], 0x4da3ff, 0.55);
  }

  /* pointer */
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let downX = 0, downY = 0, moved = false;

  function hit(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.part : null;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; moved = false; });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (Math.abs(e.clientX - downX) > 4 || Math.abs(e.clientY - downY) > 4) moved = true;
    const id = hit(e);
    renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    if (id !== hovered) {
      if (hovered && groups[hovered] && hovered !== selected) baseEmissive(groups[hovered], null, 0);
      hovered = id;
      if (hovered && hovered !== selected) baseEmissive(groups[hovered], 0x9ecbff, 0.28);
    }
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (moved) return;
    const id = hit(e);
    if (id) select(id);
  });

  /* panel events */
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'b3reset') {
      const damp = controls.enableDamping;
      controls.enableDamping = false;
      controls.reset();
      camera.position.copy(HOME);
      camera.up.set(0, 1, 0);
      controls.target.set(0, 3, 0);
      controls.update();
      controls.update();
      controls.enableDamping = damp;
      controls.saveState();
      return;
    }
    if (b.dataset.mode) {
      stop(); mode = b.dataset.mode; idx = 0;
      host.querySelectorAll('.board-modes button').forEach((x) => x.classList.toggle('on', x === b));
      paint(); return;
    }
    if (b.dataset.i != null) { stop(); idx = +b.dataset.i; selected = null; paint(); return; }
    if (b.id === 'b3next') { stop(); if (idx < (mode === 'asm' ? PARTS : BOOT).length - 1) idx++; selected = null; paint(); return; }
    if (b.id === 'b3prev') { stop(); if (idx > 0) idx--; selected = null; paint(); return; }
    if (b.id === 'b3play') {
      if (timer) { stop(); return; }
      b.textContent = lang === 'ar' ? 'إيقاف' : 'Pause';
      timer = setInterval(() => {
        const seq = mode === 'asm' ? PARTS : BOOT;
        if (idx >= seq.length - 1) { stop(); return; }
        idx++; paint();
      }, 2600);
    }
  });
  function stop() {
    if (timer) { clearInterval(timer); timer = null; const b = host.querySelector('#b3play'); if (b) b.textContent = lang === 'ar' ? 'تشغيل' : 'Play'; }
  }

  /* resize + loop */
  function resize() {
    const w = stage.clientWidth || 640, h = stage.clientHeight || Math.round(w * 0.7);
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  let running = true;
  function loop() {
    if (!running) return;
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  loop();

  paint();
  if (reduce) stop();

  return {
    dispose() {
      running = false;
      stop();
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      host.innerHTML = '';
    }
  };
}

window.KS3D = { mount, PARTS, BOOT };
