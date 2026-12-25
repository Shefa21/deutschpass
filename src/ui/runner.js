/* runner.js - the "exam" screen: home, then the running session and its results. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, Store = GG.ExamStore;

  var root, lib, s, ctx, timer, nextTimer, clockNode, partNode, bannerNode, bannerTimer, alive = false;
  var FLAGS = { slow: 'Zu langsam', rushing: 'Zu hastig', skipped: 'Nicht bearbeitet', ok: 'Im Rahmen' };

  function fmt(sec) {
    var t = Math.max(0, Math.ceil(sec));
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }
  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }
  function name() { return names(GG.Session.block(s, ctx)); }
  function names(modules) { return modules.map(function (m) { return GG.ExamNames[m]; }).join(' + '); }
  /* A finished mock has its own place, apart from the sitting in progress. */
  function closedMock(session) { return session.phase === 'finished' && session.mode === 'mock'; }
  /* For words that can still arrive after the sitting was left. */
  function saver(sitting) { return function () { if (s === sitting) save(); }; }
  function save() { if (closedMock(s)) Store.saveLastMock(s); else Store.saveSession(s); }
  /* Leaves the results. A mock's answers stay saved for marking later. */
  function close() { if (!closedMock(s)) Store.clearSession(s); s = null; }

  function context(session) {
    var test = lib.tests.filter(function (t) { return t.id === session.testId; })[0];
    if (!test) return null;
    return {
      test: test,
      spec: GG.Session.specFor(lib.specs, test),
      rubrics: lib.specs.rubrics
    };
  }

  function view(name) {
    if (name !== 'home') GG.HeroFx.stop();
    var c = document.body.classList;
    c.toggle('view-home', name === 'home');
    c.toggle('view-exam', name === 'exam' || name === 'focus');
    c.toggle('view-focus', name === 'focus');
  }

  /* One line on top of the home page. */
  function tell(text) {
    var line = el('p', 'panel moved-note', text);
    line.lang = 'en';
    line.setAttribute('role', 'status');
    root.insertBefore(line, root.firstChild);
    window.scrollTo(0, 0);
  }
  var ENDED = 'This exam was finished or discarded on your other device.';

  /* The account has a newer exam in progress (or none any more) than this device had. */
  GG.onExamMoved = function (now) {
    if (!alive || !lib) return;
    if (s && s.phase !== 'finished') {
      var same = now && now.id === s.id;
      home();
      tell(same ? 'This exam continues on your other device.'
        : now ? 'You started another exam on your other device, so this one was closed.' : ENDED);
    } else if (!s && document.body.classList.contains('view-home') && !document.querySelector('dialog[open]')) {
      var y = window.scrollY;
      home();
      window.scrollTo(0, y);
    }
  };
  /* While an exam is open here, look now and then whether it went on elsewhere. */
  setInterval(function () {
    if (alive && s && s.phase !== 'finished' && (!document.hidden || (s.timed && s.phase === 'run'))) GG.Sync.peek();
  }, 20000);

  function resume() {
    if (!alive || s) return;
    s = Store.session();
    if (!s || s.phase === 'finished') { home(); return tell(ENDED); }
    ctx = context(s);
    /* It stays saved: another device may have the newer app with this test. */
    if (!ctx) { alert('Der Test zu dieser Prüfung fehlt.'); return home(); }
    /* Left without a pause, for example on another device: the time since then does not count. */
    if (!s.timed && s.at) GG.Session.pause(s, ctx, s.at);
    Store.claim(s);
    GG.Session.resume(s, Date.now());
    save(); draw(); window.scrollTo(0, 0);
    GG.Sync.flushNow().catch(function () {});
  }

  function home() {
    if (Store.untouched(Store.session())) Store.clearSession();
    stopTimer();
    GG.Audio.stop();
    GG.Recorder.stop();
    s = null;
    view('home');
    GG.ExamHome(root, lib, {
      start: function (test, cfg) {
        GG.Recorder.reset();
        s = GG.Session.create(test, { mode: cfg.mode, module: cfg.module, timed: cfg.timed, spec: GG.Session.specFor(lib.specs, test) });
        ctx = context(s);
        Store.claim(s);
        save(); draw(); window.scrollTo(0, 0);
      },
      resume: function () {
        if (!GG.Sync.signedIn()) return resume();
        /* First the newest answers from the other device, if they come quickly. */
        root.setAttribute('aria-busy', 'true');
        GG.Sync.peek(4000).then(function () { if (root) root.removeAttribute('aria-busy'); resume(); });
      },
      openMock: function () {
        s = Store.lastMock();
        ctx = s && context(s);
        if (!ctx) return home();
        draw(); window.scrollTo(0, 0);
      },
      roadmap: function () { roadmap(home); },
      retry: function () {
        view('exam');
        GG.Review.retry(root, lib, home);
        window.scrollTo(0, 0);
      }
    });
  }

  /* The diagnosis and study plan. `from` is the screen to go back to. */
  function roadmap(from) {
    stopTimer();
    GG.Audio.stop();
    view('exam');
    var stored = Store.session();
    GG.Roadmap.show(root, {
      mockRunning: !!stored && stored.mode === 'mock' && stored.phase !== 'finished',
      back: function (toHome) { if (toHome) home(); else from(); },
      retry: function () { GG.Review.retry(root, lib, function () { roadmap(from); }); window.scrollTo(0, 0); }
    });
  }

  /* Once per module: remember misses and count the answers for streak and XP. */
  function record() {
    var changed = false;
    s.recorded = s.recorded || {};
    Object.keys(s.results).forEach(function (m) {
      if (s.recorded[m]) return;
      s.recorded[m] = changed = true;
      if (GG.Score.AUTO.indexOf(m) === -1) return;
      Store.addMistakes(GG.Score.mistakes(ctx.test, m, s.answers));
      ctx.test.modules[m].parts.forEach(function (p) {
        p.items.forEach(function (it) {
          if (s.answers[it.id]) GG.Store.record(GG.Score.correct(it, s.answers[it.id].value));
        });
      });
    });
    if (s.phase === 'finished' && !s.historyAt) {
      s.historyAt = Date.now();
      changed = true;
      history();
    }
    if (changed) { save(); GG.refreshHeader(); }
  }

  function score(m) {
    return GG.Score.module(ctx.spec, ctx.test, m, s.answers, s.self, ctx.rubrics);
  }

  function history() {
    var scores = {}, marked = {};
    s.modules.forEach(function (m) {
      var sc = marked[m] = score(m);
      scores[m] = {
        seconds: s.results[m].seconds, timedOut: s.results[m].timedOut,
        right: sc ? sc.right : null, total: sc ? sc.total : null,
        points: sc ? sc.points : null, max: sc ? sc.max : null,
        slow: s.results[m].parts.filter(function (p) { return p.flag === 'slow'; }).length
      };
    });
    Store.saveHistory({ at: s.historyAt, sid: s.id, testId: s.testId, title: ctx.test.title, mode: s.mode, modules: scores,
      level: ctx.test.level, body: ctx.test.body });
    if (s.mode === 'mock') {
      Store.saveDiagnosis(GG.Diagnosis.profile(s, ctx.spec, ctx.test, marked, ctx.rubrics, s.historyAt));
    }
  }

  /* ---------- clock ----------------------------------------------------- */
  function stopTimer() { clearInterval(timer); clearTimeout(nextTimer); timer = null; }

  function banner(text) {
    if (!bannerNode) return;
    bannerNode.textContent = text;
    bannerNode.hidden = false;
    var shown = bannerNode;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { shown.hidden = true; }, 20000);
    GG.Sound.tick(); setTimeout(function () { GG.Sound.tick(); }, 150);
  }

  function beat() {
    if (!s) return;
    var events = GG.Session.tick(s, ctx, Date.now());
    if (events.indexOf('begun') !== -1 || events.indexOf('timeout') !== -1) { save(); draw(); return; }
    if (events.length) {
      save();
      banner(events.indexOf('warn1') !== -1 ? 'Noch 1 Minute.' : 'Noch 5 Minuten.');
    }
    paintClock();
  }

  function paintClock() {
    if (!clockNode || !s) return;
    var now = Date.now();
    var left = GG.Session.remaining(s, now);
    var live = s.phase === 'run' && s.enteredAt !== null ? Math.max(0, now - s.enteredAt) / 1000 : 0;
    clockNode.textContent = fmt(left !== null ? left : (s.used || 0) + live);
    clockNode.classList.toggle('urgent', left !== null && left <= 60);
    if (partNode && s.phase === 'run') {
      var parts = ctx.test.modules[GG.Session.moduleId(s)].parts;
      var target = GG.Pacing.budgets(ctx.spec.modules[GG.Session.moduleId(s)],
        parts.map(function (p) { return p.id; }), ctx.rubrics)[parts[s.part].id];
      var used = (s.spent[parts[s.part].id] || 0) + live;
      partNode.textContent = 'Teil ' + (s.part + 1) + ': ' + fmt(used) + ' von ' + fmt(target.seconds) +
        (target.official ? ' (offizielle Zeit)' : ' (Richtzeit)');
      partNode.classList.toggle('over', used > target.seconds);
    }
  }

  /* ---------- screens --------------------------------------------------- */
  function draw() {
    stopTimer();
    GG.Audio.stop();
    GG.Recorder.stop();
    clear(root);
    clockNode = partNode = bannerNode = null;
    if (!s) return home();
    view(s.phase === 'run' || s.phase === 'prep' ? 'focus' : 'exam');
    if (s.phase === 'ready') ready();
    else if (s.phase === 'prep') prep();
    else if (s.phase === 'run') running();
    else done();
    if (s.phase === 'prep' || s.phase === 'run') {
      timer = setInterval(beat, 250);
      beat();
    }
  }

  function ready() {
    var m = GG.Session.moduleId(s);
    var mod = ctx.spec.modules[m];
    var together = GG.Session.block(s, ctx);
    var shared = together.length > 1;
    var c = el('div', 'card center');
    c.appendChild(el('div', 'muted sm', ctx.test.title + ' · ' + (shared
      ? 'Module ' + (s.index + 1) + ' und ' + (s.index + together.length) : 'Modul ' + (s.index + 1)) + ' von ' + s.modules.length));
    c.appendChild(el('h2', '', name()));
    if (shared) c.appendChild(el('p', 'muted sm', 'Eine gemeinsame Uhr, wie in der Prüfung: Du kannst zwischen den Teilen wechseln. Richtzeit: ' +
      together.map(function (x) { return GG.ExamNames[x] + ' ' + ctx.spec.modules[x].minutes + ' Minuten'; }).join(', ') + '.'));
    c.appendChild(el('p', '', s.timed
      ? GG.Session.blockMinutes(s, ctx) + ' Minuten. Die Uhr läuft auch, wenn du die Seite verlässt. Bei 0 wird automatisch abgegeben.'
      : 'Ohne Zeitlimit. Die Uhr pausiert, wenn du die Seite verlässt.'));
    var prepSec = GG.Session.prepSeconds(s, ctx);
    if (prepSec) c.appendChild(el('p', 'muted sm', 'Zuerst ' + fmt(prepSec) + ' Vorbereitungszeit.'));
    if (m === 'hoeren') {
      c.appendChild(el('p', 'muted sm', GG.Audio.supported()
        ? (s.timed ? 'Jeder Text läuft nur so oft wie in der Prüfung. Prüfe vorher deine Lautstärke.' : 'Du kannst jeden Text beliebig oft hören.')
        : 'Dieser Browser hat keine Sprachausgabe. Hören geht hier nicht.'));
      if (GG.Audio.supported()) {
        var note = el('p', 'muted sm');
        c.appendChild(button('🔊 Stimme testen', 'btn ghost sm', function () {
          note.textContent = GG.Audio.hasGerman() ? '' : 'Keine deutsche Stimme gefunden. Installiere eine deutsche Sprachausgabe in den Systemeinstellungen.';
          GG.Audio.play([{ voice: 'f', text: 'Guten Tag. Hören Sie mich gut?' }], function (ok) {
            if (!ok) note.textContent = 'Die Sprachausgabe hat nicht gestartet.';
          });
        }));
        c.appendChild(note);
      }
    }
    if (!s.timed && GG.Score.AUTO.indexOf(m) !== -1) {
      var instant = button('Sofort-Feedback', 'chip toggle' + (s.instant ? ' on' : ''), function () {
        s.instant = !s.instant;
        instant.classList.toggle('on', s.instant);
        save();
      });
      c.appendChild(instant);
    }
    if (GG.Help.on()) {
      GG.Help.langs().forEach(function (lang) {
        var help = GG.help[lang], intro = el('div', 'why help-intro');
        intro.lang = lang;
        together.forEach(function (x) {
          var noForm = x === 'schreiben' && !ctx.test.modules[x].parts.some(function (p) { return p.type === 'form'; });
          intro.appendChild(el('p', '', help.modules[noForm ? 'texts' : x]));
        });
        intro.appendChild(el('p', '', (s.timed ? help.start.time(GG.Session.blockMinutes(s, ctx)) : help.start.free) +
          (s.mode === 'mock' ? ' ' + help.start.mock : '')));
        c.appendChild(intro);
      });
    }
    c.appendChild(button('Modul beginnen', 'btn primary wide', function () {
      GG.Session.start(s, ctx, Date.now()); save(); draw(); window.scrollTo(0, 0);
    }));
    c.appendChild(button('Zur Übersicht', 'btn ghost sm', home));
    root.appendChild(c);
  }

  function prep() {
    var c = el('div', 'card center');
    c.appendChild(el('h2', '', name() + ': Vorbereitung'));
    clockNode = el('div', 'clock big-clock');
    c.appendChild(clockNode);
    c.appendChild(el('p', 'muted sm', 'Sieh dir alle Aufgaben an und überleg dir, was du sagst. Danach startet die Prüfung von selbst.'));
    c.appendChild(button('Jetzt beginnen', 'btn primary wide', function () {
      GG.Session.begin(s, ctx, Date.now()); save(); draw(); window.scrollTo(0, 0);
    }));
    root.appendChild(c);
    var m = GG.Session.moduleId(s);
    ctx.test.modules[m].parts.forEach(function (part) {
      var task = el('div', 'card task-card');
      task.appendChild(el('p', 'instructions', part.instructions));
      GG.Tasks.render(task, part, taskOptions(m, part, { prep: true }));
      root.appendChild(task);
    });
  }

  function taskOptions(m, part, more) {
    var o = {
      session: s, value: value, put: put, save: saver(s), progress: function () {},
      /* Model phrases are help, so a mock keeps them locked. */
      locked: s.mode === 'mock',
      parts: ctx.test.modules[m].parts,
      rule: ((ctx.spec.modules[m].parts || []).filter(function (r) { return r.id === part.id; })[0]) || {},
      rubrics: ctx.rubrics
    };
    Object.keys(more).forEach(function (k) { o[k] = more[k]; });
    return o;
  }

  function counts(parts) {
    var total = 0, done = 0;
    parts.forEach(function (p) {
      (p.items || [p]).forEach(function (x) { total++; if (s.answers[x.id]) done++; });
    });
    return { total: total, done: done };
  }

  function running() {
    var m = GG.Session.moduleId(s);
    var parts = ctx.test.modules[m].parts;
    var part = parts[s.part];
    var together = GG.Session.block(s, ctx);
    var shared = together.length > 1;
    /* Every part on this clock, in order, for tabs and Zurück/Weiter. */
    var steps = [];
    together.forEach(function (x) {
      ctx.test.modules[x].parts.forEach(function (p, i) { steps.push({ module: x, part: i, data: p }); });
    });
    var at = steps.map(function (x) { return x.data; }).indexOf(part);
    var all = steps.map(function (x) { return x.data; });

    var head = el('div', 'exam-bar');
    var left = el('div');
    left.appendChild(el('b', '', name()));
    partNode = el('div', 'exam-part muted xs');
    left.appendChild(partNode);
    head.appendChild(left);
    clockNode = el('div', 'clock');
    clockNode.setAttribute('role', 'timer');
    var timeBox = el('div', 'clock-box');
    timeBox.appendChild(clockNode);
    timeBox.appendChild(el('div', 'muted xs', !s.timed ? 'Zeit im Modul' : shared ? 'Restzeit für ' + names(together) : 'Restzeit für das ganze Modul'));
    head.appendChild(timeBox);
    var track = el('div', 'progress');
    var fill = el('div', 'progress-fill');
    var tally = el('div', 'muted xs');
    function progress() {
      var n = counts(all);
      fill.style.width = (100 * n.done / n.total) + '%';
      tally.textContent = n.done + ' von ' + n.total + ' beantwortet';
    }
    track.appendChild(fill);
    head.appendChild(track);
    head.appendChild(tally);
    progress();
    /* In the bar, which stays on screen while the page scrolls. */
    bannerNode = el('div', 'exam-banner');
    bannerNode.setAttribute('role', 'alert');
    bannerNode.hidden = true;
    head.appendChild(bannerNode);
    root.appendChild(head);

    var tabs = el('div', 'tabs' + (shared ? ' tabs-shared' : ''));
    var group = tabs;
    steps.forEach(function (x, i) {
      /* Keep each module's name with its own tabs when the row wraps. */
      if (shared && x.part === 0) {
        group = tabs.appendChild(el('span', 'tab-set'));
        group.appendChild(el('span', 'tab-group', GG.ExamNames[x.module]));
      }
      var t = button('Teil ' + (x.part + 1), 'tab' + (i === at ? ' on' : ''), function () { move(x.module, x.part); });
      t.setAttribute('aria-label', GG.ExamNames[x.module] + ' Teil ' + (x.part + 1));
      group.appendChild(t);
    });
    root.appendChild(tabs);

    var c = el('div', 'card task-card');
    c.appendChild(el('p', 'instructions', part.instructions || ''));
    if (GG.Score.AUTO.indexOf(m) !== -1) autoPart(c, m, part, progress);
    else GG.Tasks.render(c, part, taskOptions(m, part, { progress: progress }));
    root.appendChild(c);

    var nav = el('div', 'row between exam-nav');
    var back = button('← Zurück', 'btn ghost', function () { move(steps[at - 1].module, steps[at - 1].part); });
    back.disabled = at === 0;
    nav.appendChild(back);
    if (at < steps.length - 1) nav.appendChild(button('Weiter →', 'btn', function () { move(steps[at + 1].module, steps[at + 1].part); }));
    nav.appendChild(button(shared ? names(together) + ' abgeben' : 'Modul abgeben', 'btn primary', function () {
      var n = counts(all);
      var open = n.total - n.done;
      if (!confirm((open ? open + ' Aufgaben sind noch offen. ' : '') + (shared ? names(together) : 'Modul') + ' wirklich abgeben?')) return;
      /* The clock may have run out while the dialog was open. */
      beat();
      if (s.phase === 'run') { GG.Session.submit(s, ctx, Date.now(), false); save(); draw(); window.scrollTo(0, 0); }
    }));
    root.appendChild(nav);
    root.appendChild(button(s.timed ? 'Verlassen (die Zeit läuft weiter)' : 'Verlassen (wird pausiert)', 'btn ghost sm', function () {
      pause();
      home();
    }));
  }

  function move(m, i) {
    GG.Session.goModule(s, ctx, m, i, Date.now()); save(); draw(); window.scrollTo(0, 0);
  }

  function value(id) { return s.answers[id] ? s.answers[id].value : undefined; }
  function put(key, v) {
    GG.Session.answer(s, key, v, Date.now());
    save();
  }

  /* Lesen and Hören. In a timed run nothing is revealed until the end. */
  function autoPart(card, m, part, progress) {
    var instant = !s.timed && s.instant;
    var rule = ((ctx.spec.modules[m].parts || []).filter(function (r) { return r.id === part.id; })[0]) || {};
    var slots = {}, players = [];
    /* With several boxes to tick, the first tick is not the answer yet. */
    function at(id) { return part.items.filter(function (x) { return x.id === id; })[0]; }
    function now(id) { return instant && !!s.answers[id] && !GG.Parts.multiple(part, at(id)); }

    function fill(item) {
      var slot = slots[item.id];
      clear(slot);
      if (now(item.id)) slot.appendChild(GG.Parts.feedback(part, item, value(item.id), false));
    }

    var playing;
    function paintPlayers(busy) {
      playing = busy;
      players.forEach(function (p) {
        var limit = limitFor();
        var left = limit ? Math.max(0, limit - ((s.plays || {})[p.text.id] || 0)) : null;
        p.button.disabled = !!busy || left === 0;
        p.button.textContent = busy === p.text.id ? '♪ läuft …' : '▶ Anhören';
        p.note.textContent = left === null ? 'beliebig oft' : 'noch ' + left + ' von ' + limit + ' Mal';
      });
    }

    var opts = {
      offset: GG.Parts.offset(ctx.test.modules[m], part),
      value: value,
      locked: now,
      /* Right or wrong shows only when the module is over: the boxes belong together. */
      onTicks: function (id, v) { put(id, v); progress(); },
      onAnswer: function (id, v) {
        if (now(id)) return;
        put(id, v);
        progress();
        fill(at(id));
        if (now(id)) Array.prototype.forEach.call(slots[id].previousSibling.querySelectorAll('button, input'), function (b) { b.disabled = true; });
      },
      after: function (item) {
        slots[item.id] = el('div');
        fill(item);
        return slots[item.id];
      }
    };

    if (m === 'hoeren' && s.timed && rule.readSeconds) card.appendChild(el('p', 'muted sm',
      'Lies zuerst die Aufgabe. In der Prüfung hast du dafür ' + rule.readSeconds + ' Sekunden.'));

    /* Mock only: like the exam CD, run on to the next text with plays left.
       The pause gives time to read the next question. */
    var exam = m === 'hoeren' && s.mode === 'mock';
    if (exam) {
      var auto = button('Nächsten Dialog automatisch abspielen', 'chip toggle self-start' + (s.autoPlay ? ' on' : ''), function () {
        s.autoPlay = !s.autoPlay;
        auto.classList.toggle('on', s.autoPlay);
        auto.setAttribute('aria-pressed', String(!!s.autoPlay));
        clearTimeout(nextTimer);
        paintPlayers(playing);
        save();
      });
      auto.setAttribute('aria-pressed', String(!!s.autoPlay));
      card.appendChild(auto);
    }
    function limitFor() { return s.timed ? rule.plays || 1 : 0; }

    /* Plays the text until its plays are used up, then moves to the next one. */
    function start(p) {
      clearTimeout(nextTimer);
      if (!GG.Session.play(s, p.text.id, limitFor())) return;
      save();
      paintPlayers(p.text.id);
      var sitting = s;
      GG.Audio.play(p.text.lines, function (ok) {
        if (s !== sitting || s.phase !== 'run') return;
        if (!ok) { GG.Session.refund(s, p.text.id); save(); banner('Die Sprachausgabe hat nicht gestartet.'); }
        paintPlayers();
        if (ok && exam && s.autoPlay) queueNext(p);
      });
    }

    function queueNext(from) {
      var next = players.slice(players.indexOf(from)).filter(function (p) {
        return ((s.plays || {})[p.text.id] || 0) < limitFor();
      })[0];
      if (!next) return;
      var wait = next === from ? 3 : 8;
      next.note.textContent = 'startet in ' + wait + ' Sekunden …';
      nextTimer = setTimeout(function () { start(next); }, wait * 1000);
    }

    if (m === 'hoeren') opts.play = function (text) {
      var box = el('div', 'player');
      box.appendChild(el('div', 'source-title', text.title || 'Hörtext'));
      var p = { text: text, note: el('span', 'muted sm') };
      p.button = button('▶ Anhören', 'btn', function () { start(p); });
      var row = el('div', 'row gap');
      row.appendChild(p.button);
      row.appendChild(p.note);
      box.appendChild(row);
      players.push(p);
      return box;
    };

    GG.Parts.render(card, part, opts);
    paintPlayers();
  }

  function table(rows) {
    var t = el('table', 'exam-table');
    rows.forEach(function (cells, i) {
      var tr = el('tr');
      cells.forEach(function (c) { tr.appendChild(el(i ? 'td' : 'th', c.cls || '', c.cls ? c.text : c)); });
      t.appendChild(tr);
    });
    return t;
  }

  function resultCard(m, withScore) {
    var r = s.results[m];
    var sc = withScore ? score(m) : null;
    var c = el('div', 'card');
    c.appendChild(el('h2', '', GG.ExamNames[m]));
    if (sc) c.appendChild(el('div', 'score', sc.self
      ? num(sc.points) + ' von ' + num(sc.max) + ' Punkten (Schätzung)'
      : sc.right + ' / ' + sc.total + ' richtig'));
    c.appendChild(el('div', 'muted sm', fmt(r.seconds) + ' gebraucht' +
      (r.timedOut ? ' · Zeit abgelaufen, automatisch abgegeben' : '')));
    var rows = [['Teil', 'Zeit', 'Ziel', 'Offen', 'Tempo']];
    if (sc) rows[0].splice(1, 0, sc.self ? 'Roh' : 'Richtig');
    r.parts.forEach(function (p, i) {
      var row = [String(i + 1), fmt(p.seconds), fmt(p.budget), String(p.total - p.answered),
        { cls: 'flag-' + p.flag, text: FLAGS[p.flag] }];
      if (sc) row.splice(1, 0, sc.parts[i].whole ? '–' : sc.self
        ? num(sc.parts[i].points) + '/' + num(sc.parts[i].max)
        : sc.parts[i].right + '/' + sc.parts[i].total);
      rows.push(row);
    });
    c.appendChild(table(rows));
    return c;
  }

  function num(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }

  function verdictCard() {
    var scores = {};
    s.modules.forEach(function (m) { scores[m] = score(m); });
    var c = el('div', 'card');
    c.appendChild(el('h2', '', 'Ergebnis'));
    var verdicts = GG.Score.verdicts(ctx.spec, scores);
    var total = GG.Score.overall(ctx.spec, verdicts);
    if (total) c.appendChild(el('p', 'verdict-' + (total.pass ? 'pass' : 'fail'), 'Gesamt: ' + num(total.points) + ' von ' + total.max + ' Punkten · ' +
      (total.pass ? total.grade.label.toLowerCase() + ' ✓' : 'nicht bestanden')));
    verdicts.forEach(function (v) {
      if (!v.scored.length) return;
      var line = v.label + ': ' + num(v.points) + ' von ' + v.max + ' Punkten';
      if (v.status === 'pass') line += ' · bestanden ✓';
      else if (v.status === 'fail') line += ' · nicht bestanden' + (v.floorFailed ? ' (Mindestpunkte verfehlt: ' + v.scored.filter(function (m) { return !scores[m].floorMet; })
        .map(function (m) {
          return scores[m].below.length ? scores[m].below.map(function (b) { return GG.ExamNames[m] + ' Aufgabe ' + b.part + ': ' + num(b.points) + ', nötig ' + b.min; }).join('; ') + ', deshalb zählt ' + GG.ExamNames[m] + ' 0 Punkte'
            : GG.ExamNames[m] + ' ' + num(scores[m].raw) + ', nötig ' + scores[m].floor;
        }).join('; ') + ')' : '');
      else {
        var openNames = v.open.map(function (m) { return GG.ExamNames[m]; }).join(' + ');
        var least = v.open.filter(function (m) { return v.scored.length + v.open.length > 1 && ctx.spec.modules[m].min; })
          .map(function (m) { return GG.ExamNames[m] + ' mindestens ' + ctx.spec.modules[m].min + ' Punkte'; }).join(', ');
        line += ' aus ' + v.scored.map(function (m) { return GG.ExamNames[m]; }).join(' + ') + '. ' +
          (v.needed > v.left + 0.5 ? 'Die ' + v.pass + ' Punkte zum Bestehen sind nicht mehr erreichbar: ' + openNames + ' bringt höchstens ' + num(v.left) + '.'
            : v.needed > 0 ? 'Zum Bestehen (' + v.pass + ') fehlen ' + num(v.needed) + ' aus ' + openNames + '.'
            : 'Das reicht schon für die ' + v.pass + ' Punkte zum Bestehen, es fehlt nur noch die Bewertung von ' + openNames + '.') +
          (least ? ' Nötig: ' + least + '.' : '') + ' Bewerte dich unten selbst.';
      }
      c.appendChild(el('p', 'verdict-' + v.status, line));
      /* A grade band once every module of the group is marked. Goethe A2 has one grade, for the total. */
      if (!v.open.length && (v.grades || !ctx.spec.overall)) c.appendChild(el('p', 'grade-line', 'Note: ' + (v.status === 'fail' ? 'Nicht bestanden'
        : v.grades ? GG.Score.band(v.grades, v.points).label : GG.Predict.grade(100 * v.points / v.max).label)));
      if (v.status === 'pass' && !s.celebrated) { s.celebrated = true; save(); GG.Juice.celebrate(); }
    });
    if (s.modules.some(function (m) { return scores[m] && scores[m].self; })) c.appendChild(el('p', 'muted sm',
      'Schreiben und Sprechen sind geschätzt (von dir oder der KI). Prüfer können strenger sein.'));
    return c;
  }

  function redraw() {
    var y = window.scrollY;
    draw();
    window.scrollTo(0, y);
  }

  function apply(points) {
    s.self = s.self || {};
    Object.keys(points).forEach(function (k) { s.self[k] = points[k]; });
    save();
    if (s.historyAt) history();
    redraw();
  }

  /* The AI's answer can arrive late: keep it only if this sitting is still open. */
  function keeper(sitting) {
    function same(x) { return !!x && x.historyAt === sitting.historyAt && x.testId === sitting.testId; }
    return function (partId, result, node) {
      /* The results may have been left or opened again meanwhile: add to the
         newest copy, so that later ratings are not lost. */
      var mock = closedMock(sitting);
      var target = same(s) ? s : mock ? Store.lastMock() : Store.session();
      if (!same(target)) return;
      target.ai = target.ai || {};
      target.ai[partId] = result;
      if (mock) Store.saveLastMock(target); else Store.saveSession(target);
      if (target === s && (node.isConnected || root.querySelector('.ai-panel'))) redraw();
    };
  }

  function done() {
    record();
    var finished = s.phase === 'finished';
    var shown = finished ? s.modules : GG.Session.block(s, ctx);
    /* In a mock, answers stay hidden until the whole exam is over. */
    var reveal = finished || s.mode !== 'mock';
    var reviewable = reveal && shown.some(function (m) { return GG.Score.AUTO.indexOf(m) !== -1; });
    if (finished && s.mode === 'mock') {
      root.appendChild(verdictCard());
      root.appendChild(GG.Readiness.card(lib, { level: ctx.test.level, body: ctx.test.body }));
      root.appendChild(button('Diagnose und Lernplan ansehen', 'btn primary wide', function () { roadmap(draw); }));
    }
    shown.forEach(function (m) {
      root.appendChild(resultCard(m, reveal));
      if (reveal && GG.Score.AUTO.indexOf(m) === -1) root.appendChild(GG.Tasks.assess({
        session: s, test: ctx.test, spec: ctx.spec, rubrics: ctx.rubrics, module: m,
        rate: function (key, points) { var one = {}; one[key] = points; apply(one); },
        apply: apply,
        keep: keeper(s),
        save: saver(s)
      }));
    });
    if (!reveal) root.appendChild(el('p', 'muted sm center-text', 'Lösungen und Punkte siehst du nach dem letzten Modul.'));
    if (reviewable) {
      root.appendChild(button('Antworten mit Belegen ansehen', 'btn wide', function () {
        GG.Review.review(root, { test: ctx.test, spec: ctx.spec, answers: s.answers, modules: shown }, draw);
      }));
      var open = Store.mistakes().length;
      if (open && finished) root.appendChild(button('Fehler wiederholen (' + open + ')', 'btn wide', function () {
        close(); view('exam'); GG.Review.retry(root, lib, home);
      }));
    }
    var label = finished ? 'Zur Übersicht' : s.index + 1 < s.modules.length ? 'Nächstes Modul' : 'Gesamtergebnis';
    root.appendChild(button(label, 'btn primary wide', function () {
      if (finished) { close(); home(); window.scrollTo(0, 0); return; }
      GG.Session.next(s);
      save();
      if (closedMock(s)) Store.clearSession(s);
      draw(); window.scrollTo(0, 0);
    }));
  }

  /* ---------- leaving and returning ------------------------------------- */
  function pause() {
    if (s && ctx) { GG.Session.pause(s, ctx, Date.now()); save(); }
  }
  document.addEventListener('visibilitychange', function () {
    if (!alive || !s) return;
    if (document.hidden) pause();
    else { GG.Session.resume(s, Date.now()); save(); beat(); }
  });
  window.addEventListener('pagehide', function () { if (alive) pause(); });

  var Exam = {
    id: 'exam', title: 'Prüfung simulieren',
    hint: '',
    mount: function (node) {
      /* The header logo remounts this screen without unmounting it first. */
      if (alive) { pause(); stopTimer(); GG.Audio.stop(); GG.Recorder.stop(); }
      root = el('div', 'exam');
      node.appendChild(root);
      view('home');
      alive = true;
      s = null;
      var mine = root;
      mine.appendChild(el('p', 'muted', 'Lade …'));
      Store.library().then(function (l) {
        if (!alive || mine !== root) return;
        lib = l;
        home();
      }).catch(function (e) {
        clear(mine);
        mine.appendChild(el('div', 'why', location.protocol === 'file:'
          ? 'Die Prüfungen brauchen einen Webserver. Im Projektordner starten: python -m http.server 8000, dann http://localhost:8000 öffnen.'
          : 'Die Prüfungsdaten konnten nicht geladen werden: ' + e.message));
      });
    },
    unmount: function () { pause(); stopTimer(); GG.Audio.stop(); GG.Recorder.stop(); view(''); alive = false; s = null; }
  };

  GG.modes.push(Exam);
})(window.GG);
