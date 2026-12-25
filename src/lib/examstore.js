/* examstore.js - loads the rules and model tests, and saves the running session.
   Its own localStorage keys. With an account, only the history (the results) is synced. */
(function (GG) {
  'use strict';
  var KEY = {
    session: 'gg.exam.session.v1', lastMock: 'gg.exam.lastmock.v1', config: 'gg.exam.config.v1',
    mistakes: 'gg.exam.mistakes.v1', history: 'gg.exam.history.v1',
    diagnosis: 'gg.exam.diagnosis.v1', plan: 'gg.exam.plan.v1', goal: 'gg.exam.goal.v1'
  };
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

  GG.ExamStore = {
    library: library, twins: twins,
    session: function () { var s = read(KEY.session, null); return s && s.v === 1 ? s : null; },
    saveSession: function (s) { GG.saveRaw(KEY.session, s); },
    clearSession: function () { try { localStorage.removeItem(KEY.session); } catch (e) {} },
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
