/* home.js - the landing page: seasonal hero, exam picker, progress and the skill path.
   GG.ExamHome(root, lib, { start(test, cfg), resume(), openMock(), retry(), roadmap() }) */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  var NAMES = { hoeren: 'Hören', lesen: 'Lesen', schreiben: 'Schreiben', sprechen: 'Sprechen' };
  var BODIES = [['goethe', 'Goethe'], ['oesd', 'ÖSD'], ['combined', 'Combined']];
  var LEVELS = ['A1', 'A2', 'B1', 'B2'], HIGH = ['C1', 'C2'];
  var GREETING = {
    spring: ['Frühlingsgefühle', 'Fresh start. A little every day goes a long way.'],
    summer: ['Schönen Sommer', 'Long days: room for one full mock this week.'],
    autumn: ['Goldener Herbst', 'Settle in. Steady practice builds exam calm.'],
    winter: ['Schöne Winterzeit', '']
  };

  var ICONS = {
    vokabeln: 'M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-5a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h5z',
    artikel: 'M5 19 10 5h1l5 14M7 14h7M18 8v11',
    verben: 'M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4',
    kasus: 'M5 5h6v6H5zM13 13h6v6h-6zM11 8h5v5M8 11v5h5',
    lesen: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
    hoeren: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h4v6H5a1 1 0 0 1-1-1zM20 14h-4v6h3a1 1 0 0 0 1-1z',
    schreiben: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    sprechen: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3'
  };
  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }
  function chips(list, value, pick) {
    var row = el('div', 'row gap wrap');
    list.forEach(function (o) {
      var b = button(o[1], 'chip toggle' + (o[0] === value ? ' on' : ''), function () { pick(o[0]); });
      b.setAttribute('aria-pressed', o[0] === value ? 'true' : 'false');
      row.appendChild(b);
    });
    return row;
  }
  function panel(cls, title) {
    var p = el('section', 'panel ' + cls);
    if (title) p.appendChild(el('h2', '', title));
    return p;
  }
  function label(text) { return el('div', 'label', text); }

  function specFor(lib, test) {
    return GG.Session.specFor(lib.specs, test);
  }
  function testsFor(lib, body, level) {
    return lib.tests.filter(function (t) {
      return t.level === level && (body === 'combined' || t.body === body);
    });
  }
  /* C1 and C2 have no drills, so they show only where there is a model test. */
  function levelsFor(lib, body) {
    return LEVELS.concat(HIGH.filter(function (lv) { return testsFor(lib, body, lv).length; }));
  }
  function mockable(lib, tests) {
    return tests.filter(function (t) { return !GG.Session.blockers(specFor(lib, t), t).length; });
  }

  /* ---------- hero ------------------------------------------------------ */
  /* What falls and piles up. Rain and snow override the season; clear and cloudy keep it. */
  var LOOK = { snow: 'winter', rain: 'rain' };
  var PILE = { winter: 'snow', autumn: 'leaves', spring: 'petals', rain: 'ripples' };

  function svg(cls, inner) {
    var box = el('div', 'pile ' + cls);
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = inner;
    return box;
  }

  /* A strip along the bottom of the hero, never taller than 32px (see CSS). */
  function pile(look) {
    var kind = PILE[look];
    if (!kind) return null;
    if (kind === 'snow') {
      return svg('pile-snow', '<svg viewBox="0 0 1200 32" preserveAspectRatio="none">' +
        '<path d="M0 32V18C90 4 170 24 290 17S470 3 600 15s210 13 320 1 200-9 280 3V32Z"/></svg>');
    }
    var box = svg('pile-' + kind, '');
    var n = kind === 'ripples' ? 14 : 70;
    for (var i = 0; i < n; i++) {
      var p = el('i');
      p.style.left = ((i * 100 / n + Math.random() * 3) % 100) + '%';
      p.style.bottom = (kind === 'ripples' ? 2 + Math.random() * 16 : Math.random() * Math.random() * 18 - 3) + 'px';
      p.style.transform = kind === 'ripples' ? '' : 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
      p.style.animationDelay = (-Math.random() * 3) + 's';
      p.style.setProperty('--size', (7 + Math.random() * 7).toFixed(1) + 'px');
      box.appendChild(p);
    }
    return box;
  }

  function greeting(now) {
    var h = now.getHours();
    var hello = h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend';
    var season = window.GGTheme.season();
    var special = now.getMonth() === 11 && now.getDate() >= 20 && now.getDate() <= 26;
    return { hello: hello + ' · ' + (special ? 'Frohe Weihnachten' : GREETING[season][0]), line: GREETING[season][1] };
  }

  GG.ExamHome = function (root, lib, on) {
    var cfg = GG.ExamStore.config();
    var note = '';

    function set(k, v) { cfg[k] = v; GG.ExamStore.saveConfig(cfg); draw(); }
    /* The level picked on this page is the drill level too; ⚙ can still mix several. */
    function setLevel(lv) { note = ''; GG.Store.setSetting('levels', [GG.drillLevel(lv)]); set('level', lv); }
    function setBody(body) {
      note = '';
      if (levelsFor(lib, body).indexOf(cfg.level) === -1) cfg.level = GG.drillLevel(cfg.level);
      set('body', body);
    }
    function showPicker() {
      var picker = root.querySelector('.p-exam');
      if (picker) picker.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }

    function running() {
      var s = GG.ExamStore.session();
      return s && s.phase !== 'finished' ? s : null;
    }

    function begin(test, options) {
      if (running() && !confirm(GG.Menus.say('Your current exam will be discarded. Continue?'))) return;
      on.start(test, options);
    }

    function quickMock() {
      var ready = mockable(lib, testsFor(lib, cfg.body === 'combined' ? 'goethe' : cfg.body, cfg.level));
      var test = ready.filter(function (t) { return t.id === cfg.testId; })[0] || ready[0];
      if (test) return begin(test, { mode: 'mock', timed: true });
      note = 'There is no full mock for this choice yet. These have one: ' + mockable(lib, lib.tests).map(function (t) {
        return t.name || GG.StudyPlan.name(t);
      }).join(', ') + '.';
      draw();
      showPicker();
    }

    /* What the rows of the "Everything for your German exam" section lead to. */
    var ACCOUNT = { signedIn: function () { GG.go('exam'); } };
    var INSIDE = {
      account: function () { GG.Account.open(ACCOUNT, 'up'); },
      level: function (lv) { setLevel(lv); GG.go('vokabeln'); window.scrollTo(0, 0); },
      mock: function (test) {
        cfg.body = test.body; cfg.mode = 'mock'; cfg.testId = test.id;
        setLevel(test.level);
        showPicker();
        root.querySelector('.p-exam .btn.primary').focus({ preventScroll: true });
      },
      guide: function (tab, from) { GG.Drawer.open(tab, cfg.level, from); }
    };

    /* ---------- exam date and study plan ---------------------------------- */
    function editGoal() {
      var goal = GG.ExamStore.goal();
      GG.Plan.edit(goal, { body: cfg.body === 'oesd' ? 'oesd' : 'goethe', level: cfg.level }, {
        save: function (g) {
          GG.ExamStore.saveGoal(g);
          cfg.body = g.body;
          setLevel(g.level);
          focusCount();
        },
        remove: function () { GG.ExamStore.clearGoal(); draw(); focusCount(); }
      });
    }

    /* Back to the countdown that is on screen: the card or the bar. */
    function focusCount() {
      Array.prototype.forEach.call(root.querySelectorAll('.count'), function (b) { if (b.offsetParent) b.focus({ preventScroll: true }); });
    }

    /* Opens one of today's tasks, at the level of the exam. */
    function openTask(plan, goal, t, from) {
      if (t.id === 'grammar') return GG.Drawer.open('grammar', goal.level, from, t.index);
      if (t.id === 'phrases' || t.id === 'day') return GG.Drawer.open(t.id, goal.level, from);
      var drill = GG.drillLevel(goal.level);
      if (GG.activeLevels().indexOf(drill) === -1) GG.Store.setSetting('levels', [drill]);
      cfg.body = goal.body;
      cfg.level = goal.level;
      GG.ExamStore.saveConfig(cfg);
      if (t.id === 'retry') return on.retry();
      if (t.id === 'mock') return begin(plan.test, { mode: 'mock', timed: true });
      if (t.id === 'module') return begin(plan.test, { mode: 'practice', module: t.module, timed: true });
      if (t.id === 'vokabeln') {
        GG.roundSize = t.cards || 0;
        GG.Store.setSetting('vocabWeak', !!t.weak);
        GG.Store.setSetting('vocabTopic', '');
        GG.Store.setSetting('vocabType', '');
      }
      GG.go(t.id);
      window.scrollTo(0, 0);
    }

    function planPanel() {
      var goal = GG.ExamStore.goal(), plan = GG.Plan.make(lib, goal);
      return plan && GG.Plan.panel(plan, goal, ICONS, {
        open: function (t, from) { openTask(plan, goal, t, from); },
        goal: function (n) { GG.Store.setSetting('goal', n); GG.refreshHeader(); draw(); }
      });
    }

    /* No plan next to an open full mock: that is exam time. */
    function inMock() { var s = running(); return !!s && s.mode === 'mock'; }

    /* New here: practice first. The mock stays, one button further. */
    function beginner() {
      var days = GG.Store.stats.days, n = 0;
      Object.keys(days).forEach(function (d) { n += GG.dayTotals(days[d]).n; });
      return GG.StudyPlan.beginner(n, GG.ExamStore.history().filter(function (h) { return h.mode === 'mock'; }).length) && n;
    }

    function carryOn() {
      if (running()) return on.resume();
      if (GG.ExamStore.mistakes().length) return on.retry();
      var last = null;
      try { last = localStorage.getItem('gg.lastDrill'); } catch (e) {}
      GG.go(last || 'vokabeln');
    }

    function hero() {
      var sky = GG.Weather.current();
      var look = LOOK[sky] || window.GGTheme.season();
      var h = el('section', 'hero' + (sky ? ' sky-' + sky : ''));
      h.appendChild(GG.Skyline.build());
      var heap = pile(look);
      if (heap) h.appendChild(heap);

      var g = greeting(new Date());
      var copy = el('div', 'hero-copy');
      copy.appendChild(el('div', 'hello', g.hello));
      copy.appendChild(el('div', 'hero-tag', 'Goethe & ÖSD · A1–C2'));
      copy.appendChild(el('h1', '', 'Walk into your German exam knowing what to expect.'));
      copy.appendChild(el('p', '', 'Goethe and ÖSD practice with real exam timing, pacing feedback and proof for every answer.' + (g.line && ' ' + g.line)));
      var cta = el('div', 'cta');
      var fresh = beginner();   /* false, or how many answers there are so far */
      var mock = button('Start Timed Full Mock', 'btn big-btn ' + (fresh === false ? 'primary' : 'glass'), quickMock);
      var practise = button(running() ? 'Resume Exam' : fresh === 0 ? 'Start Practising' : 'Continue Practice',
        'btn big-btn ' + (fresh === false ? 'glass' : 'primary'), carryOn);
      (fresh === false ? [mock, practise] : [practise, mock]).forEach(function (b) { cta.appendChild(b); });
      copy.appendChild(cta);
      h.appendChild(copy);

      var goal = GG.Store.settings.goal || 30, n = GG.Store.todayCount();
      var float = el('div', 'float-card');
      float.appendChild(label('Today'));
      float.appendChild(el('div', 'float-num', n + ' / ' + goal));
      var track = el('div', 'progress');
      var fill = el('div', 'progress-fill');
      fill.style.width = Math.min(100, 100 * n / goal) + '%';
      track.appendChild(fill);
      float.appendChild(track);
      float.appendChild(el('div', 'muted sm', n >= goal ? 'Daily goal reached ✓' : (goal - n) + ' answers to your daily goal'));
      var cards = el('div', 'hero-cards');
      if (!inMock()) cards.appendChild(GG.Plan.countdown('count-card', GG.ExamStore.goal(), editGoal));
      cards.appendChild(float);
      h.appendChild(cards);
      GG.HeroFx.start(h, look);
      return h;
    }

    /* ---------- exam picker --------------------------------------------- */
    function levelCards() {
      var all = levelsFor(lib, cfg.body), grid = el('div', 'levels' + (all.length > 4 ? ' six' : ''));
      all.forEach(function (lv) {
        var tests = testsFor(lib, cfg.body, lv);
        var kind = mockable(lib, tests).length ? ['Full mock', 'full']
          : tests.length ? ['Practice test', 'part'] : ['Skill path', 'drill'];
        var b = button('', 'level' + (cfg.level === lv ? ' on' : ''), function () { setLevel(lv); });
        b.appendChild(el('span', 'level-name', lv));
        /* Six levels in a row on a phone leave room for one word. */
        var badge = el('span', 'ready ready-' + kind[1]), at = kind[0].indexOf(' ');
        badge.appendChild(el('span', 'ready-more', kind[0].slice(0, at + 1)));
        badge.appendChild(document.createTextNode(kind[0].slice(at + 1)));
        b.appendChild(badge);
        b.setAttribute('aria-pressed', cfg.level === lv ? 'true' : 'false');
        grid.appendChild(b);
      });
      return grid;
    }

    function rules(test) {
      var spec = test ? specFor(lib, test) : GG.Session.resolveSpec(lib.specs, cfg.body + '-' + cfg.level.toLowerCase());
      if (!spec) return null;
      /* One module: only its own time, points and rules. */
      var one = cfg.mode === 'practice' && cfg.module;
      function mine(m) { return !one || m === one; }
      var box = el('div', 'rules');
      box.appendChild(el('b', '', spec.name));
      var times = el('div', 'times');
      GG.Session.timetable(spec, !one).filter(function (b) { return mine(b.modules[0]); }).forEach(function (b) {
        if (one && !cfg.timed) times.appendChild(el('span', 'time', NAMES[one] + ' · Untimed'));
        else times.appendChild(el('span', 'time', b.modules.map(function (m) { return NAMES[m]; }).join(' + ') + ' ' +
          (b.prep ? b.prep + '′ preparation + ' : '') + b.minutes + '′' + (b.modules.length > 1 ? ' together' : '')));
      });
      var floors = (spec.order || GG.Session.ORDER).filter(function (m) { return mine(m) && spec.modules[m].min && spec.groups.some(function (g) {
        return g.modules.length > 1 && g.modules.indexOf(m) !== -1;
      }); });
      box.appendChild(times);
      var groups = spec.groups.filter(function (g) { return g.modules.some(mine); });
      box.appendChild(el('div', 'muted sm', (one && groups[0].modules.length > 1 ? 'Counts towards: ' : 'Pass: ') + groups.map(function (g) {
        return g.label + ' ' + g.pass + '/' + g.max;
      }).join(' and ') + (floors.length ? ', with at least ' + floors.map(function (m) {
        return NAMES[m] + ' ' + spec.modules[m].min + '/' + spec.modules[m].rawMax;
      }).join(', ') : '') + ' · Dictionary ' +
        (spec.dictionary === null ? 'not confirmed' : spec.dictionary ? 'allowed' + (spec.dictionaryNote ? ' (' + spec.dictionaryNote + ')' : '') : 'not allowed')));
      var each = !mine('schreiben') ? [] : spec.modules.schreiben.parts.filter(function (p) { return p.min; });
      if (each.length) box.appendChild(el('div', 'muted sm', 'Schreiben: at least ' + each.map(function (p, i) {
        return p.min + '/' + lib.specs.rubrics[p.score.rubric].max + ' in text ' + (i + 1);
      }).join(' and ') + ', or the whole module counts 0.'));
      return box;
    }

    function picker() {
      var p = panel('p-exam', 'Your exam');
      p.appendChild(label('Exam body'));
      p.appendChild(chips(BODIES, cfg.body, setBody));
      var levels = el('div', 'pick-level');
      levels.appendChild(label('Level'));
      levels.appendChild(levelCards());
      p.appendChild(levels);
      p.appendChild(label('Mode'));
      p.appendChild(chips([['mock', 'Timed full mock'], ['practice', 'Single module']], cfg.mode,
        function (v) { set('mode', v); }));
      if (cfg.mode === 'practice') {
        p.appendChild(label('Module'));
        p.appendChild(chips(GG.Session.ORDER.map(function (m) { return [m, NAMES[m]]; }), cfg.module,
          function (v) { set('module', v); }));
        p.appendChild(chips([[true, 'Timed'], [false, 'Untimed']], cfg.timed, function (v) { set('timed', v); }));
      }
      var tests = testsFor(lib, cfg.body, cfg.level);
      var test = tests.filter(function (t) { return t.id === cfg.testId; })[0] || tests[0];
      var box = (cfg.body !== 'combined' || (test && cfg.mode === 'practice')) && rules(test);
      if (box) p.appendChild(box);
      var reason = '';
      if (cfg.mode === 'mock' && cfg.body === 'combined') {
        reason = 'Pick Goethe or ÖSD for a full mock: their pass rules differ.';
      } else if (!test) {
        reason = 'No model test for this choice yet. The skill path covers ' + cfg.level + '.';
        var other = cfg.body === 'goethe' ? 'oesd' : 'goethe';
        if (testsFor(lib, other, cfg.level).length) reason += ' ' + GG.StudyPlan.BODIES[other] + ' ' + cfg.level + ' has one: pick it above.';
      } else if (cfg.mode === 'mock' && GG.Session.blockers(specFor(lib, test), test).length) {
        reason = 'Practice only: some official rules for this exam are not confirmed.';
      }
      if (tests.length > 1) {
        p.appendChild(label('Test'));
        p.appendChild(chips(tests.map(function (t) { return [t.id, t.title]; }), test.id,
          function (v) { set('testId', v); }));
      }
      if (reason || note) p.appendChild(el('p', 'muted sm', reason || note));
      /* No model test at this level: lead to what there is instead of a dead button. */
      if (!test) {
        p.appendChild(button('Go to the ' + cfg.level + ' skill path', 'btn primary wide', function () {
          root.querySelector('.p-path').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }));
        return p;
      }
      var name = test.title;
      if (cfg.mode === 'practice') {
        var time = specFor(lib, test).modules[cfg.module];
        name = NAMES[cfg.module] + ' · ' + (cfg.timed ? (time.prepMinutes || 0) + time.minutes + ' min' : 'Untimed');
      }
      var start = button(reason ? 'Start' : 'Start ' + name, 'btn primary wide', function () {
        begin(test, { mode: cfg.mode, module: cfg.module, timed: cfg.timed });
      });
      start.disabled = !!reason;
      p.appendChild(start);
      return p;
    }

    /* ---------- side panels --------------------------------------------- */
    function stat(value, name) {
      var s = el('div', 'stat-box');
      s.appendChild(el('b', '', String(value)));
      s.appendChild(el('span', 'muted sm', name));
      return s;
    }

    function progressPanel() {
      var p = panel('p-stats', 'Your progress');
      var grid = el('div', 'stat-grid');
      var acc = GG.Store.todayAccuracy();
      grid.appendChild(stat('🔥 ' + GG.Store.streak(), 'day streak'));
      grid.appendChild(stat('★ ' + GG.Store.xp(), 'XP'));
      grid.appendChild(stat(GG.dueCount(), 'words to review'));
      grid.appendChild(stat(acc === null ? '–' : acc + '%', 'right today'));
      p.appendChild(grid);
      return p;
    }

    function mockPanel() {
      var p = panel('p-mock', 'Last mock');
      var last = GG.ExamStore.history().filter(function (h) { return h.mode === 'mock'; })[0];
      if (!last) {
        p.appendChild(el('p', 'muted sm', 'Nothing yet. A full mock shows your scores and your pace.'));
        return p;
      }
      p.appendChild(el('div', 'muted sm', last.title + ' · ' + new Date(last.at).toLocaleDateString()));
      GG.Session.ORDER.forEach(function (m) {
        var r = last.modules[m];
        if (!r) return;
        var row = el('div', 'score-row');
        row.appendChild(el('span', '', NAMES[m]));
        var bar = el('div', 'progress');
        var fill = el('div', 'progress-fill');
        var marked = typeof r.points === 'number' && r.max;
        fill.style.width = r.total ? (100 * r.right / r.total) + '%' : marked ? (100 * r.points / r.max) + '%' : '0';
        bar.appendChild(fill);
        row.appendChild(bar);
        row.appendChild(el('span', 'score-val', r.total ? r.right + '/' + r.total : marked ? Math.round(r.points) + '/' + Math.round(r.max) + ' pts' : 'not marked'));
        p.appendChild(row);
      });
      var slow = GG.Session.ORDER.filter(function (m) { return last.modules[m] && last.modules[m].slow; });
      p.appendChild(el('div', 'muted sm', slow.length
        ? 'Too slow in: ' + slow.map(function (m) { return NAMES[m]; }).join(', ')
        : 'No part ran over time.'));
      var saved = GG.ExamStore.lastMock();
      if (!saved || saved.historyAt !== last.at || !lib.tests.some(function (t) { return t.id === saved.testId; })) return p;
      var open = GG.Session.ORDER.filter(function (m) {
        var r = last.modules[m];
        return r && !r.total && typeof r.points !== 'number';
      }).map(function (m) { return NAMES[m]; });
      var now = running(), locked = !!now && now.mode === 'mock';
      if (locked) p.appendChild(el('p', 'muted sm', 'Results are locked while a mock is running.'));
      var b = button(open.length ? 'Rate ' + open.join(' and ') : 'Open results', 'btn wide' + (open.length ? ' primary' : ''), on.openMock);
      b.disabled = locked;
      p.appendChild(b);
      return p;
    }

    function roadmapPanel() {
      var profile = GG.ExamStore.diagnosis();
      if (!profile) return null;
      var p = panel('p-road', 'Study roadmap');
      var saved = GG.ExamStore.plan();
      var total = saved ? saved.plan.days.reduce(function (n, d) { return n + d.tasks.length; }, 0) : 0;
      p.appendChild(el('p', 'muted sm', saved
        ? Object.keys(saved.done).length + ' of ' + total + ' tasks done.'
        : 'Your last full mock has been analysed. Turn it into a plan.'));
      p.appendChild(button('Open diagnosis and plan', 'btn wide', on.roadmap));
      return p;
    }

    function retryPanel() {
      var p = panel('p-retry', 'Retry mistakes');
      var n = GG.ExamStore.mistakes().length;
      var s = running();
      var locked = s && s.mode === 'mock';
      p.appendChild(el('p', 'muted sm', locked ? 'Locked while a mock is running.'
        : n ? n + ' missed Lesen and Hören question' + (n === 1 ? '' : 's') + ' waiting.'
        : 'Questions you miss in Lesen and Hören collect here.'));
      var b = button(n ? 'Retry ' + n : 'Nothing to retry', 'btn wide', on.retry);
      b.disabled = !n || !!locked;
      p.appendChild(b);
      return p;
    }

    function testTitle(id) {
      var t = lib.tests.filter(function (x) { return x.id === id; })[0];
      return t ? t.title : id;
    }

    function resumePanel(s) {
      var p = panel('p-resume', 'Exam in progress');
      var live = s.phase === 'run' || s.phase === 'prep';
      p.appendChild(el('p', 'muted sm', testTitle(s.testId) + ' · ' + NAMES[GG.Session.moduleId(s)] +
        (live ? (s.timed ? ' · the clock is still running' : ' · paused') : '')));
      var row = el('div', 'row gap');
      row.appendChild(button('Resume', 'btn primary', on.resume));
      row.appendChild(button('Discard', 'btn ghost danger', function () {
        if (!confirm(GG.Menus.say('Discard this exam?'))) return;
        GG.ExamStore.discardSession();
        GG.Recorder.reset();
        draw();
      }));
      p.appendChild(row);
      return p;
    }

    function draw() {
      clear(root);
      drawn = GG.today();
      /* Phones: the level on top, and the countdown as a bar. Hidden on wider screens. */
      var quick = el('div', 'quick-levels');
      quick.setAttribute('role', 'group');
      quick.setAttribute('aria-label', 'Level');
      quick.appendChild(levelCards());
      root.appendChild(quick);
      root.appendChild(hero());
      if (!inMock()) root.appendChild(GG.Plan.countdown('count-bar', GG.ExamStore.goal(), editGoal));
      var top = el('div', 'bento');
      var s = running();
      var remind = !s && !inMock() && GG.Account.reminder(ACCOUNT);
      /* One at a time: the account first, it is the one that can lose something. */
      var offer = !remind && !s && !inMock() && GG.Install.offer();
      if (remind || offer) root.appendChild(remind || offer);
      if (s) top.appendChild(resumePanel(s));
      var plan = !inMock() && planPanel();
      if (plan) top.appendChild(plan);
      var ready = GG.Readiness.card(lib, cfg, quickMock);
      top.appendChild(ready);
      /* Not while an exam is open: then the page is about getting back to it. */
      if (!s) top.appendChild(GG.Overview.section(GG.Overview.facts(lib), INSIDE));
      top.appendChild(GG.SkillPath.panel(cfg.level, ICONS));
      top.appendChild(picker());
      var side = el('div', 'side');
      side.appendChild(progressPanel());
      side.appendChild(mockPanel());
      var road = roadmapPanel();
      if (road) side.appendChild(road);
      side.appendChild(retryPanel());
      top.appendChild(side);
      root.appendChild(top);
      var fine = el('p', 'fineprint', 'Privacy: your progress is saved in this browser, and in your account if you sign in. When you press "Evaluate with AI", ' +
        'that task and your text go to Google Gemini. DeutschPass is an independent practice ' +
        'tool, not affiliated with the Goethe-Institut or ÖSD; predicted scores are estimates.');
      fine.lang = 'en';
      root.appendChild(fine);
    }

    var drawn;
    draw();
    /* A page left open overnight: the countdown and today's tasks move on by themselves. */
    var clock = setInterval(function () {
      if (root.homeClock !== clock || !root.querySelector('.p-exam')) return clearInterval(clock);
      if (drawn !== GG.today() && !document.querySelector('dialog[open]')) draw();
    }, 20000);
    root.homeClock = clock;   /* only the newest home page keeps ticking */
    /* Swap only the hero, so nothing else on the page jumps. */
    GG.Weather.refresh(function () {
      var old = root.querySelector('.hero');
      /* The weather can arrive after this page was left. */
      if (old && old.isConnected) root.replaceChild(hero(), old);
    });
  };
  GG.ExamNames = NAMES;
})(window.GG);
