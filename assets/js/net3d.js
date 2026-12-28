/* Kernelography — the network in three dimensions.
   Four devices on one stage, with a packet that actually travels: switch
   forwarding, encapsulation, ARP, routing and signal in a cable. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const CYAN = 0x22d3ee, VIOLET = 0x8b5cf6, GOLD = 0xe0b45a;

const PARTS = [
  { id: 'pc', ch: 'ch33',
    t: { en: 'The host', ar: 'المضيف' },
    what: { en: 'A machine with one network interface, an address and a default gateway.',
            ar: 'جهاز بواجهة شبكة واحدة وعنوان وبوابة افتراضية.' },
    does: { en: 'It builds every packet you send, decides whether the destination is local, and hands remote traffic to the gateway.',
            ar: 'يبني كل حزمة ترسلها، ويقرر هل الوجهة محلية، ويسلّم الحركة البعيدة إلى البوابة.' },
    why: { en: 'Most "the network is down" calls are this machine: a wrong mask, a stale address, or a gateway it cannot reach.',
           ar: 'معظم مكالمات انقطاع الشبكة سببها هذا الجهاز: قناع خاطئ أو عنوان قديم أو بوابة لا يصلها.' },
    fail: { en: 'One site fails and the rest work, or nothing works but the neighbour answers: mask, gateway or name resolution.',
            ar: 'موقع يفشل والباقي يعمل، أو لا شيء يعمل والجار يجيب: القناع أو البوابة أو تحليل الأسماء.' } },
  { id: 'switch', ch: 'ch32',
    t: { en: 'The switch', ar: 'المبدّل' },
    what: { en: 'A box of ports that forwards frames inside one local network by hardware address.',
            ar: 'صندوق منافذ يمرر الإطارات داخل شبكة محلية واحدة بالعنوان المادي.' },
    does: { en: 'It learns which hardware address is on which port as frames arrive, then forwards each frame out of exactly one port.',
            ar: 'يتعلم أي عنوان مادي على أي منفذ مع وصول الإطارات، ثم يمرر كل إطار من منفذ واحد بالضبط.' },
    why: { en: 'It is the boundary of a broadcast domain, so its ports decide who hears whom without a router.',
           ar: 'هو حد نطاق البث، فمنافذه تحدد من يسمع من دون موجّه.' },
    fail: { en: 'A loop that floods the network, one dead port, or a duplex mismatch that shows up as terrible speed for a few users.',
            ar: 'حلقة تغرق الشبكة، أو منفذ ميت، أو عدم تطابق في الاتجاه يظهر كسرعة سيئة لبعض المستخدمين.' } },
  { id: 'router', ch: 'ch34',
    t: { en: 'The router', ar: 'الموجّه' },
    what: { en: 'A device with an interface on each network it joins, and a table that says where to send each range of addresses.',
            ar: 'جهاز بواجهة على كل شبكة يصلها، وجدول يقول أين يرسل كل نطاق عناوين.' },
    does: { en: 'It receives a packet, looks up the destination in its table, rewrites the link header for the next hop and sends it on.',
            ar: 'يستلم الحزمة، ويبحث عن الوجهة في جدوله، ويعيد كتابة ترويسة الوصلة للقفزة التالية ويرسلها.' },
    why: { en: 'It is where local becomes remote: the default gateway of every machine on the network.',
           ar: 'هو الموضع الذي يصبح فيه المحلي بعيدًا: البوابة الافتراضية لكل جهاز على الشبكة.' },
    fail: { en: 'Everything local works and nothing remote does, or one subnet is unreachable while the rest is fine.',
            ar: 'كل محلي يعمل ولا شيء بعيد يعمل، أو شبكة فرعية لا تُوصل وباقي الشبكات سليمة.' } },
  { id: 'cloud', ch: 'ch43',
    t: { en: 'Beyond the edge', ar: 'ما بعد الحد' },
    what: { en: 'Everything you do not own: the provider network, the exchanges, and the networks of the site you are opening.',
            ar: 'كل ما لا تملكه: شبكة المزوّد ونقاط التبادل وشبكات الموقع الذي تفتحه.' },
    does: { en: 'It carries your packets hop by hop, each router making its own decision from its own table.',
            ar: 'تحمل حزمك قفزة بقفزة، وكل موجّه يتخذ قراره من جدوله.' },
    why: { en: 'When the fault is out there, your job changes from fixing to proving, with evidence, which side it is on.',
           ar: 'حين يكون العطل في الخارج يتحول عملك من الإصلاح إلى إثبات الجانب الذي يقع فيه العطل بالدليل.' },
    fail: { en: 'A site that works for everyone else, or a path that dies three hops past your gateway.',
            ar: 'موقع يعمل لدى الجميع، أو مسار ينقطع بعد ثلاث قفزات من بوابتك.' } }
];

/* Node positions on the stage. */
const NODES = {
  pc:     { p: [-6.7, 1.6, 0.8], label: { en: 'host', ar: 'المضيف' } },
  printer:{ p: [-4.4, 1.0, -2.6], label: { en: 'printer', ar: 'الطابعة' } },
  switch: { p: [-0.8, 0.9, 0], label: { en: 'switch', ar: 'المبدّل' } },
  router: { p: [5.5, 0.9, 0], label: { en: 'router', ar: 'الموجّه' } },
  cloud:  { p: [10.4, 2.8, 0], label: { en: 'beyond the edge', ar: 'ما بعد الحد' } }
};

const LINKS = [['pc', 'switch'], ['printer', 'switch'], ['switch', 'router'], ['router', 'cloud']];

const MODES = [
  { id: 'switch', ch: 'ch32', short: { en: 'Switch', ar: 'المبدّل' },
    t: { en: 'A frame crosses a switch', ar: 'إطار يعبر مبدّلًا' },
    steps: [
      { d: { en: 'The host has a frame for an address it has not talked to before. It sends it out of its one interface.',
             ar: 'لدى المضيف إطار لعنوان لم يتحدث معه من قبل، فيرسله من واجهته الوحيدة.' }, path: ['pc', 'switch'], kind: 'frame' },
      { d: { en: 'The switch reads the source hardware address and writes it into its table against the port the frame arrived on.',
             ar: 'يقرأ المبدّل العنوان المادي المصدر ويكتبه في جدوله مقابل المنفذ الذي وصل منه الإطار.' }, at: 'switch', kind: 'table' },
      { d: { en: 'It looks up the destination. If the address is known, the frame leaves by exactly one port.',
             ar: 'يبحث عن الوجهة، فإن كان العنوان معروفًا خرج الإطار من منفذ واحد بالضبط.' }, path: ['switch', 'router'], kind: 'frame' },
      { d: { en: 'If the address is not known, the frame is flooded out of every port except the one it came in on. That is a broadcast domain.',
             ar: 'وإن لم يكن معروفًا يُغرق الإطار من كل منفذ إلا الذي جاء منه، وهذا هو نطاق البث.' }, path: ['switch', 'printer'], kind: 'frame' }
    ] },
  { id: 'encap', ch: 'ch31', short: { en: 'Encapsulation', ar: 'التغليف' },
    t: { en: 'A message becomes a frame', ar: 'رسالة تصبح إطارًا' },
    steps: [
      { d: { en: 'The application hands down a message: a request for one page.',
             ar: 'يسلّم التطبيق رسالة: طلب صفحة واحدة.' }, at: 'pc', layers: 1 },
      { d: { en: 'The transport layer adds a header with two port numbers, so the far side knows which program should get it.',
             ar: 'تضيف طبقة النقل ترويسة برقمي منفذ ليعرف الطرف الآخر أي برنامج يستلمها.' }, at: 'pc', layers: 2 },
      { d: { en: 'The network layer adds source and destination addresses, which is what survives every hop.',
             ar: 'تضيف طبقة الشبكة عنواني المصدر والوجهة، وهما ما يبقى عبر كل قفزة.' }, at: 'pc', layers: 3 },
      { d: { en: 'The link layer adds the hardware addresses for this hop only. They change at every router; the IP addresses do not.',
             ar: 'تضيف طبقة الوصلة العنوانين الماديين لهذه القفزة فقط، فتتغير عند كل موجّه ولا تتغير عناوين IP.' }, at: 'pc', layers: 4 },
      { d: { en: 'At the far end the headers come off in the reverse order, and the application receives exactly the message that was sent.',
             ar: 'في الطرف البعيد تُزال الترويسات بالترتيب المعاكس، فيستلم التطبيق الرسالة نفسها التي أُرسلت.' }, at: 'router', layers: 0 }
    ] },
  { id: 'arp', ch: 'ch32', short: { en: 'ARP', ar: 'ARP' },
    t: { en: 'ARP: who owns this address', ar: 'ARP: من يملك هذا العنوان' },
    steps: [
      { d: { en: 'The host knows the destination IP but needs a hardware address to build a frame. It asks everyone on the link.',
             ar: 'يعرف المضيف عنوان IP للوجهة لكنه يحتاج عنوانًا ماديًا ليبني الإطار، فيسأل كل من على الوصلة.' }, path: ['pc', 'switch'], kind: 'arp-q' },
      { d: { en: 'A broadcast is flooded to every port in the local network, because no one port owns it.',
             ar: 'يُغرق البث إلى كل منفذ في الشبكة المحلية، لأن أي منفذ لا يملكه.' }, path: ['switch', 'printer'], kind: 'arp-q' },
      { d: { en: 'The owner answers directly, and only it answers. The reply is unicast back to the asker.',
             ar: 'يجيب المالك وحده، والإجابة موجهة إلى السائل فقط.' }, path: ['printer', 'pc'], kind: 'arp-a' },
      { d: { en: 'Both sides keep the answer in a cache with a lifetime, which is why a stale entry can break one destination only.',
             ar: 'يحتفظ الطرفان بالإجابة في ذاكرة مؤقتة لها عمر، ولهذا يعطب مدخل قديم وجهة واحدة فقط.' }, at: 'pc', kind: 'cache' }
    ] },
  { id: 'route', ch: 'ch34', short: { en: 'Routing', ar: 'التوجيه' },
    t: { en: 'A route is chosen hop by hop', ar: 'المسار يُختار قفزة بقفزة' },
    steps: [
      { d: { en: 'The destination is not local, so the host sends the frame to its default gateway.',
             ar: 'الوجهة ليست محلية، فيرسل المضيف الإطار إلى بوابته الافتراضية.' }, path: ['pc', 'switch'], kind: 'packet' },
      { d: { en: 'The switch forwards it by hardware address without looking at the IP address at all.',
             ar: 'يمرره المبدّل بالعنوان المادي دون أن ينظر إلى عنوان IP إطلاقًا.' }, path: ['switch', 'router'], kind: 'packet' },
      { d: { en: 'The router decrements the time to live, looks up the destination, and rewrites the link header for the next hop.',
             ar: 'ينقص الموجّه زمن الحياة، ويبحث عن الوجهة، ويعيد كتابة ترويسة الوصلة للقفزة التالية.' }, at: 'router', kind: 'ttl' },
      { d: { en: 'Each hop is a separate decision by a separate device. Nothing knows the whole path.',
             ar: 'كل قفزة قرار منفصل يتخذه جهاز منفصل، ولا شيء يعرف المسار كله.' }, path: ['router', 'cloud'], kind: 'packet' }
    ] },
  { id: 'signal', ch: 'ch38', short: { en: 'Signal', ar: 'الإشارة' },
    t: { en: 'Signal in a cable', ar: 'الإشارة في كابل' },
    steps: [
      { d: { en: 'The interface turns bits into voltage changes on copper, at a rate measured in millions per second.',
             ar: 'تحوّل الواجهة البتات إلى تغيرات جهد على النحاس بمعدل يُقاس بملايين في الثانية.' }, pulse: ['pc', 'switch'], amp: 1 },
      { d: { en: 'The further it travels, the smaller the change that arrives, until a receiver cannot tell a one from a zero.',
             ar: 'كلما بعدت المسافة صغر التغير الواصل حتى لا يستطيع المستقبل تمييز الواحد من الصفر.' }, pulse: ['pc', 'switch'], amp: 0.45 },
      { d: { en: 'Neighbouring pairs pick up each other fields, which is crosstalk. Twisting the pairs is what keeps it small.',
             ar: 'تلتقط الأزواج المتجاورة مجالات بعضها، وهذا هو الحديث المتبادل، ولف الأزواج هو ما يبقيه صغيرًا.' }, pulse: ['switch', 'router'], amp: 0.7, noise: true },
      { d: { en: 'This is why a cable has a maximum length, and why a link that works at one metre can fail at ninety.',
             ar: 'ولهذا للكابل طول أقصى، ولهذا قد تعمل الوصلة على متر وتفشل على تسعين.' }, pulse: ['switch', 'router'], amp: 0.3 } ] }
];

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function mat(color, metalness, roughness, emissive, ei) {
  const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = ei == null ? 1 : ei; }
  return m;
}
function box(w, h, d, m, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
function cyl(r, h, m, x, y, z, seg) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 24), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}

function buildScene() {
  const root = new THREE.Group();
  const groups = {};
  const M = {
    body: mat(0x222c38, 0.62, 0.42),
    dark: mat(0x0d1219, 0.35, 0.65),
    metal: mat(0x8d99a6, 0.8, 0.4),
    cyan: mat(0x0b2c33, 0.3, 0.5, CYAN, 1.4),
    violet: mat(0x1b1030, 0.3, 0.5, VIOLET, 1.3),
    gold: mat(GOLD, 0.9, 0.35)
  };

  const texLoader = new THREE.TextureLoader();
  function photoFace(url, w, h, x, y, z, part, rough) {
    const map = texLoader.load(url);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const opts = { map, roughness: rough == null ? 0.6 : rough, metalness: 0.4 };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial(opts));
    m.position.set(x, y, z);
    m.receiveShadow = true;
    if (part) m.userData.part = part;
    return m;
  }

  /* a soft contact shadow under each device, so nothing floats */
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.26)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sctx.fillStyle = grad; sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  function contact(x, z, r, opacity) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: opacity == null ? 0.9 : opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, -0.17, z);
    root.add(m);
    return m;
  }
  contact(NODES.pc.p[0], NODES.pc.p[2], 3.4);
  contact(NODES.printer.p[0], NODES.printer.p[2], 2.4);
  contact(NODES.switch.p[0], NODES.switch.p[2], 5.6);
  contact(NODES.router.p[0], NODES.router.p[2], 4.0);

  /* host */
  const pc = new THREE.Group();
  pc.add(box(3.6, 5.0, 3.6, M.body, 0, 0, 0));
  pc.add(box(3.34, 4.6, 0.1, M.metal, 0, 0.05, 1.79));
  pc.add(photoFace('assets/img/net/host-face.jpg', 2.5, 0.81, 0, 1.55, 1.86, 'pc', 0.55));
  for (let i = 0; i < 9; i++) pc.add(box(2.6, 0.06, 0.05, M.dark, 0, -0.9 + i * 0.17, 1.86));
  pc.add(box(0.35, 2.6, 0.12, M.cyan, 1.55, -0.9, 1.82));
  pc.add(cyl(0.12, 0.1, M.cyan, 0, 2.7, 1.84, 12));
  pc.position.set(...NODES.pc.p);
  pc.rotation.y = 0.2;
  groups.pc = pc; root.add(pc);

  /* printer: a small box that only exists to receive broadcasts */
  const printer = new THREE.Group();
  printer.add(box(3.0, 1.6, 2.4, M.dark, 0, 0, 0));
  printer.add(box(2.4, 0.2, 1.8, M.metal, 0, 0.9, 0));
  printer.add(photoFace('assets/img/net/printer-face.jpg', 2.0, 1.56, 0, 0.06, 1.212, 'printer', 0.5));
  printer.add(cyl(0.09, 0.08, M.violet, 1.1, 0.4, 1.22, 10));
  printer.position.set(...NODES.printer.p);
  printer.rotation.y = 0.16;
  printer.scale.setScalar(1.18);
  groups.printer = printer; root.add(printer);

  /* switch: a 1U box with a row of ports */
  const sw = new THREE.Group();
  sw.add(box(8.0, 1.7, 3.6, M.body, 0, 0, 0));
  const faceTex = new THREE.TextureLoader().load('assets/img/net/switch-face.jpg');
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 8;
  const roughTex = new THREE.TextureLoader().load('assets/img/net/switch-rough.jpg');
  const face = new THREE.Mesh(new THREE.PlaneGeometry(7.74, 1.64),
    new THREE.MeshStandardMaterial({ map: faceTex, roughnessMap: roughTex, roughness: 0.62, metalness: 0.45 }));
  face.position.set(0, 0, 1.812);
  face.userData.part = 'switch';
  sw.add(face);
  sw.add(box(0.22, 1.5, 0.5, M.metal, -4.05, 0, 1.4));
  sw.add(box(0.22, 1.5, 0.5, M.metal, 4.05, 0, 1.4));
  sw.add(box(0.3, 0.12, 0.1, M.cyan, -3.55, 0.62, 1.84));
  sw.add(box(0.3, 0.12, 0.1, M.violet, 3.55, 0.62, 1.84));
  sw.position.set(...NODES.switch.p);
  groups.switch = sw; root.add(sw);

  /* router: two interface groups, one facing each network */
  const rt = new THREE.Group();
  rt.add(box(5.6, 1.7, 3.6, M.body, 0, 0, 0));
  rt.add(photoFace('assets/img/net/router-face.jpg', 5.4, 1.1, -0.05, -0.05, 1.812, 'router', 0.58));
  for (let i = 0; i < 2; i++) rt.add(box(0.6, 0.44, 0.14, M.dark, -1.9 + i * 0.75, -0.1, -1.83));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 12, 32), M.violet);
  ring.position.set(1.6, 0.1, 1.84); ring.castShadow = true;
  rt.add(ring);
  rt.position.set(...NODES.router.p);
  groups.router = rt; root.add(rt);

  /* beyond the edge: a small constellation of nodes */
  const cloud = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1),
    new THREE.MeshStandardMaterial({ color: 0x1a1030, metalness: 0.2, roughness: 0.6, transparent: true, opacity: 0.35, emissive: new THREE.Color(VIOLET), emissiveIntensity: 0.5 }));
  cloud.add(shell);
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(2.62, 1), new THREE.MeshBasicMaterial({ color: VIOLET, wireframe: true, transparent: true, opacity: 0.35 }));
  cloud.add(wire);
  [[1.4, 0.6, 0.4], [-1.3, -0.5, 0.6], [0.2, 1.5, -0.7], [-0.4, -1.4, -0.5]].forEach((p) => {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), M.cyan);
    n.position.set(p[0], p[1], p[2]); cloud.add(n);
  });
  cloud.position.set(...NODES.cloud.p);
  groups.cloud = cloud; root.add(cloud);

  /* cables */
  const cables = {};
  LINKS.forEach(([a, b]) => {
    const A = new THREE.Vector3(...NODES[a].p), B = new THREE.Vector3(...NODES[b].p);
    const mid = A.clone().add(B).multiplyScalar(0.5);
    mid.y = Math.max(A.y, B.y) * 0.35 + 0.1;
    const curve = new THREE.CatmullRomCurve3([A, mid, B]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.09, 12, false), M.dark);
    tube.castShadow = true;
    root.add(tube);
    const core = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.105, 8, false),
      new THREE.MeshBasicMaterial({ color: CYAN }));
    root.add(core);
    const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.3, 12, false),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }));
    root.add(glow);
    cables[a + '-' + b] = { curve, core };
    cables[b + '-' + a] = { curve, core };
  });

  /* the packet: a glowing capsule that carries its own light */
  const packet = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xdffaff }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 16),
    new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
  packet.add(core); packet.add(halo);
  const pl = new THREE.PointLight(CYAN, 14, 18, 2);
  packet.add(pl);
  const trail = [];
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.26 - i * 0.03, 12, 10),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.45 - i * 0.06 }));
    d.visible = false; root.add(d); trail.push(d);
  }
  packet.visible = false;
  root.add(packet);

  return { root, groups, cables, packet, trail, M };
}

function mount(host, opts) {
  if (!host) return false;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return false; }
  if (!renderer.getContext()) return false;

  const lang = (opts && opts.lang) || 'en';
  const t = (o) => (lang === 'ar' ? o.ar : o.en);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  host.innerHTML =
    '<div class="board-grid net-wide">' +
      '<div class="board-stage board3d" id="n3stage">' +
        '<div class="board-hint">' + (lang === 'ar' ? 'اسحب للدوران، عجلة الفأرة للتقريب، واضغط أي جهاز' : 'Drag to orbit, scroll to zoom, click any device') + '</div>' +
        '<button class="btn ghost board-reset" id="n3reset">' + (lang === 'ar' ? 'إعادة الزاوية' : 'Reset view') + '</button>' +
      '</div>' +
      '<aside class="board-side">' +
        '<div class="board-modes" id="n3modes"></div>' +
        '<div class="board-read"><div class="board-step" id="n3step"></div><h3 id="n3title"></h3>' +
        '<div id="n3desc"></div><a class="btn primary" id="n3link" href="#/ch/ch31">' + (lang === 'ar' ? 'افتح الفصل' : 'Open the chapter') + ' →</a></div>' +
        '<div class="board-nav"><button class="btn" id="n3prev">' + (lang === 'ar' ? 'السابق' : 'Back') + '</button>' +
        '<button class="btn primary" id="n3next">' + (lang === 'ar' ? 'التالي' : 'Next') + '</button>' +
        '<button class="btn ghost" id="n3play">' + (lang === 'ar' ? 'تشغيل' : 'Play') + '</button></div>' +
      '</aside>' +
    '</div>';

  const stage = host.querySelector('#n3stage');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 500);
  const HOME = new THREE.Vector3(2.2, 10.4, 16.9);
  camera.position.copy(HOME);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 9;
  controls.maxDistance = 300;
  controls.minPolarAngle = 0.0001;
  controls.maxPolarAngle = Math.PI - 0.0001;
  controls.target.set(2.2, 2.4, -0.8);
  controls.rotateSpeed = 0.9;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.zoomSpeed = 1.1;
  controls.update();
  controls.saveState();

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
  scene.environmentIntensity = 0.35;

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(-14, 26, 18);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -30; key.shadow.camera.right = 30;
  key.shadow.camera.top = 30; key.shadow.camera.bottom = -30;
  key.shadow.bias = -0.0008;
  scene.add(key);

  const rim = new THREE.DirectionalLight(CYAN, 2.0);
  rim.position.set(-24, 10, -18);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(VIOLET, 0.75);
  fill.position.set(26, 12, 14);
  scene.add(fill);

  /* stage floor: a dark plate that catches the glow */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(34, 64),
    new THREE.MeshStandardMaterial({ color: 0x080c12, metalness: 0.4, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* the plate needs a body: a plinth so the stage still reads as an object from underneath */
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(34, 33.2, 3.2, 64),
    new THREE.MeshStandardMaterial({ color: 0x101822, metalness: 0.55, roughness: 0.6 }));
  plinth.position.y = -1.8;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  scene.add(plinth);
  const rimLight = new THREE.Mesh(new THREE.TorusGeometry(34, 0.06, 8, 128),
    new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.55 }));
  rimLight.rotation.x = Math.PI / 2;
  rimLight.position.y = -0.18;
  scene.add(rimLight);

  const grid = new THREE.GridHelper(60, 30, 0x2a6070, 0x17313d);
  grid.position.y = -0.18;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  scene.add(grid);

  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = poolCanvas.height = 256;
  const pctx = poolCanvas.getContext('2d');
  const pg = pctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  pg.addColorStop(0, 'rgba(70,190,220,0.20)');
  pg.addColorStop(0.45, 'rgba(50,120,180,0.08)');
  pg.addColorStop(1, 'rgba(0,0,0,0)');
  pctx.fillStyle = pg; pctx.fillRect(0, 0, 256, 256);
  const poolTex = new THREE.CanvasTexture(poolCanvas);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(46, 34),
    new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(2.0, -0.185, -1.2);
  scene.add(pool);

  const built = buildScene();
  scene.add(built.root);

  /* ---- labels ---- */
  const labelFor = (id) => (NODES[id] && NODES[id].label) || { en: 'the link', ar: 'الوصلة' };

  /* ---- state ---- */
  let mode = 0, step = 0, selected = null, timer = null, t0 = 0, playing = true;
  const modesEl = host.querySelector('#n3modes');
  modesEl.innerHTML = MODES.map((m, i) =>
    '<button data-m="' + i + '" title="' + esc(t(m.t)) + '" class="' + (i === 0 ? 'on' : '') + '">' + esc(t(m.short)) + '</button>').join('');

  const pickables = [];
  ['pc', 'switch', 'router', 'cloud'].forEach((id) => {
    built.groups[id].traverse((o) => { if (o.isMesh) { o.userData.part = id; pickables.push(o); } });
  });

  function setEmissive(group, color, intensity) {
    group.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.emissive) return;
      if (!o.userData.baseEmissive) o.userData.baseEmissive = o.material.emissive.clone();
      o.material.emissive.copy(o.userData.baseEmissive);
      const b = o.userData.baseEmissive;
      if (color && b.r + b.g + b.b > 0.02) o.material.emissive.lerp(new THREE.Color(color), intensity);
    });
  }

  function clearHighlight() {
    Object.keys(built.groups).forEach((id) => setEmissive(built.groups[id], null, 0));
    if (selected && built.groups[selected]) setEmissive(built.groups[selected], 0x4da3ff, 0.5);
  }

  /* ---- animation of one step ---- */
  let anim = null;
  function runStep(instant) {
    const m = MODES[mode], s = m.steps[step];
    const pk = built.packet;
    clearHighlight();
    pk.visible = false;
    built.trail.forEach((d) => { d.visible = false; });
    pk.scale.setScalar(1);

    host.querySelector('#n3step').textContent = (lang === 'ar' ? 'الخطوة ' : 'Step ') + (step + 1) + ' / ' + m.steps.length;
    host.querySelector('#n3title').textContent = t(m.t);
    host.querySelector('#n3desc').innerHTML = '<p>' + esc(t(s.d)) + '</p>' +
      '<p class="small" style="color:var(--muted)">' + esc(
        s.path ? (t(labelFor(s.path[0])) + ' → ' + t(labelFor(s.path[1])))
        : s.pulse ? (t(labelFor(s.pulse[0])) + ' → ' + t(labelFor(s.pulse[1])))
        : t(labelFor(s.at))) + '</p>';
    host.querySelector('#n3link').setAttribute('href', '#/ch/' + m.ch);

    if (s.path) {
      const key = s.path[0] + '-' + s.path[1];
      const cable = built.cables[key];
      if (!cable) return;
      pk.visible = true;
      const color = s.kind === 'arp-q' ? VIOLET : s.kind === 'arp-a' ? GOLD : CYAN;
      pk.children[0].material.color.setHex(color).lerp(new THREE.Color(0xffffff), 0.45);
      pk.children[1].material.color.setHex(color);
      pk.children[2].color.setHex(color);
      anim = { cable, from: 0, to: 1, speed: s.kind === 'packet' ? 0.42 : 0.3, u: instant ? 1 : 0 };
      if (instant) { anim.u = 1; place(); }
      if (s.kind === 'ttl') {
        built.groups.router.traverse((o) => { if (o.isMesh && o.material.emissive) o.material.emissive.lerp(new THREE.Color(CYAN), 0.35); });
      }
    } else if (s.at) {
      setEmissive(built.groups[s.at], s.layers === 0 ? CYAN : VIOLET, 0.35);
      if (s.layers != null) {
        /* a stack of headers at the device */
        pk.visible = true;
        pk.position.set(NODES[s.at].p[0], NODES[s.at].p[1] + 3.4, NODES[s.at].p[2]);
        pk.scale.setScalar(0.8 + s.layers * 0.3);
        pk.children[0].material.color.setHex(CYAN).lerp(new THREE.Color(0xffffff), 0.45);
        pk.children[1].material.color.setHex(CYAN);
        pk.children[2].color.setHex(CYAN);
      }
    }
    host.querySelector('#n3prev').disabled = step === 0;
    host.querySelector('#n3next').disabled = step === m.steps.length - 1;
  }

  function place() {
    if (!anim) return;
    const u = Math.min(1, anim.u);
    built.packet.position.copy(anim.cable.curve.getPoint(u));
    built.packet.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.2);
    built.trail.forEach((d, i) => {
      const tu = Math.max(0, u - 0.035 * (i + 1));
      d.visible = u > 0.02;
      d.position.copy(anim.cable.curve.getPoint(tu));
    });
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    const b = host.querySelector('#n3play'); if (b) b.textContent = lang === 'ar' ? 'تشغيل' : 'Play';
    playing = false;
  }

  /* ---- panel + controls ---- */
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'n3reset') {
      const damp = controls.enableDamping;
      controls.enableDamping = false;
      controls.reset();
      camera.position.copy(HOME);
      camera.up.set(0, 1, 0);
      controls.target.set(2.2, 2.4, -0.8);
      controls.update();
      controls.update();
      controls.enableDamping = damp;
      controls.saveState();
      return;
    }
    if (b.dataset.m) {
      mode = +b.dataset.m; step = 0; anim = null;
      host.querySelectorAll('#n3modes button').forEach((x) => x.classList.toggle('on', x === b));
      runStep(true); return;
    }
    if (b.id === 'n3next') { if (step < MODES[mode].steps.length - 1) { step++; runStep(false); } return; }
    if (b.id === 'n3prev') { if (step > 0) { step--; runStep(true); } return; }
    if (b.id === 'n3play') {
      if (timer) { stop(); return; }
      b.textContent = lang === 'ar' ? 'إيقاف' : 'Pause';
      playing = true;
      timer = setInterval(() => {
        if (step >= MODES[mode].steps.length - 1) { stop(); return; }
        step++; runStep(false);
      }, 3200);
    }
  });

  /* ---- picking ---- */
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
    renderer.domElement.style.cursor = hit(e) ? 'pointer' : 'grab';
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (moved) return;
    const id = hit(e); if (!id) return;
    const part = PARTS.find((p) => p.id === id); if (!part) return;
    selected = id;
    host.querySelector('#n3step').textContent = lang === 'ar' ? 'جهاز مختار' : 'Selected device';
    host.querySelector('#n3title').textContent = t(part.t);
    host.querySelector('#n3desc').innerHTML =
      '<dl class="part-dl">' +
      '<dt>' + (lang === 'ar' ? 'ما هو' : 'What it is') + '</dt><dd>' + esc(t(part.what)) + '</dd>' +
      '<dt>' + (lang === 'ar' ? 'ما يفعله' : 'What it does') + '</dt><dd>' + esc(t(part.does)) + '</dd>' +
      '<dt>' + (lang === 'ar' ? 'لماذا يهم' : 'Why it matters') + '</dt><dd>' + esc(t(part.why)) + '</dd>' +
      '<dt>' + (lang === 'ar' ? 'أعراض العطل' : 'Failure symptoms') + '</dt><dd>' + esc(t(part.fail)) + '</dd>' +
      '</dl>';
    host.querySelector('#n3link').setAttribute('href', '#/ch/' + part.ch);
    clearHighlight();
  });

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
    requestAnimationFrame(loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - (loop.last || now)) / 1000);
    loop.last = now;
    if (anim && anim.u < 1) { anim.u = Math.min(1, anim.u + dt * anim.speed); place(); }
    built.groups.cloud.rotation.y += dt * 0.25;
    built.groups.router.children.forEach((c) => { if (c.geometry && c.geometry.type === 'TorusGeometry') c.rotation.z += dt * 0.8; });
    controls.update();
    renderer.render(scene, camera);
  }
  runStep(true);
  if (reduce) stop(); else { const pb = host.querySelector('#n3play'); if (pb) { pb.textContent = lang === 'ar' ? 'إيقاف' : 'Pause'; timer = setInterval(() => { if (step >= MODES[mode].steps.length - 1) { stop(); return; } step++; runStep(false); }, 3200); } }
  loop();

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

window.KS3D_NET = { PARTS, MODES, mount };
