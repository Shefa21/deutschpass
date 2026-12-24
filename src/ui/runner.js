/* runner.js - the "exam" screen: home, then the running session.
   Task texts and audio are not built yet (step 4 and 5); each part shows plain
   answer controls so that timing and pacing can already be tried. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, Store = GG.ExamStore;

  var root, lib, s, ctx, timer, clockNode, partNode, bannerNode, alive = false;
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
  function name() { return GG.ExamNames[GG.Session.moduleId(s)]; }
  function save() { Store.saveSession(s); }

  function context(session) {
    var test = lib.tests.filter(function (t) { return t.id === session.testId; })[0];
    if (!test) return null;
    return {
      test: test,
      spec: GG.Session.resolveSpec(lib.specs, test.body + '-' + test.level.toLowerCase()),
      rubrics: lib.specs.rubrics
    };
  }

  function home() {
    stopTimer();
    s = null;
    GG.ExamHome(root, lib, function (test, cfg) {
      s = GG.Session.create(test, { mode: cfg.mode, module: cfg.module, timed: cfg.timed });
      ctx = context(s);
      save(); draw();
    }, function () {
      s = Store.session();
      ctx = context(s);
      if (!ctx) { alert('Der Test zu dieser Prüfung fehlt.'); Store.clearSession(); return home(); }
      GG.Session.resume(s, Date.now());
      save(); draw();
    });
  }

  /* ---------- clock ----------------------------------------------------- */
  function stopTimer() { clearInterval(timer); timer = null; }

  function banner(text) {
    if (!bannerNode) return;
    bannerNode.textContent = text;
    bannerNode.hidden = false;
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
    clear(root);
    clockNode = partNode = bannerNode = null;
    if (!s) return home();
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
    var mod = ctx.spec.modules[GG.Session.moduleId(s)];
    var c = el('div', 'card center');
    c.appendChild(el('div', 'muted sm', ctx.test.title + ' · Modul ' + (s.index + 1) + ' von ' + s.modules.length));
    c.appendChild(el('h2', '', name()));
    c.appendChild(el('p', '', s.timed
      ? mod.minutes + ' Minuten. Die Uhr läuft auch, wenn du die Seite verlässt. Bei 0 wird automatisch abgegeben.'
      : 'Ohne Zeitlimit. Die Uhr pausiert, wenn du die Seite verlässt.'));
    var prepSec = GG.Session.prepSeconds(s, ctx);
    if (prepSec) c.appendChild(el('p', 'muted sm', 'Zuerst ' + fmt(prepSec) + ' Vorbereitungszeit.'));
    c.appendChild(button('Modul beginnen', 'btn primary wide', function () {
      GG.Session.start(s, ctx, Date.now()); save(); draw();
    }));
    c.appendChild(button('Zur Auswahl', 'btn ghost sm', home));
    root.appendChild(c);
  }

  function prep() {
    var c = el('div', 'card center');
    c.appendChild(el('h2', '', name() + ': Vorbereitung'));
    clockNode = el('div', 'clock big-clock');
    c.appendChild(clockNode);
    c.appendChild(button('Jetzt beginnen', 'btn primary wide', function () {
      GG.Session.begin(s, ctx, Date.now()); save(); draw();
    }));
    root.appendChild(c);
  }

  function missing(parts) {
    var n = 0;
    parts.forEach(function (p) {
      (p.items || [p]).forEach(function (x) { if (!s.answers[x.id]) n++; });
    });
    return n;
  }

  function running() {
    var parts = ctx.test.modules[GG.Session.moduleId(s)].parts;
    var part = parts[s.part];

    var head = el('div', 'exam-bar');
    var left = el('div');
    left.appendChild(el('b', '', name()));
    partNode = el('div', 'exam-part muted xs');
    left.appendChild(partNode);
    head.appendChild(left);
    clockNode = el('div', 'clock');
    clockNode.setAttribute('role', 'timer');
    head.appendChild(clockNode);
    root.appendChild(head);

    bannerNode = el('div', 'exam-banner');
    bannerNode.setAttribute('role', 'alert');
    bannerNode.hidden = true;
    root.appendChild(bannerNode);

    var tabs = el('div', 'tabs');
    parts.forEach(function (p, i) {
      tabs.appendChild(button('Teil ' + (i + 1), 'tab' + (i === s.part ? ' on' : ''), function () {
        GG.Session.goPart(s, ctx, i, Date.now()); save(); draw();
      }));
    });
    root.appendChild(tabs);

    var c = el('div', 'card');
    c.appendChild(el('p', '', part.instructions || ''));
    c.appendChild(el('div', 'why', 'Platzhalter: Texte, Audio und Aufgabenblätter folgen in Schritt 4 und 5. ' +
      'Die Antwortfelder sind schon echt, damit du Zeit und Tempo testen kannst.'));
    if (part.items) part.items.forEach(function (item, i) { c.appendChild(itemRow(part, item, i)); });
    else c.appendChild(taskRow(part));
    root.appendChild(c);

    var nav = el('div', 'row between exam-nav');
    var back = button('← Zurück', 'btn ghost', function () {
      GG.Session.goPart(s, ctx, s.part - 1, Date.now()); save(); draw();
    });
    back.disabled = s.part === 0;
    nav.appendChild(back);
    if (s.part < parts.length - 1) {
      nav.appendChild(button('Weiter →', 'btn', function () {
        GG.Session.goPart(s, ctx, s.part + 1, Date.now()); save(); draw();
      }));
    }
    nav.appendChild(button('Modul abgeben', 'btn primary', function () {
      var n = missing(parts);
      if (!confirm((n ? n + ' Aufgaben sind noch offen. ' : '') + 'Modul wirklich abgeben?')) return;
      /* The clock may have run out while the dialog was open. */
      beat();
      if (s.phase === 'run') { GG.Session.submit(s, ctx, Date.now(), false); save(); draw(); }
    }));
    root.appendChild(nav);
  }

  function record(key, value) {
    GG.Session.answer(s, key, value, Date.now());
    save();
  }

  function itemRow(part, item, i) {
    var row = el('div', 'exam-item');
    row.appendChild(el('div', 'sm', (i + 1) + '. ' + (item.prompt || '')));
    var choices = item.options
      ? item.options.map(function (o) { return [o.id, o.id]; })
      : part.type === 'true_false' ? [['richtig', 'Richtig'], ['falsch', 'Falsch']]
      : part.type === 'yes_no' ? [['ja', 'Ja'], ['nein', 'Nein']] : null;
    var given = s.answers[item.id] ? s.answers[item.id].value : '';
    if (!choices) {
      var input = el('input', 'input sm');
      input.value = given;
      input.setAttribute('aria-label', item.prompt || item.id);
      input.addEventListener('change', function () { record(item.id, input.value.trim()); });
      row.appendChild(input);
      return row;
    }
    var btns = el('div', 'row gap');
    choices.forEach(function (ch) {
      var b = button(ch[1], 'chip toggle' + (given === ch[0] ? ' on' : ''), function () {
        record(item.id, ch[0]);
        Array.prototype.forEach.call(btns.children, function (x) { x.classList.toggle('on', x === b); });
      });
      btns.appendChild(b);
    });
    row.appendChild(btns);
    return row;
  }

  function taskRow(part) {
    var done = !!s.answers[part.id];
    var b = button(done ? 'Erledigt ✓' : 'Als erledigt markieren', 'chip toggle' + (done ? ' on' : ''), function () {
      record(part.id, s.answers[part.id] ? '' : 'done');
      draw();
    });
    var row = el('div', 'row');
    row.appendChild(b);
    return row;
  }

  function resultCard(m) {
    var r = s.results[m];
    var c = el('div', 'card');
    c.appendChild(el('h2', '', GG.ExamNames[m] + ': Tempo'));
    c.appendChild(el('div', 'muted sm', fmt(r.seconds) + ' gebraucht' +
      (r.timedOut ? ' · Zeit abgelaufen, automatisch abgegeben' : '')));
    var table = el('table', 'exam-table');
    var head = el('tr');
    ['Teil', 'Zeit', 'Ziel', 'Offen', 'Tempo'].forEach(function (h) { head.appendChild(el('th', '', h)); });
    table.appendChild(head);
    r.parts.forEach(function (p, i) {
      var tr = el('tr');
      [String(i + 1), fmt(p.seconds), fmt(p.budget), String(p.total - p.answered)].forEach(function (v) {
        tr.appendChild(el('td', '', v));
      });
      tr.appendChild(el('td', 'flag-' + p.flag, FLAGS[p.flag]));
      table.appendChild(tr);
    });
    c.appendChild(table);
    return c;
  }

  function done() {
    var finished = s.phase === 'finished';
    if (finished) s.modules.forEach(function (m) { root.appendChild(resultCard(m)); });
    else root.appendChild(resultCard(GG.Session.moduleId(s)));
    root.appendChild(el('p', 'muted sm center-text', 'Punkte und Ergebnis folgen in Schritt 6.'));
    var label = finished ? 'Zur Auswahl' : s.index + 1 < s.modules.length ? 'Nächstes Modul' : 'Gesamtübersicht';
    root.appendChild(button(label, 'btn primary wide', function () {
      if (finished) { Store.clearSession(); return home(); }
      GG.Session.next(s); save(); draw();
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
    hint: 'Zeitlimit und Tempo wie in der Prüfung',
    mount: function (node) {
      root = el('div', 'exam');
      node.appendChild(root);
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
    unmount: function () { pause(); stopTimer(); alive = false; s = null; }
  };

  GG.modes.push(Exam);
  GG.groups.unshift({ label: 'Simulation', ids: ['exam'] });
})(window.GG);
