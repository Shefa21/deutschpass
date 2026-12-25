/* path.js - the drills as a connected skill path. A stop is complete after enough
   answers at this level. Guided: a stop opens once the one before it has been
   practised. Free practice: every stop is open, and the order is only advice. */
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
  var NOTE = {
    guided: 'Practise a stop to open the next one — or switch to Free practice to jump ahead.',
    free: 'All stops open. Recommended next stop is highlighted.'
  };

  /* counts: skill.n; seen: {drill: true} for practice from before the path. */
  function states(counts, level, seen, free) {
    var open = true, next = false;
    return STOPS.map(function (s) {
      var here = (counts[level] || {})[s[0]] || 0;
      var ever = 0;
      Object.keys(counts).forEach(function (l) { ever += counts[l][s[0]] || 0; });
      var practised = ever > 0 || !!seen[s[0]];
      var unlocked = free || open || practised;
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
    var list = states(GG.Store.skill().n, level, seenBefore(), free);
    var box = el('section', 'panel p-path');
    var head = el('div', 'ready-head');
    var names = el('div', 'path-names');
    names.appendChild(el('h2', '', 'Your skill path · ' + level));
    names.appendChild(el('p', 'muted sm', 'Practise step by step'));
    head.appendChild(names);
    var done = list.filter(function (s) { return s.state === 'done'; }).length;
    head.appendChild(modeSwitch(free, function (on) {
      setFree(on);
      var fresh = panel(exam, icons);
      box.parentNode.replaceChild(fresh, box);
      fresh.querySelector('.path-mode .on').focus({ preventScroll: true });
    }));
    head.appendChild(el('span', 'conf conf-none path-done', done + ' / ' + list.length + ' complete'));
    box.appendChild(head);
    if (level !== exam) box.appendChild(el('p', 'muted sm', 'The words and drills end at ' + level + '. They are the base for ' + exam + ', so make sure they are safe.'));

    var track = el('div', 'path');

    var note = el('p', 'muted sm center-text path-note', free ? NOTE.free : NOTE.guided);
    note.setAttribute('role', 'status');
    list.forEach(function (s, i) {
      var stop = el('button', 'stop stop-' + s.state);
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
    box.appendChild(track);
    box.appendChild(note);
    return box;
  }

  GG.SkillPath = { STOPS: STOPS, states: states, NOTE: NOTE, isFree: isFree, setFree: setFree, panel: panel };
})(window.GG);
