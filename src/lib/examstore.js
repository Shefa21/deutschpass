/* examstore.js - loads the rules and model tests, and saves the running session.
   Its own localStorage keys, so none of this goes through account sync. */
(function (GG) {
  'use strict';
  var KEY = { session: 'gg.exam.session.v1', config: 'gg.exam.config.v1' };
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

  /* { specs, tests: [test, ...] } */
  function library() {
    return Promise.all([json('src/data/specs.json'), json('src/data/exams/index.json')])
      .then(function (r) {
        return Promise.all(r[1].tests.map(function (f) { return json('src/data/exams/' + f); }))
          .then(function (tests) { return { specs: r[0], tests: tests }; });
      });
  }

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }

  GG.ExamStore = {
    library: library,
    session: function () { var s = read(KEY.session, null); return s && s.v === 1 ? s : null; },
    saveSession: function (s) { GG.saveRaw(KEY.session, s); },
    clearSession: function () { try { localStorage.removeItem(KEY.session); } catch (e) {} },
    config: function () {
      var c = read(KEY.config, {});
      return {
        body: c.body || 'goethe', level: c.level || 'A1', mode: c.mode || 'mock',
        module: c.module || 'lesen', timed: c.timed !== false, testId: c.testId || null
      };
    },
    saveConfig: function (c) { GG.saveRaw(KEY.config, c); }
  };
})(window.GG);
