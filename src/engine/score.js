/* score.js - offline grading for Lesen and Hören, self-assessed Schreiben and
   Sprechen, evidence matching and the mistake queue. Pure functions. */
(function (GG) {
  'use strict';

  var AUTO = ['lesen', 'hoeren'];

  function given(answers, id) { return answers[id] ? answers[id].value : undefined; }

  function correct(item, value) {
    if (value === undefined || value === null || value === '') return false;
    if (Array.isArray(value)) {
      return Array.isArray(item.answer) && value.length === item.answer.length &&
        value.every(function (v) { return item.answer.indexOf(v) !== -1; });
    }
    if (Array.isArray(item.answer)) {
      return item.answer.some(function (a) { return GG.answerMatches(value, a); });
    }
    return value === item.answer;
  }

  /* Points for one part, following the rule's score kind. */
  function part(p, rule, answers) {
    var right = p.items.filter(function (it) { return correct(it, given(answers, it.id)); }).length;
    var s = rule.score, points, max;
    if (s.kind === 'table') {
      points = s.table[right];
      max = s.table[s.table.length - 1];
    } else if (s.kind === 'gridRow') {
      max = p.items.length * s.byErrors[0];
      points = p.items.reduce(function (sum, it) {
        var v = given(answers, it.id) || [];
        if (!v.length || v.length === p.options.length) return sum;
        var errors = p.options.filter(function (o) {
          return (v.indexOf(o.id) !== -1) !== (it.answer.indexOf(o.id) !== -1);
        }).length;
        return sum + (s.byErrors[errors] || 0);
      }, 0);
    } else {
      points = right * s.points;
      max = p.items.length * s.points;
    }
    return { id: p.id, right: right, total: p.items.length, points: points, max: max };
  }

  /* A rubric part rated by the learner: self[partId + ':' + criterionId] = points.
     Returns null while something is unrated. Rubrics with automatic-fail or
     length rules are not handled, so they stay unscored rather than wrong. */
  function selfPart(p, rule, answers, self, rubrics) {
    var rubric = rubrics[rule.score.rubric];
    if (!rubric || rubric.zeroIfZero || rubric.failBelowWords || rubric.failBelowWordShare ||
        rubric.lengthDeductions) return null;
    var empty = p.type === 'writing' && !String(given(answers, p.id) || '').trim();
    var points = 0;
    for (var i = 0; i < rubric.criteria.length; i++) {
      var v = empty ? 0 : self[p.id + ':' + rubric.criteria[i].id];
      if (typeof v !== 'number') return null;
      points += v;
    }
    return { id: p.id, points: points, max: rubric.max };
  }

  /* A whole module; null when it cannot be scored (yet). `self` and `rubrics`
     are only needed for Schreiben and Sprechen. */
  function module(spec, test, m, answers, self, rubrics) {
    var mod = spec.modules[m];
    var auto = AUTO.indexOf(m) !== -1;
    if (!mod.parts || (!auto && !rubrics)) return null;
    var parts = test.modules[m].parts.map(function (p) {
      var rule = mod.parts.filter(function (r) { return r.id === p.id; })[0];
      return rule.score.kind === 'rubric'
        ? selfPart(p, rule, answers, self || {}, rubrics)
        : part(p, rule, answers);
    });
    if (parts.some(function (p) { return !p; })) return null;
    function add(k) { return parts.reduce(function (n, p) { return n + (p[k] || 0); }, 0); }
    return {
      self: !auto,
      parts: parts, right: auto ? add('right') : null, total: auto ? add('total') : null,
      raw: add('points'), rawMax: mod.rawMax,
      points: add('points') * mod.factor, max: mod.rawMax * mod.factor,
      floorMet: add('points') >= (mod.min || 0), floor: mod.min || 0
    };
  }

  /* One verdict per pass group, given the module scores we have.
     'pass' | 'fail' | 'pending' (some module not marked yet). */
  function verdicts(spec, scores) {
    return spec.groups.map(function (g) {
      var have = g.modules.filter(function (m) { return scores[m]; });
      var sum = have.reduce(function (n, m) { return n + scores[m].points; }, 0);
      var points = g.rounding === 'nearest' ? Math.round(sum) : sum;
      var floorFailed = have.some(function (m) { return !scores[m].floorMet; });
      var open = g.modules.filter(function (m) { return !scores[m]; });
      var status = floorFailed ? 'fail'
        : open.length ? 'pending'
        : points >= g.pass ? 'pass' : 'fail';
      return {
        id: g.id, label: g.label, status: status, points: points, pass: g.pass, max: g.max,
        open: open, scored: have, floorFailed: floorFailed,
        needed: Math.max(0, Math.round((g.pass - points) * 100) / 100)
      };
    });
  }

  function mistakes(test, m, answers) {
    if (AUTO.indexOf(m) === -1) return [];
    var out = [];
    test.modules[m].parts.forEach(function (p) {
      p.items.forEach(function (it) {
        if (!correct(it, given(answers, it.id))) out.push({ testId: test.id, module: m, partId: p.id, itemId: it.id });
      });
    });
    return out;
  }

  /* Split a text into plain and highlighted pieces. Quotes match across line
     breaks and repeated spaces, the same way the validator checks them. */
  function segments(text, quotes) {
    var hit = [], i;
    [].concat(quotes || []).forEach(function (q) {
      var re = new RegExp(String(q).trim().split(/\s+/).map(function (w) {
        return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('\\s+'), 'g');
      var m;
      while ((m = re.exec(text)) !== null) {
        for (i = m.index; i < m.index + m[0].length; i++) hit[i] = true;
      }
    });
    var out = [], start = 0;
    for (i = 1; i <= text.length; i++) {
      if (i === text.length || !hit[i] !== !hit[start]) {
        out.push({ text: text.slice(start, i), hit: !!hit[start] });
        start = i;
      }
    }
    return out;
  }

  function words(text) {
    return String(text || '').split(/\s+/).filter(function (w) { return /[0-9A-Za-zÀ-ÿ]/.test(w); }).length;
  }

  GG.Score = {
    words: words,
    AUTO: AUTO, correct: correct, part: part, module: module,
    verdicts: verdicts, mistakes: mistakes, segments: segments
  };
})(window.GG);
