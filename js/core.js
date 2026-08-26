/* core.js - storage, spaced repetition, sound, and the small helpers every drill uses.
   No build step, no dependencies: this file is loaded with a plain <script> tag.      */
window.GG = window.GG || {};
(function (GG) {
  'use strict';

  /* ---------- tiny DOM helpers ------------------------------------------ */
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = txt;
    return n;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
           '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b) - new Date(a)) / 86400000);
  }

  /* Typed answers are compared leniently: case, spacing and the ae/oe/ue/ss
     transliterations all pass, because a keyboard without umlauts should not
     cost you a card. Everything else must match. */
  function normalize(s) {
    return String(s).toLowerCase().trim()
      .replace(/\s+/g, ' ')
      .replace(/[.,!?;:]/g, '')
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  function answerMatches(given, expected) {
    return normalize(given) === normalize(expected);
  }

  /* ---------- persistent state ------------------------------------------ */
  var KEY = { prog: 'gg.progress.v1', stats: 'gg.stats.v1', set: 'gg.settings.v1' };

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var Store = {
    settings: load(KEY.set, { levels: ['A1'], sound: true, goal: 30, speak: true }),
    progress: load(KEY.prog, {}),           /* SRS state, keyed by card id     */
    stats: load(KEY.stats, { xp: 0, streak: 0, last: null, days: {}, best: {} }),

    saveAll: function () {
      save(KEY.set, this.settings);
      save(KEY.prog, this.progress);
      save(KEY.stats, this.stats);
    },
    setSetting: function (k, v) { this.settings[k] = v; save(KEY.set, this.settings); },

    /* Every answer anywhere in the app funnels through here. */
    record: function (correct) {
      var t = today(), s = this.stats;
      if (s.last !== t) {
        var gap = s.last ? daysBetween(s.last, t) : 999;
        s.streak = gap === 1 ? s.streak + 1 : 1;
        s.last = t;
      }
      if (!s.days[t]) s.days[t] = { n: 0, ok: 0 };
      s.days[t].n++;
      if (correct) { s.days[t].ok++; s.xp += 10; } else { s.xp += 2; }
      save(KEY.stats, s);
    },
    setBest: function (mode, score) {
      if (!this.stats.best[mode] || score > this.stats.best[mode]) {
        this.stats.best[mode] = score;
        save(KEY.stats, this.stats);
        return true;
      }
      return false;
    },
    todayCount: function () { return (this.stats.days[today()] || {}).n || 0; },
    todayAccuracy: function () {
      var d = this.stats.days[today()];
      return d && d.n ? Math.round(100 * d.ok / d.n) : null;
    },
    reset: function () {
      this.progress = {}; this.stats = { xp: 0, streak: 0, last: null, days: {}, best: {} };
      this.saveAll();
    }
  };

  /* ---------- spaced repetition (SM-2, simplified) -----------------------
     Grades: 0 again | 1 hard | 2 good | 3 easy.
     An interval of 0 means "still learning" - the card comes back this session. */
  var SRS = {
    get: function (id) {
      return Store.progress[id] || { ease: 2.5, ivl: 0, due: today(), reps: 0, lapses: 0 };
    },
    isDue: function (id) {
      var c = Store.progress[id];
      return !c || c.due <= today();
    },
    grade: function (id, g) {
      var c = this.get(id);
      c.reps++;
      if (g === 0) {
        c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); c.ivl = 0;
      } else if (g === 1) {
        c.ease = Math.max(1.3, c.ease - 0.15);
        c.ivl = c.ivl === 0 ? 1 : Math.max(1, Math.round(c.ivl * 1.2));
      } else if (g === 2) {
        c.ivl = c.ivl === 0 ? 1 : Math.round(c.ivl * c.ease);
      } else {
        c.ease = Math.min(2.8, c.ease + 0.15);
        c.ivl = c.ivl === 0 ? 3 : Math.round(c.ivl * c.ease * 1.3);
      }
      var d = new Date();
      d.setDate(d.getDate() + c.ivl);
      c.due = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
              '-' + String(d.getDate()).padStart(2, '0');
      Store.progress[id] = c;
      save(KEY.prog, Store.progress);
      return c;
    },
    /* For the quick-fire drills: remember misses so wrong items come back sooner. */
    miss: function (id) {
      var c = this.get(id);
      c.lapses = (c.lapses || 0) + 1; c.ivl = 0; c.due = today();
      Store.progress[id] = c;
      save(KEY.prog, Store.progress);
    },
    hit: function (id) {
      var c = this.get(id);
      c.reps = (c.reps || 0) + 1;
      if (c.lapses > 0) c.lapses--;
      Store.progress[id] = c;
      save(KEY.prog, Store.progress);
    },
    /* Weight: unseen items first, then items you keep missing. */
    weight: function (id) {
      var c = Store.progress[id];
      if (!c) return 3;
      return 1 + Math.min(6, (c.lapses || 0) * 2);
    },
    weightedPick: function (items, idOf, avoid) {
      var pool = [], i, k, w;
      for (i = 0; i < items.length; i++) {
        if (avoid && idOf(items[i]) === avoid) continue;
        w = this.weight(idOf(items[i]));
        for (k = 0; k < w; k++) pool.push(items[i]);
      }
      return pool.length ? pick(pool) : items[0];
    },
    dueCount: function (ids) {
      var n = 0;
      for (var i = 0; i < ids.length; i++) if (this.isDue(ids[i])) n++;
      return n;
    }
  };

  /* ---------- sound: three short tones, generated, no asset files -------- */
  var actx = null;
  function tone(freq, dur, type, gainv) {
    if (!Store.settings.sound) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(gainv || 0.05, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + dur);
    } catch (e) {}
  }
  var Sound = {
    right: function () { tone(660, 0.09); setTimeout(function () { tone(990, 0.11); }, 70); },
    wrong: function () { tone(180, 0.2, 'square', 0.035); },
    tick:  function () { tone(440, 0.04, 'triangle', 0.03); },
    level: function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.14); }, i * 80);
      });
    }
  };

  /* ---------- text to speech: free German listening practice ------------- */
  var Speech = {
    voice: null,
    ready: function () { return 'speechSynthesis' in window; },
    pickVoice: function () {
      if (!this.ready()) return null;
      var vs = window.speechSynthesis.getVoices();
      this.voice = vs.filter(function (v) { return /^de/i.test(v.lang); })[0] || null;
      return this.voice;
    },
    say: function (text, rate) {
      if (!this.ready() || !Store.settings.speak) return;
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'de-DE';
        u.rate = rate || 0.95;
        if (!this.voice) this.pickVoice();
        if (this.voice) u.voice = this.voice;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  };
  if (Speech.ready()) {
    window.speechSynthesis.onvoiceschanged = function () { Speech.pickVoice(); };
    Speech.pickVoice();
  }

  /* ---------- level filtering ------------------------------------------- */
  function activeLevels() {
    var l = Store.settings.levels;
    return (l && l.length) ? l : ['A1'];
  }
  function byLevel(list) {
    var lv = activeLevels();
    var out = list.filter(function (x) { return lv.indexOf(x.l) !== -1; });
    return out.length ? out : list;
  }

  GG.el = el; GG.clear = clear; GG.shuffle = shuffle; GG.pick = pick;
  GG.today = today; GG.normalize = normalize; GG.answerMatches = answerMatches;
  GG.Store = Store; GG.SRS = SRS; GG.Sound = Sound; GG.Speech = Speech;
  GG.activeLevels = activeLevels; GG.byLevel = byLevel;
})(window.GG);
