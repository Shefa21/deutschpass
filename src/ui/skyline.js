/* skyline.js - the German skyline at the foot of the hero: three layers of plain SVG, drawn from
   a few lines of code. Behind: the Berlin TV tower and the Frauenkirche. Between: Cologne
   Cathedral and the Holstentor. In front: the Brandenburg Gate, timbered houses and trees.
   The layers slide a little against the mouse or finger; herofx.js moves them. */
(function (GG) {
  'use strict';
  var W = 1400, H = 300;   /* the ground is at y = H */
  var DEPTH = [5, 12, 22];   /* how far each layer slides, px */

  function n(v) { return Math.round(v * 10) / 10; }
  function box(x, y, w, h) { return 'M' + n(x) + ' ' + n(y) + 'h' + n(w) + 'v' + n(h) + 'h' + n(-w) + 'z'; }
  function poly() {
    var a = arguments, d = 'M' + n(a[0]) + ' ' + n(a[1]);
    for (var i = 2; i < a.length; i += 2) d += 'L' + n(a[i]) + ' ' + n(a[i + 1]);
    return d + 'z';
  }
  function disc(x, y, r) { return 'M' + n(x - r) + ' ' + n(y) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }

  /* ---------- the buildings: x is the middle ------------------------------ */
  function tower(x) {   /* Berliner Fernsehturm */
    return poly(x - 9, H, x - 4, 112, x + 4, 112, x + 9, H) + disc(x, 100, 15) + box(x - 5, 78, 10, 8) +
      poly(x - 3.5, 80, x - 2, 48, x + 2, 48, x + 3.5, 80) + poly(x - 1.6, 50, x - 0.6, 8, x + 0.6, 8, x + 1.6, 50) + box(x - 11, H - 16, 22, 16);
  }
  function frauenkirche(x) {   /* Munich: two towers with round caps */
    var d = box(x - 26, 222, 74, 78) + poly(x - 26, 224, x + 11, 196, x + 48, 224);
    [x - 40, x - 14].forEach(function (t) {
      d += box(t - 9, 162, 18, 138) + 'M' + (t - 10) + ' 162c-3-13 5-19 10-22c5 3 13 9 10 22z' + poly(t - 1, 142, t, 128, t + 1, 142);
    });
    return d;
  }
  function cathedral(x) {   /* Kölner Dom, from the west with the nave behind it */
    var d = box(x + 26, 208, 112, 92) + poly(x + 26, 210, x + 38, 176, x + 126, 176, x + 138, 210) +
      poly(x + 92, 178, x + 96, 128, x + 100, 178);
    for (var b = 0; b < 6; b++) d += poly(x + 42 + b * 17, 210, x + 45 + b * 17, 190, x + 48 + b * 17, 210);
    [x - 19, x + 19].forEach(function (t) {
      d += box(t - 15, 158, 30, 142) + poly(t - 12, 160, t - 1, 44, t + 1, 44, t + 12, 160) + box(t - 3, 52, 6, 2.4);
      [-15, -5, 5, 15].forEach(function (s) { d += poly(t + s - 3, 162, t + s, 132 + Math.abs(s) * 0.6, t + s + 3, 162); });
      [-16, 16].forEach(function (s) { d += poly(t + s - 3, 214, t + s, 188, t + s + 3, 214) + box(t + s - 3, 212, 6, 88); });
    });
    return d + poly(x - 11, 204, x, 172, x + 11, 204) + box(x - 6, 200, 12, 100);
  }
  function holstentor(x) {   /* Lübeck */
    var d = box(x - 22, 226, 44, 74) + poly(x - 22, 228, x - 22, 218, x - 14, 218, x - 14, 208, x - 6, 208, x - 6, 200, x + 6, 200, x + 6, 208, x + 14, 208, x + 14, 218, x + 22, 218, x + 22, 228);
    [x - 40, x + 40].forEach(function (t) { d += box(t - 22, 224, 44, 76) + poly(t - 25, 226, t, 162, t + 25, 226) + box(t - 0.8, 152, 1.6, 14); });
    return d;
  }
  function gate(x) {   /* Brandenburger Tor */
    var d = box(x - 100, 293, 200, 7) + box(x - 94, 288, 188, 6), i;
    /* six columns: five ways through, the middle one wider */
    [-86, -53, -20, 20, 53, 86].forEach(function (c) {
      d += poly(x + c - 6, 289, x + c - 5, 217, x + c + 5, 217, x + c + 6, 289) + box(x + c - 7.5, 212, 15, 6);
    });
    d += box(x - 96, 200, 192, 13) + box(x - 100, 195, 200, 6) + box(x - 78, 176, 156, 20) + box(x - 82, 172, 164, 5) + box(x - 30, 162, 60, 11);
    /* the little halls at both sides */
    [-1, 1].forEach(function (s) {
      var c = x + s * 128;
      d += box(c - 27, 240, 54, 7) + poly(c - 28, 241, c, 227, c + 28, 241) + box(c - 27, 293, 54, 7);
      for (i = 0; i < 4; i++) d += box(c - 24 + i * 14.5, 246, 5, 48);
    });
    /* the quadriga: four horses, the chariot, Victoria with her staff */
    for (i = 0; i < 4; i++) {
      var hx = x - 24 + i * 9;
      d += 'M' + n(hx) + ' 162l1-9c-3-1-5-3-4-5l5-4c4 1 5 4 5 7l6 1l1 10h-2l-1-6h-6l-1 6z';
    }
    return d + box(x + 13, 150, 13, 12) + poly(x + 15, 152, x + 18, 136, x + 22, 136, x + 25, 152) + disc(x + 20, 133, 2.8) +
      poly(x + 17, 146, x + 8, 137, x + 16, 139) + box(x + 26, 124, 1.4, 38) + disc(x + 26.7, 124, 3);
  }
  function tree(x, h) { return poly(x - h * 0.24, H - h * 0.12, x, H - h, x + h * 0.24, H - h * 0.12) + box(x - 1.6, H - h * 0.14, 3.2, h * 0.14); }
  function linden(x, r) { return disc(x, H - r * 1.7, r) + disc(x - r * 0.75, H - r * 1.25, r * 0.7) + disc(x + r * 0.75, H - r * 1.25, r * 0.7) + box(x - 2, H - r, 4, r); }

  /* A timbered house: the walls, and its beams and windows as separate lines. */
  function house(x, w, h, out) {
    var top = H - h, eaves = top + w * 0.62, l = x - w / 2, r = x + w / 2, mid = (eaves + H) / 2;
    out.wall += poly(l, H, l, eaves, l - 4, eaves, x, top, r + 4, eaves, r, eaves, r, H);
    out.beam += 'M' + n(l) + ' ' + n(eaves) + 'H' + n(r) + 'M' + n(l) + ' ' + n(mid) + 'H' + n(r) + 'M' + n(x) + ' ' + n(top + 8) + 'V' + n(eaves) +
      'M' + n(x - w * 0.24) + ' ' + n(eaves) + 'L' + n(x) + ' ' + n(top + w * 0.3) + 'L' + n(x + w * 0.24) + ' ' + n(eaves) +
      'M' + n(l) + ' ' + n(mid) + 'L' + n(l + w * 0.22) + ' ' + n(eaves) + 'M' + n(r) + ' ' + n(mid) + 'L' + n(r - w * 0.22) + ' ' + n(eaves) +
      'M' + n(l + w * 0.28) + ' ' + n(eaves) + 'V' + H + 'M' + n(r - w * 0.28) + ' ' + n(eaves) + 'V' + H;
    [[-0.08, eaves + 6], [-0.17, top + w * 0.42], [0.31, eaves + 6]].forEach(function (p) { out.lit += box(x + w * p[0], p[1], w * 0.13, 8); });
  }

  /* ---------- the three layers -------------------------------------------- */
  /* A building drawn at x = 0, put at x in a size of its own. */
  function put(d, x, size) { return { d: d, at: 'translate(' + n(x) + ' ' + n(H - H * size) + ') scale(' + size + ')' }; }

  function layers() {
    var hills = 'M-60 300V268C60 246 150 256 260 262S470 238 600 254s210 12 330-2s230-18 330 0s160 6 200-2V300z';
    var town = '';
    [[606, 30, 58], [640, 24, 74], [836, 26, 62], [866, 30, 46], [948, 32, 70], [984, 26, 50]].forEach(function (b) { town += box(b[0], H - b[2], b[1], b[2]); });
    var back = { walls: [put(hills, 0, 1), put(town, 0, 1), put(tower(0), 914, 1), put(frauenkirche(0), 1086, 0.6)] };

    var woods = '';
    [[424, 50], [446, 38], [1180, 44], [1206, 54], [1010, 36]].forEach(function (t) { woods += tree(t[0], t[1]); });
    var middle = { walls: [put(cathedral(0), 526, 0.72), put(holstentor(0), 356, 0.7), put(woods, 0, 1)] };

    var green = linden(938, 13) + linden(972, 17) + tree(300, 44) + tree(20, 60) + tree(1238, 46) + tree(1262, 62);
    var out = { wall: '', beam: '', lit: '' };
    [[70, 54, 94], [128, 50, 80], [186, 58, 100], [248, 50, 84], [1310, 56, 96], [1370, 52, 82]].forEach(function (h) { house(h[0], h[1], h[2], out); });
    return [back, middle, { walls: [put(gate(0), 752, 1), put(green + out.wall, 0, 1)], beam: out.beam, lit: out.lit }];
  }

  var markup;
  /* A decoration: no clicks, nothing for screen readers. */
  function build() {
    if (!markup) {
      markup = layers().map(function (l, i) {
        return '<svg class="sk sk-' + (i + 1) + '" viewBox="0 0 ' + W + ' ' + H + '" focusable="false">' + l.walls.map(function (b) {
          return '<path class="sk-wall" transform="' + b.at + '" d="' + b.d + '"/>';
        }).join('') + (l.beam ? '<path class="sk-beam" d="' + l.beam + '"/><path class="sk-lit" d="' + l.lit + '"/>' : '') + '</svg>';
      }).join('');
    }
    var d = GG.el('div', 'skyline');
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = markup;
    return d;
  }

  /* Where a layer goes when the hand is at x, y (-1 to 1 from the middle): away from it. */
  function shift(i, x, y) { return [n(-x * DEPTH[i]), n(-y * DEPTH[i] * 0.3)]; }
  function lean(d, x, y) {
    for (var i = 0; i < d.children.length; i++) {
      var s = shift(i, x, y);
      d.children[i].style.transform = 'translate3d(' + s[0] + 'px,' + s[1] + 'px,0)';
    }
  }

  GG.Skyline = { build: build, shift: shift, lean: lean, layers: layers };
})(window.GG);
