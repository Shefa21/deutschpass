/* core.js - storage, spaced repetition, sound, and the small helpers every drill uses.
   No build step, no dependencies: this file is loaded with a plain <script> tag.

   A note on the stats shape. Everything that gets synced is *monotonic*: counts
   only rise, schedules only move forward. Daily answers are bucketed per device
   (days[date][deviceId]), so two devices used offline on the same day add up
   instead of overwriting each other. XP and the streak are never stored - they
   are derived from those buckets. That is what lets sync merge two devices in
   any order, any number of times, without ever losing or double-counting.      */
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
  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
           '-' + String(d.getDate()).padStart(2, '0');
  }
  function today() { return ymd(new Date()); }
  function shiftDay(dateStr, delta) {
    var p = dateStr.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + delta);
    return ymd(d);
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
  var KEY = {
    prog: 'gg.progress.v1',
    stats: 'gg.stats.v2',
    statsV1: 'gg.stats.v1',
    set: 'gg.settings.v1',
    device: 'gg.device',
    skill: 'gg.skill.v1'
  };

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* A stable per-browser id, so each device gets its own daily bucket. */
  function deviceId() {
    var id = null;
    try { id = localStorage.getItem(KEY.device); } catch (e) {}
    if (!id) {
      id = 'd' + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem(KEY.device, id); } catch (e) {}
    }
    return id;
  }
  var DEV = deviceId();

  /* v1 kept one flat {n, ok} per day and stored xp/streak. Fold it into one
     bucket named "legacy" so old progress survives and still counts. */
  function migrate() {
    var v2 = load(KEY.stats, null);
    if (v2) return v2;
    var v1 = load(KEY.statsV1, null);
    var out = { days: {}, best: {} };
    if (v1) {
      out.best = v1.best || {};
      var d = v1.days || {};
      for (var date in d) {
        if (!d.hasOwnProperty(date)) continue;
        out.days[date] = { legacy: { n: d[date].n || 0, ok: d[date].ok || 0 } };
      }
    }
    save(KEY.stats, out);
    return out;
  }

  function dayTotals(buckets) {
    var n = 0, ok = 0;
    for (var k in buckets) {
      if (!buckets.hasOwnProperty(k)) continue;
      n += buckets[k].n || 0;
      ok += buckets[k].ok || 0;
    }
    return { n: n, ok: ok };
  }

  var Store = {
    settings: load(KEY.set, { levels: ['A1'], sound: true, goal: 30, speak: true }),
    progress: load(KEY.prog, {}),           /* SRS state, keyed by card id     */
    stats: migrate(),                       /* { days: {date:{dev:{n,ok}}}, best } */
    device: DEV,

    saveAll: function () {
      save(KEY.set, this.settings);
      save(KEY.prog, this.progress);
      save(KEY.stats, this.stats);
    },
    setSetting: function (k, v) { this.settings[k] = v; save(KEY.set, this.settings); },

    /* Per level and skill: how many answers, and the last 40 right/wrong.
       Feeds the skill path, and the study plan until there are exam results. */
    skill: function () { return load(KEY.skill, { n: {}, log: {} }); },
    note: function (level, skill, correct) {
      var all = this.skill();
      var n = all.n[level] || (all.n[level] = {});
      var log = all.log[level] || (all.log[level] = {});
      n[skill] = (n[skill] || 0) + 1;
      log[skill] = (log[skill] || []).concat(correct ? 1 : 0).slice(-40);
      save(KEY.skill, all);
    },

    /* Every answer anywhere in the app funnels through here.
       tag {level, skill} is given by the drills and Retry Mistakes. */
    record: function (correct, tag) {
      if (tag) this.note(tag.level, tag.skill, correct);
      var t = today(), s = this.stats;
      if (!s.days[t]) s.days[t] = {};
      if (!s.days[t][DEV]) s.days[t][DEV] = { n: 0, ok: 0 };
      s.days[t][DEV].n++;
      if (correct) s.days[t][DEV].ok++;
      save(KEY.stats, s);
      this.touch();
    },
    setBest: function (mode, score) {
      if (!this.stats.best[mode] || score > this.stats.best[mode]) {
        this.stats.best[mode] = score;
        save(KEY.stats, this.stats);
        this.touch();
        return true;
      }
      return false;
    },

    /* XP and streak are derived, never stored - see the note at the top. */
    xp: function () {
      var total = 0, d = this.stats.days;
      for (var date in d) {
        if (!d.hasOwnProperty(date)) continue;
        var t = dayTotals(d[date]);
        total += t.ok * 10 + (t.n - t.ok) * 2;
      }
      return total;
    },
    streak: function () {
      var d = this.stats.days, cur = today();
      if (!d[cur] || dayTotals(d[cur]).n === 0) {
        cur = shiftDay(cur, -1);
        if (!d[cur] || dayTotals(d[cur]).n === 0) return 0;
      }
      var n = 0;
      while (d[cur] && dayTotals(d[cur]).n > 0) { n++; cur = shiftDay(cur, -1); }
      return n;
    },
    todayCount: function () { return dayTotals(this.stats.days[today()] || {}).n; },
    todayAccuracy: function () {
      var t = dayTotals(this.stats.days[today()] || {});
      return t.n ? Math.round(100 * t.ok / t.n) : null;
    },

    reset: function () {
      this.progress = {};
      this.stats = { days: {}, best: {} };
      save(KEY.skill, { n: {}, log: {} });
      this.saveAll();
    },

    /* Sync hooks in here; without it this is a no-op and everything stays local. */
    touch: function () { if (GG.Sync && GG.Sync.markDirty) GG.Sync.markDirty(); }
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
    put: function (id, c) {
      Store.progress[id] = c;
      save(KEY.prog, Store.progress);
      Store.touch();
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
      c.due = ymd(d);
      this.put(id, c);
      return c;
    },
    /* For the quick-fire drills: remember misses so wrong items come back sooner. */
    miss: function (id) {
      var c = this.get(id);
      c.lapses = (c.lapses || 0) + 1; c.ivl = 0; c.due = today();
      this.put(id, c);
    },
    hit: function (id) {
      var c = this.get(id);
      c.reps = (c.reps || 0) + 1;
      if (c.lapses > 0) c.lapses--;
      this.put(id, c);
    },
    /* Known at the moment: the last answer was right, and no mistake is still open. */
    learned: function (id) {
      var c = Store.progress[id];
      return !!c && (c.ivl > 0 || (c.reps > 0 && !c.lapses));
    },
    /* A whole text: known once a pass through its questions had no mistake. */
    settle: function (id, ok) {
      var c = this.get(id);
      c.lapses = ok ? 0 : Math.max(1, c.lapses || 0);
      this.put(id, c);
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

  /* ---------- sound: synthesised with Web Audio, no asset files ---------- */
  var actx = null;
  /* One note with a soft attack. `to` slides the pitch over its length. */
  function tone(freq, dur, type, gainv, delay, to) {
    if (!Store.settings.sound) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator(), g = actx.createGain();
      var t = actx.currentTime + (delay || 0);
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gainv || 0.06, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  var Sound = {
    /* A bright two-note ding with a little shimmer on top. */
    right: function () {
      tone(784, 0.12, 'sine', 0.07);
      tone(1175, 0.22, 'sine', 0.07, 0.08);
      tone(2350, 0.12, 'sine', 0.015, 0.08);
    },
    /* A low, soft thud that falls in pitch: noticeable, not scolding. */
    wrong: function () { tone(190, 0.22, 'triangle', 0.09, 0, 90); },
    tick:  function () { tone(440, 0.04, 'triangle', 0.03); },
    click: function () { tone(520, 0.035, 'sine', 0.025, 0, 380); },
    /* Fanfare for finishing a round, the daily goal or a passed mock. */
    level: function () {
      [523, 659, 784].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.07, i * 0.09); });
      [1047, 1319, 1568].forEach(function (f) { tone(f, 0.45, 'sine', 0.035, 0.28); });
    }
  };

  /* ---------- text to speech: free German listening practice ------------- */
  var REGION = { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz' };
  /* Which browser voice speaks as whom, by the names the big systems use. */
  var FEMALE = /katja|hedda|anna|petra|vicki|marlene|amala|seraphina|ingrid|leni|helena|gisela|elke|klarissa|klara|louisa|maja|tanja|female|frau/i;
  var MALE = /conrad|stefan|markus|yannick|hans|killian|florian|jonas|jan\b|bernd|christoph|kasper|klaus|ralf|viktor|\bmale|\bmann/i;

  /* { voice, name, region, natural, gender } for a German voice. */
  function describe(v) {
    var code = (String(v.lang).replace('_', '-').split('-')[1] || 'DE').toUpperCase();
    var natural = /natural|neural|premium|enhanced|wavenet/i.test(v.name);
    var name = v.name.replace(/^(microsoft|google|apple)\s+/i, '').replace(/\s*[-–]\s*german.*$/i, '')
      .replace(/\s*\((natural|premium|enhanced)\)/i, '').replace(/\s*online\b/i, '').replace(/multilingual/i, '').trim();
    return {
      voice: v, id: v.voiceURI || v.name, region: REGION[code] || code, natural: natural,
      name: /^google/i.test(v.name) ? 'Google ' + name : name || v.name,
      gender: FEMALE.test(v.name) ? 'f' : MALE.test(v.name) ? 'm' : null,
      score: (natural ? 100 : 0) + (/google/i.test(v.name) ? 50 : 0) + (v.localService === false ? 20 : 0) +
        ({ DE: 3, AT: 2, CH: 1 }[code] || 0) - (/espeak|compact|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name) ? 60 : 0)
    };
  }

  var Speech = {
    voice: null,
    /* All German voices of this browser, the most natural ones first. */
    german: function () {
      if (!this.ready()) return [];
      return window.speechSynthesis.getVoices().filter(function (v) { return /^de/i.test(v.lang); })
        .map(describe).sort(function (a, b) { return b.score - a.score || (a.name < b.name ? -1 : 1); });
    },
    /* The voice chosen in Settings, if this browser has it. */
    chosen: function () {
      var id = Store.settings.voice;
      return (id && this.german().filter(function (v) { return v.id === id; })[0]) || null;
    },
    ready: function () { return 'speechSynthesis' in window; },
    pickVoice: function () {
      var best = this.chosen() || this.german()[0];
      this.voice = best ? best.voice : null;
      return this.voice;
    },
    /* o.auto: read on its own, so the "Vorlesen" setting applies. A button the
       user presses always tries. o.fail() runs if nothing could be spoken. */
    say: function (text, rate, o) {
      o = o || {};
      if (o.auto && !Store.settings.speak) return;
      var self = this, turn = ++this.turn;
      function failed() {
        if (turn !== self.turn) return;
        self.turn++;
        if (o.fail) o.fail();
        if (!o.auto) notice('No sound. This browser could not start a German voice. Check the volume, or add German ' +
          'under Windows Settings → Time & language → Language & region, then restart the browser.');
      }
      if (!this.ready()) return failed();
      var synth = window.speechSynthesis;
      function speak(useVoice) {
        if (turn !== self.turn) return;
        var u = new SpeechSynthesisUtterance(text), started = false;
        u.lang = 'de-DE';
        u.rate = rate || 0.95;
        if (useVoice && (self.voice || self.pickVoice())) { u.voice = self.voice; u.lang = self.voice.lang.replace('_', '-'); }
        u.onstart = function () { started = true; };
        u.onerror = function (e) {
          if (turn !== self.turn || e.error === 'interrupted' || e.error === 'canceled') return;
          /* An online voice can fail; try once with the browser's default. */
          if (useVoice && u.voice) speak(false); else failed();
        };
        self.current = u;      /* kept so the browser does not drop it */
        synth.resume();
        synth.speak(u);
        setTimeout(function () {
          if (turn !== self.turn || started || synth.speaking) return;
          synth.cancel();
          if (useVoice && u.voice) speak(false); else failed();
        }, 2500);
      }
      try {
        synth.cancel();
        /* Speaking straight after cancel() is silently ignored by some browsers. */
        setTimeout(function () { speak(true); }, 60);
      } catch (e) { failed(); }
    },
    turn: 0,
    stop: function () {
      this.turn++;
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  };

  /* A short message at the bottom of the screen. */
  function notice(text) {
    var old = document.querySelector('.notice');
    if (old) old.remove();
    var n = el('div', 'notice', text);
    n.setAttribute('role', 'alert');
    document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 8000);
  }
  if (Speech.ready()) {
    /* Browsers load their voices late, and online voices can come and go. */
    window.speechSynthesis.onvoiceschanged = function () {
      Speech.pickVoice();
      if (GG.voicesChanged) GG.voicesChanged();
    };
    Speech.pickVoice();
  }

  /* ---------- level filtering ------------------------------------------- */
  function activeLevels() {
    var l = Store.settings.levels;
    return (l && l.length) ? l : ['A1'];
  }
  /* C1 and C2 are exams without word lists or drills of their own: B2 is the base for them. */
  function drillLevel(level) { return level === 'C1' || level === 'C2' ? 'B2' : level; }
  function byLevel(list) {
    var lv = activeLevels();
    var out = list.filter(function (x) { return lv.indexOf(x.l) !== -1; });
    return out.length ? out : list;
  }
  /* Vocabulary never falls back to another level: an A1 learner only gets A1 words. */
  function levelWords() {
    var lv = activeLevels();
    return GG.data.vokabeln.filter(function (v) { return lv.indexOf(v.l) !== -1; });
  }

  GG.el = el; GG.clear = clear; GG.shuffle = shuffle; GG.pick = pick;
  GG.today = today; GG.ymd = ymd; GG.shiftDay = shiftDay;
  /* ---------- verb drill ------------------------------------------------- */
  var AUX = {
    haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'],
    sein:  ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']
  };
  var MYSELF = ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'];
  /* Verbs whose Präteritum is used with every person; of the others, forms like
     "du genossest" hardly occur. */
  var SPOKEN_PAST = ['sein', 'haben', 'werden', 'können', 'müssen', 'wollen', 'sollen', 'dürfen', 'mögen'];

  /* Every sensible question about a verb: { verb, p: person 0-5, tense, answer }. */
  function verbQuestions(v) {
    var out = [];
    function add(tense, persons, form) {
      persons.forEach(function (p) {
        if (!v.third || p === 2 || p === 5) out.push({ verb: v, p: p, tense: tense, answer: form(p) });
      });
    }
    var all = [0, 1, 2, 3, 4, 5];
    add('Präsens', all, function (p) { return v.pres[p]; });
    add('Perfekt', all, function (p) { return AUX[v.aux][p] + (/^sich /.test(v.inf) ? ' ' + MYSELF[p] : '') + ' ' + v.pp; });
    if (v.prat) add('Präteritum', SPOKEN_PAST.indexOf(v.inf) !== -1 ? all : [0, 2, 3, 5], function (p) { return v.prat[p]; });
    return out;
  }

  GG.verbQuestions = verbQuestions;
  GG.normalize = normalize; GG.answerMatches = answerMatches;
  GG.dayTotals = dayTotals; GG.storageKeys = KEY; GG.saveRaw = save;
  GG.Store = Store; GG.SRS = SRS; GG.Sound = Sound; GG.Speech = Speech;
  GG.activeLevels = activeLevels; GG.drillLevel = drillLevel; GG.byLevel = byLevel; GG.levelWords = levelWords;
})(window.GG);
