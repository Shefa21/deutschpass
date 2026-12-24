/* roadmap.js - the diagnosis of the last full mock and the study plan.
   GG.Roadmap.show(root, {back, retry, mockRunning}) */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  var START = {
    vokabeln: 'Vokabeln', artikel: 'Artikel', verben: 'Verben', kasus: 'Kasus', lesen: 'Lesen',
    hoeren: 'Hören', schreiben: 'Schreiben', sprechen: 'Sprechen', retry: 'Retry mistakes', exam: 'Exam'
  };

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }
  function card(title) {
    var c = el('div', 'card');
    c.appendChild(el('h2', '', title));
    return c;
  }
  function list(items) {
    var ul = el('ul', 'points');
    items.forEach(function (t) { ul.appendChild(el('li', '', t)); });
    return ul;
  }
  function table(rows) {
    var wrap = el('div', 'table-wrap'), t = el('table', 'exam-table');
    rows.forEach(function (cells, i) {
      var tr = el('tr');
      cells.forEach(function (c) { tr.appendChild(el(i ? 'td' : 'th', c.cls || '', c.cls ? c.text : c)); });
      t.appendChild(tr);
    });
    wrap.appendChild(t);
    return wrap;
  }

  function diagnosisCard(p) {
    var D = GG.Diagnosis;
    var c = card('Diagnosis');
    c.appendChild(el('p', 'muted sm', p.title + ' · ' + new Date(p.at).toLocaleDateString()));
    p.verdicts.forEach(function (v) {
      var text = v.label + ': ' + Math.round(v.points) + ' of ' + v.max + ' points (pass: ' + v.pass + ') · ' +
        (v.status === 'pass' ? 'passed' : v.status === 'fail'
          ? (v.floorFailed ? 'failed (subtest minimum missed)' : 'failed')
          : 'open until every module is marked');
      c.appendChild(el('p', 'verdict-' + v.status, text));
    });
    var rows = [['Module', 'Score', 'Time', 'Unanswered', 'Pace']];
    Object.keys(p.modules).forEach(function (m) {
      var x = p.modules[m];
      rows.push([D.NAMES[m], x.pct === null ? 'not marked' : x.pct + ' %',
        D.clock(x.seconds) + ' / ' + D.clock(x.budget) + (x.timedOut ? ' (timed out)' : ''),
        String(x.unanswered), { cls: 'flag-' + (x.pace === 'balanced' ? 'ok' : x.pace), text: D.PACE[x.pace] }]);
    });
    c.appendChild(table(rows));

    var more = el('details', 'phrases');
    more.appendChild(el('summary', '', 'Pacing per part and per question'));
    var parts = [['Part', 'Time / target', 'Per question / target', 'Pace']];
    Object.keys(p.modules).forEach(function (m) {
      p.modules[m].parts.forEach(function (x) {
        parts.push([D.NAMES[m] + ' ' + x.n, D.clock(x.seconds) + ' / ' + D.clock(x.budget),
          x.perQuestion + ' s / ' + x.targetPerQuestion + ' s',
          { cls: 'flag-' + x.flag, text: D.PACE[x.flag] }]);
      });
    });
    more.appendChild(table(parts));
    c.appendChild(more);

    var types = [['Task type', 'Right']];
    Object.keys(p.types).forEach(function (k) {
      types.push([p.types[k].label, p.types[k].right + ' of ' + p.types[k].total]);
    });
    c.appendChild(table(types));
    if (p.weakCriteria.length) {
      c.appendChild(el('b', '', 'Weakest rubric criteria'));
      c.appendChild(list(p.weakCriteria.map(function (x) {
        return D.NAMES[x.module] + (x.part ? ' Teil ' + x.part : '') + ': ' + x.label + ' (' + x.points + ' of ' + x.max + ')';
      })));
    }
    return c;
  }

  function show(root, on) {
    var p = GG.ExamStore.diagnosis();
    var message = '', busy = false;

    function open(action) {
      if (action === 'retry') return on.retry();
      if (action === 'exam') return on.back(true);
      GG.go(action);
      window.scrollTo(0, 0);
    }

    function keep(plan, source, target) {
      GG.ExamStore.savePlan({ at: p.at, source: source, plan: plan, target: target, done: {} });
    }

    function generate(target) {
      var now = Date.now();
      var opts = { now: now, targetDate: target, mistakes: GG.ExamStore.mistakes().length };
      function offline(note) {
        keep(GG.Diagnosis.rulePlan(p, opts), 'rules', target);
        message = note;
        busy = false;
        if (root.contains(holder)) draw();
      }
      if (!GG.AI.getKey()) return offline('No Gemini key saved, so this plan comes from fixed rules.');
      busy = true;
      message = 'Gemini is writing your plan … this can take a minute.';
      draw();
      GG.AI.ask(GG.Diagnosis.planPrompt(p, target, now), GG.Diagnosis.planSchema()).then(function (text) {
        keep(GG.Diagnosis.parsePlan(text), 'gemini', target);
        message = '';
        busy = false;
        if (root.contains(holder)) draw();
      }).catch(function (e) { offline(e.message + ' Showing the rule-based plan instead.'); });
    }

    function planCards(saved) {
      var plan = saved.plan;
      var top = card('Your study roadmap');
      top.appendChild(el('div', 'muted xs', (saved.source === 'gemini' ? 'Written by Gemini. Check it before you rely on it.' : 'Built on this device from your results.') +
        (saved.at !== p.at ? ' It belongs to an earlier mock: generate a new one.' : '')));
      top.appendChild(el('p', '', plan.summary));
      top.appendChild(el('b', '', 'Priority modules'));
      top.appendChild(list(plan.priorities.map(function (x) { return x.module + ': ' + x.reason; })));
      if (plan.speed.length) {
        top.appendChild(el('b', '', 'Speed and pacing drills'));
        top.appendChild(list(plan.speed));
      }
      top.appendChild(el('b', '', 'Grammar and vocabulary targets'));
      top.appendChild(list(plan.targets));
      top.appendChild(el('b', '', 'Re-test milestones'));
      top.appendChild(list(plan.milestones));
      holder.appendChild(top);

      var week = card('Daily plan');
      var count = el('div', 'muted sm');
      var all = plan.days.reduce(function (n, d) { return n + d.tasks.length; }, 0);
      function tally() { count.textContent = Object.keys(saved.done).length + ' of ' + all + ' tasks done'; }
      tally();
      week.appendChild(count);
      plan.days.forEach(function (d) {
        var box = el('div', 'question-box');
        box.appendChild(el('div', 'question', 'Day ' + d.day + ' · ' + d.minutes + ' min'));
        d.tasks.forEach(function (t) {
          var row = el('div', 'task-row');
          var label = el('label', 'task-label');
          var tick = el('input');
          tick.type = 'checkbox';
          tick.checked = !!saved.done[t.id];
          tick.addEventListener('change', function () {
            if (tick.checked) saved.done[t.id] = true; else delete saved.done[t.id];
            GG.ExamStore.savePlan(saved);
            tally();
          });
          label.appendChild(tick);
          label.appendChild(el('span', '', t.text + ' (' + t.minutes + ' min)'));
          row.appendChild(label);
          if (t.action) {
            var go = button(START[t.action] + ' →', 'btn ghost sm', function () { open(t.action); });
            go.disabled = t.action === 'retry' && (on.mockRunning || !GG.ExamStore.mistakes().length);
            row.appendChild(go);
          }
          box.appendChild(row);
        });
        week.appendChild(box);
      });
      holder.appendChild(week);
    }

    var holder = el('div', 'stack');

    function draw() {
      clear(holder);
      var saved = GG.ExamStore.plan();
      var make = card('Study roadmap');
      var row = el('div', 'row gap wrap');
      var label = el('label', 'sm', 'Exam date (optional) ');
      var date = el('input', 'input sm date');
      date.type = 'date';
      date.value = (saved && saved.target) || '';
      label.appendChild(date);
      make.appendChild(label);
      var go = button(saved ? 'Generate a New Roadmap' : 'Generate My Improvement Roadmap', 'btn primary', function () {
        if (saved && Object.keys(saved.done).length && !confirm('The ticks in your current plan will be lost. Continue?')) return;
        generate(date.value);
      });
      go.disabled = busy;
      var note = el('div', 'muted sm', message);
      note.setAttribute('role', 'status');
      row.appendChild(go);
      row.appendChild(button('Copy Diagnostic Report for AI', 'btn ghost', function () {
        var text = GG.Diagnosis.planPrompt(p, date.value, Date.now());
        function byHand() {
          var area = el('textarea', 'input');
          area.rows = 10;
          area.value = text;
          clear(note);
          note.appendChild(area);
          area.select();
        }
        if (!navigator.clipboard) return byHand();
        navigator.clipboard.writeText(text).then(function () { note.textContent = 'Copied. Paste it into any AI assistant.'; }, byHand);
      }));
      make.appendChild(row);
      make.appendChild(el('div', 'muted xs', 'With a Gemini key saved, your scores and timings (no texts, no recordings) are sent to Google when you press Generate.'));
      make.appendChild(note);
      holder.appendChild(make);
      if (saved) planCards(saved);
    }

    clear(root);
    root.appendChild(button('← Back', 'btn ghost sm self-start', function () { on.back(); }));
    if (!p) {
      root.appendChild(el('p', 'muted center-text', 'Finish a timed full mock first.'));
      return;
    }
    root.appendChild(diagnosisCard(p));
    draw();
    root.appendChild(holder);
    window.scrollTo(0, 0);
  }

  GG.Roadmap = { show: show };
})(window.GG);
