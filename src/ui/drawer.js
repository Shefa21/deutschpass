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

  var toggle, panel, scrim, level = null, tab = 'tips', open = false;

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

  /* What each module is, for the line under its German name. */
  var MODULES = {
    lesen: ['📖', 'Reading'], hoeren: ['🎧', 'Listening'], schreiben: ['✏️', 'Writing'], sprechen: ['💬', 'Speaking']
  };

  /* One card: badge, title, a line underneath. Only one is open at a time. */
  function section(badge, title, sub, open_) {
    var d = el('details', 'guide-item');
    d.name = 'guide';
    d.open = !!open_;
    var sum = el('summary', '');
    sum.appendChild(el('span', 'guide-badge', badge));
    var text = el('span', 'guide-titles');
    text.appendChild(el('span', 'guide-title', title));
    text.appendChild(el('span', 'guide-sub', sub));
    sum.appendChild(text);
    d.appendChild(sum);
    var body = el('div', 'guide-body');
    d.appendChild(body);
    panel.querySelector('.guide-list').appendChild(d);
    return body;
  }

  function choices(cls, label, items, current, pick) {
    var row = el('div', cls);
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);
    items.forEach(function (it) {
      var b = el('button', it[0] === current ? 'on' : '', it[1]);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(it[0] === current));
      b.addEventListener('click', function () {
        pick(it[0]);
        draw();
        var again = panel.querySelector('.' + cls + ' .on');
        if (again) again.focus();
      });
      row.appendChild(b);
    });
    return row;
  }

  function draw() {
    var where = context();
    level = level || where.level || 'A1';
    clear(panel);

    var top = el('div', 'guide-top');
    var head = el('div', 'guide-head');
    var names = el('div', '');
    names.appendChild(el('h2', '', 'Grammar & Strategy'));
    names.appendChild(el('p', 'guide-sub', 'Short notes for your exam'));
    head.appendChild(names);
    var shut = el('button', 'btn ghost sm guide-close', '✕');
    shut.setAttribute('aria-label', 'Close');
    shut.addEventListener('click', function () { show(false); toggle.focus(); });
    head.appendChild(shut);
    top.appendChild(head);
    top.appendChild(choices('guide-tabs', 'Section', [['tips', 'Exam tips'], ['grammar', 'Grammar']], tab,
      function (t) { tab = t; }));
    top.appendChild(choices('guide-levels', 'Level', LEVELS.map(function (l) { return [l, l]; }), level,
      function (l) { level = l; }));
    panel.appendChild(top);

    panel.appendChild(el('div', 'guide-list'));

    if (tab === 'tips') {
      var extra = level.toLowerCase() === where.exam.split('-')[1] ? GG.guide.exam[where.exam] || {} : {};
      Object.keys(GG.guide.strategy).forEach(function (m) {
        var entry = GG.guide.strategy[m], tips = entry[1].concat(extra[m] || []);
        var body = section(MODULES[m][0], entry[0], MODULES[m][1] + ' · ' + tips.length + ' tips', m === where.module);
        var ul = el('ul', 'points');
        tips.forEach(function (t) { ul.appendChild(el('li', '', t)); });
        body.appendChild(ul);
      });
    } else {
      GG.guide.grammar[level].forEach(function (topic, i) {
        var body = section(String(i + 1), topic[0], level + ' grammar', i === 0);
        body.appendChild(el('p', '', topic[1]));
        var examples = el('div', 'guide-examples');
        examples.lang = 'de';
        topic[2].forEach(function (example) { examples.appendChild(el('p', '', example)); });
        body.appendChild(examples);
      });
    }
  }

  function show(value) {
    open = value;
    if (open) { level = null; tab = 'tips'; draw(); }
    panel.hidden = !open;
    scrim.hidden = !open;
    document.body.classList.toggle('guide-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('.guide-close').focus();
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
    scrim = el('div', 'guide-scrim');
    scrim.hidden = true;
    scrim.addEventListener('click', function () { show(false); });
    document.body.appendChild(toggle);
    document.body.appendChild(scrim);
    document.body.appendChild(panel);
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setInterval(sync, 1000);   /* a clock can run out while nothing else changes */
    sync();
  }

  GG.Drawer = { allowed: allowed };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
})(window.GG);
