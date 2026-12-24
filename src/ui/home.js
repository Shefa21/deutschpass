/* home.js - the exam configurator. GG.ExamHome(root, lib, onStart, onResume). */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  var BODIES = [['goethe', 'Goethe'], ['oesd', 'ÖSD'], ['combined', 'Kombiniert']];
  var LEVELS = [['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']];
  var MODES = [['mock', 'Voller Mock (mit Zeit)'], ['practice', 'Einzelmodul']];
  var NAMES = { hoeren: 'Hören', lesen: 'Lesen', schreiben: 'Schreiben', sprechen: 'Sprechen' };

  function chips(list, value, pick) {
    var row = el('div', 'row gap wrap');
    list.forEach(function (o) {
      var b = el('button', 'chip toggle' + (o[0] === value ? ' on' : ''), o[1]);
      b.setAttribute('aria-pressed', o[0] === value ? 'true' : 'false');
      b.addEventListener('click', function () { pick(o[0]); });
      row.appendChild(b);
    });
    return row;
  }

  function field(card, label, node) {
    card.appendChild(el('div', 'navgroup-label', label));
    card.appendChild(node);
  }

  function rules(specs, cfg) {
    var box = el('div', 'why');
    var spec = GG.Session.resolveSpec(specs, cfg.body + '-' + cfg.level.toLowerCase());
    if (!spec) { box.textContent = 'Für diese Auswahl gibt es keine Prüfung.'; return box; }
    box.appendChild(el('b', '', spec.name));
    box.appendChild(el('div', '', GG.Session.ORDER.map(function (m) {
      var mod = spec.modules[m];
      return NAMES[m] + ' ' + mod.minutes + ' Min' + (mod.prepMinutes ? ' + ' + mod.prepMinutes + ' Vorbereitung' : '');
    }).join(' · ')));
    box.appendChild(el('div', '', 'Bestehen: ' + spec.groups.map(function (g) {
      return g.label + ' ' + g.pass + '/' + g.max;
    }).join(' und ') + (GG.Session.ORDER.some(function (m) { return spec.modules[m].min; }) ? ', mit Mindestpunkten pro Teil' : '')));
    box.appendChild(el('div', '', 'Wörterbuch: ' +
      (spec.dictionary === null ? 'nicht bestätigt' : spec.dictionary ? 'erlaubt' : 'nicht erlaubt')));
    return box;
  }

  GG.ExamHome = function (root, lib, onStart, onResume) {
    var cfg = GG.ExamStore.config();

    function set(k, v) { cfg[k] = v; GG.ExamStore.saveConfig(cfg); draw(); }

    function draw() {
      clear(root);
      var running = GG.ExamStore.session();
      if (running && running.phase !== 'finished') {
        var r = el('div', 'card exam-resume');
        r.appendChild(el('h2', '', 'Laufende Prüfung'));
        r.appendChild(el('p', 'muted sm', running.testId + ' · ' + NAMES[GG.Session.moduleId(running)] +
          (running.phase === 'run' || running.phase === 'prep'
          ? (running.timed ? ' · die Zeit läuft weiter' : ' · pausiert') : '')));
        var rr = el('div', 'row gap');
        var go = el('button', 'btn primary', 'Fortsetzen');
        go.addEventListener('click', onResume);
        var drop = el('button', 'btn ghost danger', 'Verwerfen');
        drop.addEventListener('click', function () {
          if (!confirm('Diese Prüfung wirklich verwerfen?')) return;
          GG.ExamStore.clearSession();
          draw();
        });
        rr.appendChild(go); rr.appendChild(drop);
        r.appendChild(rr);
        root.appendChild(r);
      }

      var card = el('div', 'card');
      card.appendChild(el('h2', '', 'Prüfung wählen'));
      field(card, 'Prüfung', chips(BODIES, cfg.body, function (v) { set('body', v); }));
      field(card, 'Niveau', chips(LEVELS, cfg.level, function (v) { set('level', v); }));
      field(card, 'Modus', chips(MODES, cfg.mode, function (v) { set('mode', v); }));

      if (cfg.mode === 'practice') {
        field(card, 'Modul', chips(GG.Session.ORDER.map(function (m) { return [m, NAMES[m]]; }),
          cfg.module, function (v) { set('module', v); }));
        field(card, 'Zeit', chips([[true, 'Mit Zeit'], [false, 'Ohne Zeit']], cfg.timed, function (v) { set('timed', v); }));
      }

      if (cfg.body !== 'combined') card.appendChild(rules(lib.specs, cfg));

      var tests = lib.tests.filter(function (t) {
        return t.level === cfg.level && (cfg.body === 'combined' || t.body === cfg.body);
      });
      var test = tests.filter(function (t) { return t.id === cfg.testId; })[0] || tests[0];
      var reason = '';
      if (cfg.mode === 'mock' && cfg.body === 'combined') {
        reason = 'Für den vollen Mock Goethe oder ÖSD wählen: die Bestehensregeln sind verschieden.';
      } else if (!test) {
        reason = 'Für diese Auswahl gibt es noch keinen Modelltest.';
      } else {
        var spec = GG.Session.resolveSpec(lib.specs, test.body + '-' + test.level.toLowerCase());
        if (cfg.mode === 'mock' && GG.Session.blockers(spec, test).length) {
          reason = 'Nur zum Üben: ' + GG.Session.blockers(spec, test).join(', ');
        }
      }

      if (tests.length) {
        field(card, 'Test', chips(tests.map(function (t) { return [t.id, t.title]; }),
          test.id, function (v) { set('testId', v); }));
      }
      if (reason) card.appendChild(el('p', 'muted sm', reason));

      var start = el('button', 'btn primary wide', 'Starten');
      start.disabled = !!reason;
      start.addEventListener('click', function () {
        var s = GG.ExamStore.session();
        if (s && s.phase !== 'finished' && !confirm('Die laufende Prüfung wird verworfen. Weiter?')) return;
        onStart(test, cfg);
      });
      card.appendChild(start);
      root.appendChild(card);
    }

    draw();
  };
  GG.ExamNames = NAMES;
})(window.GG);
