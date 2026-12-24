/* phrases.js - the A1 useful phrases (src/data/guide-a1.js) as lists to read and
   hear. Used by the drawer and by the speaking and writing practice. */
(function (GG) {
  'use strict';
  var el = GG.el;

  /* What to read aloud: no gaps, and a pause between alternatives. */
  function spoken(text) {
    return text.replace(/\s*…\s*/g, ' ').replace(/\s+[\/–]\s+/g, '. ').replace(/\s+([.,!?])/g, '$1').replace(/([.!?,])\. /g, '$1 ').trim();
  }

  function byId(id) { return GG.guide.phrases.filter(function (g) { return g.id === id; })[0]; }

  /* One phrase: a button that says it, with the English underneath. */
  function line(pair, english) {
    var b = el('button', 'phrase');
    b.type = 'button';
    var de = el('span', 'phrase-de', pair[0]);
    de.lang = 'de';
    b.appendChild(de);
    if (english) { var en = el('span', 'phrase-en', pair[1]); en.lang = 'en'; b.appendChild(en); }
    b.addEventListener('click', function () { GG.Speech.say(spoken(pair[0])); });
    return b;
  }

  function list(group, english) {
    var box = el('div', 'phrase-list');
    group.lines.forEach(function (l) { box.appendChild(line(l, english)); });
    return box;
  }

  function fold(title, sub) {
    var d = el('details', 'phrase-group'), s = el('summary', '');
    s.appendChild(el('span', '', title));
    if (sub) { var t = el('span', 'muted sm', sub); t.lang = 'en'; s.appendChild(t); }
    d.appendChild(s);
    return d;
  }

  /* The groups that fit a task, then every other group for that skill. */
  function bank(ids, skill) {
    var english = GG.Help.on(), box = el('div', 'phrase-bank');
    function add(to, g) {
      var d = fold(g.icon + ' ' + g.de, english ? g.title : '');
      d.appendChild(list(g, english));
      to.appendChild(d);
    }
    var first = (ids || []).map(byId).filter(Boolean);
    first.forEach(function (g) { add(box, g); });
    var rest = GG.guide.phrases.filter(function (g) { return first.indexOf(g) === -1 && g.skills.indexOf(skill) !== -1; });
    if (rest.length) {
      var more = fold('Mehr Situationen', english ? 'More situations' : '');
      rest.forEach(function (g) { add(more, g); });
      box.appendChild(more);
    }
    return box;
  }

  GG.Phrases = { list: list, bank: bank, spoken: spoken };
})(window.GG);
