/* words.js - loads the word lists, A1 to B2, and puts them in front of data/vokabeln.js.
   Everything else keeps reading GG.data.vokabeln. The Bangla meanings and
   example sentences are in files of their own (bn-a1.json ...), fetched only when the learner chooses Bangla. */
(function (GG) {
  'use strict';
  var LEVELS = ['a1', 'a2', 'b1', 'b2'];
  var topics = [], bangla = null;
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

  function files(prefix) {
    return Promise.all(LEVELS.map(function (level) {
      return fetch('src/data/words/' + prefix + level + '.json').then(function (r) {
        if (!r.ok) throw new Error('words ' + prefix + level + ': HTTP ' + r.status);
        return r.json();
      });
    }));
  }

  function load() {
    /* Without the Bangla the cards still work: they show English. */
    var bn = GG.Help.langs().indexOf('bn') !== -1 ? fetchBangla().catch(function () {}) : null;
    GG.Help.loadNotes();
    return files('').then(function (lists) {
      topics = lists[0].topics; /* all lists use the same topics */
      GG.data.vokabeln = merge(GG.data.vokabeln, [].concat.apply([], lists.map(function (l) { return l.words; })));
      return bn;
    }).then(function (lists) { if (lists) addBangla(GG.data.vokabeln, lists); });
  }

  function fetchBangla() {
    if (!bangla) {
      bangla = files('bn-');
      bangla.catch(function () { bangla = null; });   /* try again next time */
    }
    return bangla;
  }
  function addBangla(list, files) {
    var by = {};
    files.forEach(function (f) { by[f.level] = f; });
    list.forEach(function (v) {
      var f = by[v.l], k = key(v);
      if (!f) return;
      if (!v.bn) v.bn = f.words[k];
      if (!v.exBn) v.exBn = (f.examples || {})[k];
    });
  }
  /* The learner has just chosen Bangla. */
  function loadBangla() {
    return fetchBangla().then(function (lists) { addBangla(GG.data.vokabeln, lists); });
  }

  /* What a word means in the learner's help languages: [language, text]. English
     where there is no Bangla. */
  function meaning(v) {
    return inLangs(v.en, v.bn || (v.inf && verb(v.inf).bn));
  }
  /* The same for its example sentence. */
  function example(v) { return inLangs(v.exEn, v.exBn); }
  function inLangs(en, bn) {
    return (bn ? GG.Help.langs() : ['en']).map(function (l) { return [l, l === 'bn' ? bn : en]; });
  }
  /* The verbs of the Verben drill (data/verben.js) are all in the lists too. */
  function verb(inf) {
    return GG.data.vokabeln.filter(function (v) { return v.p === 'v' && v.w.replace(/^sich /, '') === inf.replace(/^sich /, ''); })[0] || {};
  }

  function pick(list, topic, type) {
    return list.filter(function (v) { return (!topic || v.t === topic) && (!type || kind(v) === type); });
  }

  /* Letters only: "schon" finds "schön", for keyboards without umlauts. */
  function bare(text) {
    return String(text).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  }

  /* Every German form of a word that the search should find: [label, form]. */
  function forms(v) {
    var verb = v.forms || {};
    return [['', full(v)], ['plural', v.pl], ['', v.f], ['er/sie', verb.er], ['past', verb.praet], ['past', verb.perf],
      ['comparative', v.comp], ['superlative', v.sup], ['genitive', v.gen]].concat((v.alt || []).map(function (a) { return ['also', a]; }))
      .filter(function (f) { return f[1] && typeof f[1] === 'string'; });
  }

  /* { rank, note }, or null. Rank 0 is the word itself, then a word that starts
     like the search, then any other place. note names the form that matched. */
  function match(v, query) {
    var q = GG.normalize(query), b = bare(query), best = null;
    if (!q) return { rank: 0, note: '' };
    function look(text, note) {
      var n = GG.normalize(text), p = bare(text), rank = null;
      if (n === q || n.replace(/^(der|die|das) /, '') === q) rank = 0;
      else if ((' ' + n).indexOf(' ' + q) !== -1) rank = 1;
      else if (n.indexOf(q) !== -1) rank = 2;
      else if (b && p.indexOf(b) !== -1) rank = 3;
      if (rank !== null && (!best || rank < best.rank)) best = { rank: rank, note: note };
    }
    look(v.en, '');
    if (v.bn) v.bn.split(/[,;]\s*/).concat(v.bn).forEach(function (bn) { look(bn, ''); });
    v.en.split(/[,;/]\s*/).forEach(function (en) { look(en.replace(/^(to|the|a|an) /, ''), ''); });
    forms(v).forEach(function (f) { look(f[1], f[0] ? f[0] + ': ' + f[1] : f[1] === full(v) ? '' : f[1]); });
    return best;
  }

  /* Best matches first; otherwise the list keeps its order. */
  function search(list, query) {
    return list.map(function (v, i) { return { word: v, hit: match(v, query), at: i }; })
      .filter(function (x) { return x.hit; })
      .sort(function (a, b) { return a.hit.rank - b.hit.rank || a.at - b.at; })
      .map(function (x) { return { word: x.word, note: x.hit.note }; });
  }

  /* "the menu, card (short)" -> menu, card; in every language the card shows. */
  function meanings(v) {
    return meaning(v).map(function (m) { return m[1]; }).join(', ').toLowerCase().replace(/\(.*?\)/g, '').split(/[,;\/]/)
      .map(function (m) { return m.replace(/^\s*(to|the|a|an)\s+/, '').trim(); }).filter(Boolean);
  }

  /* Another word of the list that was typed and shares a meaning with v: right in
     itself, but not the one this card is about. */
  function twin(given, v, list) {
    var mine = meanings(v);
    return list.filter(function (x) {
      return x !== v && x.p === v.p && [full(x)].concat(x.alt || []).some(function (f) { return GG.answerMatches(given, f); }) &&
        meanings(x).some(function (m) { return mine.indexOf(m) !== -1; });
    })[0] || null;
  }

  /* Missed before, and not yet remembered for a week. c: the saved card or nothing. */
  function weak(c) { return !!c && c.lapses > 0 && c.ivl < 7; }

  GG.Words = { search: search, weak: weak, twin: twin, load: load, loadBangla: loadBangla, addBangla: addBangla, meaning: meaning, example: example, merge: merge, pick: pick, kind: kind, key: key, full: full, spoken: spoken,
    topics: function () { return topics; } };
})(window.GG);
