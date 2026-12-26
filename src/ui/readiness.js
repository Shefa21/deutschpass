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
      history: GG.ExamStore.history()
    });

    var box = el('section', 'panel p-ready');
    var head = el('div', 'ready-head');
    var exam = cfg.body === 'combined' ? 'Goethe & ÖSD' : body === 'oesd' ? 'ÖSD' : 'Goethe';
    head.appendChild(el('h2', '', 'Predicted exam score · ' + exam + ' ' + cfg.level));
    head.appendChild(el('span', 'conf conf-' + BADGE[p.confidence][1], BADGE[p.confidence][0]));
    box.appendChild(head);

    var grid = el('div', 'ready-grid');
    var left = el('div', 'ready-score');
    /* Some modules are missing: no grade and no pass mark, those are for the whole exam. */
    var known = p.modules.filter(function (m) { return m.pct !== null; }).map(function (m) { return GG.ExamNames[m.id]; });
    var part = p.score !== null && known.length < p.modules.length;
    var dial = el('div', 'dial' + (p.score === null ? ' empty' : part ? ' part' : p.grade.pass ? ' pass' : ' fail'));
    dial.style.setProperty('--p', p.score === null ? 0 : p.score);
    var inner = el('div', 'dial-inner');
    inner.appendChild(el('b', '', p.score === null ? '–' : String(p.score)));
    inner.appendChild(el('span', 'muted xs', 'of 100'));
    dial.appendChild(inner);
    left.appendChild(dial);
    left.appendChild(el('div', 'ready-grade', p.score === null ? 'No score yet' : part ? 'Only ' + known.join(' and ') : p.grade.label));
    left.appendChild(el('div', 'muted sm', p.score === null
      ? 'Take a mock or a single exam module to see your score.'
      : part ? 'It says nothing about the other modules yet.'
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

    box.appendChild(el('p', 'muted xs', 'An estimate by this app from your mocks and single exam modules, not an official result. Practice does not count. ' +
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
