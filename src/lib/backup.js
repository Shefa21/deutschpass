/* backup.js - the learner's progress as one JSON file, to save or move to another browser. */
(function (GG) {
  'use strict';
  /* The login, this device's id and the weather stay out. */
  var KEYS = ['gg.progress.v1', 'gg.stats.v2', 'gg.settings.v1', 'gg.skill.v1', 'gg.drafts', 'gg.lastDrill', 'gg.theme.v1',
    'gg.exam.session.v1', 'gg.exam.lastmock.v1', 'gg.exam.config.v1', 'gg.exam.mistakes.v1', 'gg.exam.history.v1',
    'gg.exam.diagnosis.v1', 'gg.exam.plan.v1', 'gg.exam.goal.v1'];
  var PLAIN = ['gg.lastDrill', 'gg.theme.v1'];   /* words, not JSON */

  function make(storage, now) {
    var data = {};
    KEYS.forEach(function (k) { var v = storage.getItem(k); if (v !== null) data[k] = v; });
    return { app: 'deutschpass', v: 1, at: new Date(now).toISOString(), data: data };
  }

  /* The backup in `text`, or an error the learner can read. Unknown entries are dropped. */
  function read(text) {
    var b = null, data = {};
    try { b = JSON.parse(text); } catch (e) {}
    if (!b || b.app !== 'deutschpass' || b.v !== 1 || !b.data) throw new Error('This is not a DeutschPass backup file.');
    KEYS.forEach(function (k) {
      var v = b.data[k];
      if (typeof v !== 'string') return;
      if (PLAIN.indexOf(k) === -1) {
        var value = null;
        try { value = JSON.parse(v); } catch (e) {}
        if (!value || typeof value !== 'object' || (k === 'gg.settings.v1' && !Array.isArray(value.levels))) throw new Error('This backup file is damaged.');
      } else if (!/^[\w-]{1,30}$/.test(v)) return;
      data[k] = v;
    });
    if (!Object.keys(data).length) throw new Error('This backup file is empty.');
    return { at: b.at, data: data };
  }

  /* Puts the backup in place of what is there. If it does not fit, nothing changes. */
  function restore(storage, data) {
    var old = {};
    KEYS.forEach(function (k) { old[k] = storage.getItem(k); });
    function put(from) {
      KEYS.forEach(function (k) { storage.removeItem(k); });
      KEYS.forEach(function (k) { if (typeof from[k] === 'string') storage.setItem(k, from[k]); });
    }
    try { put(data); } catch (e) { put(old); throw new Error('There is not enough space in this browser for the backup.'); }
  }

  /* "Delete progress": everything the learner did, and the exam date. How the app is set up stays, and
     answers and cards are emptied by the store itself. */
  var STAYS = ['gg.progress.v1', 'gg.stats.v2', 'gg.skill.v1', 'gg.settings.v1', 'gg.theme.v1', 'gg.exam.config.v1'];
  function forget(storage) {
    KEYS.forEach(function (k) { if (STAYS.indexOf(k) === -1) storage.removeItem(k); });
  }

  GG.Backup = { KEYS: KEYS, make: make, read: read, restore: restore, forget: forget };
})(window.GG);
