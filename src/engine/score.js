/* score.js - offline grading for Lesen and Hören, self-assessed Schreiben and
   Sprechen, evidence matching and the mistake queue. Pure functions. */
(function (GG) {
  'use strict';

  var AUTO = ['lesen', 'hoeren'];

  function given(answers, id) { return answers[id] ? answers[id].value : undefined; }

  /* Phone numbers, times and dates: only the digits count, not how they are grouped. */
  function digits(s) { return /^[\d\s\/().:+-]+$/.test(s) ? String(s).replace(/\D/g, '') : ''; }

  /* Notes at C1 and C2: spelling mistakes do not count there, so one slip in a word of
     five letters or more is accepted, two from nine on. A small word in front is no matter. */
  function core(s) { return GG.normalize(s).replace(/^((der|die|das|den|dem|ein|eine|einen|einem|einer|zu|zur|zum|in|im|am|an|um|ab|bis|bei|beim) )+/, ''); }
  function near(value, answer) {
    var a = core(value), b = core(answer), most = b.length > 8 ? 2 : b.length > 4 ? 1 : 0;
    if (!most || /\d/.test(b) || Math.abs(a.length - b.length) > most) return a === b;
    var row = [], i, j, last, keep;
    for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) {
      last = row[0];
      row[0] = i;
      for (j = 1; j <= b.length; j++) {
        keep = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1));
        last = keep;
      }
    }
    return row[b.length] <= most;
  }

  function correct(item, value) {
    if (value === undefined || value === null || value === '') return false;
    if (Array.isArray(value)) {
      return Array.isArray(item.answer) && value.length === item.answer.length &&
        value.every(function (v) { return item.answer.indexOf(v) !== -1; });
    }
    if (Array.isArray(item.answer)) {
      return item.answer.some(function (a) {
        return GG.answerMatches(value, a) || (item.freeSpelling && near(value, a)) || (digits(a) !== '' && digits(a) === digits(value));
      });
    }
    return value === item.answer;
  }

  /* The table of offers at ÖSD B2: 1 point for a written answer, 2 for boxes ticked
     exactly right, 1 if at least half of the boxes are right. A row with every box
     ticked, or none, brings nothing. */
  function cells(p, answers) {
    var sum = 0;
    (p.rows || []).forEach(function (row) {
      var line = p.items.filter(function (it) { return it.row === row.id; }), boxes = 0, ticked = 0, got = 0;
      line.forEach(function (it) {
        var v = given(answers, it.id);
        if (!it.options) { if (correct(it, v)) got++; return; }
        v = v || [];
        boxes += it.options.length;
        ticked += v.length;
        var ok = it.options.filter(function (o) { return (v.indexOf(o.id) !== -1) === (it.answer.indexOf(o.id) !== -1); }).length;
        got += ok === it.options.length ? 2 : ok * 2 >= it.options.length ? 1 : 0;
      });
      if (!boxes || (ticked && ticked < boxes)) sum += got;
    });
    return sum;
  }

  /* Points for one part, following the rule's score kind. */
  function part(p, rule, answers) {
    var right = p.items.filter(function (it) { return correct(it, given(answers, it.id)); }).length;
    var s = rule.score, points, max;
    if (s.kind === 'table') {
      points = s.table[right];
      max = s.table[s.table.length - 1];
      /* ÖSD A2 Hören 1: too many ticks cost points. All ticks are kept under the part's id. */
      var ticks = s.overSelect ? (given(answers, p.id) || []).length : 0;
      if (ticks && ticks > s.overSelect.zeroAbove) points = 0;
      else if (ticks && ticks === s.overSelect.deductAt) points = Math.max(0, points - s.overSelect.deduct);
      /* ÖSD C2 Lesen 3: every correction beyond the ten mistakes costs a point. */
      if (s.extra) points = Math.max(0, points - s.extra.deduct * Math.max(0, (given(answers, p.id) || []).length - s.extra.above));
    } else if (s.kind === 'cells') {
      points = s.table[cells(p, answers)];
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
      /* ÖSD B2 Hören 1: the same answer everywhere is not an answer. */
      var all = p.items.map(function (it) { return given(answers, it.id); });
      if (s.zeroIfUniform && all[0] && all.every(function (v) { return v === all[0]; })) points = 0;
    }
    return { id: p.id, right: right, total: p.items.length, points: points, max: max };
  }

  /* What the length of a text costs: { words, min, fail, points }. ÖSD takes off points
     for short texts and does not mark very short ones at all; at Goethe A2 a text needs
     half the words asked for (`target`). */
  function length(rubric, text, target) {
    var n = words(text), step = (rubric.lengthDeductions || []).filter(function (d) { return n >= d.minWords; })[0];
    var min = rubric.failBelowWords || Math.ceil((rubric.failBelowWordShare || 0) * (target || 0));
    var fail = !n || min > n;
    return { words: n, min: min, fail: fail, points: fail || !step ? 0 : step.points };
  }

  /* Why a rubric gives 0 whatever else was earned, or null.
     { why: 'length', words, min } or { why: 'topic' | 'criterion', id } */
  function zeroReason(rubric, get, text, target) {
    var len = text === undefined ? null : length(rubric, text, target);
    if (len && len.fail) return { why: 'length', words: len.words, min: len.min };
    var hit = null;
    rubric.criteria.forEach(function (c) {
      var v = get(c.id);
      if (hit) return;
      if (v === 'fail' && c.canFail) hit = { why: 'topic', id: c.id };
      /* Goethe: no points for the task means none for the language either.
         ÖSD B1 Österreich and B2: 0 in one of several criteria fails the task. */
      else if (v === 0 && [].concat(rubric.zeroIfZero || []).indexOf(c.id) !== -1) hit = { why: 'criterion', id: c.id };
    });
    return hit;
  }

  /* Points for one rubric, or null while a criterion is unrated. get(id) returns
     the rating: a number, or 'fail' where missing the task makes everything 0.
     `text` (and the word `target`) is given for writing only. A total never goes below 0. */
  function rubricPoints(rubric, get, text, target) {
    if (zeroReason(rubric, get, text, target)) return 0;
    var points = text === undefined ? 0 : length(rubric, text, target).points, open = false;
    rubric.criteria.forEach(function (c) {
      var v = get(c.id);
      if (typeof v !== 'number') open = true;
      else points += v;
    });
    return open ? null : Math.max(0, points);
  }

  /* The given word has to be in the answer, unchanged; only a capital letter may differ. */
  function uses(item, v) {
    return String(v || '').toLowerCase().split(/[^a-zäöüß0-9]+/).indexOf(item.word.toLowerCase()) !== -1;
  }

  /* Goethe C2 Schreiben 1, ten passages said in another way: an accepted solution has its
     points at once; an empty line, or one without the given word, has none. Everything else is rated by the learner or
     the AI, because more solutions can be right than any list holds. */
  function rewritten(p, rubric, answers, self) {
    var out = {};
    p.items.forEach(function (it, i) {
      var c = rubric.criteria[i], key = p.id + ':' + c.id, v = String(given(answers, it.id) || '').trim();
      out[key] = !uses(it, v) ? 0 : correct(it, v) ? c.steps[0] : typeof (self || {})[key] === 'number' ? self[key] : undefined;
    });
    return out;
  }

  /* The AI's result for the rephrasing, with the points that are certain put right. */
  function settled(r, p, rubric, answers) {
    var rated = {}, out = {}, k;
    for (k in r) out[k] = r[k];
    r.criteria.forEach(function (c) { rated[p.id + ':' + c.id] = c.points; });
    var points = rewritten(p, rubric, answers, rated);
    out.criteria = r.criteria.map(function (c, i) {
      var n = points[p.id + ':' + c.id], copy = {}, f;
      if (n === undefined || n === c.points) return c;
      for (f in c) copy[f] = c[f];
      copy.points = n;
      copy.reason = n ? 'This is one of the listed solutions.' : given(answers, p.items[i].id) ? 'The given word is missing or was changed: ' + p.items[i].word + '.' : 'Nothing was written here.';
      return copy;
    });
    out.score = out.criteria.reduce(function (sum, c) { return sum + c.points; }, 0);
    return out;
  }

  /* A rubric rated by the learner: self[key + ':' + criterionId] = points. */
  function selfPart(key, rubric, self, text, target) {
    if (!rubric) return null;
    var points = rubricPoints(rubric, function (id) { return self[key + ':' + id]; }, text, target);
    return points === null ? null : { id: key, points: points, max: rubric.max };
  }

  /* To a whole number where the rules say so; a half goes up. */
  function rounded(n, how) { return how === 'nearest' ? Math.round(n) : n; }

  /* A whole module; null when it cannot be scored (yet). `self` and `rubrics`
     are only needed for Schreiben and Sprechen. */
  function module(spec, test, m, answers, self, rubrics) {
    var mod = spec.modules[m];
    var auto = AUTO.indexOf(m) !== -1;
    if (!mod.parts || (!auto && !rubrics)) return null;
    var parts = test.modules[m].parts.map(function (p) {
      var rule = mod.parts.filter(function (r) { return r.id === p.id; })[0];
      if (rule.score.kind === 'module') return { id: p.id, whole: true };
      return rule.score.kind === 'rubric'
        ? selfPart(p.id, rubrics[rule.score.rubric], p.type === 'rewrite' ? rewritten(p, rubrics[rule.score.rubric], answers, self) : self || {}, p.type === 'writing' ? given(answers, p.id) || '' : undefined, (rule.words || {}).target)
        : part(p, rule, answers);
    });
    /* ÖSD marks all speaking tasks together, on one sheet. */
    var sheet = mod.moduleRubric ? selfPart(m, (rubrics || {})[mod.moduleRubric], self || {}) : { points: 0 };
    if (!sheet || parts.some(function (p) { return !p; })) return null;
    /* ÖSD C1 and C2: each text has its own minimum. One below it, and Schreiben brings nothing. */
    var below = parts.map(function (p, i) {
      var min = (mod.parts.filter(function (r) { return r.id === p.id; })[0] || {}).min;
      return min && p.points < min ? { part: i + 1, points: p.points, min: min } : null;
    }).filter(Boolean);
    function add(k) { return parts.reduce(function (n, p) { return n + (p[k] || 0); }, k === 'points' ? sheet.points : 0); }
    /* Goethe A2 rounds the raw points of Schreiben and Sprechen before anything else. */
    var raw = below.length ? 0 : rounded(add('points'), mod.rounding);
    return {
      self: !auto,
      parts: parts, right: auto ? add('right') : null, total: auto ? add('total') : null,
      raw: raw, rawMax: mod.rawMax,
      points: raw * mod.factor, max: mod.rawMax * mod.factor,
      floorMet: raw >= (mod.min || 0), floor: mod.min || 0, below: below
    };
  }

  /* One verdict per pass group, given the module scores we have.
     'pass' | 'fail' | 'pending' (some module not marked yet). */
  function verdicts(spec, scores) {
    return spec.groups.map(function (g) {
      var have = g.modules.filter(function (m) { return scores[m]; });
      var sum = have.reduce(function (n, m) { return n + scores[m].points; }, 0);
      var points = rounded(sum, g.rounding);
      var floorFailed = have.some(function (m) { return !scores[m].floorMet; });
      var open = g.modules.filter(function (m) { return !scores[m]; });
      var status = floorFailed ? 'fail'
        : open.length ? 'pending'
        : points >= g.pass ? 'pass' : 'fail';
      return {
        id: g.id, label: g.label, status: status, points: points, pass: g.pass, max: g.max, grades: g.grades,
        open: open, scored: have, floorFailed: floorFailed,
        needed: Math.max(0, Math.round((g.pass - points) * 100) / 100),
        /* The most the unmarked modules can still bring. */
        left: open.reduce(function (n, m) { return n + spec.modules[m].rawMax * spec.modules[m].factor; }, 0)
      };
    });
  }

  /* The official word for a result: { min, label }, or null below the lowest one. */
  function band(grades, points) {
    return (grades || []).filter(function (g) { return points >= g.min; })[0] || null;
  }

  /* The whole exam, where the certificate also states a total. Every group must be
     passed; null until all of them are marked. */
  function overall(spec, list) {
    if (!spec.overall || list.some(function (v) { return v.open.length; })) return null;
    var points = rounded(list.reduce(function (n, v) { return n + v.points; }, 0), spec.overall.rounding);
    var pass = points >= spec.overall.pass && list.every(function (v) { return v.status === 'pass'; });
    return { points: points, max: spec.overall.max, pass: pass, grade: pass ? band(spec.overall.grades, points) : null };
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
    words: words, length: length, uses: uses, rewritten: rewritten, settled: settled, rubricPoints: rubricPoints, zeroReason: zeroReason, band: band, overall: overall,
    AUTO: AUTO, correct: correct, cells: cells, part: part, module: module,
    verdicts: verdicts, mistakes: mistakes, segments: segments
  };
})(window.GG);
