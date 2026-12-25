/* pacing.js - part time targets and the too-slow / rushing flag. Pure functions. */
(function (GG) {
  'use strict';

  /* Highest score a part can give. Mirrors partMax in scripts/validate-exams.mjs. */
  function partPoints(part, rubrics) {
    var s = part.score || {};
    if (s.kind === 'perItem') return part.items * s.points;
    if (s.kind === 'table' || s.kind === 'cells') return s.table[s.table.length - 1];
    if (s.kind === 'gridRow') return part.items * s.byErrors[0];
    if (s.kind === 'rubric') return (s.rubric ? (rubrics[s.rubric] || {}).max : s.max) || 0;
    return 0;
  }

  /* Seconds per part. Official minutes where the exam prints them for every part;
     otherwise the module time shared out by points (or equally if unknown).
     `ids` are the part ids of the test, used when the split is unconfirmed. */
  function budgets(mod, ids, rubrics) {
    var total = mod.minutes * 60, parts = mod.parts, out = {};
    if (!parts) {
      ids.forEach(function (id) { out[id] = { seconds: total / ids.length, official: false }; });
      return out;
    }
    if (parts.every(function (p) { return p.minutes; })) {
      parts.forEach(function (p) { out[p.id] = { seconds: p.minutes * 60, official: true }; });
      return out;
    }
    /* share: a rough split where the exam gives only the total. */
    var pts = parts.map(function (p) { return p.share || partPoints(p, rubrics); });
    if (pts.some(function (n) { return !n; })) pts = parts.map(function () { return 1; });
    var sum = pts.reduce(function (a, b) { return a + b; }, 0);
    parts.forEach(function (p, i) { out[p.id] = { seconds: total * pts[i] / sum, official: false }; });
    return out;
  }

  /* 'slow' | 'skipped' | 'rushing' | 'ok'. accuracy is null for tasks nobody can auto-check. */
  function flag(p) {
    if (p.timedOut && p.answered < p.total) return 'slow';
    if (p.seconds > p.budget * 1.25) return 'slow';
    if (p.answered === 0 && p.seconds < p.budget * 0.5) return 'skipped';
    if (p.accuracy !== null && p.seconds < p.budget * 0.5 && p.accuracy < 0.6) return 'rushing';
    return 'ok';
  }

  GG.Pacing = { partPoints: partPoints, budgets: budgets, flag: flag };
})(window.GG);
