/* overview.js - "What's inside" on the home page: what the app offers, for new visitors.
   Every number is counted from the loaded data, so it can never go out of date. */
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
        var spec = GG.Session.resolveSpec(lib.specs, t.body + '-' + t.level.toLowerCase());
        if (GG.Session.blockers(spec, t).length) return null;
        var times = GG.Session.timetable(spec, true);
        return {
          test: t, name: BODY[t.body] + ' ' + t.level, times: times,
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

  function card(name, big, title) {
    var c = el('section', 'panel inside-card inside-' + name);
    var head = el('div', 'inside-head');
    head.appendChild(icon(name));
    var text = el('div', '');
    text.appendChild(el('h3', '', title));
    text.appendChild(el('div', 'muted sm', big));
    head.appendChild(text);
    c.appendChild(head);
    return c;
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

  /* Phones only (hidden by CSS elsewhere): dots under the cards that follow the swipe. */
  function dots(box, grid) {
    var cards = Array.prototype.slice.call(grid.children), bar = el('div', 'inside-dots');
    var list = cards.map(function (c) {
      var b = el('button', 'inside-dot');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show ' + c.querySelector('h3').textContent);
      b.addEventListener('click', function () {
        var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        grid.scrollTo({ left: c.offsetLeft - cards[0].offsetLeft, behavior: still ? 'auto' : 'smooth' });
      });
      bar.appendChild(b);
      return b;
    });
    function mark() {
      var at = nearest(cards.map(function (c) { return c.offsetLeft - grid.offsetLeft + c.offsetWidth / 2; }), grid.scrollLeft + grid.clientWidth / 2);
      list.forEach(function (b, i) {
        if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      if (grid.scrollLeft > 24) box.classList.add('swiped');
    }
    grid.addEventListener('scroll', mark, { passive: true });
    list[0].setAttribute('aria-current', 'true');
    return bar;
  }

  /* Which of the centres is closest to x. */
  function nearest(centres, x) {
    return centres.reduce(function (best, c, i) { return Math.abs(c - x) < Math.abs(centres[best] - x) ? i : best; }, 0);
  }

  /* on: { level(level), mock(test), guide(tab, button) } */
  function section(f, on) {
    var names = GG.ExamNames;
    var box = el('section', 'inside');
    box.lang = 'en';
    box.setAttribute('aria-labelledby', 'inside-title');
    var top = el('div', 'inside-top');
    var h = el('h2', '', 'What\'s inside');
    h.id = 'inside-title';
    top.appendChild(h);
    top.appendChild(el('p', 'muted sm', 'Free, in your browser, no account needed.'));
    var hint = el('span', 'inside-hint', 'Swipe →');
    hint.setAttribute('aria-hidden', 'true');
    top.appendChild(hint);
    box.appendChild(top);
    var grid = el('div', 'inside-grid');

    var ready = f.levels.every(function (l) { return l.count; });
    var words = card('words', ready ? num(f.total) + ' words with examples' : 'Reload the page to load the word lists', 'Vocabulary');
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
    words.appendChild(pills);
    words.appendChild(el('p', 'inside-foot muted', 'Pick a level to start its flashcards.'));
    grid.appendChild(words);

    var mocks = card('mocks', f.mocks.length + ' full tests with real exam timing', 'Mock exams');
    f.mocks.forEach(function (m) {
      mocks.appendChild(row(m.test.level, 'cefr', m.name + ' · ' + m.minutes + ' min', m.times.map(function (b) {
        return b.modules.map(function (x) { return names[x]; }).join(' + ') + ' ' + (b.minutes + b.prep) + '′';
      }).join(' · '), function () { on.mock(m.test); }));
    });
    mocks.appendChild(el('span', 'inside-badge', 'Goethe & ÖSD official scoring'));
    grid.appendChild(mocks);

    var grammar = card('grammar', 'Short notes, always one tap away', 'Grammar & Redemittel');
    grammar.appendChild(row(String(f.grammar), 'inside-num', 'Grammar topics, A1 to B2', 'Rules, tables and examples to hear',
      function (b) { on.guide('grammar', b); }));
    grammar.appendChild(row(String(f.situations), 'inside-num', 'Everyday situations', num(f.phrases) + ' phrases, tap to hear',
      function (b) { on.guide('phrases', b); }));
    grid.appendChild(grammar);

    var tools = card('tools', 'Built for exam German', 'Smart study tools');
    var list = el('ul', 'inside-list');
    [['article', 'der, die, das', 'Tricks for ' + num(f.tricks) + ' nouns, ' + f.regional + ' notes on Austrian and Swiss words'],
     ['weak', 'Weak words', 'Practise only what you got wrong'],
     ['keys', 'Umlaut keys', 'ä ö ü ß wherever you type German'],
     ['score', 'Predicted score', 'An estimate from your mocks and drills']].forEach(function (t) {
      var li = el('li', '');
      li.appendChild(icon(t[0]));
      var text = el('span', 'inside-text');
      text.appendChild(el('b', '', t[1]));
      text.appendChild(el('span', 'muted', t[2]));
      li.appendChild(text);
      list.appendChild(li);
    });
    tools.appendChild(list);
    grid.appendChild(tools);

    box.appendChild(grid);
    box.appendChild(dots(box, grid));
    return box;
  }

  GG.Overview = { facts: facts, section: section, nearest: nearest };
})(window.GG);
