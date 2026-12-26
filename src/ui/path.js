/* path.js - the drills as a connected skill path. Each stop shows how much of the level's
   words, verbs, texts ... is learned, and it is complete only when all of them are. Guided: a
   stop opens once the one before it has been practised. Free practice: every stop is open, and
   the order is only advice. */
(function (GG) {
  'use strict';
  var el = GG.el;

  /* [drill, name, what it is, answers after which the next stop is recommended, answers that open it, what is counted] */
  var STOPS = [
    ['vokabeln', 'Vokabeln', 'Flashcards', 30, 5, 'words'], ['artikel', 'Artikel', 'der · die · das', 30, 5, 'nouns'],
    ['verben', 'Verben', 'Verb forms', 20, 5, 'verbs'], ['kasus', 'Kasus', 'Cases', 20, 5, 'sentences'],
    ['lesen', 'Lesen', 'Reading', 12, 3, 'texts'], ['hoeren', 'Hören', 'Listening', 12, 3, 'texts'],
    ['schreiben', 'Schreiben', 'Writing', 3, 1, 'tasks'], ['sprechen', 'Sprechen', 'Speaking', 3, 1, 'tasks']
  ];
  /* Where earlier versions of the app kept progress, by card id prefix. */
  var OLD = { vokabeln: 'v:', artikel: 'a:', verben: 'k:', kasus: 'g:', lesen: 'l:', hoeren: 'h:' };
  var NOTE = {
    guided: 'Practise a stop to open the next one — or switch to Free practice to jump ahead.',
    free: 'All stops open. Recommended next stop is highlighted.'
  };

  /* A writing or speaking task that was passed. */
  function taskId(t) { return 't:' + t.task; }

  /* { count, total } of one drill at one level: everything there is, and how much of it is known now. */
  function learned(id, level) {
    var D = GG.data, SRS = GG.SRS, ids, count;
    function at(list) { return list.filter(function (x) { return x.l === level; }); }
    if (id === 'vokabeln' || id === 'artikel') {
      ids = at(D.vokabeln).filter(function (v) { return id === 'vokabeln' || (v.a && v.num !== 'pl'); })
        .map(function (v) { return (id === 'vokabeln' ? 'v:' : 'a:') + GG.Words.key(v); });
    } else if (id === 'schreiben' || id === 'sprechen') {
      ids = at(D.pruefung).filter(function (t) { return t.skill.toLowerCase() === id; }).map(taskId);
    } else {
      var mode = GG.modes.filter(function (m) { return m.id === id; })[0];
      ids = at(D[id]).map(function (x) { return mode.idOf(x); });
    }
    count = ids.filter(function (x) { return SRS.learned(x); }).length;
    if (id === 'schreiben' || id === 'sprechen') {
      /* Tasks passed before each one was remembered by itself still count. */
      var passed = (GG.Store.skill().n[level] || {})[id] || 0;
      ids.forEach(function (x) { passed -= (GG.Store.progress[x] || {}).reps || 0; });
      count = Math.min(ids.length, count + Math.max(0, passed));
    }
    return { count: count, total: ids.length };
  }
  /* The same over several levels, with what is counted. */
  function sum(id, levels) {
    var out = { count: 0, total: 0, unit: STOPS.filter(function (s) { return s[0] === id; })[0][5] };
    levels.forEach(function (l) { var x = learned(id, l); out.count += x.count; out.total += x.total; });
    return out;
  }

  /* counts: skill.n; seen: {drill: true} for practice from before the path; far: {drill: {count, total}}. */
  function states(counts, level, seen, free, far) {
    var open = true;
    var list = STOPS.map(function (s) {
      var here = (counts[level] || {})[s[0]] || 0;
      var ever = 0;
      Object.keys(counts).forEach(function (l) { ever += counts[l][s[0]] || 0; });
      var practised = ever > 0 || !!seen[s[0]];
      var unlocked = free || open || practised;
      var x = far[s[0]] || { count: 0, total: 0 };
      var out = {
        id: s[0], name: s[1], what: s[2], unit: s[5], total: x.total, count: x.count, begun: here >= s[3],
        state: !unlocked ? 'locked' : x.total && x.count >= x.total ? 'done' : 'open'
      };
      open = ever >= s[4] || !!seen[s[0]];
      return out;
    });
    /* Recommended: the first stop without a good start; after that the one with the most left. */
    var left = list.filter(function (s) { return s.state === 'open' && s.total; });
    var next = left.filter(function (s) { return !s.begun; })[0] ||
      left.slice().sort(function (a, b) { return a.count / a.total - b.count / b.total; })[0];
    if (next) next.state = 'current';
    return list;
  }

  function seenBefore() {
    var seen = {};
    Object.keys(GG.Store.progress).forEach(function (id) {
      Object.keys(OLD).forEach(function (d) { if (id.indexOf(OLD[d]) === 0) seen[d] = true; });
    });
    return seen;
  }

  /* The mode is a setting of its own: switching it never touches the progress. */
  function isFree() { return GG.Store.settings.freePath === true; }
  function setFree(on) { GG.Store.setSetting('freePath', on); }

  function modeSwitch(free, change) {
    var box = el('div', 'path-mode');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Skill path mode');
    [['Guided', false], ['Free practice', true]].forEach(function (m) {
      var b = el('button', m[1] === free ? 'on' : '', m[0]);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(m[1] === free));
      b.addEventListener('click', function () { if (m[1] !== free) change(m[1]); });
      box.appendChild(b);
    });
    return box;
  }

  /* icons: {drill: svg path} */
  function panel(exam, icons) {
    var free = isFree(), level = GG.drillLevel(exam);
    var far = {};
    STOPS.forEach(function (s) { far[s[0]] = learned(s[0], level); });
    var list = states(GG.Store.skill().n, level, seenBefore(), free, far);
    var box = el('section', 'panel p-path');
    var head = el('div', 'ready-head');
    var names = el('div', 'path-names');
    names.appendChild(el('h2', '', 'Your skill path · ' + level));
    names.appendChild(el('p', 'muted sm', 'How much of ' + level + ' you have learned. It adds up over time and does not start again each day.'));
    head.appendChild(names);
    var done = list.filter(function (s) { return s.state === 'done'; }).length;
    head.appendChild(modeSwitch(free, function (on) {
      setFree(on);
      var fresh = panel(exam, icons);
      box.parentNode.replaceChild(fresh, box);
      fresh.querySelector('.path-mode .on').focus({ preventScroll: true });
    }));
    if (done) head.appendChild(el('span', 'conf conf-none path-done', done + ' / ' + list.length + ' complete'));
    box.appendChild(head);
    if (level !== exam) box.appendChild(el('p', 'muted sm', 'The words and drills end at ' + level + '. They are the base for ' + exam + ', so make sure they are safe.'));

    var track = el('div', 'path');

    var note = el('p', 'muted sm center-text path-note', free ? NOTE.free : NOTE.guided);
    note.setAttribute('role', 'status');
    list.forEach(function (s, i) {
      var stop = el('button', 'stop stop-' + s.state);
      var ring = el('span', 'stop-ring');
      ring.style.setProperty('--p', s.total ? s.count && Math.max(3, Math.floor(100 * s.count / s.total)) : 0);
      var face = el('span', 'stop-face');
      face.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        (s.state === 'locked' ? 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z' : icons[s.id]) + '"/></svg>';
      ring.appendChild(face);
      if (s.state === 'done') ring.appendChild(el('span', 'stop-check', '✓'));
      stop.appendChild(ring);
      var text = el('span', 'stop-text');
      text.appendChild(el('b', '', s.name));
      if (s.state === 'locked') text.appendChild(el('span', 'muted xs', 'Locked'));
      else if (!s.total) text.appendChild(el('span', 'muted xs', s.what));
      else {
        text.appendChild(el('span', 'muted xs', s.count.toLocaleString('en') + ' / ' + s.total.toLocaleString('en')));
        text.appendChild(el('span', 'muted xs', s.unit));
      }
      stop.appendChild(text);
      stop.setAttribute('aria-label', s.name + ', ' + s.what + ', ' + (s.state === 'locked' ? 'locked' : s.count + ' of ' + s.total + ' ' + s.unit));
      stop.addEventListener('click', function () {
        if (s.state === 'locked') {
          GG.Juice.shake(stop);
          note.textContent = s.name + ' is locked. Practise ' + list[i - 1].name + ' first.';
          return;
        }
        GG.go(s.id);
        window.scrollTo(0, 0);
      });
      track.appendChild(stop);
    });
    box.appendChild(track);
    box.appendChild(note);
    box.appendChild(el('p', 'muted xs center-text path-note', 'Something counts as learned once you get it right. After a mistake, it counts again when you get it right again.'));
    return box;
  }

  GG.SkillPath = { STOPS: STOPS, states: states, learned: learned, sum: sum, taskId: taskId, NOTE: NOTE, isFree: isFree, setFree: setFree, panel: panel };
})(window.GG);
