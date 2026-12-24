/* diagnosis.js - what a timed full mock says about the learner, and the study
   plan that follows from it. Pure functions; nothing here touches the page. */
(function (GG) {
  'use strict';

  var NAMES = { hoeren: 'Hören', lesen: 'Lesen', schreiben: 'Schreiben', sprechen: 'Sprechen' };
  var TYPES = {
    true_false: 'Richtig/Falsch', yes_no: 'Ja/Nein', multiple_choice: 'Multiple choice', matching: 'Matching',
    grid_single: 'Matching', grid_multi: 'Grid', multi_select: 'Multiple selection', notes: 'Note taking', form: 'Form filling'
  };
  var PACE = { slow: 'Too Slow', rushing: 'Rushing', skipped: 'Parts skipped', ok: 'Balanced', balanced: 'Balanced' };
  var ACTIONS = ['vokabeln', 'artikel', 'verben', 'kasus', 'lesen', 'hoeren', 'schreiben', 'sprechen', 'retry', 'exam'];
  var GRAMMAR = {
    A1: ['Verb in second position and in yes/no questions', 'der, die, das and the accusative (einen, eine, ein)', 'du and Sie forms', 'Numbers, prices, clock times and dates'],
    A2: ['Perfekt with haben and sein', 'Dative after mit, bei, zu, von', 'Clauses with weil, dass, wenn', 'Modal verbs'],
    B1: ['Subordinate clause word order', 'Konjunktiv II for polite requests and opinions', 'Connectors: trotzdem, deshalb, obwohl', 'Relative clauses'],
    B2: ['Passive and its alternatives', 'Noun style and nominalisation', 'Two-part connectors', 'Verbs with fixed prepositions']
  };

  function clock(sec) {
    var t = Math.max(0, Math.round(sec));
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }

  function modulePace(parts) {
    function any(f) { return parts.some(function (p) { return p.flag === f; }); }
    if (any('slow')) return 'slow';
    if (any('rushing')) return 'rushing';
    /* A whole part left out is not a balanced pace. */
    return any('skipped') ? 'skipped' : 'balanced';
  }

  /* s: a finished session; scores: module -> GG.Score.module result or null. */
  function profile(s, spec, test, scores, rubrics, at) {
    var modules = {}, types = {}, criteria = [];
    s.modules.forEach(function (m) {
      var r = s.results[m], sc = scores[m];
      var parts = r.parts.map(function (p, i) {
        return {
          n: i + 1, seconds: Math.round(p.seconds), budget: Math.round(p.budget),
          questions: p.total, unanswered: p.total - p.answered,
          perQuestion: Math.round(p.seconds / p.total), targetPerQuestion: Math.round(p.budget / p.total),
          flag: p.flag
        };
      });
      modules[m] = {
        points: sc ? Math.round(sc.points * 10) / 10 : null,
        max: sc ? Math.round(sc.max * 10) / 10 : null,
        pct: sc ? Math.round(100 * sc.points / sc.max) : null,
        floorMet: sc ? sc.floorMet : null,
        seconds: Math.round(r.seconds), budget: spec.modules[m].minutes * 60,
        timedOut: !!r.timedOut,
        unanswered: parts.reduce(function (n, p) { return n + p.unanswered; }, 0),
        pace: modulePace(parts), parts: parts
      };

      test.modules[m].parts.forEach(function (part, i) {
        if (part.items) {
          var t = types[part.type] || (types[part.type] = { label: TYPES[part.type] || part.type, right: 0, total: 0 });
          part.items.forEach(function (it) {
            t.total++;
            if (GG.Score.correct(it, s.answers[it.id] && s.answers[it.id].value)) t.right++;
          });
          return;
        }
        var rule = ((spec.modules[m].parts || []).filter(function (x) { return x.id === part.id; })[0] || {}).score || {};
        weak(m, i + 1, part.id, rubrics[rule.rubric]);
      });
      weak(m, null, m, rubrics[spec.modules[m].moduleRubric]);
    });
    /* A criterion that only takes points off runs from its lowest step up. */
    function weak(m, n, key, rubric) {
      if (rubric) rubric.criteria.forEach(function (c) {
        var v = (s.self || {})[key + ':' + c.id], low = Math.min.apply(null, c.steps.concat(0));
        if (v === 'fail') v = low;
        if (typeof v === 'number' && v < c.steps[0]) {
          criteria.push({ module: m, part: n, label: c.label, points: v - low, max: c.steps[0] - low });
        }
      });
    }
    criteria.sort(function (a, b) { return a.points / a.max - b.points / b.max; });
    return {
      v: 1, at: at, testId: test.id, title: test.title, body: test.body, level: test.level,
      modules: modules, types: types, weakCriteria: criteria.slice(0, 4),
      verdicts: GG.Score.verdicts(spec, scores).map(function (v) {
        return { label: v.label, status: v.status, points: v.points, pass: v.pass, max: v.max, floorFailed: v.floorFailed };
      })
    };
  }

  function daysUntil(date, now) {
    if (!date) return null;
    var t = new Date(date + 'T00:00:00'), d = new Date(now);
    d.setHours(0, 0, 0, 0);
    var n = Math.round((t - d) / 86400000);
    return n >= 0 ? n : null;
  }

  /* Weakest and slowest first. Unmarked modules count as middling. */
  function ranked(p) {
    var cost = { slow: 15, rushing: 10, skipped: 20 };
    return Object.keys(p.modules).map(function (m) {
      var x = p.modules[m];
      var why = [x.pct === null ? 'not marked yet: rate it in the results' : x.pct + ' % of the points'];
      if (x.pace !== 'balanced') why.push(PACE[x.pace].toLowerCase());
      if (x.unanswered) why.push(x.unanswered + ' unanswered');
      return { module: m, reason: why.join(', '), need: (x.pct === null ? 50 : x.pct) - (cost[x.pace] || 0) };
    }).sort(function (a, b) { return a.need - b.need; });
  }

  /* Gives every task a stable id and drops anything the app cannot open. */
  function normalise(plan) {
    function list(v) { return Array.isArray(v) ? v : []; }
    var days = list(plan && plan.days).slice(0, 14).map(function (day, i) {
      var tasks = list(day.tasks).filter(function (t) { return t && t.text; }).map(function (t, j) {
        return {
          id: 'd' + i + '-t' + j, text: String(t.text),
          minutes: Math.min(45, Math.max(5, Math.round(t.minutes) || 10)),
          action: ACTIONS.indexOf(t.action) !== -1 ? t.action : null
        };
      });
      return { day: i + 1, tasks: tasks, minutes: tasks.reduce(function (n, t) { return n + t.minutes; }, 0) };
    }).filter(function (d) { return d.tasks.length; });
    if (!days.length) throw new Error('The plan has no tasks.');
    function strings(v) { return list(v).map(String); }
    return {
      summary: String(plan.summary || ''),
      priorities: list(plan.priorities).map(function (x) { return { module: String(x.module), reason: String(x.reason) }; }),
      speed: strings(plan.speed), targets: strings(plan.targets), milestones: strings(plan.milestones), days: days
    };
  }

  /* The offline plan. opts: {now, targetDate, mistakes} */
  function rulePlan(p, opts) {
    var order = ranked(p), top = order.slice(0, 3);
    var rotation = [0, 1, 0, 2, 0, 1];
    var basics = [
      ['vokabeln', 'Review your due vocabulary cards'], ['artikel', 'Article drill: der, die, das'],
      ['verben', 'Verb forms drill'], ['kasus', 'Cases and prepositions drill']
    ];
    var days = rotation.map(function (r, i) {
      var focus = top[Math.min(r, top.length - 1)].module;
      var mod = p.modules[focus];
      var tasks = [{ text: NAMES[focus] + ' practice: work through one short task set and read every explanation', minutes: 15, action: focus }];
      var basic = basics[i % basics.length];
      tasks.push({ text: basic[1], minutes: 10, action: basic[0] });
      if (i % 2 === 1 && opts.mistakes) tasks.push({ text: 'Retry your missed exam questions', minutes: 10, action: 'retry' });
      else if (mod.pace === 'slow') tasks.push({ text: 'Speed round: ' + NAMES[focus] + ' against a timer, move on after the target time', minutes: 10, action: focus });
      else tasks.push({ text: 'Say or write five sentences using today\'s new words', minutes: 5, action: null });
      return { tasks: tasks };
    });
    var first = order[0].module;
    days.push({
      tasks: [
        { text: 'Timed ' + NAMES[first] + ' module, exam conditions (choose Single module, Timed)', minutes: Math.min(25, Math.round(p.modules[first].budget / 60)), action: 'exam' },
        { text: 'Go through every mistake with its evidence', minutes: 10, action: opts.mistakes ? 'retry' : null }
      ]
    });

    var speed = [];
    Object.keys(p.modules).forEach(function (m) {
      p.modules[m].parts.forEach(function (part) {
        var where = NAMES[m] + ' Teil ' + part.n + ': ' + clock(part.seconds) + ' used, target ' + clock(part.budget) + '. ';
        if (part.flag === 'slow') speed.push(where + 'Aim for about ' + part.targetPerQuestion + ' s per question; guess and move on when you pass it.');
        if (part.flag === 'rushing') speed.push(where + 'Too fast for the accuracy: read every option and find the proof before choosing.');
      });
    });

    var targets = Object.keys(p.types).map(function (k) { return p.types[k]; })
      .filter(function (t) { return t.right / t.total < 0.6; })
      .map(function (t) { return t.label + ' questions: ' + t.right + ' of ' + t.total + ' right'; })
      .concat(p.weakCriteria.map(function (c) { return NAMES[c.module] + ': ' + c.label + ' (' + c.points + ' of ' + c.max + ')'; }))
      .concat(GRAMMAR[p.level] || []);

    var left = daysUntil(opts.targetDate, opts.now);
    var milestones = ['Day 7: timed ' + NAMES[first] + ' module. Aim for at least 70 %.'];
    if (left === null) milestones.push('Day 14: a new timed full mock. Compare score and pacing with this one.');
    else if (left > 7) milestones.push('Last timed full mock ' + Math.max(7, left - 5) + ' days from now, then only light review.', left + ' days left until your exam.');
    else milestones.push(left + ' days left: do one full mock now if you can, then only review mistakes.');

    return normalise({
      summary: 'Start with ' + NAMES[first] + ' (' + order[0].reason + ').',
      priorities: order.map(function (o) { return { module: NAMES[o.module], reason: o.reason }; }),
      speed: speed, targets: targets, milestones: milestones, days: days
    });
  }

  /* ---------- for Gemini, or for pasting into any assistant --------------- */
  function report(p, targetDate, now) {
    var left = daysUntil(targetDate, now);
    return ['Exam: ' + (p.body === 'oesd' ? 'ÖSD' : 'Goethe') + ' ' + p.level,
      left === null ? 'Exam date: not set' : 'Exam date: ' + targetDate + ' (' + left + ' days from now)',
      'Diagnostic and pacing data (times in seconds, pct = percent of module points, null = not marked):',
      JSON.stringify({ modules: p.modules, accuracyByTaskType: p.types, weakRubricCriteria: p.weakCriteria, result: p.verdicts }, null, 1)
    ].join('\n');
  }

  function planPrompt(p, targetDate, now) {
    return ['You are a German exam coach. From this timed mock exam, write a study plan in simple English.',
      report(p, targetDate, now),
      'Give: a short summary; priorities (weakest modules first, with the reason); speed drills only for parts flagged slow or rushing;' +
      ' a 7-day plan of 20 to 45 minutes per day; grammar and vocabulary targets for this CEFR level; re-test milestones.',
      'Each task has an "action", the part of the app it opens: ' + ACTIONS.join(', ') + ', or "none".' +
      ' "retry" repeats missed questions, "exam" starts a timed module or mock.'
    ].join('\n\n');
  }

  function planSchema() {
    var str = { type: 'string' };
    var strings = { type: 'array', items: str };
    function object(props) { return { type: 'object', properties: props, required: Object.keys(props) }; }
    return object({
      summary: str,
      priorities: { type: 'array', items: object({ module: str, reason: str }) },
      speed: strings, targets: strings, milestones: strings,
      days: { type: 'array', items: object({ tasks: { type: 'array', items: object({ text: str, minutes: { type: 'integer' }, action: str }) } }) }
    });
  }

  function parsePlan(text) {
    var plan;
    try { plan = JSON.parse(text.replace(/^\s*```(?:json)?|```\s*$/g, '')); }
    catch (e) { throw new Error('Gemini\'s plan could not be read.'); }
    return normalise(plan);
  }

  GG.Diagnosis = {
    NAMES: NAMES, PACE: PACE, clock: clock, profile: profile, rulePlan: rulePlan,
    report: report, planPrompt: planPrompt, planSchema: planSchema, parsePlan: parsePlan, daysUntil: daysUntil
  };
})(window.GG);
