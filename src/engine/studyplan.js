/* studyplan.js - from the exam date to phases, a daily pace and today's tasks.
   Pure functions: everything is worked out on this device, nothing is sent anywhere.
   Days are local calendar days written as YYYY-MM-DD.                            */
(function (GG) {
  'use strict';

  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], BODIES = { goethe: 'Goethe', oesd: 'ÖSD' };
  var NAMES = { hoeren: 'Hören', lesen: 'Lesen', schreiben: 'Schreiben', sprechen: 'Sprechen' };
  var GOALS = [20, 30, 50, 80];      /* the daily goals offered in the settings */
  var MAX_DAYS = 730;
  var BEGINNER = 100;                /* answers; from here on there is progress to speak of */
  var PHASES = {
    foundation: ['Foundation', 'Vocabulary and grammar'],
    drills: ['Skill drills', 'All four skills and weak words'],
    mocks: ['Mocks & review', 'Timed practice, then your mistakes']
  };
  var MODES = {
    steady: 'Steady pace', balanced: 'Balanced daily plan', intensive: 'Intensive: mocks and weak words',
    light: 'Light review', today: 'Exam day'
  };

  /* The levels an exam body has here: the same for both. */
  function levels(body) { return BODIES.hasOwnProperty(body) ? LEVELS.slice() : []; }

  /* Days since 1970, or null if there is no such day. */
  function dayNumber(day) {
    var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(day || '');
    if (!p) return null;
    var t = Date.UTC(+p[1], +p[2] - 1, +p[3]);
    return new Date(t).getUTCDate() === +p[3] && new Date(t).getUTCMonth() === +p[2] - 1 ? t / 86400000 : null;
  }

  function daysLeft(date, today) { return dayNumber(date) - dayNumber(today); }

  /* A saved exam goal, or null if it is missing or damaged. */
  function clean(g) {
    if (!g || dayNumber(g.date) === null || !BODIES.hasOwnProperty(g.body) || levels(g.body).indexOf(g.level) === -1) return null;
    var from = dayNumber(g.from) === null || dayNumber(g.from) > dayNumber(g.date) ? g.date : g.from;
    return { date: g.date, body: g.body, level: g.level, from: from };
  }

  /* Why a date cannot be used, or '' if it can. */
  function problem(date, today) {
    if (dayNumber(date) === null) return 'Please choose a date.';
    var left = daysLeft(date, today);
    return left < 0 ? 'This date is in the past.' : left > MAX_DAYS ? 'Please choose a date within the next two years.' : '';
  }

  /* The plan keeps its start day as long as the exam stays the same. */
  function goal(old, next, today) {
    var same = old && old.date === next.date && old.level === next.level && daysLeft(old.from, today) <= 0;
    return { date: next.date, body: next.body, level: next.level, from: same ? old.from : today };
  }

  function name(g) { return BODIES[g.body] + ' ' + g.level; }

  /* What the countdown says: { state, big, text }. */
  function countdown(g, today) {
    if (!g) return { state: 'empty', big: 'Set exam date', text: 'Get a countdown and a daily plan' };
    var left = daysLeft(g.date, today);
    if (left < 0) return { state: 'past', big: 'Set exam date', text: 'Your ' + name(g) + ' date has passed' };
    if (left === 0) return { state: 'today', big: 'Exam day!', text: name(g) + ' · Viel Erfolg!' };
    return { state: 'ahead', big: String(left), text: (left === 1 ? 'day' : 'days') + ' until ' + name(g) };
  }

  /* The days from the start to the exam, in phases. The last phase always covers the
     last 13 days, so that the intensive fortnight belongs to it. */
  function phases(total) {
    if (total <= 0) return [];
    var mocks, foundation = 0;
    if (total < 14) mocks = total - (total > 3 ? Math.floor(total * 0.4) : 0);
    else {
      mocks = Math.min(28, Math.max(13, Math.round(total * 0.2)));
      foundation = Math.ceil((total - mocks) * 0.6);
    }
    return [['foundation', foundation], ['drills', total - mocks - foundation], ['mocks', mocks]]
      .filter(function (p) { return p[1] > 0; })
      .map(function (p) { return { id: p[0], name: PHASES[p[0]][0], what: PHASES[p[0]][1], days: p[1] }; });
  }

  function modeOf(left) {
    return left <= 0 ? 'today' : left === 1 ? 'light' : left < 14 ? 'intensive' : left <= 45 ? 'balanced' : 'steady';
  }

  /* words: { total, unseen, open (not safe yet), due, weak } at the exam's level. */
  function pace(left, words) {
    var learn = Math.max(1, left < 14 ? left - 2 : Math.round(left * 0.75));
    var cap = left <= 1 ? 0 : left < 14 ? 10 : left <= 45 ? 20 : 15;
    var fresh = Math.min(cap, words.unseen, Math.max(5, Math.ceil(words.unseen / learn)));
    /* Every new word comes back about once a day while it is being learned. */
    var review = Math.min(40, Math.max(words.due, fresh));
    var cards = fresh + review;
    return {
      fresh: fresh, cards: cards, reach: Math.min(words.unseen, fresh * learn), unseen: words.unseen, open: words.open,
      goal: GOALS.filter(function (g) { return g >= cards + 10; })[0] || GOALS[GOALS.length - 1]
    };
  }

  /* Today's tasks, at most four. x: {
       day (number, for the rotation), left, passed (days since the plan started), phase, pace, words, weakest, mistakes,
       mock: minutes of the full mock or 0, modules: { lesen: minutes, ... } of a model test or null,
       grammar: [title, ...] } */
  function focus(x) {
    var mode = modeOf(x.left), out = [];
    function add(id, title, sub, minutes, extra) {
      var t = { id: id, title: title, sub: sub, minutes: minutes };
      Object.keys(extra || {}).forEach(function (k) { t[k] = extra[k]; });
      out.push(t);
    }
    function vocab(fresh) {
      var review = Math.min(40, x.words.due), n = review + fresh;
      if (!n) return add('vokabeln', 'Vokabeln: repeat 20 words', 'Nothing is due: a quick warm-up', 5, { cards: 20 });
      add('vokabeln', 'Vokabeln: ' + n + (n === 1 ? ' card' : ' cards'),
        [review ? review + ' to review' : '', fresh ? fresh + ' new' : ''].filter(Boolean).join(', '), Math.max(5, Math.round(n / 3)), { cards: n });
    }
    function weakWords() {
      if (!x.words.weak) return vocab(x.words.due ? 0 : x.pace.fresh);
      add('vokabeln', 'Weak words: ' + x.words.weak, 'Only words you got wrong before', Math.max(5, Math.min(15, Math.round(x.words.weak / 3))), { weak: true });
    }
    function grammar() {
      if (!x.grammar.length) return;
      var i = x.day % x.grammar.length;
      add('grammar', 'Grammar: ' + x.grammar[i], 'Read the rules and say the examples aloud', 10, { index: i });
    }
    function basics() {
      var b = [['artikel', 'Artikel: der, die, das'], ['verben', 'Verben: verb forms'], ['kasus', 'Kasus: cases']][x.day % 3];
      add(b[0], b[1], 'One quick round', 5);
    }
    function skill(id) { add(id, NAMES[id] + (id === x.weakest ? ': your weakest skill' : ' practice'), WHAT[id], id === 'lesen' || id === 'hoeren' ? 10 : 15); }
    /* Every second day the weakest skill, otherwise reading and listening in turn. */
    function receptive() { return x.weakest === 'lesen' || (x.weakest !== 'hoeren' && x.day % 2) ? 'lesen' : 'hoeren'; }
    function turn() { return x.day % 4 < 2 ? 'lesen' : 'hoeren'; }
    function productive(not) {
      var p = x.day % 2 ? 'schreiben' : 'sprechen';
      return p === not ? (p === 'schreiben' ? 'sprechen' : 'schreiben') : p;
    }
    function retry() { if (x.mistakes) add('retry', 'Retry ' + x.mistakes + ' missed question' + (x.mistakes === 1 ? '' : 's'), 'From your mocks and exam practice', 10); }
    function mock() {
      if (x.mock) return add('mock', 'Timed full mock', 'All four modules with the real clock', x.mock);
      skill(receptive());
      skill(receptive() === 'lesen' ? 'hoeren' : 'lesen');
    }
    /* One module of a model test against the clock; without a model test, the drill. */
    function section() {
      var all = ['lesen', 'hoeren', 'schreiben', 'sprechen'];
      var m = x.weakest && x.day % 2 === 0 ? x.weakest : all[(x.day >> 1) % 4];
      if (x.modules) add('module', 'Timed module: ' + NAMES[m], m === x.weakest ? 'Your weakest skill, exam conditions' : 'Exam conditions', x.modules[m], { module: m });
      else skill(m);
      return m;
    }
    function checklist() { add('day', 'Exam-day checklist', 'What to bring, and the order of the modules', 5); }

    if (mode === 'today') { checklist(); add('phrases', 'Useful phrases', 'One calm look before you go in', 5); }
    else if (mode === 'light') { weakWords(); add('phrases', 'Useful phrases', 'Say a few of them aloud', 10); checklist(); }
    else if (mode === 'intensive') {
      if (x.left % 4 === 3) { mock(); weakWords(); retry(); }
      else { var m = section(); weakWords(); skill(productive(m)); retry(); }
      if (x.left <= 3) { out = out.slice(0, 3); checklist(); }
    } else if (mode === 'balanced') {
      /* One mock a week, but not in the first days: first there is something to learn. */
      if (x.passed >= 5 && (x.left % 7 === 0 || (x.phase === 'mocks' && x.left % 7 === 4))) { mock(); vocab(x.words.due ? 0 : Math.min(5, x.pace.fresh)); retry(); }
      else { vocab(x.pace.fresh); grammar(); skill(turn()); if (x.weakest && x.day % 2 === 0 && x.weakest !== turn()) skill(x.weakest); else skill(productive()); }
    } else if (x.phase === 'foundation') {
      vocab(x.pace.fresh); grammar(); basics();
      if (x.day % 3 === 0) skill(x.weakest || turn());
    } else { vocab(x.pace.fresh); if (x.day % 2) grammar(); else basics(); skill(turn()); skill(x.weakest && x.weakest !== turn() ? x.weakest : productive()); }
    return out.slice(0, 4);
  }
  var WHAT = {
    lesen: 'Read a short text and answer', hoeren: 'Listen, then answer',
    schreiben: 'Write one text and have it checked', sprechen: 'Speak on one task, then rate it'
  };

  /* Everything the home page shows. input: focus()'s x without left, phase and pace,
     plus goal and today. Null without a date ahead. */
  function build(input) {
    var g = input.goal, left = g ? daysLeft(g.date, input.today) : -1;
    if (left < 0) return null;
    var total = Math.max(left, daysLeft(g.date, g.from)), passed = total - left, at = 0, now = null;
    var list = phases(total).map(function (p) {
      var done = Math.max(0, Math.min(p.days, passed - at));
      at += p.days;
      p.left = p.days - done;
      p.done = done / p.days;
      p.current = !now && p.left > 0;
      if (p.current) now = p;
      return p;
    });
    var speed = pace(left, input.words);
    var x = { left: left, passed: passed, phase: now ? now.id : 'mocks', pace: speed, day: dayNumber(input.today) };
    ['words', 'weakest', 'mistakes', 'mock', 'modules', 'grammar'].forEach(function (k) { x[k] = input[k]; });
    return { left: left, mode: modeOf(left), title: MODES[modeOf(left)], phases: list, pace: speed, focus: focus(x), weakest: input.weakest };
  }

  /* New here: practice comes before the mock on the home page. */
  function beginner(answers, mocks) { return !mocks && answers < BEGINNER; }

  GG.StudyPlan = {
    LEVELS: LEVELS, levels: levels, BODIES: BODIES, NAMES: NAMES, MAX_DAYS: MAX_DAYS, clean: clean, problem: problem, goal: goal, name: name, daysLeft: daysLeft,
    countdown: countdown, phases: phases, modeOf: modeOf, pace: pace, focus: focus, build: build, beginner: beginner
  };
})(window.GG);
