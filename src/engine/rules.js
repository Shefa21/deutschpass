/* rules.js - which grammar note explains which exercise, and the other way round.
   A rule names its notes as [level, section, topic], just as they are titled in the guide.
   `is` says which questions belong to it; the first rule that fits wins. */
(function (GG) {
  'use strict';
  var LEVELS = ['A1', 'A2', 'B1', 'B2'], FEWEST = 3;      /* fewer questions make no exercise */
  var MODAL = /^(können|müssen|wollen|sollen|dürfen|mögen)$/;

  /* The case drill: its short reasons all follow a pattern. */
  function why(find) { return function (it) { return find.test(it.why); }; }
  /* The verb drill: one question is a verb, a tense and a person. */
  function verb(tense, test) { return function (q) { return q.tense === tense && test(q.verb); }; }
  function be(v) { return v.inf === 'sein' || v.inf === 'haben'; }
  function modal(v) { return MODAL.test(v.inf); }
  function reflexive(v) { return /^sich /.test(v.inf); }
  function all() { return true; }

  var LIST = [
    { drill: 'artikel', is: all, notes: [['A1', 'Nouns and articles', 'der, die, das']] },

    { drill: 'kasus', is: why(/^(stellen|stehen) = /), notes: [['A1', 'Prepositions', 'stellen or stehen, legen or liegen']] },
    { drill: 'kasus', is: why(/^(Wohin|Wo)\?/), notes: [['A1', 'Prepositions', 'wo? or wohin?'], ['A2', 'Prepositions and cases', 'Two-way prepositions']] },
    { drill: 'kasus', is: why(/^(aus|bei|mit|nach|seit|von|zu) \+/), notes: [['A1', 'Prepositions', 'Always dative'], ['A2', 'Prepositions and cases', 'Always dative']] },
    { drill: 'kasus', is: why(/^(für|ohne|durch|gegen|um) \+/), notes: [['A1', 'Prepositions', 'Always accusative'], ['A2', 'Prepositions and cases', 'Always accusative']] },
    { drill: 'kasus', is: why(/^während \+/), notes: [['B1', 'Nouns and adjectives', 'Genitive']] },
    { drill: 'kasus', is: why(/^(aufgrund|angesichts) \+/), notes: [['B2', 'Nominal style', 'Prepositions with the genitive']] },
    { drill: 'kasus', is: why(/^(geben|zeigen):/), notes: [['A2', 'Prepositions and cases', 'Verbs with two objects']] },
    { drill: 'kasus', is: why(/^(helfen|danken|gehören|gratulieren|antworten|einfallen|gelingen|entsprechen|Es geht) \+ Dativ/), notes: [['A1', 'Cases', 'Verbs with the dative']] },
    { drill: 'kasus', is: why(/^Akkusativobjekt/), notes: [['A1', 'Cases', 'Accusative: only der changes']] },
    { drill: 'kasus', is: why(/^(zufrieden|skeptisch|angewiesen) /), notes: [['B2', 'Word order and details', 'Adjectives with a preposition']] },
    { drill: 'kasus', is: why(/^weil /), notes: [['A2', 'Joining sentences', 'weil: giving a reason']] },
    { drill: 'kasus', is: why(/^deshalb /), notes: [['A2', 'Joining sentences', 'deshalb and trotzdem']] },
    { drill: 'kasus', is: why(/^wegen /), notes: [['B1', 'Connectors', 'Reason: weil, denn, deshalb, wegen']] },
    { drill: 'kasus', is: why(/^(trotz|trotzdem|obwohl) /i), notes: [['B1', 'Connectors', 'Contrast: obwohl, trotzdem, trotz']] },
    { drill: 'kasus', is: why(/^(damit|um … zu)[ :]/), notes: [['B1', 'Connectors', 'Purpose: um … zu and damit']] },
    { drill: 'kasus', is: why(/^(wenn|als) = /), notes: [['B1', 'Connectors', 'als or wenn']] },
    { drill: 'kasus', is: why(/^nachdem /), notes: [['B1', 'Connectors', 'Time: bevor, nachdem, während, bis, seit']] },
    { drill: 'kasus', is: why(/^indem /), notes: [['B2', 'Structuring an argument', 'How: indem and dadurch, dass']] },
    { drill: 'kasus', is: why(/^Passiv /), notes: [['B2', 'Passive and its alternatives', 'All tenses']] },
    { drill: 'kasus', is: why(/^Modalverb \+ Passiv/), notes: [['B1', 'Passive', 'With modal verbs']] },
    { drill: 'kasus', is: why(/^Konjunktiv II irreal/), notes: [['B1', 'Konjunktiv II', 'What if: wenn']] },
    { drill: 'kasus', is: why(/^Ratschlag/), notes: [['B1', 'Konjunktiv II', 'Suggestions']] },
    { drill: 'kasus', is: why(/^als ob /), notes: [['B2', 'Konjunktiv', 'als ob']] },
    { drill: 'kasus', is: why(/^davon ausgehen/), notes: [['B1', 'Verbs with prepositions', 'darauf, dass …']] },
    /* "gegenüber" is a preposition like mit, but the notes do not have it. */
    { drill: 'kasus', is: why(/^gegenüber /), notes: [] },
    { drill: 'kasus', is: why(/^(jemanden bitten um|sich freuen|.+ (an|auf|aus|für|gegen|mit|über|um|unter|von|vor) \+ )/), notes: [['A2', 'Useful verbs', 'Verbs with a fixed preposition'], ['B1', 'Verbs with prepositions', 'Common ones']] },

    { drill: 'verben', is: verb('Präsens', be), notes: [['A1', 'Verbs in the present', 'sein and haben']] },
    { drill: 'verben', is: verb('Präsens', modal), notes: [['A1', 'Modal verbs', 'How they work']] },
    { drill: 'verben', is: verb('Präsens', reflexive), notes: [['A2', 'Reflexive verbs', 'sich']] },
    { drill: 'verben', is: verb('Präsens', function (v) { return / /.test(v.pres[2]); }), notes: [['A1', 'Verbs in the present', 'Separable verbs']] },
    { drill: 'verben', is: verb('Präsens', function (v) { return v.pres[2].indexOf(v.inf.replace(/e?n$/, '')) !== 0; }), notes: [['A1', 'Verbs in the present', 'Verbs that change their vowel']] },
    { drill: 'verben', is: verb('Präsens', all), notes: [['A1', 'Verbs in the present', 'Regular endings']] },
    { drill: 'verben', is: verb('Perfekt', function (v) { return v.aux === 'sein'; }), notes: [['A1', 'Talking about the past', 'Perfekt with sein'], ['A2', 'Talking about the past', 'Perfekt: haben or sein?'],
      ['A1', 'Talking about the past', 'Building the participle'], ['A2', 'Talking about the past', 'Participles to know']] },
    { drill: 'verben', is: verb('Perfekt', all), notes: [['A1', 'Talking about the past', 'Perfekt with haben'], ['A2', 'Talking about the past', 'Perfekt: haben or sein?'],
      ['A1', 'Talking about the past', 'Building the participle'], ['A2', 'Talking about the past', 'Participles to know']] },
    { drill: 'verben', is: verb('Präteritum', be), notes: [['A1', 'Talking about the past', 'war and hatte']] },
    { drill: 'verben', is: verb('Präteritum', modal), notes: [['A2', 'Talking about the past', 'Modal verbs in the past']] },
    { drill: 'verben', is: verb('Präteritum', all), notes: [['B1', 'Past tenses', 'Präteritum: forms']] }
  ];

  function ruleOf(drill, item) {
    return LIST.filter(function (r) { return r.drill === drill && r.is(item); })[0] || null;
  }
  function levelOf(item) { return item.l || (item.verb && item.verb.l); }

  /* Where a note stands in the guide: {level, section, topic} as numbers for the drawer. */
  function place(n) {
    var sections = GG.guide.grammar[n[0]], found = null;
    sections.forEach(function (s, i) {
      if (s.title === n[1]) s.topics.forEach(function (t, k) { if (t[0] === n[2]) found = { level: n[0], section: i, topic: k, title: n[2] }; });
    });
    return found;
  }

  /* The note for one question: of its own level, or else the nearest below, or else the first above. */
  function note(drill, item) {
    var rule = ruleOf(drill, item), at = LEVELS.indexOf(levelOf(item)), best = null;
    if (!rule) return null;
    rule.notes.forEach(function (n) {
      var lv = LEVELS.indexOf(n[0]), had = best ? LEVELS.indexOf(best[0]) : -1;
      if (!best || (lv <= at && (lv > had || had > at))) best = n;
    });
    return best && place(best);
  }

  /* The questions that train one note, never above its level: {drill, items, title}, or null. */
  function exercise(level, title, topic) {
    var rules = LIST.filter(function (r) {
      return r.notes.some(function (n) { return n[0] === level && n[1] === title && n[2] === topic; });
    });
    if (!rules.length) return null;
    var drill = rules[0].drill, out = { drill: drill, items: null, title: topic };
    if (drill === 'artikel') return out;      /* every noun is an exercise for it */
    var pool = drill === 'kasus' ? GG.data.kasus : questions();
    out.items = pool.filter(function (it) {
      return LEVELS.indexOf(levelOf(it)) <= LEVELS.indexOf(level) && rules.indexOf(ruleOf(drill, it)) !== -1;
    });
    return out.items.length >= FEWEST ? out : null;
  }
  var asked = null;
  function questions() {
    if (!asked) asked = [].concat.apply([], GG.data.verben.map(GG.verbQuestions));
    return asked;
  }

  /* Opens a drill with one rule only. The drill takes the choice when it starts, once. */
  var chosen = null;
  function practise(x) { chosen = x.items && x; GG.go(x.drill); }
  function take(drill) {
    var x = chosen;
    chosen = null;
    return x && x.drill === drill ? x : null;
  }

  GG.Rules = { LIST: LIST, ruleOf: ruleOf, note: note, place: place, exercise: exercise, practise: practise, take: take };
})(window.GG);
