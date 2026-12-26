/* examstore.js - loads the rules and model tests, and saves the running session.
   Its own localStorage keys. With an account, the history (the results) and the exam
   in progress are synced.

   The exam in progress: each time it is started or resumed it gets a new, higher `turn`,
   and `at` is its last save. The highest turn wins, so the device that opened the exam
   last holds it; a device left open with an older copy can no longer save over it. */
(function (GG) {
  'use strict';
  var KEY = {
    session: 'gg.exam.session.v1', lastMock: 'gg.exam.lastmock.v1', config: 'gg.exam.config.v1',
    mistakes: 'gg.exam.mistakes.v1', history: 'gg.exam.history.v1',
    diagnosis: 'gg.exam.diagnosis.v1', plan: 'gg.exam.plan.v1', goal: 'gg.exam.goal.v1'
  };
  var GONE = 'gg.exam.gone.v1';   /* { turn, at } of the exam that ended last, so it stays ended on every device */
  var cache = {};

  function json(path) {
    if (!cache[path]) {
      cache[path] = fetch(path).then(function (r) {
        if (!r.ok) throw new Error(path + ': HTTP ' + r.status);
        return r.json();
      }).catch(function (e) { delete cache[path]; throw e; });
    }
    return cache[path];
  }

  /* Goethe and ÖSD share one B1 paper: the same test, offered under both names. */
  function twins(tests) {
    return tests.reduce(function (out, t) {
      out.push(t);
      if (!t.joint) return out;
      var twin = {}, k;
      for (k in t) if (k !== 'joint') twin[k] = t[k];
      for (k in t.joint) twin[k] = t.joint[k];
      twin.twin = true;
      return out.concat(twin);
    }, []);
  }

  /* { specs, tests: [test, ...] } */
  function library() {
    return Promise.all([json('src/data/specs.json'), json('src/data/exams/index.json')])
      .then(function (r) {
        return Promise.all(r[1].tests.map(function (f) { return json('src/data/exams/' + f); }))
          .then(function (tests) { return { specs: r[0], tests: twins(tests) }; });
      });
  }

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }

  /* Only the first intro page was opened: nothing to come back to, nothing to sync. */
  function untouched(s) { return !!s && s.phase === 'ready' && s.index === 0; }
  /* Exams begun before this existed have no turn yet. */
  function turnOf(s) { return s.turn || s.startAt || s.prepEndAt || 1; }
  function known() {
    var s = GG.ExamStore.session(), g = read(GONE, null);
    return Math.max(s ? turnOf(s) : 0, (g && g.turn) || 0);
  }
  function ahead(a, b) {
    if (!a || !b) return !!a;
    if (a.turn !== b.turn) return a.turn > b.turn;
    if (a.at !== b.at) return a.at > b.at;
    return !a.s && !!b.s;
  }
  function valid(r) {
    return !!r && typeof r.turn === 'number' && typeof r.at === 'number' && (!r.s || (r.s.v === 1 && Array.isArray(r.s.modules)));
  }
  function remove(key) { try { localStorage.removeItem(key); } catch (e) {} }

  GG.ExamStore = {
    library: library, twins: twins,
    session: function () { var s = read(KEY.session, null); return s && s.v === 1 ? s : null; },
    untouched: untouched,
    /* Before an exam is started or resumed here: from now on this device holds it. */
    claim: function (s) {
      s.id = s.id || 's' + (s.startAt ? turnOf(s) : Date.now());
      s.turn = Math.max(Date.now(), known() + 1);
    },
    saveSession: function (s) {
      s.turn = turnOf(s);
      s.id = s.id || 's' + s.turn;
      s.at = Math.max(Date.now(), (s.at || 0) + 1);
      if (known() > s.turn) return;   /* it went on, or ended, on another device */
      GG.saveRaw(KEY.session, s);
      if (!untouched(s)) GG.Store.touch();
    },
    /* The exam is over, or was never begun. mine: only if it is this one. */
    clearSession: function (mine) {
      var s = this.session();
      if (!s || (mine && s.id !== mine.id)) return;
      remove(KEY.session);
      if (!untouched(s)) GG.saveRaw(GONE, { turn: turnOf(s), at: Math.max(Date.now(), (s.at || 0) + 1) });
      GG.Store.touch();
    },
    /* Thrown away by the learner: also where another device still has it open. */
    discardSession: function () {
      GG.saveRaw(GONE, { turn: Math.max(Date.now(), known() + 1), at: Date.now() });
      remove(KEY.session);
      GG.Store.touch();
    },
    /* What the account is told: { turn, at, s }, s is null once the exam is over. */
    current: function () {
      var s = this.session(), g = read(GONE, null);
      if (s && !untouched(s)) return { turn: turnOf(s), at: s.at || s.markAt || turnOf(s), s: s.phase === 'finished' ? null : s };
      return g && g.turn ? { turn: g.turn, at: g.at, s: null } : null;
    },
    newer: function (a, b) {
      a = valid(a) ? a : null; b = valid(b) ? b : null;
      return ahead(b, a) ? b : a;
    },
    /* Takes over what the account knows, if that is further along. */
    adopt: function (r) {
      var mine = this.current();
      if (!valid(r) || !ahead(r, mine) || untouched(this.session())) return;
      if (r.s) GG.saveRaw(KEY.session, r.s);
      else { remove(KEY.session); GG.saveRaw(GONE, { turn: r.turn, at: r.at }); }
      if (GG.onExamMoved && (r.s || (mine && mine.s))) GG.onExamMoved(r.s || null);
    },
    /* The newest finished mock with all its answers, so it can still be marked
       later. In its own place: a new sitting does not overwrite it. */
    lastMock: function () {
      var old = this.session();
      /* Mocks finished before this place existed. */
      if (old && old.phase === 'finished' && old.mode === 'mock' && old.historyAt) {
        this.saveLastMock(old);
        this.clearSession();
      }
      var s = read(KEY.lastMock, null);
      return s && s.v === 1 ? s : null;
    },
    saveLastMock: function (s) { GG.saveRaw(KEY.lastMock, s); },
    config: function () {
      var c = read(KEY.config, {});
      return {
        body: c.body || 'goethe', level: c.level || 'A1', mode: c.mode || 'mock',
        module: c.module || 'lesen', timed: c.timed !== false, testId: c.testId || null
      };
    },
    saveConfig: function (c) { GG.saveRaw(KEY.config, c); },

    /* The last full mock's profile, and the study plan made from it. */
    diagnosis: function () { return read(KEY.diagnosis, null); },
    saveDiagnosis: function (p) { GG.saveRaw(KEY.diagnosis, p); },
    plan: function () { return read(KEY.plan, null); },
    savePlan: function (p) { GG.saveRaw(KEY.plan, p); },

    /* The exam date: { date, body, level, from }, or null. */
    goal: function () { return GG.StudyPlan.clean(read(KEY.goal, null)); },
    saveGoal: function (g) { GG.saveRaw(KEY.goal, g); },
    clearGoal: function () { try { localStorage.removeItem(KEY.goal); } catch (e) {} },

    /* Questions missed in Lesen and Hören, waiting for another go. */
    mistakes: function () { return read(KEY.mistakes, []); },
    addMistakes: function (list) {
      var all = read(KEY.mistakes, []);
      list.forEach(function (m) {
        var known = all.some(function (x) { return x.testId === m.testId && x.itemId === m.itemId; });
        if (!known) all.push(m);
      });
      GG.saveRaw(KEY.mistakes, all);
    },
    removeMistake: function (testId, itemId) {
      GG.saveRaw(KEY.mistakes, read(KEY.mistakes, []).filter(function (x) {
        return !(x.testId === testId && x.itemId === itemId);
      }));
    },

    /* Newest first, last 20 sittings. */
    history: function () { return read(KEY.history, []); },
    /* Adds a sitting, or replaces it after a self-assessment changed. */
    saveHistory: function (entry) {
      var all = read(KEY.history, []);
      var i = all.map(function (x) { return x.at; }).indexOf(entry.at);
      if (i === -1) all.unshift(entry); else all[i] = entry;
      GG.saveRaw(KEY.history, all.slice(0, 20));
      GG.Store.touch();
    }
  };
})(window.GG);
