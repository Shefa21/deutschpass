/* path.js - the drills as a connected skill path. A stop opens once the one before
   it has been practised, and is complete after enough answers at this level. */
(function (GG) {
  'use strict';
  var el = GG.el;

  /* [drill, name, what it is, answers to complete, answers that open the next] */
  var STOPS = [
    ['vokabeln', 'Vokabeln', 'Flashcards', 30, 5], ['artikel', 'Artikel', 'der · die · das', 30, 5],
    ['verben', 'Verben', 'Verb forms', 20, 5], ['kasus', 'Kasus', 'Cases', 20, 5],
    ['lesen', 'Lesen', 'Reading', 12, 3], ['hoeren', 'Hören', 'Listening', 12, 3],
    ['schreiben', 'Schreiben', 'Writing', 3, 1], ['sprechen', 'Sprechen', 'Speaking', 3, 1]
  ];
  /* Where earlier versions of the app kept progress, by card id prefix. */
  var OLD = { vokabeln: 'v:', artikel: 'a:', verben: 'k:', kasus: 'g:', lesen: 'l:', hoeren: 'h:' };
  var SWING = [50, 72, 50, 28];
  var STEP = 112, TOP = 52;

  /* counts: skill.n; seen: {drill: true} for practice from before the path. */
  function states(counts, level, seen) {
    var open = true, next = false;
    return STOPS.map(function (s) {
      var here = (counts[level] || {})[s[0]] || 0;
      var ever = 0;
      Object.keys(counts).forEach(function (l) { ever += counts[l][s[0]] || 0; });
      var practised = ever > 0 || !!seen[s[0]];
      var unlocked = open || practised;
      var done = here >= s[3];
      var current = unlocked && !done && !next;
      if (current) next = true;
      var out = {
        id: s[0], name: s[1], what: s[2], goal: s[3], count: Math.min(here, s[3]),
        state: !unlocked ? 'locked' : done ? 'done' : current ? 'current' : 'open'
      };
      open = ever >= s[4] || !!seen[s[0]];
      return out;
    });
  }

  function seenBefore() {
    var seen = {};
    Object.keys(GG.Store.progress).forEach(function (id) {
      Object.keys(OLD).forEach(function (d) { if (id.indexOf(OLD[d]) === 0) seen[d] = true; });
    });
    return seen;
  }

  /* icons: {drill: svg path} */
  function panel(level, icons) {
    var list = states(GG.Store.skill().n, level, seenBefore());
    var box = el('section', 'panel p-path');
    var head = el('div', 'ready-head');
    head.appendChild(el('h2', '', 'Your skill path · ' + level));
    var done = list.filter(function (s) { return s.state === 'done'; }).length;
    head.appendChild(el('span', 'conf conf-none', done + ' / ' + list.length + ' complete'));
    box.appendChild(head);

    var height = TOP * 2 + STEP * (list.length - 1) + 20;
    var track = el('div', 'path');
    track.style.height = height + 'px';
    var d = list.map(function (s, i) {
      var x = SWING[i % 4], y = TOP + i * STEP;
      if (!i) return 'M' + x + ' ' + y;
      var px = SWING[(i - 1) % 4], py = y - STEP;
      return 'C' + px + ' ' + (py + STEP / 2) + ' ' + x + ' ' + (y - STEP / 2) + ' ' + x + ' ' + y;
    }).join('');
    var line = el('div', 'path-line');
    line.innerHTML = '<svg viewBox="0 0 100 ' + height + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>';
    track.appendChild(line);

    var note = el('p', 'muted sm center-text path-note', 'Practise a stop to open the next one.');
    list.forEach(function (s, i) {
      var stop = el('button', 'stop stop-' + s.state);
      stop.style.left = SWING[i % 4] + '%';
      stop.style.top = (TOP + i * STEP - 36) + 'px';
      var ring = el('span', 'stop-ring');
      ring.style.setProperty('--p', Math.round(100 * s.count / s.goal));
      var face = el('span', 'stop-face');
      face.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        (s.state === 'locked' ? 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z' : icons[s.id]) + '"/></svg>';
      ring.appendChild(face);
      if (s.state === 'done') ring.appendChild(el('span', 'stop-check', '✓'));
      stop.appendChild(ring);
      var text = el('span', 'stop-text');
      text.appendChild(el('b', '', s.name));
      text.appendChild(el('span', 'muted xs', s.state === 'locked' ? 'Locked'
        : s.state === 'done' ? 'Complete' : s.count ? s.count + ' / ' + s.goal : s.state === 'current' ? 'Next up' : s.what));
      stop.appendChild(text);
      stop.setAttribute('aria-label', s.name + ', ' + s.what + ', ' + (s.state === 'locked' ? 'locked' : s.count + ' of ' + s.goal));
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
    box.appendChild(note);
    box.appendChild(track);
    return box;
  }

  GG.SkillPath = { STOPS: STOPS, states: states, panel: panel };
})(window.GG);
