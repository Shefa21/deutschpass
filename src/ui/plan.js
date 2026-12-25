/* plan.js - the exam date on the home page: countdown, the window to set it, and the
   study plan. What the plan says is worked out in src/engine/studyplan.js. */
(function (GG) {
  'use strict';
  var el = GG.el, P = GG.StudyPlan;
  var CALENDAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/></svg>';

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function when(date) {
    return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* cls: count-card (in the hero) or count-bar (under it, on phones). */
  function countdown(cls, goal, edit) {
    var c = P.countdown(goal, GG.today());
    var b = button('', 'count ' + cls + ' count-' + c.state, edit);
    var icon = el('span', 'count-icon');
    icon.innerHTML = CALENDAR;
    b.appendChild(icon);
    var text = el('span', 'count-text');
    text.appendChild(el('b', 'count-big', c.big));
    text.appendChild(el('span', 'count-sub', ' ' + c.text));
    b.appendChild(text);
    b.appendChild(el('span', 'count-edit', c.state === 'ahead' || c.state === 'today' ? 'Edit' : '›'));
    b.setAttribute('aria-label', c.big + ' ' + c.text + (c.state === 'ahead' ? '. Change the date' : ''));
    return b;
  }

  /* ---------- the window -------------------------------------------------- */
  /* start: { body, level } if there is no date yet. on.save(goal), on.remove() */
  function edit(goal, start, on) {
    var today = GG.today(), pick = { body: goal ? goal.body : start.body, level: goal ? goal.level : start.level };
    var box = el('dialog', 'settings plan-dialog');
    box.lang = 'en';
    function shut() { box.close(); box.remove(); }
    var form = el('form', '');
    form.noValidate = true;
    var head = el('header', 'set-head'), words = el('div');
    var title = el('h2', '', 'Your exam date');
    title.id = 'plan-title';
    box.setAttribute('aria-labelledby', title.id);
    words.appendChild(title);
    words.appendChild(el('p', 'set-text', 'A rough date is fine. You can change it at any time.'));
    head.appendChild(words);
    var x = button('', 'set-close', shut);
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.setAttribute('aria-label', 'Close');
    head.appendChild(x);
    form.appendChild(head);

    var body = el('div', 'set-body'), card = el('div', 'set-card');
    function row(name, control) {
      var r = el('div', 'set-row'), n = el('span', 'set-name', name);
      n.id = 'plan-' + name.toLowerCase();
      control.setAttribute('aria-labelledby', n.id);
      r.appendChild(n);
      r.appendChild(control);
      card.appendChild(r);
    }
    function choice(cls, key, values, then) {
      var c = el('div', cls);
      c.setAttribute('role', 'group');
      values.forEach(function (v) {
        var b = button(v[1], '', function () { pick[key] = v[0]; paint(); if (then) then(); });
        c.appendChild(b);
        b.paint = function () { b.className = pick[key] === v[0] ? 'on' : ''; b.setAttribute('aria-pressed', String(pick[key] === v[0])); };
      });
      function paint() { Array.prototype.forEach.call(c.children, function (b) { b.paint(); }); }
      paint();
      return c;
    }
    var date = el('input', 'input');
    date.type = 'date';
    date.min = today;
    date.max = GG.shiftDay(today, P.MAX_DAYS);
    date.value = goal && P.daysLeft(goal.date, today) >= 0 ? goal.date : '';
    row('Date', date);
    /* ÖSD has more levels here than Goethe. */
    var chips;
    function levelChips() {
      var all = P.levels(pick.body), old = chips;
      if (all.indexOf(pick.level) === -1) pick.level = GG.drillLevel(pick.level);
      chips = choice('set-chips' + (all.length > 4 ? ' six' : ''), 'level', all.map(function (l) { return [l, l]; }));
      if (!old) return row('Level', chips);
      chips.setAttribute('aria-labelledby', 'plan-level');
      old.parentNode.replaceChild(chips, old);
    }
    row('Exam', choice('set-seg', 'body', [['goethe', 'Goethe'], ['oesd', 'ÖSD']], levelChips));
    levelChips();
    body.appendChild(card);
    var note = el('p', 'set-note err');
    note.setAttribute('role', 'alert');
    body.appendChild(note);
    var row2 = el('div', 'plan-actions');
    if (goal) row2.appendChild(button('Remove date', 'btn sm danger', function () { shut(); on.remove(); }));
    var save = el('button', 'btn primary', 'Save');
    save.type = 'submit';
    row2.appendChild(save);
    body.appendChild(row2);
    form.appendChild(body);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var wrong = P.problem(date.value, today);
      note.textContent = wrong;
      if (wrong) return date.focus();
      shut();
      on.save(P.goal(goal, { date: date.value, body: pick.body, level: pick.level }, today));
    });
    box.appendChild(form);
    box.addEventListener('mousedown', function (e) { if (e.target === box) shut(); });
    box.addEventListener('close', function () { box.remove(); });   /* Escape */
    document.body.appendChild(box);
    box.showModal();
    date.focus();
  }

  /* ---------- the plan ---------------------------------------------------- */
  /* What the plan needs to know about the words of one level. */
  function wordState(level) {
    var out = { total: 0, unseen: 0, open: 0, due: 0, weak: 0 };
    GG.data.vokabeln.forEach(function (v) {
      if (v.l !== level) return;
      var id = 'v:' + GG.Words.key(v), c = GG.Store.progress[id];
      out.total++;
      if (!c) out.unseen++;
      else if (GG.SRS.isDue(id)) out.due++;
      if (!c || c.ivl < 7) out.open++;
      if (GG.Words.weak(c)) out.weak++;
    });
    return out;
  }

  /* The plan for the saved goal, or null. lib: the exam library. */
  function make(lib, goal) {
    if (!goal) return null;
    var spec = GG.Session.resolveSpec(lib.specs, goal.body + '-' + goal.level.toLowerCase());
    var test = lib.tests.filter(function (t) { return t.body === goal.body && t.level === goal.level && !t.spec; })[0];
    var full = !!test && !GG.Session.blockers(spec, test).length;
    var modules = null;
    if (test) {
      modules = {};
      GG.Session.ORDER.forEach(function (m) { modules[m] = spec.modules[m].minutes + (spec.modules[m].prepMinutes || 0); });
    }
    var predicted = GG.Predict.predict({ level: goal.level, body: goal.body, spec: spec, history: GG.ExamStore.history(), log: GG.Store.skill().log[goal.level] || {} });
    var plan = P.build({
      goal: goal, today: GG.today(), words: wordState(GG.drillLevel(goal.level)), weakest: predicted.weakest,
      mistakes: GG.ExamStore.mistakes().length, modules: modules,
      mock: full ? GG.Session.timetable(spec, true).reduce(function (n, b) { return n + b.minutes + b.prep; }, 0) : 0,
      grammar: GG.guide.grammar[GG.drillLevel(goal.level)].map(function (g) { return g.title; })
    });
    if (plan) { plan.test = test; plan.weakPct = predicted.weakest ? Math.round(predicted.modules.filter(function (m) { return m.id === predicted.weakest; })[0].pct) : null; }
    return plan;
  }

  var MARK = { grammar: 'Aa', mock: '⏱', module: '⏱', retry: '↻', day: '✓', phrases: '💬' };

  /* on: { open(task, button), goal(n) }; icons: the drill icons of the skill path. */
  function panel(plan, goal, icons, on) {
    var box = el('section', 'panel p-plan');
    box.lang = 'en';
    var head = el('div', 'ready-head');
    var names = el('div', '');
    names.appendChild(el('h2', '', 'Your study plan · ' + P.name(goal)));
    names.appendChild(el('div', 'muted sm', when(goal.date)));
    head.appendChild(names);
    head.appendChild(el('span', 'conf conf-mid', plan.title));
    box.appendChild(head);

    if (plan.phases.length) {
      var track = el('ol', 'phases');
      plan.phases.forEach(function (p) {
        var li = el('li', 'phase' + (p.current ? ' now' : p.left ? '' : ' past'));
        if (p.current) li.setAttribute('aria-current', 'step');
        var bar = el('span', 'phase-bar'), fill = el('i', '');
        fill.style.width = Math.round(100 * p.done) + '%';
        bar.appendChild(fill);
        li.appendChild(bar);
        li.appendChild(el('b', '', p.name));
        li.appendChild(el('span', 'muted xs phase-what', p.what));
        li.appendChild(el('span', 'muted xs', !p.left ? 'Done ✓' : p.left + (p.left === 1 ? ' day' : ' days') + (p.current ? ' left' : '')));
        track.appendChild(li);
      });
      box.appendChild(track);
    }

    var grid = el('div', 'plan-grid'), today = el('div', 'plan-today');
    today.appendChild(el('h3', '', 'Today’s focus'));
    plan.focus.forEach(function (t) {
      var b = button('', 'inside-row focus-row', function () { on.open(t, b); });
      var mark = el('span', 'inside-icon');
      mark.setAttribute('aria-hidden', 'true');
      if (icons[t.id]) mark.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + icons[t.id] + '"/></svg>';
      else mark.textContent = MARK[t.id];
      b.appendChild(mark);
      var text = el('span', 'inside-text');
      text.appendChild(el('b', '', t.title));
      text.appendChild(el('span', 'muted', t.sub));
      b.appendChild(text);
      b.appendChild(el('span', 'muted xs focus-min', t.minutes + ' min'));
      var go = el('span', 'inside-go', '›');
      go.setAttribute('aria-hidden', 'true');
      b.appendChild(go);
      today.appendChild(b);
    });
    grid.appendChild(today);
    if (plan.left > 1) grid.appendChild(paceBox(plan, goal, on));
    box.appendChild(grid);
    return box;
  }

  function paceBox(plan, goal, on) {
    var s = plan.pace, box = el('div', 'plan-pace');
    function fact(value, text) {
      var row = el('div', 'pace-row');
      row.appendChild(el('b', '', value));
      row.appendChild(el('span', 'muted sm', text));
      box.appendChild(row);
    }
    box.appendChild(el('h3', '', 'Your pace'));
    fact(String(s.cards), 'word cards a day' + (s.fresh ? ', ' + s.fresh + ' of them new' : ''));
    fact(s.open.toLocaleString('en'), GG.drillLevel(goal.level) + ' words you do not know safely yet');
    if (plan.weakest) fact(plan.weakPct + ' %', 'in ' + P.NAMES[plan.weakest] + ', your weakest skill so far');
    if (s.reach < s.unseen) {
      box.appendChild(el('p', 'muted xs', 'Realistic for the time left: about ' + s.reach.toLocaleString('en') + ' of the ' + s.unseen.toLocaleString('en') +
        ' words you have not met. The exam also tests how you use the words you know.'));
    }
    if (GG.drillLevel(goal.level) !== goal.level) box.appendChild(el('p', 'muted xs', 'The word lists and the grammar here end at B2, the base for ' + goal.level +
      '. For the rest, read newspapers and listen to German radio every day.'));
    if (!plan.weakest) box.appendChild(el('p', 'muted xs', 'Practise a few skills or take a mock, and the plan will put your weakest one first.'));
    if (GG.Store.settings.goal === s.goal) box.appendChild(el('p', 'muted sm', 'Daily goal: ' + s.goal + ' answers ✓'));
    else box.appendChild(button('Set daily goal to ' + s.goal + ' answers', 'btn sm self-start', function () { on.goal(s.goal); }));
    return box;
  }

  GG.Plan = { countdown: countdown, edit: edit, make: make, panel: panel };
})(window.GG);
