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

  /* 'off', 'en', 'bn' or 'both'. */
  function choice() { return !on() ? 'off' : langs().length > 1 ? 'both' : langs()[0]; }
  function choose(v) {
    GG.Store.setSetting('help', v !== 'off');
    if (v !== 'off') GG.Store.setSetting('helpLang', v);
    annotate();
    GG.WordCard.retell();
    if (langs().indexOf('bn') !== -1) GG.Words.loadBangla().then(GG.WordCard.retell, function () {});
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

  var SELECTOR = 'h2,h3,p,div,span,button,th,td,b,li';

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
      var help = show ? line(ownText(node), /^(SPAN|B)$/.test(node.tagName)) : null;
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

  GG.Help = { wanted: wanted, on: on, langs: langs, choice: choice, choose: choose, line: line };
})(window.GG);
