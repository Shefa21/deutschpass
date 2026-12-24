/* words.js - loads the A1 word list and puts it in front of the other levels.
   Everything else keeps reading GG.data.vokabeln. */
(function (GG) {
  'use strict';
  var topics = [];
  var KINDS = { n: 'noun', v: 'verb', adj: 'adjective' };

  function kind(v) { return KINDS[v.p] || 'other'; }
  /* Progress keys: the word itself, or its own id where two words look alike. */
  function key(v) { return v.id || v.w; }
  function full(v) { return v.a ? v.a + ' ' + v.w : v.w; }
  /* "letzt-" is read out as "letzte". */
  function spoken(v) { return v.say || full(v).replace(/-$/, ''); }

  /* A word in the new list replaces the same word at any level. */
  function merge(list, words) {
    var have = {};
    words.forEach(function (w) { have[w.a + '|' + w.w] = true; });
    return words.concat(list.filter(function (v) { return !have[(v.a || '') + '|' + v.w]; }));
  }

  function load() {
    return fetch('src/data/words/a1.json').then(function (r) {
      if (!r.ok) throw new Error('words: HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      topics = d.topics;
      GG.data.vokabeln = merge(GG.data.vokabeln, d.words);
    });
  }

  function pick(list, topic, type) {
    return list.filter(function (v) { return (!topic || v.t === topic) && (!type || kind(v) === type); });
  }

  GG.Words = { load: load, merge: merge, pick: pick, kind: kind, key: key, full: full, spoken: spoken,
    topics: function () { return topics; } };
})(window.GG);
