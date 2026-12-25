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

  /* A translation in the learner's help languages: [lang, text]. English where there is no Bangla. */
  function inLangs(english, bangla) {
    var langs = bangla ? GG.Help.langs() : ['en'];
    return langs.map(function (l) { return [l, l === 'bn' ? bangla : english]; });
  }

  /* One phrase: a button that says it, with the translation underneath. */
  function line(pair, help) {
    var b = el('button', 'phrase');
    b.type = 'button';
    var de = el('span', 'phrase-de', pair[0]);
    de.lang = 'de';
    b.appendChild(de);
    if (help) inLangs(pair[1], GG.help.bn.phrases[pair[0]]).forEach(function (t) {
      var s = el('span', 'phrase-en', t[1]);
      s.lang = t[0];
      b.appendChild(s);
    });
    b.addEventListener('click', function () { GG.Speech.say(spoken(pair[0])); });
    return b;
  }

  function list(group, help) {
    var box = el('div', 'phrase-list');
    group.lines.forEach(function (l) { box.appendChild(line(l, help)); });
    return box;
  }

  function fold(title, sub) {
    var d = el('details', 'phrase-group'), s = el('summary', '');
    s.appendChild(el('span', '', title));
    (sub || []).forEach(function (x) { var t = el('span', 'muted sm', x[1]); t.lang = x[0]; s.appendChild(t); });
    d.appendChild(s);
    return d;
  }

  /* The groups that fit a task, then every other group for that skill. */
  function bank(ids, skill) {
    var help = GG.Help.on(), titles = GG.help.bn.titles, box = el('div', 'phrase-bank');
    function add(to, g) {
      var d = fold(g.icon + ' ' + g.de, help && inLangs(g.title, titles[g.id]));
      d.appendChild(list(g, help));
      to.appendChild(d);
    }
    var first = (ids || []).map(byId).filter(Boolean);
    first.forEach(function (g) { add(box, g); });
    var rest = GG.guide.phrases.filter(function (g) { return first.indexOf(g) === -1 && g.skills.indexOf(skill) !== -1; });
    if (rest.length) {
      var more = fold('Mehr Situationen', help && inLangs('More situations', titles.more));
      rest.forEach(function (g) { add(more, g); });
      box.appendChild(more);
    }
    return box;
  }

  GG.Phrases = { list: list, bank: bank, spoken: spoken };
})(window.GG);
