/* predict.js - a predicted exam score from mocks and single exam modules. Drills do not
   count: they say nothing about a timed exam. Pure functions; an estimate, never a result. */
(function (GG) {
  'use strict';

  var MODULES = ['hoeren', 'lesen', 'schreiben', 'sprechen'];
  /* Only for weakest(), which steers the study plan: the drills behind each module. Writing
     and speaking are only estimated in a drill, so vocabulary and grammar stand in for them. */
  var DRILLS = {
    hoeren: ['hoeren'], lesen: ['lesen'],
    schreiben: ['verben', 'kasus', 'artikel', 'vokabeln'], sprechen: ['vokabeln']
  };
  var MIN_ANSWERS = 5;      /* fewer than this says nothing about a skill */
  var PASS = 60;

  /* The exam's own bands where the rules list them (ÖSD A1), otherwise Goethe's,
     on a 0-100 total. */
  function grade(score, overall) {
    var n = Math.round(score);
    if (overall) {
      var band = GG.Score.band(overall.grades, n * overall.max / 100);
      return { label: band ? band.label : 'Nicht bestanden', pass: !!band };
    }
    if (n >= 90) return { label: 'Sehr gut', pass: true };
    if (n >= 80) return { label: 'Gut', pass: true };
    if (n >= 70) return { label: 'Befriedigend', pass: true };
    if (n >= PASS) return { label: 'Ausreichend', pass: true };
    return { label: 'Nicht bestanden', pass: false };
  }

  function levelOf(entry) {
    if (entry.level) return entry.level;
    var m = /-(a1|a2|b1|b2|c1|c2)-/i.exec(entry.testId || '');
    return m ? m[1].toUpperCase() : null;
  }
  function bodyOf(entry) { return entry.body || String(entry.testId || '').split('-')[0]; }

  function share(x) {
    if (!x) return null;
    if (typeof x.points === 'number' && x.max) return x.points / x.max;
    return x.total ? x.right / x.total : null;
  }

  /* Points per module out of 100, as the exam weighs them. */
  function weights(spec) {
    var raw = MODULES.map(function (m) {
      var mod = spec && spec.modules[m];
      return mod && mod.rawMax && mod.factor ? mod.rawMax * mod.factor : 0;
    });
    if (raw.some(function (n) { return !n; })) raw = [1, 1, 1, 1];
    var sum = raw.reduce(function (a, b) { return a + b; }, 0), out = {};
    MODULES.forEach(function (m, i) { out[m] = 100 * raw[i] / sum; });
    return out;
  }

  function mean(list) { return list.reduce(function (a, b) { return a + b; }, 0) / list.length; }

  /* The lowest of [{id, pct}], or null when they are all the same. */
  function lowest(list) {
    var low = list.slice().sort(function (a, b) { return a.pct - b.pct; })[0];
    return low && list.some(function (m) { return m.pct > low.pct; }) ? low : null;
  }

  /* input: { level, body, spec, history (newest first) } */
  function predict(input) {
    var spec = input.body !== 'combined' && input.spec, overall = spec ? spec.overall : null;
    /* Modules that all have the same official grades (ÖSD C2) lend them to the estimate. */
    if (spec && !overall && spec.groups.length > 1 && spec.groups.every(function (g) { return g.grades; })) overall = spec.groups[0];
    var pass = overall ? Math.round(100 * overall.pass / overall.max) : PASS;
    var history = (input.history || []).filter(function (e) {
      return levelOf(e) === input.level && (input.body === 'combined' || !input.body || bodyOf(e) === input.body);
    });
    var w = weights(input.spec);

    var modules = MODULES.map(function (m) {
      var sum = 0, total = 0;
      history.filter(function (e) { return share(e.modules[m]) !== null; }).slice(0, 3).forEach(function (e, i) {
        /* Newer counts more; practising one module is easier than a full mock. */
        var k = (3 - i) * (e.mode === 'mock' ? 1 : 0.6);
        sum += k * share(e.modules[m]);
        total += k;
      });
      return { id: m, max: w[m], pct: total ? 100 * sum / total : null };
    });

    var known = modules.filter(function (m) { return m.pct !== null; });
    var mocks = history.filter(function (e) { return e.mode === 'mock'; }).length;
    var whole = history.filter(function (e) {
      return e.mode === 'mock' && MODULES.every(function (m) { return share(e.modules[m]) !== null; });
    }).length;
    var score = null;
    if (known.length) {
      var have = known.reduce(function (n, m) { return n + m.max; }, 0);
      score = Math.round(known.reduce(function (n, m) { return n + m.pct * m.max; }, 0) / have);
    }
    modules.forEach(function (m) {
      m.points = m.pct === null ? null : m.pct * m.max / 100;
      m.toPass = m.pct === null ? null : Math.max(0, pass / 100 * m.max - m.points);
    });
    var weakest = lowest(known);

    return {
      score: score,
      grade: score === null ? null : grade(score, overall),
      confidence: score === null ? 'none'
        : !mocks || known.length < 4 ? 'low'
        : whole >= 2 ? 'solid' : 'estimated',
      toPass: score === null ? null : Math.max(0, pass - score),
      modules: modules,
      weakest: weakest && weakest.id,
      mocks: mocks, pass: pass
    };
  }

  /* What the study plan puts first: {id, pct}, from exam results, or from drills as long as
     those do not single out a module. input: as for predict, plus log: {signal: [0|1]}. */
  function weakest(input) {
    var log = input.log || {};
    return lowest(predict(input).modules.filter(function (m) { return m.pct !== null; })) ||
      lowest(MODULES.map(function (m) {
        var drill = [];
        DRILLS[m].forEach(function (d) { drill = drill.concat(log[d] || []); });
        return { id: m, pct: drill.length >= MIN_ANSWERS ? 100 * mean(drill) : null };
      }).filter(function (m) { return m.pct !== null; }));
  }

  GG.Predict = { predict: predict, weakest: weakest, grade: grade, weights: weights, MODULES: MODULES, PASS: PASS };
})(window.GG);
