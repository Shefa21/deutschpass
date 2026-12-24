/* drawer.js - the collapsible Grammar & Strategy panel. It is help, so it is
   not available while a timed full mock is on screen or its clock is running. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;
  var LEVELS = ['A1', 'A2', 'B1', 'B2'];

  /* s: the saved sitting or null; onExam: an exam screen is showing. */
  function allowed(s, onExam, now) {
    if (!s || s.mode !== 'mock' || s.phase === 'finished') return true;
    if (onExam) return false;
    var end = s.phase === 'prep' ? s.prepEndAt : s.phase === 'run' ? s.endAt : 0;
    return !(end > now);
  }

  var toggle, panel, level = null, open = false;

  function onExam() { return document.body.classList.contains('view-exam'); }

  /* Where the learner is, to open the matching notes first. */
  function context() {
    var s = GG.ExamStore.session();
    if (onExam() && s && s.phase !== 'finished') {
      var found = /-(a1|a2|b1|b2)-/i.exec(s.testId);
      return { module: s.modules[s.index], level: found && found[1].toUpperCase(), exam: s.testId.replace(/-\d+$/, '') };
    }
    var cfg = GG.ExamStore.config(), hash = location.hash.slice(1);
    return { module: GG.guide.strategy[hash] ? hash : null, level: cfg.level, exam: cfg.body + '-' + cfg.level.toLowerCase() };
  }

  function section(title, open_) {
    var d = el('details', 'guide-item');
    d.open = !!open_;
    d.appendChild(el('summary', '', title));
    return d;
  }

  function draw() {
    var where = context();
    level = level || where.level || 'A1';
    clear(panel);
    var head = el('div', 'guide-head');
    head.appendChild(el('h2', '', 'Grammar & Strategy'));
    var shut = el('button', 'btn ghost sm', '✕');
    shut.setAttribute('aria-label', 'Close');
    shut.addEventListener('click', function () { show(false); toggle.focus(); });
    head.appendChild(shut);
    panel.appendChild(head);

    var chips = el('div', 'row gap wrap');
    LEVELS.forEach(function (lv) {
      var b = el('button', 'chip toggle' + (lv === level ? ' on' : ''), lv);
      b.setAttribute('aria-pressed', String(lv === level));
      b.addEventListener('click', function () { level = lv; draw(); });
      chips.appendChild(b);
    });
    panel.appendChild(chips);

    panel.appendChild(el('h3', '', 'Strategy'));
    var extra = level.toLowerCase() === where.exam.split('-')[1] ? GG.guide.exam[where.exam] || {} : {};
    Object.keys(GG.guide.strategy).forEach(function (m) {
      var entry = GG.guide.strategy[m];
      var d = section(entry[0], m === where.module);
      var ul = el('ul', 'points');
      entry[1].concat(extra[m] || []).forEach(function (t) { ul.appendChild(el('li', '', t)); });
      d.appendChild(ul);
      panel.appendChild(d);
    });

    panel.appendChild(el('h3', '', 'Grammar ' + level));
    GG.guide.grammar[level].forEach(function (topic) {
      var d = section(topic[0]);
      d.appendChild(el('p', '', topic[1]));
      topic[2].forEach(function (example) {
        var p = el('p', 'example', example);
        p.lang = 'de';
        d.appendChild(p);
      });
      panel.appendChild(d);
    });
  }

  function show(value) {
    open = value;
    if (open) { level = null; draw(); }
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  function sync() {
    var ok = allowed(GG.ExamStore.session(), onExam(), Date.now());
    if (!ok && open) show(false);
    toggle.hidden = !ok;
  }

  function init() {
    toggle = el('button', 'guide-toggle');
    toggle.appendChild(el('span', '', '📘'));
    toggle.appendChild(el('span', 'guide-label', 'Grammar & Strategy'));
    toggle.setAttribute('aria-label', 'Grammar & Strategy');
    toggle.setAttribute('aria-controls', 'guide');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function () {
      sync();
      if (!toggle.hidden) show(!open);
    });
    panel = el('aside', 'guide');
    panel.id = 'guide';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Grammar & Strategy');
    /* Keys pressed in here must not also drive the drill underneath. */
    panel.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Escape') { show(false); toggle.focus(); }
    });
    document.body.appendChild(toggle);
    document.body.appendChild(panel);
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setInterval(sync, 1000);   /* a clock can run out while nothing else changes */
    sync();
  }

  GG.Drawer = { allowed: allowed };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
})(window.GG);
