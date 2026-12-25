/* readiness.js - the "Predicted exam score" card, on the home page and after a mock. */
(function (GG) {
  'use strict';
  var el = GG.el;

  var BADGE = {
    none: ['No data yet', 'none'], low: ['Low data: take a mock', 'low'],
    estimated: ['Estimated', 'mid'], solid: ['Estimated · solid data', 'high']
  };

  /* lib: the exam library; cfg: {level, body}; onMock: optional button handler. */
  function card(lib, cfg, onMock) {
    var body = cfg.body === 'combined' ? 'goethe' : cfg.body;
    var p = GG.Predict.predict({
      level: cfg.level, body: cfg.body,
      spec: GG.Session.resolveSpec(lib.specs, body + '-' + cfg.level.toLowerCase()),
      history: GG.ExamStore.history(),
      log: GG.Store.skill().log[cfg.level] || {}
    });

    var box = el('section', 'panel p-ready');
    var head = el('div', 'ready-head');
    var exam = cfg.body === 'combined' ? 'Goethe & ÖSD' : body === 'oesd' ? 'ÖSD' : 'Goethe';
    head.appendChild(el('h2', '', 'Predicted exam score · ' + exam + ' ' + cfg.level));
    head.appendChild(el('span', 'conf conf-' + BADGE[p.confidence][1], BADGE[p.confidence][0]));
    box.appendChild(head);

    var grid = el('div', 'ready-grid');
    var left = el('div', 'ready-score');
    var dial = el('div', 'dial' + (p.score === null ? ' empty' : p.grade.pass ? ' pass' : ' fail'));
    dial.style.setProperty('--p', p.score === null ? 0 : p.score);
    var inner = el('div', 'dial-inner');
    inner.appendChild(el('b', '', p.score === null ? '–' : String(p.score)));
    inner.appendChild(el('span', 'muted xs', 'of 100'));
    dial.appendChild(inner);
    left.appendChild(dial);
    left.appendChild(el('div', 'ready-grade', p.score === null ? 'Not enough to go on' : p.grade.label));
    left.appendChild(el('div', 'muted sm', p.score === null
      ? GG.drillLevel(cfg.level) !== cfg.level ? 'Take a mock or a single module to see an estimate.' : 'Take a mock, or answer ' + Math.max(1, 20 - p.answers) + ' more drill questions.'
      : p.toPass ? p.toPass + ' points short of passing (' + p.pass + ')' : (p.score - p.pass) + ' points above the pass mark'));
    grid.appendChild(left);

    var bars = el('div', 'ready-bars');
    p.modules.forEach(function (m) {
      var weak = p.weakest === m.id;
      var row = el('div', 'ready-row' + (weak ? ' weak' : ''));
      var name = el('div', 'ready-name', GG.ExamNames[m.id]);
      if (weak) name.appendChild(el('span', 'weak-tag', 'Weakest'));
      row.appendChild(name);
      var track = el('div', 'ready-track');
      var fill = el('div', 'ready-fill' + (m.pct !== null && m.pct >= p.pass ? ' over' : ''));
      fill.style.width = (m.pct || 0) + '%';
      track.appendChild(fill);
      var mark = el('i', 'ready-mark');
      mark.style.left = p.pass + '%';
      mark.title = 'Pass line';
      track.appendChild(mark);
      row.appendChild(track);
      row.appendChild(el('div', 'ready-val', m.pct === null ? 'no data'
        : Math.round(m.points) + '/' + Math.round(m.max) + (Math.round(m.toPass) ? ' · +' + Math.ceil(m.toPass) + ' to pass' : ' ✓')));
      bars.appendChild(row);
    });
    grid.appendChild(bars);
    box.appendChild(grid);

    box.appendChild(el('p', 'muted xs', 'An estimate by this app from your mocks, retried mistakes and drills, not an official result. ' +
      'The line marks ' + p.pass + ' %' + (cfg.body === 'oesd' ? '; ÖSD exams also have a minimum per part.' : '; some exams also have their own minimum per part.')));
    if (onMock && (p.confidence === 'none' || p.confidence === 'low')) {
      var b = el('button', 'btn sm self-start', 'Take a mock');
      b.addEventListener('click', onMock);
      box.appendChild(b);
    }
    return box;
  }

  GG.Readiness = { card: card };
})(window.GG);
