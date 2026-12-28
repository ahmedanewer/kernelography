/* Kernelography — isometric drawing engine.
   True 2:1 isometric projection with three-tone faces, a soft contact shadow
   and a small set of shared materials, so every illustration on the site reads
   as one system. Coordinates are in scene units; the projection maps a point
   (x, y, z) to the screen, with x running right-down, y left-down and z up. */
(function () {
'use strict';
var COS = 0.8660254, SIN = 0.5;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function n(v) { return Math.round(v * 100) / 100; }

function Iso(uid, ox, oy) {
  this.uid = uid;
  this.ox = ox;
  this.oy = oy;
  this.out = [];
}
Iso.prototype.p = function (x, y, z) {
  return [this.ox + (x - y) * COS, this.oy + (x + y) * SIN - z];
};
Iso.prototype.pt = function (x, y, z) {
  var q = this.p(x, y, z); return n(q[0]) + ',' + n(q[1]);
};
Iso.prototype.poly = function (pts, cls, extra) {
  return '<polygon class="' + cls + '" points="' + pts + '"' + (extra || '') + '/>';
};
Iso.prototype.add = function (s) { this.out.push(s); return this; };

/* soft contact shadow on the floor plane */
Iso.prototype.shadow = function (x, y, w, d, o) {
  o = o || {};
  var cx = x + w / 2, cy = y + d / 2;
  var c = this.p(cx, cy, o.z || 0);
  var rx = (w + d) / 2 * COS * (o.spread || 1.02);
  var ry = (w + d) / 2 * SIN * (o.spread || 1.05) * 0.95;
  return '<ellipse class="iso-shadow" cx="' + n(c[0]) + '" cy="' + n(c[1] + (o.dy || 2)) + '" rx="' + n(rx) + '" ry="' + n(ry) +
    '" filter="url(#soft-' + this.uid + ')"' + (o.opacity ? ' opacity="' + o.opacity + '"' : '') + '/>';
};

/* a box: three visible faces, painted back to front */
Iso.prototype.box = function (x, y, z, w, d, h, m, o) {
  o = o || {};
  var top = this.pt(x, y, z + h) + ' ' + this.pt(x + w, y, z + h) + ' ' + this.pt(x + w, y + d, z + h) + ' ' + this.pt(x, y + d, z + h);
  var left = this.pt(x, y + d, z) + ' ' + this.pt(x + w, y + d, z) + ' ' + this.pt(x + w, y + d, z + h) + ' ' + this.pt(x, y + d, z + h);
  var right = this.pt(x + w, y, z) + ' ' + this.pt(x + w, y + d, z) + ' ' + this.pt(x + w, y + d, z + h) + ' ' + this.pt(x + w, y, z + h);
  var s = '';
  if (!o.noLeft) s += this.poly(left, 'iso-f iso-l ' + m);
  if (!o.noRight) s += this.poly(right, 'iso-f iso-r ' + m);
  s += this.poly(top, 'iso-f iso-t ' + m);
  if (o.cls) s = '<g class="' + o.cls + '">' + s + '</g>';
  return s;
};

/* vertical cylinder (platters, DIMM caps, drive spindles) */
Iso.prototype.cyl = function (cx, cy, z, r, h, m) {
  var rx = r * 1.2247, ry = r * 0.7071;
  var top = this.p(cx, cy, z + h);
  var bot = this.p(cx, cy, z);
  var s = '';
  s += '<path class="iso-f iso-r ' + m + '" d="M' + n(top[0] - rx) + ' ' + n(top[1]) + ' A' + n(rx) + ' ' + n(ry) + ' 0 0 0 ' + n(top[0] + rx) + ' ' + n(top[1]) +
    ' V' + n(bot[1]) + ' A' + n(rx) + ' ' + n(ry) + ' 0 0 0 ' + n(top[0] - rx) + ' ' + n(top[1]) + ' Z"/>';
  s += '<ellipse class="iso-f iso-t ' + m + '" cx="' + n(top[0]) + '" cy="' + n(top[1]) + '" rx="' + n(rx) + '" ry="' + n(ry) + '"/>';
  return s;
};

/* a filled circle in one of the three planes: 'xy' floor, 'xz' or 'yz' wall */
Iso.prototype.disc = function (cx, cy, cz, r, plane, m, cls) {
  var pts = [];
  for (var i = 0; i < 26; i++) {
    var a = i / 26 * Math.PI * 2, c = Math.cos(a) * r, si = Math.sin(a) * r;
    var x = cx, y = cy, z = cz;
    if (plane === 'xz') { x += c; z += si; }
    else if (plane === 'yz') { y += c; z += si; }
    else { x += c; y += si; }
    pts.push(this.pt(x, y, z));
  }
  return this.poly(pts.join(' '), 'iso-f ' + (cls || 'iso-t') + ' ' + m);
};

/* flat plate lying on the floor: a very thin box */
Iso.prototype.plate = function (x, y, z, w, d, t, m) {
  return this.box(x, y, z, w, d, t, m);
};

/* a thin panel lying on top of a box: the lid of a physical object */
Iso.prototype.topPlate = function (x, y, z, w, d, m) {
  var pts = this.pt(x, y, z) + ' ' + this.pt(x + w, y, z) + ' ' + this.pt(x + w, y + d, z) + ' ' + this.pt(x, y + d, z);
  return this.poly(pts, 'iso-f iso-t ' + m);
};

/* text drawn on the front-left face of a box (labels that sit on the object) */
Iso.prototype.faceText = function (x, y, z, str, o) {
  o = o || {};
  var o0 = this.p(x, y, z);
  var size = o.s || 13;
  var m = [COS, SIN, 0, 1, n(o0[0]), n(o0[1])];
  return '<text class="iso-face-lbl ' + (o.m || '') + (o.ink ? ' ink' : '') + (o.light ? ' light' : '') + '" font-size="' + size + '" text-anchor="middle"' +
    ' transform="matrix(' + m.join(' ') + ')">' + esc(str) + '</text>';
};

/* text printed on a top face, like silkscreen on a board */
Iso.prototype.topText = function (x, y, z, str, o) {
  o = o || {};
  var p0 = this.p(x, y, z);
  var m = [COS, SIN, -COS, SIN, n(p0[0]), n(p0[1])];
  return '<text class="iso-top-lbl ' + (o.m || '') + '" font-size="' + (o.s || 10.5) + '" text-anchor="middle"' +
    ' transform="matrix(' + m.join(' ') + ')">' + esc(str) + '</text>';
};

/* billboard label with a halo, optionally with a leader line back to the object */
Iso.prototype.label = function (x, y, z, str, o) {
  o = o || {};
  var q = this.p(x, y, z);
  var lx = q[0] + (o.dx || 0), ly = q[1] + (o.dy || 0);
  var s = '';
  if (o.leader) s += '<path class="iso-leader" d="M' + n(q[0]) + ' ' + n(q[1]) + 'L' + n(lx) + ' ' + n(ly) + '"/>';
  s += '<text class="iso-lbl ' + (o.c || '') + '" x="' + n(lx) + '" y="' + n(ly) + '" font-size="' + (o.s || 13) +
    '" text-anchor="' + (o.a || 'middle') + '" dominant-baseline="middle">' + esc(str) + '</text>';
  return s;
};

/* chip label: a rounded pill with a halo, used for annotations */
Iso.prototype.pill = function (sx, sy, str, o) {
  o = o || {};
  var w = (o.w || (String(str).length * 7.2 + 20));
  var h = o.h || 24;
  return '<g><rect class="iso-pill ' + (o.c || '') + '" x="' + n(sx - w / 2) + '" y="' + n(sy - h / 2) + '" width="' + n(w) + '" height="' + h + '" rx="' + (h / 2) + '"/>' +
    '<text class="iso-pill-t" x="' + n(sx) + '" y="' + n(sy) + '" font-size="' + (o.s || 12) + '" text-anchor="middle" dominant-baseline="middle">' + esc(str) + '</text></g>';
};

/* straight arrow between two projected points */
Iso.prototype.arrow = function (a, b, k, o) {
  o = o || {};
  var p1 = this.p(a[0], a[1], a[2]), p2 = this.p(b[0], b[1], b[2]);
  var dash = o.dash ? ' stroke-dasharray="6 5"' : '';
  return '<path class="iso-arrow ' + (k || 'amber') + '" d="M' + n(p1[0]) + ' ' + n(p1[1]) + 'L' + n(p2[0]) + ' ' + n(p2[1]) +
    '" marker-end="url(#ah-' + this.uid + '-' + (k || 'amber') + ')"' + dash + '/>';
};

/* screen-space arrow, for flows that are not on the floor plane */
Iso.prototype.sarrow = function (x1, y1, x2, y2, k, dash) {
  return '<path class="iso-arrow ' + (k || 'amber') + '" d="M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2) + '"' +
    (dash ? ' stroke-dasharray="6 5"' : '') + ' marker-end="url(#ah-' + this.uid + '-' + (k || 'amber') + ')"/>';
};

Iso.prototype.svg = function (w, h, body, aria) {
  var uid = this.uid;
  var defs = '<defs><filter id="soft-' + uid + '" x="-30%" y="-30%" width="160%" height="160%">' +
    '<feGaussianBlur stdDeviation="9"/></filter>' +
    ['wood', 'metal', 'graphite', 'amber', 'blue', 'green', 'red', 'violet', 'teal', 'paper', 'pcb', 'gold'].map(function (k) {
      return '<marker id="ah-' + uid + '-' + k + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path class="iso-ah ' + k + '" d="M0 0 L10 5 L0 10 Z"/></marker>';
    }).join('') + '</defs>';
  return '<svg class="fig-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(aria || '') + '">' + defs + body + '</svg>';
};

window.KS = window.KS || {};
window.KS.Iso = Iso;
window.KS.isoEsc = esc;
})();
