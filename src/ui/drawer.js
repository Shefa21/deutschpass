/* drawer.js - the collapsible "Rules & tips" panel. It is help, so it is
   not available while a timed full mock is on screen or its clock is running. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;
  var LEVELS = ['A1', 'A2', 'B1', 'B2'], HIGH = ['C1', 'C2'];   /* C1 and C2: exam tips and exam day only */

  /* s: the saved sitting or null; onExam: an exam screen is showing. */
  function allowed(s, onExam, now) {
    if (!s || s.mode !== 'mock' || s.phase === 'finished') return true;
    if (onExam) return false;
    var end = s.phase === 'prep' ? s.prepEndAt : s.phase === 'run' ? s.endAt : 0;
    return !(end > now);
  }

  /* An open book. Icon: Lucide "book-open" (ISC licence). */
  var BOOK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';
  var NAME = 'Rules & tips', LOOK = 'Look things up';
  var toggle, panel, scrim, level = null, tab = 'tips', at = 0, here = null, open = false, from = null;

  function onExam() { return document.body.classList.contains('view-exam'); }

  /* Where the learner is, to open the matching notes first. */
  function context() {
    var s = GG.ExamStore.session();
    if (onExam() && s && s.phase !== 'finished') {
      var found = /-(a1|a2|b1|b2|c1|c2)-/i.exec(s.testId);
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
    text.appendChild(GG.Help.bangla(title) ? GG.WordCard.note(title, 'guide-title', 'span') : el('span', 'guide-title', title));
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

  /* A small table; the first row is the heading. lang: German unless said otherwise. */
  function forms(rows, lang) {
    var box = el('div', 'guide-table'), t = el('table');
    rows.forEach(function (cells, r) {
      var tr = el('tr');
      cells.forEach(function (c) { tr.appendChild(GG.Help.bangla(c) ? GG.WordCard.note(c, '', r ? 'td' : 'th') : el(r ? 'td' : 'th', '', c)); });
      t.appendChild(tr);
    });
    t.lang = lang || 'de';
    box.appendChild(t);
    return box;
  }

  function draw() {
    var where = context();
    level = level || where.level || 'A1';
    clear(panel);

    var top = el('div', 'guide-top');
    var head = el('div', 'guide-head');
    var names = el('div', '');
    names.appendChild(el('h2', '', NAME));
    names.appendChild(el('p', 'guide-sub', LOOK + ': short notes and phrases for your exam'));
    head.appendChild(names);
    var shut = el('button', 'btn ghost sm guide-close', '✕');
    shut.setAttribute('aria-label', 'Close');
    shut.addEventListener('click', function () { leave(); });
    head.appendChild(shut);
    top.appendChild(head);
    top.appendChild(choices('guide-tabs', 'Section', [['tips', 'Exam tips'], ['grammar', 'Grammar'], ['phrases', 'Phrases'], ['day', 'Exam day']], tab,
      function (t) { tab = t; at = 0; here = null; }));
    if (tab === 'phrases') top.appendChild(el('p', 'guide-sub', 'Redemittel for A1 and up, by situation. Tap a phrase to hear it.'));
    else top.appendChild(choices('guide-levels', 'Level', (tab === 'grammar' ? LEVELS : LEVELS.concat(HIGH)).map(function (l) { return [l, l]; }), tab === 'grammar' ? GG.drillLevel(level) : level,
      function (l) { level = l; at = 0; here = null; }));
    panel.appendChild(top);

    panel.appendChild(el('div', 'guide-list'));

    if (tab === 'tips') {
      var extra = HIGH.indexOf(level) !== -1 ? GG.guide.exam[where.exam.split('-')[0].replace('combined', 'goethe') + '-' + level.toLowerCase()]
        : level.toLowerCase() === where.exam.split('-')[1] ? GG.guide.exam[where.exam] || {} : {};
      Object.keys(GG.guide.strategy).forEach(function (m) {
        var entry = GG.guide.strategy[m], tips = entry[1].concat(extra[m] || []);
        var body = section(MODULES[m][0], entry[0], MODULES[m][1] + ' · ' + tips.length + ' tips', m === where.module);
        body.appendChild(points(tips));
      });
    } else if (tab === 'phrases') {
      GG.guide.phrases.forEach(function (g, i) {
        var body = section(g.icon, g.title, g.de, i === 0);
        body.appendChild(GG.Phrases.list(g, true));
        var row = el('div', 'guide-links');
        g.skills.forEach(function (skill) {
          var b = el('button', 'btn ghost sm', 'Practise ' + MODULES[skill][1].toLowerCase() + ' →');
          b.addEventListener('click', function () { show(false); GG.go(skill); window.scrollTo(0, 0); });
          row.appendChild(b);
        });
        body.appendChild(row);
      });
    } else if (tab === 'day') {
      day(where.exam.split('-')[0]);
    } else {
      var lv = GG.drillLevel(level);
      GG.guide.grammar[lv].forEach(function (g, i) {
        var body = section(g.icon, g.title, g.topics.length + (g.topics.length === 1 ? ' rule' : ' rules'), i === at);
        g.topics.forEach(function (topic, k) {
          body.appendChild(GG.WordCard.note(topic[0], 'guide-topic' + (i === at && k === here ? ' guide-here' : ''), 'h3'));
          body.appendChild(GG.WordCard.note(topic[1], '', 'p'));
          if (topic[3]) body.appendChild(forms(topic[3]));
          /* The same tappable lines as the phrases: German to hear, English below. */
          var examples = el('div', 'guide-examples');
          examples.appendChild(GG.Phrases.list({ lines: topic[2] }, true));
          body.appendChild(examples);
          var x = GG.Rules.exercise(lv, g.title, topic[0]);
          if (x) body.appendChild(practise(x));
        });
      });
    }
  }

  /* The way from a rule to its exercise. */
  function practise(x) {
    var row = el('div', 'guide-links'), b = el('button', 'btn ghost sm', 'Practise this →');
    b.addEventListener('click', function () { show(false); GG.Rules.practise(x); window.scrollTo(0, 0); });
    row.appendChild(b);
    return row;
  }

  function points(list) {
    var ul = el('ul', 'points');
    list.forEach(function (t) { ul.appendChild(el('li', '', t)); });
    return ul;
  }

  /* The exam-day checklist. first: the exam the learner has chosen. */
  function day(first) {
    var d = GG.guide.examDay, icons = { bring: '🎒', arrive: '🕗', breaks: '☕', time: '⏱' };
    function add(key, open_) { section(icons[key], d[key][0], d[key][1], open_).appendChild(points(d[key][2])); }
    add('bring', true);
    add('arrive');
    var body = section('🧭', 'Order of the modules', 'Goethe and ÖSD ' + level), asked = level;
    add('breaks');
    add('time');
    var list = panel.querySelector('.guide-list');
    list.appendChild(el('p', 'guide-sub', 'Exam centres can change the order and have rules of their own. What your invitation says always counts.'));
    GG.ExamStore.library().then(function (lib) {
      if (asked !== level) return;
      var at = '-' + level.toLowerCase(), ids = ['goethe' + at, 'oesd' + at];
      if (first === 'oesd') ids.reverse();
      /* A second ÖSD exam at the same level. */
      ids.concat('oesd' + at + '-at').forEach(function (id) {
        var spec = GG.Session.resolveSpec(lib.specs, id);
        if (!spec) return;
        body.appendChild(el('h3', 'guide-topic', GG.StudyPlan.BODIES[id.split('-')[0]] + ' ' + level + (/-at$/.test(id) ? ' Österreich' : '')));
        body.appendChild(forms([['', 'Module', 'Minutes']].concat(GG.Session.timetable(spec, true).map(function (t, i) {
          return [String(i + 1), t.modules.map(function (m) { return GG.StudyPlan.NAMES[m]; }).join(' + '),
            t.minutes + (t.prep ? ', plus ' + t.prep + ' to prepare' : '')];
        })), 'en'));
        body.appendChild(el('p', '', d.pause[id] || 'Ask your exam centre whether there are breaks.'));
      });
    }).catch(function () { body.appendChild(el('p', '', 'The times did not load. Check your connection.')); });
  }

  /* Scrolls to the rule that was asked for, or to its section. */
  function aim() {
    scroll();
    requestAnimationFrame(scroll);      /* the Bangla can make the title taller */
  }
  function scroll() {
    var item = panel.querySelector('.guide-here') || (at && panel.querySelector('.guide-item[open]'));
    if (!item) { panel.scrollTop = 0; return; }
    var top = item.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
    panel.scrollTop = top - panel.querySelector('.guide-top').offsetHeight - 10;
  }

  /* where: { tab, level, at: which grammar section is open, here: which rule in it },
     or nothing for the exam tips. */
  function show(value, where) {
    open = value;
    if (open) {
      level = where ? where.level : null; tab = where ? where.tab : 'tips'; at = where && where.at || 0;
      here = where && where.here !== undefined ? where.here : null;
      draw();
      GG.Help.loadNotes().then(function (fresh) { if (fresh && open) { draw(); aim(); } });
    }
    panel.hidden = !open;
    scrim.hidden = !open;
    document.body.classList.toggle('guide-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) return;
    panel.querySelector('.guide-close').focus();
    aim();
  }

  /* Closes, and puts the focus back on the button that opened the drawer. */
  function leave() {
    show(false);
    (from && from.isConnected ? from : toggle).focus();
    from = null;
  }

  function sync() {
    var ok = allowed(GG.ExamStore.session(), onExam(), Date.now());
    if (!ok && open) show(false);
    toggle.hidden = !ok;
  }

  function init() {
    toggle = el('button', 'guide-toggle');
    toggle.innerHTML = BOOK;
    var label = el('span', 'guide-label');
    label.appendChild(el('span', '', NAME));
    label.appendChild(el('span', 'guide-look', LOOK));
    toggle.appendChild(label);
    toggle.setAttribute('aria-label', NAME);
    toggle.setAttribute('aria-controls', 'guide');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function () {
      sync();
      from = null;
      if (!toggle.hidden) show(!open);
    });
    panel = el('aside', 'guide');
    panel.id = 'guide';
    panel.hidden = true;
    panel.setAttribute('aria-label', NAME);
    panel.tabIndex = -1;      /* a click on the text keeps the keyboard in here */
    /* Keys pressed in here must not also drive the drill underneath. */
    panel.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Escape') leave();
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

  /* Not while a mock is running. */
  function ready() { sync(); return !toggle.hidden; }

  /* Opens one section directly, at one of its rules if given; button: where the focus returns to. */
  function openAt(t, lv, button, index, rule) {
    if (!ready()) return;
    from = button || null;
    show(true, { tab: t, level: lv, at: index, here: rule });
  }

  GG.Drawer = { allowed: allowed, ready: ready, open: openAt };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
})(window.GG);
