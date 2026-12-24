/* help.js - puts a small English line under German instructions, buttons and
   feedback. The line is drawn by CSS from data-en, so the German stays as it is. */
(function (GG) {
  'use strict';

  /* The setting wins; without one, help is on for A1 and A2 learners. */
  function wanted(setting, levels) {
    if (setting === true || setting === false) return setting;
    return levels.some(function (l) { return l === 'A1' || l === 'A2'; });
  }
  function on() { return wanted(GG.Store.settings.help, GG.activeLevels()); }

  /* German only while the clock of a timed mock is running. */
  function examRunning() {
    if (!document.body.classList.contains('view-focus')) return false;
    var s = GG.ExamStore.session();
    return !!s && s.mode === 'mock';
  }

  var SELECTOR = 'h2,h3,p,div,span,button,th,td,b,li';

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
    Array.prototype.forEach.call(app.querySelectorAll(SELECTOR), function (node) {
      var en = show ? GG.help.translate(ownText(node)) : null;
      if (en === null) { if (node.hasAttribute('data-en')) node.removeAttribute('data-en'); }
      else if (node.getAttribute('data-en') !== en) node.setAttribute('data-en', en);
    });
  }

  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () {
    /* Screens redraw themselves often; follow every change to the page. */
    new MutationObserver(annotate).observe(document.getElementById('app'),
      { childList: true, subtree: true, characterData: true });
    annotate();
  });

  GG.Help = { wanted: wanted, on: on, refresh: annotate };
})(window.GG);
