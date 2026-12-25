/* session.js - one sitting of a model test, as a plain object that can be saved
   and reloaded. Every function takes `now` (ms) so it can be tested.

   Timed modules run against a saved end time: closing the tab or switching away
   cannot pause them, and anything after the end time is ignored. Untimed
   practice pauses whenever the screen is left.

   ctx = { spec: the resolved exam rules, rubrics: specs.rubrics, test: test JSON }

   phases: ready -> (prep) -> run -> done -> ready ... -> finished               */
(function (GG) {
  'use strict';

  var ORDER = ['hoeren', 'lesen', 'schreiben', 'sprechen'];

  function resolveSpec(specs, key) {
    var own = specs.exams[key];
    if (!own || !own.sameAs) return own;
    var out = {}, base = specs.exams[own.sameAs], k;
    for (k in base) out[k] = base[k];
    for (k in own) out[k] = own[k];
    return out;
  }

  /* The rules a test follows. Most use their body and level; one that has a format of
     its own at the same level (ÖSD B1 Österreich) names it in "spec". */
  function specKey(test) { return test.spec || test.body + '-' + test.level.toLowerCase(); }
  function specFor(specs, test) { return resolveSpec(specs, specKey(test)); }

  /* Several topics to choose from: the part with the chosen one filled in, or null
     while nothing is chosen. Other parts come back unchanged. A part that `follows`
     another one takes the choice made there ("for" names it). */
  function variant(part, s) {
    if (!part.variants) return part;
    var id = ((s.picks || {})[part.follows || part.id] || [])[0];
    var v = part.variants.filter(function (x) { return (x.for || x.id) === id; })[0];
    if (!v) return null;
    var out = {}, k;
    for (k in part) if (k !== 'variants') out[k] = part[k];
    for (k in v) if (k !== 'id' && k !== 'for') out[k] = v[k];
    return out;
  }

  /* Goethe starts with Hören, ÖSD A1 with Lesen. */
  function order(spec) { return (spec && spec.order) || ORDER; }

  /* Why a full mock cannot be offered; empty means it can. */
  function blockers(spec, test) {
    var out = (spec.unverified || []).map(function (u) { return 'Regel nicht bestätigt: ' + u; });
    ORDER.forEach(function (m) { if (!test.modules[m]) out.push('Modul fehlt: ' + m); });
    return out;
  }

  function create(test, opts) {
    var modules = opts.mode === 'mock' ? order(opts.spec).slice() : [opts.module];
    return {
      v: 1,
      testId: test.id,
      mode: opts.mode,
      timed: opts.mode === 'mock' ? true : !!opts.timed,
      modules: modules,
      index: 0,
      phase: 'ready',
      results: {},
      answers: {},
      plays: {},
      recorded: {}
    };
  }

  function moduleId(s) { return s.modules[s.index]; }
  function testParts(s, ctx) { return ctx.test.modules[moduleId(s)].parts; }
  function partId(s, ctx) { return testParts(s, ctx)[s.part].id; }
  function prepSeconds(s, ctx) {
    var mod = ctx.spec.modules[moduleId(s)];
    return s.timed && moduleId(s) === 'sprechen' ? (mod.prepMinutes || 0) * 60 : 0;
  }

  /* The modules running on one clock. Only a mock shares a clock; a sitting
     saved while running keeps whatever it started with. */
  function block(s, ctx) {
    if (s.phase === 'run' || s.phase === 'done') return s.block || [moduleId(s)];
    var shared = s.mode === 'mock' && (ctx.spec.shared || []).filter(function (b) {
      return b.modules.indexOf(moduleId(s)) !== -1;
    })[0];
    if (!shared) return [moduleId(s)];
    var open = shared.modules.filter(function (m) { return s.modules.indexOf(m) !== -1 && !s.results[m]; });
    return open.length > 1 ? open : [moduleId(s)];
  }

  function blockMinutes(s, ctx) {
    return block(s, ctx).reduce(function (n, m) { return n + ctx.spec.modules[m].minutes; }, 0);
  }

  function start(s, ctx, now) {
    if (s.phase !== 'ready') return;
    var prep = prepSeconds(s, ctx);
    if (prep) {
      s.phase = 'prep';
      s.prepEndAt = now + prep * 1000;
    } else {
      begin(s, ctx, now);
    }
  }

  function begin(s, ctx, now) {
    var together = block(s, ctx);
    var minutes = blockMinutes(s, ctx);
    s.phase = 'run';
    s.block = together;
    s.startAt = now;
    s.endAt = s.timed ? now + minutes * 60000 : null;
    s.part = 0;
    s.enteredAt = now;
    s.markAt = now;
    s.spent = {};
    s.used = 0;
    s.warned = [];
  }

  function clamp(s, now) { return s.endAt ? Math.min(now, s.endAt) : now; }

  /* Book the time since the last call to the part on screen. */
  function account(s, ctx, now) {
    if (s.phase !== 'run' || s.enteredAt === null) return;
    var t = clamp(s, now);
    var sec = Math.max(0, t - s.enteredAt) / 1000;
    var id = partId(s, ctx);
    s.spent[id] = (s.spent[id] || 0) + sec;
    s.used += sec;
    s.enteredAt = t;
  }

  function pause(s, ctx, now) {
    if (s.phase !== 'run' || s.timed || s.enteredAt === null) return;
    account(s, ctx, now);
    s.enteredAt = null;
  }
  function resume(s, now) {
    if (s.phase !== 'run' || s.enteredAt !== null) return;
    s.enteredAt = now;
    s.markAt = now;
  }

  function goPart(s, ctx, i, now) {
    if (s.phase !== 'run' || i < 0 || i >= testParts(s, ctx).length || i === s.part) return;
    account(s, ctx, now);
    s.part = i;
    s.markAt = clamp(s, now);
  }

  /* Switches between modules that share the running clock. */
  function goModule(s, ctx, m, part, now) {
    if (s.phase !== 'run' || block(s, ctx).indexOf(m) === -1) return;
    var parts = ctx.test.modules[m].parts;
    if (part < 0 || part >= parts.length || (m === moduleId(s) && part === s.part)) return;
    account(s, ctx, now);
    s.index = s.modules.indexOf(m);
    s.part = part;
    s.markAt = clamp(s, now);
  }

  /* key is an item id, or a part id for writing and speaking tasks.
     Time per question is an estimate: the gap since the previous answer. */
  function answer(s, key, value, now) {
    if (s.phase !== 'run' || (s.endAt && now >= s.endAt)) return;
    var t = clamp(s, now);
    if (value === '' || value === null || value === undefined) {
      delete s.answers[key];
      return;
    }
    var prev = s.answers[key];
    s.answers[key] = { value: value, seconds: (prev ? prev.seconds : 0) + Math.max(0, t - s.markAt) / 1000 };
    s.markAt = t;
  }

  function summarise(s, ctx, timedOut) {
    var m = moduleId(s), parts = testParts(s, ctx);
    var target = GG.Pacing.budgets(ctx.spec.modules[m], parts.map(function (p) { return p.id; }), ctx.rubrics);
    return parts.map(function (p) {
      var items = p.items || null, answered = 0, right = 0;
      if (items) {
        items.forEach(function (it) {
          var a = s.answers[it.id];
          if (!a) return;
          answered++;
          if (GG.Score.correct(it, a.value)) right++;
        });
      } else if (s.answers[p.id]) {
        answered = 1;
      }
      var row = {
        id: p.id,
        seconds: s.spent[p.id] || 0,
        budget: target[p.id].seconds,
        official: target[p.id].official,
        answered: answered,
        total: items ? items.length : 1,
        /* Sentences said in another way can be right without being on the list. */
        accuracy: items && p.type !== 'rewrite' ? right / items.length : null
      };
      row.flag = GG.Pacing.flag({
        seconds: row.seconds, budget: row.budget, answered: row.answered,
        total: row.total, accuracy: row.accuracy, timedOut: timedOut
      });
      return row;
    });
  }

  function submit(s, ctx, now, timedOut) {
    if (s.phase !== 'run') return;
    account(s, ctx, now);
    var together = block(s, ctx);
    together.forEach(function (m) {
      s.index = s.modules.indexOf(m);
      var parts = summarise(s, ctx, !!timedOut);
      s.results[m] = {
        timedOut: !!timedOut,
        seconds: together.length > 1 ? parts.reduce(function (n, p) { return n + p.seconds; }, 0) : s.used,
        parts: parts
      };
    });
    /* index now points at the last module of the block, so next() moves past it. */
    s.phase = 'done';
  }

  function next(s) {
    if (s.phase !== 'done') return;
    if (s.index + 1 < s.modules.length) { s.index++; s.phase = 'ready'; }
    else s.phase = 'finished';
  }

  /* Counts one playback of a Hören text. limit 0 means unlimited. */
  function play(s, textId, limit) {
    if (s.phase !== 'run') return false;
    var used = (s.plays || (s.plays = {}))[textId] || 0;
    if (limit && used >= limit) return false;
    s.plays[textId] = used + 1;
    return true;
  }
  function refund(s, textId) { if (s.plays && s.plays[textId]) s.plays[textId]--; }

  /* Seconds left in the running phase, or null when nothing is counting down. */
  function remaining(s, now) {
    var end = s.phase === 'prep' ? s.prepEndAt : (s.phase === 'run' ? s.endAt : null);
    return end ? Math.max(0, (end - now) / 1000) : null;
  }

  /* Call often. Returns what just happened: 'begun', 'warn5', 'warn1', 'timeout'.
     The 5-minute warning is skipped in modules of 10 minutes or less. */
  function tick(s, ctx, now) {
    var events = [];
    if (s.phase === 'prep' && now >= s.prepEndAt) {
      begin(s, ctx, s.prepEndAt);
      events.push('begun');
    }
    if (s.phase !== 'run' || !s.endAt) return events;
    if (now >= s.endAt) {
      submit(s, ctx, s.endAt, true);
      events.push('timeout');
      return events;
    }
    var left = (s.endAt - now) / 1000;
    var minutes = blockMinutes(s, ctx);
    [['warn5', 300, 10], ['warn1', 60, 1]].forEach(function (w) {
      if (minutes > w[2] && left <= w[1] && s.warned.indexOf(w[0]) === -1) {
        s.warned.push(w[0]);
        events.push(w[0]);
      }
    });
    /* Coming back with under a minute left should not also announce five. */
    if (events.indexOf('warn1') !== -1) events = events.filter(function (e) { return e !== 'warn5'; });
    return events;
  }

  /* The clocks of an exam, in order. together: modules that share one clock in a
     full mock count as one entry. [{ modules, minutes, prep }] */
  function timetable(spec, together) {
    var out = [], shared = together ? spec.shared || [] : [];
    (spec.order || ORDER).forEach(function (m) {
      var b = shared.filter(function (x) { return x.modules.indexOf(m) !== -1; })[0];
      if (!b) out.push({ modules: [m], minutes: spec.modules[m].minutes, prep: spec.modules[m].prepMinutes || 0 });
      else if (b.modules[0] === m) out.push({ modules: b.modules, minutes: b.minutes, prep: 0 });
    });
    return out;
  }

  GG.Session = {
    timetable: timetable,
    ORDER: ORDER, resolveSpec: resolveSpec, specKey: specKey, specFor: specFor, variant: variant, blockers: blockers, create: create,
    moduleId: moduleId, block: block, blockMinutes: blockMinutes, goModule: goModule, start: start, begin: begin, account: account, pause: pause,
    resume: resume, goPart: goPart, answer: answer, submit: submit, next: next,
    remaining: remaining, tick: tick, play: play, refund: refund, prepSeconds: prepSeconds
  };
})(window.GG);
