/* help.js - puts a small English or Bangla line, or both, under German instructions,
   buttons and feedback. The line is drawn by CSS from data-help, so the German stays as it is. */
(function (GG) {
  'use strict';

  /* The setting wins; without one, help is on for A1 and A2 learners. */
  function wanted(setting, levels) {
    if (setting === true || setting === false) return setting;
    return levels.some(function (l) { return l === 'A1' || l === 'A2'; });
  }
  function on() { return wanted(GG.Store.settings.help, GG.activeLevels()); }

  /* The languages to show, English unless the learner chose otherwise. */
  function langs() {
    var l = GG.Store.settings.help === false ? 'en' : GG.Store.settings.helpLang;
    return l === 'bn' ? ['bn'] : l === 'both' ? ['en', 'bn'] : ['en'];
  }

  /* The same as words, for a text that is copied into an AI chat. */
  function tongue() { return { en: 'simple English', bn: 'simple Bangla', 'en bn': 'simple English and then in simple Bangla' }[langs().join(' ')]; }

  /* 'off', 'en', 'bn' or 'both'. */
  function choice() { return !on() ? 'off' : langs().length > 1 ? 'both' : langs()[0]; }
  function choose(v) {
    GG.Store.setSetting('help', v !== 'off');
    if (v !== 'off') GG.Store.setSetting('helpLang', v);
    annotate();
    GG.WordCard.retell();
    GG.Menus.refresh();
    if (langs().indexOf('bn') === -1) return;
    GG.Words.loadBangla().then(GG.WordCard.retell, function () {});
    loadNotes();
  }

  /* The Bangla for the menus, tips and exam hints, the grammar guide and the notes on the word cards is
     big, so it is fetched only for Bangla. It is found by the English text. */
  var notes = {}, fetched = null;
  function addNotes(file) {
    [file.words, file.grammar, file.tables].forEach(function (part) { for (var k in part) notes[k] = part[k]; });
    for (var de in file.examples) GG.help.bn.phrases[de] = file.examples[de];
  }
  /* Resolves to true when the notes have just arrived. */
  function loadNotes() {
    if (langs().indexOf('bn') === -1 || fetched) return Promise.resolve(false);
    fetched = Promise.all(['notes-bn', 'menu-bn', 'hints-bn'].map(function (name) {
      return fetch('src/data/' + name + '.json').then(function (r) {
        if (!r.ok) throw new Error(name + ': HTTP ' + r.status);
        return r.json();
      });
    }));
    return fetched.then(function (files) {
      addNotes(files[0]);
      GG.Menus.add(files[1]);
      GG.Menus.add(files[2]);
      GG.WordCard.retell();
      GG.Menus.refresh();
      return true;
    })
      .catch(function () { fetched = null; return false; });   /* try again next time */
  }
  /* "regular · separable" is looked up piece by piece. */
  function bangla(text) {
    var parts = text.split(' · ').map(function (t) { return notes.hasOwnProperty(t) ? notes[t] : ''; });
    return parts.every(Boolean) ? parts.join(' · ') : '';
  }
  /* An English note in the help languages: [language, text]. English where there is no Bangla. */
  function tell(text) {
    var bn = bangla(text);
    return (bn && bn !== text ? langs() : ['en']).map(function (l) { return [l, l === 'bn' ? bn : text]; });
  }

  /* One text for one element. Two short lines share a row. */
  function line(text, inline) {
    var all = langs().map(function (l) { return GG.help.translate(text, l); }).filter(Boolean);
    if (!all.length) return null;
    return all.join(inline || all.join('').length <= 34 ? ' · ' : '\n');
  }

  /* German only while the clock of a timed mock is running. */
  function examRunning() {
    if (!document.body.classList.contains('view-focus')) return false;
    var s = GG.ExamStore.session();
    return !!s && s.mode === 'mock';
  }

  var SELECTOR = 'h2,h3,p,div,span,button,th,td,b,li,summary';

  /* The words being learned are no instructions, even when they read the same (Name, Pause). */
  var WORDS = '.word-item-de,.term,.meaning';

  function ownText(node) {
    for (var c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3 && c.nodeValue.trim()) return c.nodeValue;
    }
    return '';
  }

  function annotate() {
    var app = document.getElementById('app');
    if (!app) return;
    var show = on() && !examRunning();
    app.classList.toggle('help-bn', langs().indexOf('bn') !== -1);
    Array.prototype.forEach.call(app.querySelectorAll(SELECTOR), function (node) {
      /* "Sprache" or "Aufgabe" have a help line only as the name of a criterion. */
      var name = node.parentNode.className === 'criterion' || (node.tagName === 'B' && node.closest('.ai-criteria'));
      var text = (name ? 'Kriterium: ' : '') + ownText(node);
      var help = show ? line(text, /^(SPAN|B)$/.test(node.tagName)) : null;
      if (help !== null && node.closest(WORDS)) help = null;
      if (help === null) { if (node.hasAttribute('data-help')) node.removeAttribute('data-help'); }
      else if (node.getAttribute('data-help') !== help) node.setAttribute('data-help', help);
    });
  }

  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () {
    /* Screens redraw themselves often; follow every change to the page. */
    new MutationObserver(annotate).observe(document.getElementById('app'),
      { childList: true, subtree: true, characterData: true });
    annotate();
  });

  GG.Help = { wanted: wanted, on: on, langs: langs, tongue: tongue, choice: choice, choose: choose, line: line,
    tell: tell, bangla: bangla, addNotes: addNotes, loadNotes: loadNotes };
})(window.GG);
