/* herofx.js - the snow, leaves, petals, light motes or rain in the home page hero.
   One canvas behind the text. Particles give way to the mouse or a finger, a tap makes a
   small gust, and then they drift back into their natural fall. It only runs while the
   hero is on screen: GG.HeroFx.stop() is called when the home page is left. */
(function (GG) {
  'use strict';
  var EDGE = 26;          /* how far outside the hero a particle turns round, px */
  var REACH = 120, GUST = 280, MAX_SPEED = 460;

  /* Two colour sets per look, so particles stand out on the light and the dark hero. */
  var TONES = {
    winter: { dark: { core: '#ffffff', glow: '190,222,255', edge: '' }, light: { core: '#ffffff', glow: '66,84,190', rim: 0.26, edge: 'rgba(66,84,190,0.4)' } },
    summer: { dark: { core: '#fff3c4', glow: '255,207,77', edge: '' }, light: { core: '#ffc21a', glow: '226,120,0', edge: '' } },
    autumn: { dark: { fill: ['#e58b3a', '#d8643a', '#f2b84b'], edge: 'rgba(60,24,10,0.45)' }, light: { fill: ['#c8641c', '#a9432a', '#c98a12'], edge: 'rgba(92,36,10,0.5)' } },
    spring: { dark: { fill: ['#f7b3cc', '#fbd3e1', '#ef94b8'], edge: 'rgba(120,30,70,0.35)' }, light: { fill: ['#ec7fa8', '#f6a6c3', '#dd5f90'], edge: 'rgba(150,40,90,0.4)' } },
    rain: { dark: { line: '178,204,232' }, light: { line: '62,98,140' } }
  };

  function count(kind, width) {
    var phone = width < 620;
    return kind === 'rain' ? (phone ? 25 : 45) : phone ? 22 : 40;
  }

  function make(kind, i, n, w, h, rnd) {
    var z = 0.5 + rnd() * 0.5;   /* nearer ones are bigger and faster */
    return {
      x: ((i + rnd()) / n) * w, y: rnd() * h, vx: 0, vy: 0, z: z, a: rnd() * 6.283, rot: rnd() * 6.283,
      spin: (rnd() - 0.5) * 1.6, tone: i % 3, star: kind === 'winter' && i % 5 === 0,
      size: z * (kind === 'autumn' ? 11 : kind === 'spring' ? 9 : kind === 'summer' ? 4.2 : 4)
    };
  }

  /* The undisturbed movement, px per second. */
  function natural(kind, p, t) {
    var sway = Math.sin(t * 0.8 + p.a);
    if (kind === 'rain') return { x: -70 * p.z, y: 430 * p.z };
    if (kind === 'summer') return { x: sway * 12, y: -22 * p.z };
    if (kind === 'spring') return { x: 30 * p.z + sway * 12, y: 34 * p.z };
    if (kind === 'autumn') return { x: 10 + sway * 30, y: 40 * p.z + sway * 6 };
    return { x: 6 + sway * 12, y: 34 * p.z };
  }

  function limit(p) {
    var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    if (v > MAX_SPEED) { p.vx *= MAX_SPEED / v; p.vy *= MAX_SPEED / v; }
  }

  /* Moves one particle. dt: seconds; hand: { x, y, vx, vy, on } with on from 0 to 1. */
  function step(kind, p, dt, t, hand, w, h) {
    if (hand.on > 0.01) {
      var dx = p.x - hand.x, dy = p.y - hand.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < REACH) {
        var f = (1 - d / REACH) * hand.on, nx = d ? dx / d : 1, ny = d ? dy / d : 0;
        var speed = Math.min(1, Math.sqrt(hand.vx * hand.vx + hand.vy * hand.vy) / 700);
        var side = hand.vx * dy - hand.vy * dx >= 0 ? 1 : -1;   /* swirl along the way the hand moves */
        var push = 760 * f, swirl = 620 * f * speed * side;
        if (kind === 'rain') {
          /* Rain is fast: it parts to the sides, as over an umbrella, and is not held up. */
          p.vx += ((dx >= 0 ? 1 : -1) * 4200 * f + hand.vx * f) * dt;
        } else {
          p.vx += (nx * push - ny * swirl + hand.vx * f * 0.9) * dt;
          p.vy += (ny * push + nx * swirl + hand.vy * f * 0.9) * dt;
        }
        limit(p);
      }
    }
    var ease = Math.exp(-1.9 * dt);
    p.vx *= ease; p.vy *= ease;
    var n = natural(kind, p, t);
    p.x += (n.x + p.vx) * dt;
    p.y += (n.y + p.vy) * dt;
    p.rot += (p.spin + p.vx * 0.012) * dt;
    if (p.x < -EDGE) p.x = w + EDGE; else if (p.x > w + EDGE) p.x = -EDGE;
    if (kind === 'summer') {
      if (p.y < -EDGE) p.y = h + EDGE; else if (p.y > h + EDGE) p.y = h + EDGE;
    } else if (p.y > h + EDGE) p.y = -EDGE;
    else if (p.y < -EDGE) p.y = -EDGE;
    return p;
  }

  /* A tap: everything near it is pushed outward. */
  function gust(list, x, y) {
    list.forEach(function (p) {
      var dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d >= GUST) return;
      var f = 380 * (1 - d / GUST), nx = d ? dx / d : 0, ny = d ? dy / d : -1;
      p.vx += nx * f - ny * f * 0.25;
      p.vy += ny * f + nx * f * 0.25;
      limit(p);
    });
  }

  /* ---------- drawing ----------------------------------------------------- */
  /* A glowing dot, drawn once and then copied. */
  function dot(tone) {
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = 64;
    var fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, tone.core);
    fade.addColorStop(0.38, tone.core);
    fade.addColorStop(0.54, 'rgba(' + tone.glow + ',' + (tone.rim || 0.45) + ')');
    fade.addColorStop(1, 'rgba(' + tone.glow + ',0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  function star(g, r) {
    g.beginPath();
    for (var i = 0; i < 6; i++) {
      var c = Math.cos(i * Math.PI / 3), s = Math.sin(i * Math.PI / 3);
      g.moveTo(0, 0); g.lineTo(c * r, s * r);
      [1, -1].forEach(function (k) {   /* two small side branches */
        var b = i * Math.PI / 3 + k * 0.9;
        g.moveTo(c * r * 0.55, s * r * 0.55);
        g.lineTo(c * r * 0.55 + Math.cos(b) * r * 0.32, s * r * 0.55 + Math.sin(b) * r * 0.32);
      });
    }
  }

  function leaf(g, r) {
    g.beginPath();
    g.moveTo(-r, 0);
    g.quadraticCurveTo(-r * 0.2, -r * 0.85, r, 0);
    g.quadraticCurveTo(-r * 0.2, r * 0.85, -r, 0);
  }

  function petal(g, r) {
    g.beginPath();
    g.moveTo(-r, 0);
    g.bezierCurveTo(-r * 0.4, -r * 0.9, r * 0.8, -r * 0.8, r, -r * 0.2);
    g.lineTo(r * 0.72, 0);          /* the notch of a cherry petal */
    g.lineTo(r, r * 0.2);
    g.bezierCurveTo(r * 0.8, r * 0.8, -r * 0.4, r * 0.9, -r, 0);
  }

  function paint(g, kind, p, t, tone, sprite) {
    if (kind === 'rain') {
      var vx = -70 * p.z + p.vx, vy = 430 * p.z + p.vy, v = Math.sqrt(vx * vx + vy * vy) || 1, len = 9 + 9 * p.z;
      g.strokeStyle = 'rgba(' + tone.line + ',' + (0.35 + 0.35 * p.z) + ')';
      g.lineWidth = 0.8 + p.z * 0.8;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - vx / v * len, p.y - vy / v * len); g.stroke();
      return;
    }
    if (sprite && !p.star) {
      var r = p.size * 2.3;
      g.globalAlpha = kind === 'summer' ? 0.55 + 0.4 * Math.sin(t * 1.4 + p.a) : 0.65 + 0.35 * p.z;
      g.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
      g.globalAlpha = 1;
      return;
    }
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    if (p.star) {
      star(g, p.size * 2);
      if (tone.edge) { g.strokeStyle = tone.edge; g.lineWidth = 3; g.stroke(); }
      g.strokeStyle = tone.core; g.lineWidth = 1.3; g.stroke();
    } else {
      g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(t * 0.9 + p.a)));   /* turning in the air */
      (kind === 'autumn' ? leaf : petal)(g, p.size);
      g.fillStyle = tone.fill[p.tone]; g.fill();
      g.strokeStyle = tone.edge; g.lineWidth = 0.8;
      if (kind === 'autumn') { g.moveTo(-p.size * 1.35, 0); g.lineTo(p.size * 0.7, 0); }
      g.stroke();
    }
    g.restore();
  }

  /* ---------- one running hero --------------------------------------------- */
  var leanX = 0, leanY = 0;   /* how far the skyline leans; kept for the same reason as `last` */
  var active = null, last = null;   /* last: where the particles were, so a redraw of the page does not jump */

  function stop() {
    if (!active) return;
    var a = active;
    active = null;
    cancelAnimationFrame(a.frame);
    a.off.forEach(function (f) { f(); });
  }

  /* hero: the banner; kind: winter, spring, summer, autumn or rain. */
  function start(hero, kind) {
    stop();
    var canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.className = 'fx';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);

    var still = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var me = { frame: 0, frames: 0, off: [] }, w = 0, h = 0, list = [], ripples = [], seen = false;
    var before = 0, t = last && last.kind === kind ? last.t : 0, theme = '', sprite = null, tone = null;
    var hand = { x: 0, y: 0, vx: 0, vy: 0, on: 0, want: 0, at: 0 };
    var skyline = hero.querySelector('.skyline');
    active = me;
    me.off.push(function () { canvas.remove(); });

    function dress() {
      theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      tone = TONES[kind][theme];
      sprite = tone.core ? dot(tone) : null;
    }

    function size() {
      var nw = hero.clientWidth, nh = hero.clientHeight;
      if (!nw || !nh || nw === w && nh === h) return;
      var ratio = Math.min(2, window.devicePixelRatio || 1), n = count(kind, nw);
      canvas.width = Math.round(nw * ratio);
      canvas.height = Math.round(nh * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      var from = list.length ? { list: list, w: w, h: h } : last && last.kind === kind ? last : null;
      if (from && from.list.length === n) {
        list = from.list;
        list.forEach(function (p) { p.x *= nw / from.w; p.y *= nh / from.h; });
      } else {
        list = [];
        for (var i = 0; i < n; i++) list.push(make(kind, i, n, nw, nh, Math.random));
      }
      w = nw; h = nh;
      last = { kind: kind, list: list, w: w, h: h, t: t };
      draw();
    }

    function draw() {
      g.clearRect(0, 0, w, h);
      list.forEach(function (p) { paint(g, kind, p, t, tone, sprite); });
      ripples.forEach(function (r) {
        var k = r.age / 0.7;
        g.strokeStyle = 'rgba(' + tone.line + ',' + 0.7 * (1 - k) + ')';
        g.lineWidth = 1.2;
        g.beginPath(); g.ellipse(r.x, r.y, 3 + r.size * k, (3 + r.size * k) * 0.45, 0, 0, 6.283); g.stroke();
      });
    }

    function tick(now) {
      if (active !== me) return;
      if (!canvas.isConnected) return stop();
      if (!w) size();   /* the first frame can come before the ResizeObserver */
      if (!w) { me.frame = requestAnimationFrame(tick); return; }
      /* After a pause, carry on from here instead of jumping ahead. */
      var dt = before ? Math.min(0.05, (now - before) / 1000) : 0;
      before = now;
      t += dt;
      last.t = t;
      me.frames++;
      hand.on += (hand.want - hand.on) * Math.min(1, dt * 7);
      var slow = Math.exp(-6 * dt);
      hand.vx *= slow; hand.vy *= slow;
      list.forEach(function (p) { step(kind, p, dt, t, hand, w, h); });
      ripples = ripples.filter(function (r) { r.age += dt; return r.age < 0.7; });
      draw();
      if (skyline) follow(dt);
      me.frame = requestAnimationFrame(tick);
    }

    /* The skyline glides after the hand, and back to the middle when it is gone. */
    function follow(dt) {
      var k = Math.min(1, dt * 3.5);
      var dx = (hand.want ? hand.x / w * 2 - 1 : 0) - leanX, dy = (hand.want ? hand.y / h * 2 - 1 : 0) - leanY;
      if (Math.abs(dx) + Math.abs(dy) < 0.004) return;
      leanX += dx * k; leanY += dy * k;
      GG.Skyline.lean(skyline, leanX, leanY);
    }

    function run(on) {
      cancelAnimationFrame(me.frame);
      before = 0;
      if (on && !still && active === me) me.frame = requestAnimationFrame(tick);
    }

    function watch(target, type, fn) {
      target.addEventListener(type, fn, { passive: true });
      me.off.push(function () { target.removeEventListener(type, fn); });
    }

    function splash(x, y, big) {
      if (kind === 'rain' && ripples.length < 14) ripples.push({ x: x, y: y, age: 0, size: big });
    }

    function move(e) {
      var box = hero.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, now = performance.now();
      var gap = (now - hand.at) / 1000;
      if (hand.want && gap > 0 && gap < 0.2) {
        var clamp = function (v) { return Math.max(-900, Math.min(900, v)); };
        hand.vx += (clamp((x - hand.x) / gap) - hand.vx) * 0.4;
        hand.vy += (clamp((y - hand.y) / gap) - hand.vy) * 0.4;
      } else { hand.vx = hand.vy = 0; }
      hand.x = x; hand.y = y; hand.at = now; hand.want = 1;
      var tail = ripples[ripples.length - 1];
      if (!tail || Math.abs(tail.x - x) + Math.abs(tail.y - y) > 45) splash(x, y, 9);
    }
    function leave() { hand.want = 0; }
    function blow(e) {
      if (e.target.closest && e.target.closest('button, a, input')) return;
      var box = hero.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      gust(list, x, y);
      splash(x, y, 26); splash(x, y, 14);
    }

    dress();
    var resize = new ResizeObserver(size);
    resize.observe(hero);
    me.off.push(function () { resize.disconnect(); });
    var themes = new MutationObserver(function () { dress(); if (w) draw(); });
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    me.off.push(function () { themes.disconnect(); });
    size();   /* at once if the hero is already on the page */
    if (still) return;   /* reduced motion: a still picture, no listeners */
    if (skyline) GG.Skyline.lean(skyline, leanX, leanY);

    var view = new IntersectionObserver(function (entries) {
      var now = entries[entries.length - 1].isIntersecting;
      if (now !== seen) { seen = now; run(seen); }
    });
    view.observe(hero);
    me.off.push(function () { view.disconnect(); });

    var touch = false;
    watch(hero, 'pointerdown', function (e) { touch = e.pointerType === 'touch'; move(e); if (!touch) blow(e); });
    watch(hero, 'pointermove', function (e) { if (e.pointerType !== 'touch') move(e); });
    watch(hero, 'pointerleave', leave);
    /* Touch events go on while the page scrolls; pointer events stop. */
    watch(hero, 'touchmove', function (e) { if (e.touches[0]) move(e.touches[0]); });
    watch(hero, 'touchend', leave);
    watch(hero, 'touchcancel', leave);
    /* A finger only makes a gust when it taps, not when it scrolls. */
    watch(hero, 'click', function (e) { if (touch) blow(e); });
  }

  GG.HeroFx = {
    start: start, stop: stop, count: count, make: make, step: step, gust: gust,
    /* Frames drawn so far, or null when nothing runs. */
    frames: function () { return active ? active.frames : null; }
  };
})(window.GG);
