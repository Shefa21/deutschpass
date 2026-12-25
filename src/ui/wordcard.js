/* wordcard.js - everything about one word: forms, example, article rule. Used on
   the back of a flashcard, in the word browser and by the Artikel drill. */
(function (GG) {
  'use strict';
  var el = GG.el;

  /* For nouns without their own note, such as words added in data/vokabeln.js. */
  var ENDINGS = [
    [/(ung|heit|keit|schaft|tät)$/, 'die', 'are always die'], [/(ion|ik|ur|enz|anz|ei)$/, 'die', 'are nearly always die'],
    [/(chen|lein)$/, 'das', 'are always das'], [/(um|ment)$/, 'das', 'are nearly always das'],
    [/(ling|ismus)$/, 'der', 'are always der'], [/(er)$/, 'der', 'for people and tools are der'],
    [/(e)$/, 'die', 'are usually die']
  ];
  var COLOUR = { der: 'blue', die: 'red', das: 'green' };

  /* Why a noun has its article, and how to remember it. */
  function why(v) {
    if (v.rule) return { rule: v.rule, trick: v.trick || '' };
    for (var i = 0; i < ENDINGS.length; i++) {
      var m = ENDINGS[i][0].exec(v.w);
      if (m && ENDINGS[i][1] === v.a) {
        return { rule: 'Nouns ending in -' + m[1] + ' ' + ENDINGS[i][2] + '.', trick: 'Say them together: ' + v.a + ' … -' + m[1] + ', ' + v.a + ' ' + v.w + '.' };
      }
    }
    return { rule: 'No strict ending rule. Memorize it with the article: ' + v.a + ' ' + v.w + '.',
      trick: 'Picture it in ' + COLOUR[v.a] + ', the colour of ' + v.a + ' in this app.' };
  }

  /* What the word means, in the help languages. It follows a change of language. */
  function meaning(v, cls, tag) { return told(GG.Words.meaning, v, cls, tag); }
  function told(tell, v, cls, tag) {
    var box = el(tag || 'div', 'meaning ' + cls);
    box.word = v;
    box.tell = tell;
    fill(box);
    return box;
  }
  /* An English note or label in the help languages. */
  function note(text, cls, tag) { return told(GG.Help.tell, text, 'note ' + cls, tag); }
  function fill(box) {
    GG.clear(box);
    box.tell(box.word).forEach(function (m) {
      var s = el('span');
      s.lang = m[0];
      if (m[2]) s.appendChild(el('b', '', m[2] + ' '));
      s.appendChild(document.createTextNode(m[1]));
      box.appendChild(s);
    });
  }
  function retell() {
    Array.prototype.forEach.call(document.querySelectorAll('.meaning'), function (box) { if (box.word) fill(box); });
  }

  /* The short grey line under the word, as in a dictionary. */
  function formsLine(v) {
    if (v.forms) return [v.forms.er, v.forms.praet, v.forms.perf].join(', ');
    if (v.comp) return [v.comp, v.sup].join(', ');
    if (v.p === 'n' && v.pl) return 'die ' + v.pl;
    if (v.num === 'pl') return 'plural only';
    if (v.num === 'sg') return 'no plural';
    return '';
  }

  function verbType(v) {
    return [v.kind].concat(v.sep ? 'separable' : [], v.refl ? 'reflexive' : [], v.aux === 'sein' ? 'Perfekt with sein' : 'Perfekt with haben').join(' · ');
  }

  /* [label, value, language] */
  function rows(v) {
    var r = [];
    function add(label, value, lang) { if (value) r.push([label, value, lang || 'de']); }
    if (v.p === 'n') {
      if (v.num !== 'pl') add('Singular', GG.Words.full(v));
      if (v.num === 'pl') add('Plural', 'die ' + v.w); else if (v.pl) add('Plural', 'die ' + v.pl);
      if (v.num) add('Number', v.num === 'pl' ? 'only used in the plural' : 'normally only used in the singular', 'en');
      if (v.a === 'der' && v.gen && !/noun|adjective/.test(v.note || '')) add('Accusative', 'den ' + v.w);
      add('Genitive', v.gen);
      add('Female form', v.f);
    } else if (v.forms) {
      add('er / sie / es', v.forms.er);
      add('Past (Präteritum)', v.forms.praet);
      add('Perfect (Perfekt)', v.forms.perf);
      add('Type', verbType(v), 'en');
    } else {
      add('Comparative', v.comp);
      add('Superlative', v.sup);
    }
    add('Good to know', v.note, 'en');
    return r;
  }

  function speaker(text, label) {
    var b = el('button', 'speak', '🔊');
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', function () { GG.Speech.say(text); });
    return b;
  }

  function articleNote(v) {
    var w = why(v), box = el('div', 'word-why edge-' + v.a);
    box.lang = 'en';
    [['Why ' + v.a + '?', w.rule], ['Memory trick', w.trick]].forEach(function (x) {
      if (!x[1]) return;
      box.appendChild(told(function (text) {
        return GG.Help.tell(text).map(function (m) { return m.concat(m[0] === 'bn' ? GG.Help.bangla(x[0]) : x[0]); });
      }, x[1], 'note', 'p'));
    });
    return box;
  }

  /* o.verdict: a node shown under the word. o.compact: without the word itself. */
  function details(v, o) {
    o = o || {};
    var box = el('div', 'word-full');
    if (!o.compact) {
      var head = el('div', 'word-head');
      var term = el('div', 'term de');
      term.lang = 'de';
      if (v.a) { term.appendChild(el('span', 'art-text-' + v.a, v.a)); term.appendChild(document.createTextNode(' ' + v.w)); }
      else term.textContent = v.w;
      head.appendChild(term);
      head.appendChild(speaker(GG.Words.spoken(v), 'Listen to the word'));
      box.appendChild(head);
    }
    var line = formsLine(v);
    if (line) box.appendChild(el('div', 'word-forms', line));
    if (!o.compact) box.appendChild(meaning(v, 'word-en'));
    if (o.verdict) box.appendChild(o.verdict);

    var ex = el('div', 'word-ex');
    var de = el('div', 'example', v.ex + ' ');
    de.lang = 'de';
    de.appendChild(speaker(v.ex, 'Listen to the example'));
    ex.appendChild(de);
    ex.appendChild(told(GG.Words.example, v, 'word-ex-tr muted sm center-text'));
    box.appendChild(ex);

    var list = rows(v);
    if (list.length) {
      var dl = el('dl', 'word-table');
      list.forEach(function (r) {
        var pair = el('div');
        var dt = pair.appendChild(el('dt'));
        dt.appendChild(note(r[0], '', 'div'));
        var dd = el('dd', '', r[2] === 'en' ? '' : r[1]);
        if (r[2] === 'en') dd.appendChild(note(r[1], '', 'div'));
        dd.lang = r[2];
        pair.appendChild(dd);
        dl.appendChild(pair);
      });
      box.appendChild(dl);
    }
    if (v.a && v.num !== 'pl') box.appendChild(articleNote(v));
    return box;
  }

  GG.WordCard = { details: details, meaning: meaning, retell: retell, why: why, rows: rows, formsLine: formsLine, articleNote: articleNote, note: note, speaker: speaker };
})(window.GG);
