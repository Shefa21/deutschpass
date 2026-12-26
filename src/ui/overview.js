/* overview.js - "Everything for your German exam" on the home page: a short film of the app and
   what it offers, for new visitors. Every number is counted from the loaded data, so it can
   never go out of date. */
(function (GG) {
  'use strict';
  var el = GG.el;
  var LEVELS = ['A1', 'A2', 'B1', 'B2'];
  var BODY = { goethe: 'Goethe', oesd: 'ÖSD' };

  var ICONS = {
    words: 'M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-5a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h5z',
    mocks: 'M9 4h6v3H9zM9 5H6v16h12V5h-3M9 14l2 2 4-4',
    grammar: 'M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5',
    tools: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
    article: 'M5 19 10 5h1l5 14M7 14h7M19 8v11',
    weak: 'M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4',
    keys: 'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8',
    score: 'M4 18a8 8 0 1 1 16 0M12 18l4-6'
  };

  function sum(list, f) { return list.reduce(function (n, x) { return n + f(x); }, 0); }
  function num(n) { return n.toLocaleString('en'); }

  /* The numbers. lib: { specs, tests }, as GG.ExamStore.library() loads them. */
  function facts(lib) {
    var words = GG.data.vokabeln, guide = GG.guide;
    return {
      total: words.length,
      levels: LEVELS.map(function (lv) {
        return { level: lv, count: words.filter(function (v) { return v.l === lv; }).length };
      }),
      mocks: lib.tests.map(function (t) {
        var spec = GG.Session.specFor(lib.specs, t);
        if (GG.Session.blockers(spec, t).length) return null;
        var times = GG.Session.timetable(spec, true);
        return {
          test: t, name: t.name || BODY[t.body] + ' ' + t.level, times: times,
          modules: sum(times, function (b) { return b.modules.length; }),
          minutes: sum(times, function (b) { return b.minutes + b.prep; })
        };
      }).filter(Boolean),
      grammar: sum(LEVELS, function (lv) { return guide.grammar[lv].length; }),
      situations: guide.phrases.length,
      phrases: sum(guide.phrases, function (g) { return g.lines.length; }),
      tricks: words.filter(function (v) { return v.a && v.trick; }).length,
      regional: words.filter(function (v) { return /Austria|Switzerland|Swiss/.test(v.note || ''); }).length
    };
  }

  function icon(name) {
    var box = el('span', 'inside-icon');
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + ICONS[name] + '"/></svg>';
    return box;
  }

  /* One line per topic; a tap opens it. Browsers close the others by themselves (same name). */
  function fold(name, title, big) {
    var d = el('details', 'fold');
    d.name = 'offer';
    d.dataset.fold = name;
    var head = el('summary', '');
    head.appendChild(icon(name));
    var text = el('span', 'inside-text');
    text.appendChild(el('h3', '', title));
    text.appendChild(el('span', 'muted', big));
    head.appendChild(text);
    var go = el('span', 'fold-arrow');
    go.setAttribute('aria-hidden', 'true');
    head.appendChild(go);
    d.appendChild(head);
    var body = el('div', 'fold-body');
    d.appendChild(body);
    d.body = body;
    return d;
  }

  /* A row that leads somewhere: a badge or number, a name, a line underneath. */
  function row(lead, cls, title, sub, fn) {
    var b = el('button', 'inside-row');
    b.type = 'button';
    b.appendChild(el('span', cls, lead));
    var text = el('span', 'inside-text');
    text.appendChild(el('b', '', title));
    text.appendChild(el('span', 'muted', sub));
    b.appendChild(text);
    var go = el('span', 'inside-go', '›');
    go.setAttribute('aria-hidden', 'true');
    b.appendChild(go);
    b.addEventListener('click', function () { fn(b); });
    return b;
  }

  /* What the film shows from which second on. */
  var SCENES = [
    [0, 'Dark or light, with the days until your exam'],
    [12, 'Help in English, Bangla or both'],
    [20.4, 'Learn words with article, plural and example'],
    [32.3, 'Practise every skill in short drills'],
    [38.1, 'Sit a mock exam against the clock'],
    [49, 'See why an answer is right'],
    [52.4, 'Write a text and get it graded by AI'],
    [62.8, 'Speak, and the app writes it down'],
    [66.5, 'See your result and your predicted score'],
    [73.7, 'Look up grammar and phrases any time']
  ];
  function sceneAt(s) { return SCENES.filter(function (x) { return x[0] <= s; }).length - 1; }

  /* The film: real screens, no sound. It plays only while it is on screen, and never by
     itself for people who asked for less motion or less data. The home page is drawn again
     often, so there is one film for all of them and it goes on where it was. */
  var film = null;
  function demo() {
    if (film) return film;
    film = el('figure', 'demo');
    var frame = el('div', 'demo-frame'), v = el('video', ''), b = el('button', 'demo-btn'), line = el('figcaption', 'demo-line', SCENES[0][1]);
    var big = el('button', 'demo-btn demo-big'), bar = el('div', 'demo-bar'), at = 0;
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.preload = 'none';
    v.width = 1200; v.height = 900;
    v.poster = 'assets/demo.webp';
    v.src = 'assets/demo.mp4';
    v.setAttribute('aria-label', 'Film of the app without sound. The line below says what it shows.');
    b.type = 'button';
    var net = navigator.connection || {};
    var wanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !net.saveData;
    function show() {
      film.classList.toggle('playing', !v.paused);
      b.setAttribute('aria-label', v.paused ? 'Play the film' : 'Pause the film');
    }
    function play() { var p = v.play(); if (p) p.catch(show); }
    b.addEventListener('click', function () { wanted = v.paused; if (wanted) play(); else v.pause(); });
    v.addEventListener('play', show);
    v.addEventListener('pause', show);
    /* One piece of the bar per scene: it shows how far the film is, and a tap goes there. */
    SCENES.forEach(function (x) {
      var part = el('button', 'demo-part');
      part.type = 'button';
      part.title = x[1];
      part.setAttribute('aria-label', x[1]);
      part.addEventListener('click', function () { v.currentTime = x[0] + 0.35; mark(); wanted = true; play(); });
      bar.appendChild(part);
    });
    function mark() {
      var now = sceneAt(v.currentTime), from = SCENES[now][0], to = (SCENES[now + 1] || [v.duration || from + 1])[0];
      if (now !== at) { at = now; line.textContent = SCENES[now][1]; }
      Array.prototype.forEach.call(bar.children, function (p, i) {
        p.style.setProperty('--done', i < now ? 1 : i > now ? 0 : Math.min(1, (v.currentTime - from) / (to - from)));
        if (i === now) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
      });
    }
    v.addEventListener('timeupdate', mark);
    big.type = 'button';
    big.title = 'Full screen';
    big.setAttribute('aria-label', 'Full screen');
    big.hidden = !(v.requestFullscreen || v.webkitEnterFullscreen);
    big.addEventListener('click', function () {
      wanted = true;
      play();
      if (v.requestFullscreen) v.requestFullscreen().catch(function () {}); else v.webkitEnterFullscreen();
    });
    v.addEventListener('fullscreenchange', function () { v.controls = document.fullscreenElement === v; });
    v.addEventListener('error', function () { film.hidden = true; });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (list) {
        if (!list[list.length - 1].isIntersecting) v.pause(); else if (wanted) play();
      }, { threshold: 0.4 }).observe(frame);
    }
    show();
    mark();
    frame.appendChild(v);
    frame.appendChild(big);
    frame.appendChild(b);
    film.appendChild(frame);
    film.appendChild(bar);
    film.appendChild(line);
    return film;
  }

  /* The open row stays open when the page is drawn again. Wide screens start with the first one. */
  var open;

  /* on: { level(level), mock(test), guide(tab, button), account() } */
  function section(f, on) {
    var names = GG.ExamNames;
    var box = el('section', 'inside');
    box.lang = 'en';
    box.setAttribute('aria-labelledby', 'inside-title');
    var top = el('div', 'inside-top');
    var h = el('h2', '', 'Everything for your German exam');
    h.id = 'inside-title';
    top.appendChild(h);
    var line = el('p', 'muted sm', 'Free, in your browser. ');
    if (GG.Account.guest()) {
      var join = el('button', 'inside-join', 'Create an account to keep your progress safe.');
      join.type = 'button';
      join.addEventListener('click', on.account);
      line.appendChild(join);
    }
    top.appendChild(line);
    box.appendChild(top);
    var grid = el('div', 'offer');
    grid.appendChild(demo());
    var list = el('div', 'folds');

    var ready = f.levels.every(function (l) { return l.count; });
    var words = fold('words', 'Vocabulary', ready ? num(f.total) + ' words with examples' : 'Reload the page to load the word lists');
    var pills = el('div', 'inside-levels');
    f.levels.forEach(function (l) {
      var b = el('button', 'inside-level');
      b.type = 'button';
      b.appendChild(el('span', 'cefr', l.level));
      b.appendChild(el('b', '', l.count ? num(l.count) : '–'));
      b.setAttribute('aria-label', 'Practise ' + l.level + ' vocabulary, ' + num(l.count) + ' words');
      b.disabled = !l.count;
      b.addEventListener('click', function () { on.level(l.level); });
      pills.appendChild(b);
    });
    words.body.appendChild(pills);
    list.appendChild(words);

    var mocks = fold('mocks', 'Mock exams', f.mocks.filter(function (m) { return !m.test.twin; }).length + ' full tests, official timing and scoring');
    var tests = el('div', 'inside-tests');
    f.mocks.forEach(function (m) {
      var b = row(m.test.level, 'cefr', m.name.replace(' ' + m.test.level, ''), m.minutes + ' min', function () { on.mock(m.test); });
      b.setAttribute('aria-label', m.name + ', ' + m.minutes + ' minutes: ' + m.times.map(function (t) {
        return t.modules.map(function (x) { return names[x]; }).join(' and ') + ' ' + (t.minutes + t.prep);
      }).join(', '));
      tests.appendChild(b);
    });
    mocks.body.appendChild(tests);
    list.appendChild(mocks);

    var grammar = fold('grammar', 'Grammar & Redemittel', f.grammar + ' topics, ' + num(f.phrases) + ' phrases to hear');
    grammar.body.appendChild(row(String(f.grammar), 'inside-num', 'Grammar topics, A1 to B2', 'Rules, tables and examples to hear',
      function (b) { on.guide('grammar', b); }));
    grammar.body.appendChild(row(String(f.situations), 'inside-num', 'Everyday situations', num(f.phrases) + ' phrases, tap to hear',
      function (b) { on.guide('phrases', b); }));
    list.appendChild(grammar);

    var tools = fold('tools', 'Smart study tools', 'Article tricks, weak words, predicted score');
    var items = el('ul', 'inside-list');
    [['article', 'der, die, das', 'Tricks for ' + num(f.tricks) + ' nouns, ' + f.regional + ' notes on Austrian and Swiss words'],
     ['weak', 'Weak words', 'Practise only what you got wrong'],
     ['keys', 'Umlaut keys', 'ä ö ü ß wherever you type German'],
     ['score', 'Predicted score', 'An estimate from your mock exams']].forEach(function (t) {
      var li = el('li', '');
      li.appendChild(icon(t[0]));
      var text = el('span', 'inside-text');
      text.appendChild(el('b', '', t[1]));
      text.appendChild(el('span', 'muted', t[2]));
      li.appendChild(text);
      items.appendChild(li);
    });
    tools.body.appendChild(items);
    list.appendChild(tools);

    if (open === undefined) open = window.matchMedia('(min-width: 901px)').matches ? 'words' : '';
    var folds = Array.prototype.slice.call(list.children);
    folds.forEach(function (d) {
      d.open = d.dataset.fold === open;
      d.addEventListener('toggle', function () {
        if (!d.open) { if (open === d.dataset.fold) open = ''; return; }
        open = d.dataset.fold;
        /* For browsers that do not close the others themselves. */
        folds.forEach(function (x) { if (x !== d) x.open = false; });
      });
    });
    grid.appendChild(list);
    box.appendChild(grid);
    return box;
  }

  GG.Overview = { facts: facts, section: section, sceneAt: sceneAt, scenes: SCENES };
})(window.GG);
