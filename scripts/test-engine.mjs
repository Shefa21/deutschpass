// Tests for the timer, pacing and session logic:  node scripts/test-engine.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { partMax, resolveSpec } from './validate-exams.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const specs = JSON.parse(read('src/data/specs.json'));
const test = JSON.parse(read('src/data/exams/goethe-a1-01.json'));

// The app files expect a browser; give them the little they touch at load time.
const window = { GG: {} };
const sandbox = { window, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(sandbox);
for (const f of ['js/core.js', 'src/lib/words.js', 'src/ui/umlaut.js', 'src/ui/wordcard.js', 'src/engine/pacing.js', 'src/engine/session.js', 'src/engine/score.js', 'src/engine/diagnosis.js', 'src/engine/predict.js', 'src/engine/studyplan.js', 'src/ui/juice.js', 'src/ui/path.js', 'src/data/help.js', 'src/data/help-bn.js', 'src/ui/help.js', 'src/ui/menus.js', 'src/lib/ai.js', 'src/lib/backup.js', 'src/lib/weather.js', 'src/data/guide.js', 'src/data/guide-a1.js', 'src/data/guide-a2b2.js', 'src/ui/phrases.js', 'src/ui/drawer.js', 'src/ui/overview.js', 'src/ui/herofx.js', 'src/lib/audio.js', 'src/lib/examstore.js']) vm.runInContext(read(f), sandbox);
const { Session: S, Pacing: P, Score: G } = window.GG;

const oesd = JSON.parse(read('src/data/exams/oesd-a1-01.json'));
const oesdSpec = specs.exams['oesd-a1'];
const a2test = JSON.parse(read('src/data/exams/goethe-a2-01.json'));
const a2spec = specs.exams['goethe-a2'];
const newTests = Object.fromEntries(['goethe-b1-01', 'oesd-b1-at-01', 'oesd-a2-01', 'goethe-b2-01', 'oesd-b2-01', 'oesd-c1-01', 'oesd-c2-01', 'goethe-c1-01', 'goethe-c2-01'].map(id => [id, JSON.parse(read(`src/data/exams/${id}.json`))]));
const ctx = { spec: S.resolveSpec(specs, 'goethe-a1'), rubrics: specs.rubrics, test };
const MIN = 60000;
let count = 0;
const it = (name, fn) => { fn(); count++; console.log('pass', name); };
const sitting = (module, timed = true) => {
  const s = S.create(test, { mode: 'practice', module, timed });
  S.start(s, ctx, 0);
  return s;
};
const answerAll = (s, partIndex, now, right = true) => {
  for (const item of test.modules[S.moduleId(s)].parts[partIndex].items) {
    const good = Array.isArray(item.answer) ? item.answer[0] : item.answer;
    S.answer(s, item.id, right ? good : 'zzz', now);
  }
};

it('browser partPoints agrees with the validator for every part', () => {
  for (const key of Object.keys(specs.exams)) {
    const exam = resolveSpec(specs, key);
    for (const mod of Object.values(exam.modules)) {
      for (const part of mod.parts ?? []) assert.equal(P.partPoints(part, specs.rubrics), partMax(part, specs) ?? 0, `${key} ${part.id}`);
    }
  }
});

it('budgets are shared by points, and official where printed', () => {
  const a1 = P.budgets(ctx.spec.modules.schreiben, ['s1', 's2'], specs.rubrics);
  assert.equal(Math.round(a1.s1.seconds), 400);
  assert.equal(Math.round(a1.s2.seconds), 800);
  assert.equal(a1.s1.official, false);
  const b1 = P.budgets(S.resolveSpec(specs, 'goethe-b1').modules.lesen, [], specs.rubrics);
  assert.equal(b1.l2.seconds, 20 * 60);
  assert.equal(b1.l2.official, true);
});

it('flags too slow, rushing and on pace', () => {
  const base = { budget: 100, total: 5, answered: 5, accuracy: 1, timedOut: false };
  assert.equal(P.flag({ ...base, seconds: 126 }), 'slow');
  assert.equal(P.flag({ ...base, seconds: 125 }), 'ok');
  assert.equal(P.flag({ ...base, seconds: 49, accuracy: 0.4 }), 'rushing');
  assert.equal(P.flag({ ...base, seconds: 49, accuracy: 0.8 }), 'ok');
  assert.equal(P.flag({ ...base, seconds: 90, answered: 4, timedOut: true }), 'slow');
  assert.equal(P.flag({ ...base, seconds: 10, accuracy: null }), 'ok');
  assert.equal(P.flag({ ...base, seconds: 0, answered: 0, accuracy: null }), 'skipped');
});

it('a full mock is offered for Goethe A1 and runs all four modules in order', () => {
  assert.equal(S.blockers(ctx.spec, test).length, 0);
  assert.ok(S.blockers({ ...ctx.spec, unverified: ['dictionary'] }, test).length > 0, 'an open rule stops the mock');
  for (const id of Object.keys(specs.exams)) assert.equal(S.resolveSpec(specs, id).unverified.length, 0, id);
  const s = S.create(test, { mode: 'mock', timed: false });
  assert.equal(s.timed, true, 'a mock is always timed');
  let now = 0;
  for (const m of ['hoeren', 'lesen', 'sprechen']) {
    assert.equal(S.moduleId(s), m);
    S.start(s, ctx, now);
    assert.equal(s.phase, 'run', 'A1 has no preparation time');
    S.submit(s, ctx, now += MIN, false);
    S.next(s);
  }
  assert.equal(s.phase, 'finished');
  assert.equal(Object.keys(s.results).length, 4);
});

it('a Goethe A1 mock runs Lesen and Schreiben on one 45-minute clock', () => {
  const s = S.create(test, { mode: 'mock', timed: true });
  s.index = 1;
  assert.deepEqual([...S.block(s, ctx)], ['lesen', 'schreiben']);
  S.start(s, ctx, 0);
  assert.equal(S.remaining(s, 0), 45 * 60);
  S.answer(s, 'l1-1', 'falsch', 10 * MIN);
  S.goModule(s, ctx, 'schreiben', 0, 30 * MIN);
  assert.equal(S.moduleId(s), 'schreiben');
  assert.equal(S.remaining(s, 30 * MIN), 15 * 60, 'the clock does not restart');
  S.goModule(s, ctx, 'lesen', 1, 40 * MIN);
  S.goModule(s, ctx, 'sprechen', 0, 40 * MIN);
  assert.equal(S.moduleId(s), 'lesen', 'only modules on this clock can be opened');
  assert.deepEqual([...S.tick(s, ctx, 40 * MIN)], ['warn5']);
  assert.deepEqual([...S.tick(s, ctx, 45 * MIN)], ['timeout']);
  assert.equal(s.results.lesen.seconds, 35 * 60);
  assert.equal(s.results.schreiben.seconds, 10 * 60);
  assert.equal(s.results.lesen.parts.reduce((n, p) => n + p.budget, 0), 25 * 60, 'recommended pace stays');
  assert.equal(s.results.schreiben.parts.reduce((n, p) => n + p.budget, 0), 20 * 60);
  S.next(s);
  assert.equal(S.moduleId(s), 'sprechen');
});

it('single-module practice and other exams keep separate clocks', () => {
  assert.equal(S.remaining(sitting('lesen'), 0), 25 * 60);
  assert.equal(S.remaining(sitting('schreiben'), 0), 20 * 60);
  const other = S.create(test, { mode: 'mock' });
  other.index = 1;
  assert.deepEqual([...S.block(other, { ...ctx, spec: S.resolveSpec(specs, 'oesd-a1') })], ['lesen']);
});

it('a mock saved before the shared clock keeps the clock it started with', () => {
  const s = S.create(test, { mode: 'mock' });
  Object.assign(s, { index: 1, phase: 'run', startAt: 0, endAt: 25 * MIN, part: 0, enteredAt: 0, markAt: 0, spent: {}, used: 0, warned: [] });
  assert.deepEqual([...S.block(s, ctx)], ['lesen']);
  S.tick(s, ctx, 25 * MIN);
  S.next(s);
  assert.equal(S.moduleId(s), 'schreiben');
  assert.equal(S.blockMinutes(s, ctx), 20);
});

it('warns at 5 and 1 minute once, then submits at the end time', () => {
  const s = sitting('lesen'); // 25 minutes
  assert.deepEqual([...S.tick(s, ctx, 19 * MIN)], []);
  assert.deepEqual([...S.tick(s, ctx, 20 * MIN)], ['warn5']);
  assert.deepEqual([...S.tick(s, ctx, 21 * MIN)], []);
  assert.deepEqual([...S.tick(s, ctx, 24 * MIN)], ['warn1']);
  assert.deepEqual([...S.tick(s, ctx, 25 * MIN)], ['timeout']);
  assert.equal(s.phase, 'done');
  assert.equal(s.results.lesen.timedOut, true);
  assert.equal(s.results.lesen.seconds, 25 * 60);
});

it('skips the 5-minute warning in a 10-minute module', () => {
  const short = { ...ctx, spec: S.resolveSpec(specs, 'oesd-a1') };
  const s = S.create(test, { mode: 'practice', module: 'hoeren', timed: true });
  S.start(s, short, 0);
  assert.deepEqual([...S.tick(s, short, 5.5 * MIN)], []);
});

it('coming back after the end counts no extra time and accepts no late answer', () => {
  const s = sitting('lesen');
  S.answer(s, 'l1-1', 'falsch', 26 * MIN);
  S.pause(s, ctx, 26 * MIN); // a timed module cannot be paused
  S.tick(s, ctx, 90 * MIN);
  assert.equal(s.answers['l1-1'], undefined);
  assert.equal(s.results.lesen.seconds, 25 * 60);
  assert.equal(s.results.lesen.parts[0].flag, 'slow');
});

it('a saved and reloaded session keeps its clock', () => {
  const s = JSON.parse(JSON.stringify(sitting('lesen')));
  assert.equal(S.remaining(s, 10 * MIN), 15 * 60);
});

it('books time to the part on screen and estimates time per question', () => {
  const s = sitting('lesen');
  S.answer(s, 'l1-1', 'falsch', 30000);
  S.answer(s, 'l1-2', 'richtig', 50000);
  S.goPart(s, ctx, 1, 60000);
  S.goPart(s, ctx, 0, 70000);
  S.submit(s, ctx, 80000, false);
  assert.equal(s.answers['l1-1'].seconds, 30);
  assert.equal(s.answers['l1-2'].seconds, 20);
  assert.equal(s.results.lesen.parts[0].seconds, 70);
  assert.equal(s.results.lesen.parts[1].seconds, 10);
});

it('fast and mostly wrong is rushing; fast and right is not', () => {
  const wrong = sitting('lesen');
  answerAll(wrong, 0, 1000, false);
  S.submit(wrong, ctx, 1000, false);
  assert.equal(wrong.results.lesen.parts[0].flag, 'rushing');
  const right = sitting('lesen');
  answerAll(right, 0, 1000);
  S.submit(right, ctx, 1000, false);
  assert.equal(right.results.lesen.parts[0].accuracy, 1);
  assert.equal(right.results.lesen.parts[0].flag, 'ok');
});

it('untimed practice pauses while away and never times out', () => {
  const s = sitting('lesen', false);
  S.pause(s, ctx, 10000);
  S.resume(s, 100 * MIN);
  S.submit(s, ctx, 100 * MIN + 5000, false);
  assert.equal(s.results.lesen.seconds, 15);
  assert.equal(S.remaining(sitting('lesen', false), 0), null);
});

it('preparation time runs before the speaking clock', () => {
  const prep = { ...ctx, spec: S.resolveSpec(specs, 'oesd-a1') }; // 10 minutes
  const s = S.create(test, { mode: 'practice', module: 'sprechen', timed: true });
  S.start(s, prep, 0);
  assert.equal(s.phase, 'prep');
  assert.deepEqual([...S.tick(s, prep, 12 * MIN)], ['begun']);
  assert.equal(s.startAt, 10 * MIN, 'the module started when preparation ended');
});

const rightAnswers = modules => {
  const out = {};
  for (const m of modules) for (const part of test.modules[m].parts) {
    for (const item of part.items ?? []) out[item.id] = { value: Array.isArray(item.answer) ? item.answer[0] : item.answer };
  }
  return out;
};

it('every evidence quote can be highlighted in the text shown for it', () => {
  let checked = 0;
  for (const m of G.AUTO) for (const part of test.modules[m].parts) {
    for (const item of part.items) {
      const right = (item.options ?? []).find(o => o.id === item.answer);
      const id = item.textId ?? right?.textId;
      const shown = id ? part.texts.filter(t => t.id === id) : part.texts;
      const blocks = shown.flatMap(t => t.lines ? t.lines.map(l => l.text) : [t.body]);
      for (const quote of [item.evidence].flat()) {
        const hits = blocks.flatMap(b => [...G.segments(b, quote)].filter(x => x.hit));
        assert.ok(hits.length, `${item.id}: "${quote}" is not highlighted`);
        checked++;
      }
    }
  }
  assert.ok(checked >= 30);
});

it('highlighting keeps the text unchanged and crosses line breaks', () => {
  const parts = [...G.segments('Er kommt\num 8 Uhr (etwa).', 'kommt um 8 Uhr (etwa).')];
  assert.equal(parts.map(x => x.text).join(''), 'Er kommt\num 8 Uhr (etwa).');
  assert.equal(parts.filter(x => x.hit).length, 1);
});

it('a perfect Lesen and Hören paper scores 15 of 15, times 1.66', () => {
  const answers = rightAnswers(G.AUTO);
  for (const m of G.AUTO) {
    const r = G.module(ctx.spec, test, m, answers);
    assert.equal(r.right, 15);
    assert.equal(r.total, 15);
    assert.equal(Math.round(r.points * 10), 249);
  }
  assert.equal(G.module(ctx.spec, test, 'schreiben', answers), null);
});

it('Goethe A1 stays pending until Schreiben and Sprechen are marked', () => {
  const answers = rightAnswers(G.AUTO);
  const scores = Object.fromEntries(['hoeren', 'lesen'].map(m => [m, G.module(ctx.spec, test, m, answers)]));
  const [v] = G.verdicts(ctx.spec, scores);
  assert.equal(v.status, 'pending');
  assert.equal(v.points, 50);
  assert.equal(v.needed, 10);
  assert.deepEqual([...v.open], ['schreiben', 'sprechen']);
});

it('ÖSD tables, over-ticking and subtest floors are applied', () => {
  const rule = { score: { kind: 'table', table: [0, 2, 4, 6, 8, 10] } };
  const part = { id: 'x', items: [1, 2, 3, 4, 5].map(i => ({ id: 'q' + i, answer: 'a' })) };
  assert.equal(G.part(part, rule, { q1: { value: 'a' }, q2: { value: 'a' }, q3: { value: 'b' } }).points, 4);
  const spec = { groups: [{ id: 'w', label: 'W', modules: ['lesen', 'hoeren'], max: 60, pass: 30, rounding: 'none' }] };
  const [v] = G.verdicts(spec, { lesen: { points: 30, floorMet: true }, hoeren: { points: 4, floorMet: false } });
  assert.equal(v.status, 'fail');
});

it('missed and unanswered questions go to the mistake list', () => {
  const answers = rightAnswers(['lesen']);
  delete answers['l1-1'];
  answers['l1-2'] = { value: 'falsch' };
  assert.deepEqual([...G.mistakes(test, 'lesen', answers)].map(x => x.itemId), ['l1-1', 'l1-2']);
  assert.equal(G.mistakes(test, 'sprechen', answers).length, 0);
});

it('replay limits are counted and survive a reload', () => {
  const s = sitting('hoeren');
  assert.equal(S.play(s, 't', 2), true);
  const again = JSON.parse(JSON.stringify(s));
  assert.equal(S.play(again, 't', 2), true);
  assert.equal(S.play(again, 't', 2), false);
  S.refund(again, 't');
  assert.equal(S.play(again, 't', 2), true);
  assert.equal(S.play(again, 'u', 0), true);
});

it('word count ignores dashes and punctuation', () => {
  assert.equal(G.words('  Liebe Frau Schubert, – ich komme um 8 Uhr!  '), 8);
  assert.equal(G.words(''), 0);
});

it('Schreiben stays unscored until every criterion is rated', () => {
  const answers = rightAnswers(['schreiben']);
  answers.s2 = { value: 'Liebe Frau Schubert, ...' };
  const self = { 's2:point1': 3, 's2:point2': 1.5, 's2:point3': 0 };
  const score = () => G.module(ctx.spec, test, 'schreiben', answers, self, ctx.rubrics);
  assert.equal(score(), null);
  self['s2:form'] = 1;
  assert.equal(score().points.toFixed(3), (10.5 * 1.66).toFixed(3));
});

it('an empty text is 0 without rating', () => {
  const r = G.module(ctx.spec, test, 'schreiben', rightAnswers(['schreiben']), {}, ctx.rubrics);
  assert.equal(r.raw, 5);
});

it('a fully rated mock can pass', () => {
  const answers = rightAnswers(['hoeren', 'lesen', 'schreiben']);
  answers.s2 = { value: 'Text' };
  const self = {};
  for (const m of ['schreiben', 'sprechen']) for (const part of ctx.spec.modules[m].parts) {
    for (const c of ctx.rubrics[part.score.rubric]?.criteria ?? []) self[`${part.id}:${c.id}`] = c.steps[0];
  }
  const scores = Object.fromEntries(S.ORDER.map(m => [m, G.module(ctx.spec, test, m, answers, self, ctx.rubrics)]));
  const [v] = G.verdicts(ctx.spec, scores);
  assert.equal(v.status, 'pass');
  assert.equal(v.points, 100);
});

const AI = window.GG.AI;
it('the AI is asked for Bangla only when it is a help language, and its Bangla is shown', () => {
  const { Menus, Help, Store } = window.GG, before = { ...Store.settings }, old = {};
  const body = { type: 'schreiben', userText: 'Hallo' }, sent = [];
  const web = { location: { host: 'localhost:8765' }, AbortController, setTimeout: () => 0, fetch: (url, o) => { sent.push(JSON.parse(o.body)); return new Promise(() => {}); } };
  for (const k of Object.keys(web)) { old[k] = sandbox[k]; sandbox[k] = web[k]; }
  for (const [help, helpLang, lang, tongue] of [[true, 'en', undefined, 'simple English'], [true, 'bn', 'bn', 'simple Bangla'], [true, 'both', 'bn', 'simple English and then in simple Bangla'], [false, 'bn', undefined, 'simple English']]) {
    Object.assign(Store.settings, { help, helpLang });
    AI.evaluate(body);
    assert.equal(sent.pop().lang, lang, helpLang);
    assert.equal(Help.tongue(), tongue);
  }
  assert.equal(body.lang, undefined, 'the request itself is not changed');
  Menus.teach('Watch the  verb forms.', 'ক্রিয়ার রূপ খেয়াল করুন।');
  Menus.teach('No Bangla came.', undefined);
  assert.deepEqual([Menus.bangla('Watch the verb forms.'), Menus.bangla('No Bangla came.')], ['ক্রিয়ার রূপ খেয়াল করুন।', '']);
  for (const k of Object.keys(Store.settings)) delete Store.settings[k];
  Object.assign(Store.settings, before);
  Object.assign(sandbox, old);
});
it('a grading request names the task, never a key, and fits the server limits', () => {
  for (const t of [test, oesd, a2test]) {
    const spec = S.resolveSpec(specs, `${t.body}-${t.level.toLowerCase()}`);
    for (const type of ['schreiben', 'sprechen']) {
      const all = t.modules[type].parts.filter(p => p.type !== 'form');
      for (const parts of t === oesd && spec.modules[type].moduleRubric ? [all] : all.map(p => [p])) {
        const body = AI.request({ type, test: t, parts, texts: parts.map(() => 'Hallo') });
        assert.deepEqual(Object.keys(body).sort(), ['exam', 'level', 'part', 'prompt', 'spec', 'type', 'userText']);
        assert.ok(body.prompt.length > 40 && body.prompt.length <= 6000, `${t.id} ${type}: ${body.prompt.length}`);
        assert.ok(body.userText.includes('Hallo'));
        assert.equal(AI.request({ type, test: t, parts, texts: parts.map(() => '') }).userText, '', 'nothing said is empty');
      }
    }
  }
});
it('grading goes to our own function; only the plain local server borrows the live one', () => {
  assert.equal(AI.address('deutschpass-red.vercel.app'), '/api/evaluate');
  assert.equal(AI.address('localhost:8765'), 'https://deutschpass-red.vercel.app/api/evaluate');
  assert.equal(AI.usable({ points: 5, max: 10, criteria: [] }), false, 'a result from an older version');
  assert.equal(AI.usable({ score: 5, maxScore: 10, criteria: [] }), true);
});
it('a drill answer counts from 60 % on, and too short or empty ones are not even graded', () => {
  const r = (score, maxScore = 10) => ({ score, maxScore, criteria: [] });
  assert.deepEqual([0, 5.5, 6, 10].map(n => AI.passed(r(n))), [false, false, true, true]);
  assert.equal(AI.passed(r(12, 20)), true);
  for (const bad of [null, undefined, {}, { score: 9 }]) assert.equal(AI.passed(bad), false);
  // A 0 says why; older saved results without a reason stay as they were.
  const zero = (z, points = 7.5) => AI.zeroText({ score: 0, maxScore: 40, zero: z, criteria: [{ id: 'task', label: 'Erfüllung', points: 0 }, { id: 'vocabulary', label: 'Wortschatz', points }] });
  assert.equal(zero({ why: 'length', words: 22, min: 50 }), 'Too short: your text has 22 words and this task needs at least 50. So it gets 0 points in total. The points below only show how good the rest is.');
  assert.equal(zero({ why: 'criterion', id: 'task' }, 0), '0 points for "Erfüllung" means 0 points for the whole task.');
  assert.match(zero({ why: 'topic', id: 'task' }), /^Off topic/);
  assert.match(zero({ why: 'language' }, 0), /not in German/);
  assert.deepEqual([zero(null), zero(undefined), AI.zeroText({ score: 5, zero: { why: 'topic' } })], ['', '', '']);
  assert.equal(AI.wordsMissing('', 30), 15);
  assert.equal(AI.wordsMissing('Ich bin krank.', 30), 12);
  assert.equal(AI.wordsMissing('1 2 3 ... !!! 4 5', undefined), 5, 'numbers and dots are not words');
  assert.equal(AI.wordsMissing('Ich heiße Ana und komme', undefined), 0);
  assert.equal(AI.wordsMissing('wort '.repeat(75), 150), 0);
});
it('writing and speaking drills record an answer only after it was judged', () => {
  const src = read('js/modes.js'), drill = src.slice(src.indexOf('function makePruefung('), src.indexOf('function makeTextMode('));
  assert.equal(drill.split('Store.record(').length, 2);
  assert.ok(drill.indexOf('Store.record(') > drill.indexOf('judge: function'));
});
it('learning words has no clock: only the optional speed round of Artikel counts down', () => {
  const src = read('js/modes.js'), cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
  assert.doesNotMatch(cut('var Vokabeln = {', 'var Artikel = {'), /set(Timeout|Interval)/);
  assert.match(cut('var Artikel = {', 'var Verben = {'), /'Start', 'btn primary wide', function \(\) \{ self\.practise\(\); \}/);
  assert.equal(cut('var Artikel = {', 'var Verben = {').split('setInterval(').length, 2);
});
it('no page file talks to Google\'s API or asks for a key', () => {
  for (const f of ['src/lib/ai.js', 'src/ui/aiui.js', 'src/ui/tasks.js', 'src/ui/roadmap.js', 'src/ui/home.js', 'src/ui/settings.js', 'js/app.js', 'js/modes.js', 'index.html']) {
    assert.ok(!/generativelanguage|x-goog-api-key|AIza|aistudio/i.test(read(f)), f);
  }
});

const box = (start = {}) => {
  const m = new Map(Object.entries(start));
  return { m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
};
it('a backup carries the progress over, but no login or device id', () => {
  const B = window.GG.Backup;
  const from = box({ 'gg.progress.v1': '{"v:Haus":{"due":1}}', 'gg.settings.v1': '{"levels":["A2"]}', 'gg.theme.v1': 'dark', 'gg.session': '{"access_token":"x"}', 'gg.device': 'd1' });
  const text = JSON.stringify(B.make(from, 0));
  assert.ok(!text.includes('access_token') && !text.includes('gg.device'));
  const to = box({ 'gg.progress.v1': '{}', 'gg.drafts': '{"a":1}', 'gg.device': 'd2', 'gg.session': 's' });
  B.restore(to, B.read(text).data);
  assert.deepEqual([...to.m].sort(), [['gg.device', 'd2'], ['gg.progress.v1', '{"v:Haus":{"due":1}}'], ['gg.session', 's'], ['gg.settings.v1', '{"levels":["A2"]}'], ['gg.theme.v1', 'dark']]);
});
it('a wrong, damaged or too large backup changes nothing', () => {
  const B = window.GG.Backup, file = data => JSON.stringify({ app: 'deutschpass', v: 1, at: '', data });
  for (const bad of ['nope', '{}', file({}), file({ 'gg.session': '{}' }), file({ 'gg.progress.v1': '{oops' }), file({ 'gg.settings.v1': '{}' })]) assert.throws(() => B.read(bad));
  const full = box({ 'gg.progress.v1': '{"old":1}' }), set = full.setItem;
  full.setItem = (k, v) => { if (v.includes('new')) throw new Error('quota'); set(k, v); };
  assert.throws(() => B.restore(full, { 'gg.progress.v1': '{"new":1}' }), /space/);
  assert.equal(full.getItem('gg.progress.v1'), '{"old":1}');
});

it('weather codes map to the four looks', () => {
  assert.deepEqual([0, 3, 61, 73, 86, 95].map(window.GG.Weather.kindOf), ['clear', 'cloudy', 'rain', 'snow', 'snow', 'rain']);
});

const Dx = window.GG.Diagnosis;
const mockProfile = () => {
  const s = { modules: S.ORDER, answers: rightAnswers(['lesen']), self: { 's2:point3': 0 }, results: {} };
  for (const m of S.ORDER) {
    const parts = test.modules[m].parts.map(p => ({
      id: p.id, seconds: 60, budget: 400, total: p.items?.length ?? 1,
      answered: m === 'lesen' ? (p.items?.length ?? 1) : 0, flag: m === 'hoeren' && p.id === 'h1' ? 'slow' : 'ok'
    }));
    s.results[m] = { seconds: 200, timedOut: false, parts };
  }
  const scores = Object.fromEntries(S.ORDER.map(m => [m, G.module(ctx.spec, test, m, s.answers, s.self, ctx.rubrics)]));
  return Dx.profile(s, ctx.spec, test, scores, ctx.rubrics, 1);
};

it('the diagnosis has scores, pacing, task types and weak criteria', () => {
  const p = mockProfile();
  assert.equal(p.modules.lesen.pct, 100);
  assert.equal(p.modules.sprechen.pct, null);
  assert.equal(p.modules.hoeren.pace, 'slow');
  assert.equal(p.modules.hoeren.unanswered, 15);
  assert.equal(p.weakCriteria[0].label, 'Inhaltspunkt 3');
  assert.equal(Object.values(p.types).reduce((n, t) => n + t.total, 0), 35);
});

it('the offline plan puts the weakest module first and stays within 20-45 minutes', () => {
  const plan = Dx.rulePlan(mockProfile(), { now: Date.parse('2026-12-24T12:00:00'), targetDate: '2027-01-20', mistakes: 3 });
  assert.equal(plan.priorities[0].module, 'Hören');
  assert.equal(plan.days.length, 7);
  for (const d of plan.days) assert.ok(d.minutes >= 20 && d.minutes <= 45, `day ${d.day}: ${d.minutes}`);
  assert.ok(plan.speed[0].startsWith('Hören Teil 1'));
  assert.ok(plan.milestones.some(m => m.includes('27 days left')));
});

it('the drawer is locked during a timed mock and open everywhere else', () => {
  const ok = window.GG.Drawer.allowed;
  const mock = (phase, endAt) => ({ mode: 'mock', phase, endAt });
  assert.equal(ok(null, false, 0), true);
  assert.equal(ok(mock('run', 100), true, 50), false);
  assert.equal(ok(mock('run', 100), false, 50), false, 'leaving the screen must not unlock it');
  assert.equal(ok(mock('done'), true, 50), false, 'between modules');
  assert.equal(ok(mock('run', 100), false, 200), true, 'an abandoned mock does not lock it forever');
  assert.equal(ok(mock('finished'), true, 50), true);
  assert.equal(ok({ mode: 'practice', phase: 'run', endAt: 100 }, true, 50), true);
});

const Pr = window.GG.Predict;
const zeros = n => Array(n).fill(0), ones = n => Array(n).fill(1);
const sat = (mode, pct, extra = {}) => ({
  testId: 'goethe-a1-01', mode,
  modules: Object.fromEntries(S.ORDER.map(m => [m, { points: pct[m] ?? null, max: 100, right: null, total: null }])),
  ...extra
});
const seen = (history, log = {}, level = 'A1') => ({ level, body: 'goethe', spec: ctx.spec, history, log });
const predict = (...args) => Pr.predict(seen(...args));
const weakest = (...args) => Pr.weakest(seen(...args));
const flat = n => ({ hoeren: n, lesen: n, schreiben: n, sprechen: n });

it('grade bands follow the official boundaries', () => {
  assert.deepEqual([100, 90, 89, 80, 79, 70, 69, 60, 59, 0].map(n => Pr.grade(n).label), [
    'Sehr gut', 'Sehr gut', 'Gut', 'Gut', 'Befriedigend', 'Befriedigend',
    'Ausreichend', 'Ausreichend', 'Nicht bestanden', 'Nicht bestanden']);
  assert.equal(Pr.grade(59.5).pass, true, 'totals are rounded first');
});

it('there is no score without an exam result, however much was practised', () => {
  assert.equal(predict([]).score, null);
  assert.equal(predict([]).confidence, 'none');
  const drilled = predict([], { lesen: ones(200), hoeren: ones(200), verben: ones(200), vokabeln: ones(200), 'retry-lesen': ones(50) });
  assert.equal(drilled.score, null);
  assert.equal(drilled.confidence, 'none');
  assert.ok(drilled.modules.every(m => m.pct === null));
});

it('a single exam module gives a score marked as low data', () => {
  const one = predict([sat('practice', { lesen: 80 })]);
  assert.equal(one.score, 80);
  assert.equal(one.confidence, 'low');
  assert.equal(predict(S.ORDER.map(m => sat('practice', { [m]: 80 }))).confidence, 'low', 'four modules are not a mock');
});

it('full mocks count more than single modules, newer ones more, and confidence grows', () => {
  const one = predict([sat('mock', flat(80))]);
  assert.equal(one.score, 80);
  assert.equal(one.confidence, 'estimated');
  assert.equal(one.grade.label, 'Gut');
  assert.equal(predict([sat('mock', flat(90)), sat('mock', flat(60))]).score, 78); // weighted 3 to 2
  assert.equal(predict([sat('mock', flat(90)), sat('practice', flat(50))]).score, 79); // 3 to 1.2
  assert.equal(predict([sat('mock', flat(70)), sat('mock', flat(70))]).confidence, 'solid');
  assert.equal(predict([sat('mock', flat(70)), sat('mock', { hoeren: 70, lesen: 70 })]).confidence, 'estimated',
    'a mock with unmarked modules does not make it solid');
});

it('practice never moves an exam result', () => {
  const mock = [sat('mock', { ...flat(80), lesen: 56 })];
  const r = predict(mock, { lesen: ones(50), hoeren: zeros(50), 'retry-lesen': zeros(10) });
  assert.deepEqual(r, predict(mock));
  const lesen = r.modules.find(m => m.id === 'lesen');
  assert.equal(Math.round(lesen.pct), 56);
  assert.equal(r.weakest, 'lesen');
  assert.equal(Math.round(lesen.max), 25);
  assert.ok(lesen.toPass > 0.9 && lesen.toPass < 1.1);
});

it('the study plan finds the weakest skill in exams first, and in drills until there are any', () => {
  const log = { lesen: ones(10), hoeren: [...ones(5), ...zeros(5)] };
  assert.equal(weakest([]), null);
  assert.equal(weakest([], { hoeren: zeros(4), lesen: ones(10) }), null, 'four answers say nothing');
  assert.deepEqual({ ...weakest([], log) }, { id: 'hoeren', pct: 50 });
  assert.equal(weakest([sat('mock', { ...flat(80), lesen: 56 })], log).id, 'lesen');
  assert.equal(weakest([sat('practice', { lesen: 40 })], log).id, 'hoeren', 'one module alone cannot be the weakest');
});

it('unmarked modules and other levels are left out', () => {
  const half = predict([sat('mock', { hoeren: 60, lesen: 80 })]);
  assert.equal(half.score, 70);
  assert.equal(half.confidence, 'low');
  assert.equal(predict([sat('mock', flat(80))], {}, 'A2').score, null);
});

const far = (more = {}) => Object.fromEntries(window.GG.SkillPath.STOPS.map(s => [s[0], more[s[0]] || { count: 0, total: 50 }]));
it('the skill path opens one stop at a time and keeps earlier practice open', () => {
  const states = (counts, seen = {}, x) => [...window.GG.SkillPath.states(counts, 'A1', seen, false, far(x))].map(s => s.state);
  assert.deepEqual(states({}).slice(0, 3), ['current', 'locked', 'locked']);
  assert.deepEqual(states({ A1: { vokabeln: 5 } }).slice(0, 3), ['current', 'open', 'locked']);
  assert.deepEqual(states({ A1: { vokabeln: 30 } }).slice(0, 3), ['open', 'current', 'locked'], '30 answers recommend the next stop, but complete nothing');
  assert.deepEqual(states({ A1: { vokabeln: 900 } }, {}, { vokabeln: { count: 49, total: 50 } })[0], 'open');
  assert.deepEqual(states({ A1: { vokabeln: 900 } }, {}, { vokabeln: { count: 50, total: 50 } })[0], 'done');
  assert.equal(states({}, { kasus: true })[3], 'open', 'progress from before the path still counts');
  assert.equal(states({ B1: { vokabeln: 30 } })[0], 'current', 'per level');
  const all = { A1: Object.fromEntries(window.GG.SkillPath.STOPS.map(s => [s[0], 99])) };
  assert.equal(states(all, {}, { artikel: { count: 40, total: 50 }, vokabeln: { count: 9, total: 50 } }).indexOf('current'), 2, 'then the one with the most left');
});

it('free practice opens all eight stops and keeps the next stop and the finished ones', () => {
  const run = (counts, free, x) => [...window.GG.SkillPath.states(counts, 'A1', {}, free, far(x))];
  assert.deepEqual(run({}, true).map(s => s.state), ['current', ...Array(7).fill('open')]);
  const x = { vokabeln: { count: 50, total: 50 }, artikel: { count: 7, total: 50 } };
  for (const counts of [{ A1: { vokabeln: 5 } }, { A1: { vokabeln: 90, artikel: 12 } }, { A1: { vokabeln: 90, artikel: 30 } }]) {
    const guided = run(counts, false, x), free = run(counts, true, x);
    assert.ok(free.every(s => s.state !== 'locked'));
    assert.deepEqual(free.map(s => s.count), guided.map(s => s.count), 'the same progress');
    for (const state of ['current', 'done']) assert.deepEqual(free.filter(s => s.state === state).map(s => s.id), guided.filter(s => s.state === state).map(s => s.id), state);
  }
});

it('the path mode starts as guided, is saved, and leaves the progress alone', () => {
  const kept = {}, own = sandbox.localStorage.setItem, P = window.GG.SkillPath, store = window.GG.Store;
  sandbox.localStorage.setItem = (k, v) => { kept[k] = v; };
  const before = JSON.stringify([store.progress, store.stats]);
  try {
    assert.equal(P.isFree(), false);
    P.setFree(true);
    assert.equal(P.isFree(), true);
    assert.deepEqual(Object.keys(kept), ['gg.settings.v1'], 'only the settings are written');
    assert.equal(JSON.parse(kept['gg.settings.v1']).freePath, true);
    P.setFree(false);
    assert.equal(JSON.parse(kept['gg.settings.v1']).freePath, false);
    assert.equal(JSON.stringify([store.progress, store.stats]), before);
  } finally { sandbox.localStorage.setItem = own; delete store.settings.freePath; }
  assert.notEqual(P.NOTE.guided, P.NOTE.free);
});

it('a drill round counts XP like the app and keeps each mistake once', () => {
  const r = window.GG.Juice.round(3);
  r.count(true, 'a');
  r.count(false, 'b');
  r.count(false, 'b');
  assert.equal(r.xp, 14);
  assert.deepEqual([...r.missed], ['b']);
});

it('English help is on for A1 and A2 unless the learner chose otherwise', () => {
  const on = window.GG.Help.wanted;
  assert.equal(on(undefined, ['A1']), true);
  assert.equal(on(undefined, ['B1', 'A2']), true);
  assert.equal(on(undefined, ['B1', 'B2']), false);
  assert.equal(on(false, ['A1']), false);
  assert.equal(on(true, ['B2']), true);
});

it('every help line, pattern, module text and phrase is there in Bangla too', () => {
  const help = window.GG.help, bangla = /[\u0980-\u09FF]/, keys = o => Object.keys(o).sort();
  assert.deepEqual(keys(help.bn.text), keys(help.en.text));
  for (const [de, bn] of Object.entries(help.bn.text)) {
    assert.match(bn, bangla, de);
    assert.doesNotMatch(bn, /[\u0900-\u0963\u0966-\u097F„]/, de);   // no Hindi letters, no German quotes
  }
  for (const k of ['modules', 'start']) assert.deepEqual(keys(help.bn[k]), keys(help.en[k]));
  const samples = ['Level A1 · Nomen', 'Plural: die Häuser', '12 Karten geübt.', '40 Punkte · längste Serie 7', 'Bestwert: 40', '99 Nomen im aktuellen Niveau',
    'Deine Antwort: der', 'Richtige Antwort: die', '5 · erfüllt', 'Selbstbewertung: Schreiben', 'Dein Text · 34 Wörter', 'Lösung: trotzdem', '0 Punkte: Das Wort „Einfluss“ fehlt oder ist verändert.', 'Hilfsverb: haben · Partizip II: gemacht', 'Tipp: Haus', 'Frage 2 von 9', '1 von 2 Durchgängen', 'noch 1 von 2 Mal', '3 von 5 beantwortet',
    '≈ 30 Wörter', '12 Wörter / Ziel 30', '4 / 5 richtig', 'Fehler wiederholen (3)', 'Restzeit für Teil 1', 'Gesamt: 61,5 von 100 Punkten · befriedigend bestanden',
    'Lesen: 12,5 von 25 Punkten · nicht bestanden', 'Textlänge: 8 Wörter. Unter 10 Wörtern gibt es 0 Punkte.', '0 Punkte bei Aufgabe 1 heißt: insgesamt 0 Punkte.',
    'Note: Ausreichend', '3 von 4 gewählt', 'Lies zuerst die Aufgabe. In der Prüfung hast du dafür 30 Sekunden.'];
  assert.equal(samples.length, help.patterns.length);
  samples.forEach((s, i) => {
    assert.ok(help.patterns[i][0].test(s), s);
    const en = help.translate(s), bn = help.translate(s, 'bn');
    assert.match(bn, bangla, s);
    assert.doesNotMatch(bn, /undefined/, s);
    assert.deepEqual([...bn.matchAll(/\d+(\.\d+)?/g)].map(m => m[0]).sort(), [...en.matchAll(/\d+(\.\d+)?/g)].map(m => m[0]).sort(), s);
  });
  for (const g of window.GG.guide.phrases) {
    assert.match(help.bn.titles[g.id], bangla, g.id);
    for (const [de] of g.lines) assert.match(help.bn.phrases[de] ?? '', bangla, de);
  }
  // Every criterion of the rating sheets has a help line, but not where the word stands anywhere else.
  for (const c of Object.values(specs.rubrics).filter(r => !/^Passage/.test(r.criteria[0].label)).flatMap(r => r.criteria)) {
    for (const l of ['en', 'bn']) assert.ok(help.translate('Kriterium: ' + c.label, l), c.label);
    for (const s of c.levels || []) assert.match(help.translate('7 · ' + s, 'bn'), bangla, s);
  }
  assert.equal(help.translate('-2 · nur teilweise'), 'only in part');
  for (const w of ['Sprache', 'Aufgabe', 'Wortschatz']) assert.equal(help.translate(w), null);
  assert.equal(help.translate('Kein Hilfetext', 'bn'), null);
});

it('help can be English, Bangla, both or off, and is English unless chosen', () => {
  const { Help, Store } = window.GG, before = { ...Store.settings };
  delete Store.settings.help;
  delete Store.settings.helpLang;
  Store.settings.levels = ['A1'];
  assert.equal(Help.choice(), 'en');
  assert.equal(Help.line('Prüfen'), 'Check');
  const set = (help, helpLang) => Object.assign(Store.settings, { help, helpLang });
  set(true, 'bn');
  assert.equal(Help.choice(), 'bn');
  assert.equal(Help.line('Prüfen'), 'যাচাই করুন');
  set(true, 'both');
  assert.equal(Help.choice(), 'both');
  assert.equal(Help.line('Prüfen'), 'Check · যাচাই করুন');
  assert.match(Help.line('Sagen Sie, dass Sie gern helfen und was Sie machen können.'), /can do\.\nবলুন/);
  assert.equal(Help.line('Kein Hilfetext'), null);
  set(false, 'bn');
  assert.equal(Help.choice(), 'off');
  set(true, 'xx');
  assert.equal(Help.choice(), 'en');
  for (const k of Object.keys(Store.settings)) delete Store.settings[k];
  Object.assign(Store.settings, before);
});

it('every model test instruction has English help', () => {
  for (const t of [test, oesd, a2test, newTests['oesd-a2-01']]) for (const mod of Object.values(t.modules)) {
    for (const part of mod.parts) assert.ok(window.GG.help.translate(part.instructions), part.instructions);
  }
});

it('every article rule, memory trick, card note and grammar note has Bangla', () => {
  const { Help, Store, WordCard, guide } = window.GG, before = { ...Store.settings }, had = { ...window.GG.help.bn.phrases };
  const notes = JSON.parse(read('src/data/notes-bn.json')), bangla = /[\u0980-\u09FF]/, used = new Set();
  const german = s => (s.match(/\b(der|die|das|den|dem) [A-ZÄÖÜ][\wäöüßÄÖÜ-]*/g) || []);
  const check = (part, en, what) => {
    const bn = notes[part][en];
    // Only German words stay as they are ("für, ohne, durch"), and a title may be one ("Genitiv").
    const plain = s => s.replace(/[.।]$/, '');
    if (what === 'topic') assert.ok(bn, en);
    else if (plain(bn ?? '') !== plain(en) || part === 'words') assert.match(bn ?? '', bangla, `${what}: ${en}`);
    assert.doesNotMatch(bn, /[\u0900-\u0963\u0966-\u097F]|undefined|^\s|\s$/, en);
    // The German words of the note are still in it: a shifted line would show.
    for (const g of german(en)) assert.ok(bn.includes(g), `${g} is missing in: ${bn}`);
    used.add(part + en);
  };
  // Notes such as "warten auf + Akk." are German only and stay as they are.
  const english = /\b(the|to|is|for|with|and|or|as|not|at|you|never|always|before|after|also|only|used|short|opposite|plural|singular|Germany|Austria|Switzerland)\b/;
  for (const l of ['a1', 'a2', 'b1', 'b2']) for (const w of JSON.parse(read(`src/data/words/${l}.json`)).words) {
    if (w.rule) check('words', w.rule, w.w);
    if (w.trick) check('words', w.trick, w.w);
    if (w.note && (notes.words[w.note] || english.test(w.note))) check('words', w.note, w.w);
    for (const [label, value, lang] of WordCard.rows(w)) {
      if (/^(Accusative|Genitive)$/.test(label)) { assert.ok(notes.words[label]); used.add('words' + label); }   // the German terms
      else if (label !== 'er / sie / es') check('words', label, w.w);
      if (lang === 'en' && label !== 'Good to know') for (const x of value.split(' · ')) check('words', x, w.w);
    }
  }
  for (const a of ['der', 'die', 'das']) check('words', `Why ${a}?`, a);
  check('words', 'Memory trick', 'label');
  for (const groups of Object.values(guide.grammar)) for (const g of groups) {
    check('grammar', g.title, /^Konjunktiv/.test(g.title) ? 'topic' : 'title');
    for (const [title, text, examples, table] of g.topics) {
      check('grammar', title, 'topic');
      check('grammar', text, title);
      for (const [de] of examples) { assert.match(notes.examples[de] ?? '', bangla, de); used.add('examples' + de); }
      for (const c of (table || []).flat()) if (notes.tables[c]) used.add('tables' + c);
    }
  }
  // Nothing left over from a text that has changed, and no text with two translations.
  for (const part of ['words', 'grammar', 'tables', 'examples']) for (const k of Object.keys(notes[part])) {
    assert.ok(used.has(part + k), `not used any more: ${k}`);
    if (part !== 'examples') for (const other of ['words', 'grammar', 'tables']) assert.equal(notes[other][k] ?? notes[part][k], notes[part][k], k);
  }
  const tell = t => JSON.parse(JSON.stringify(Help.tell(t))), text = 'Days of the week are always der.';
  Object.assign(Store.settings, { help: true, helpLang: 'bn' });
  assert.deepEqual(tell(text), [['en', text]]);   // before the Bangla has arrived
  Help.addNotes(notes);
  assert.deepEqual(tell(text), [['bn', notes.words[text]]]);
  assert.deepEqual(tell('regular · separable'), [['bn', 'নিয়মিত · আলাদা হয়']]);
  assert.deepEqual(tell('My own note'), [['en', 'My own note']]);
  Store.settings.helpLang = 'both';
  assert.deepEqual(tell(text), [['en', text], ['bn', notes.words[text]]]);
  Store.settings.help = false;
  assert.deepEqual(tell(text), [['en', text]]);
  window.GG.help.bn.phrases = had;
  for (const k of Object.keys(Store.settings)) delete Store.settings[k];
  Object.assign(Store.settings, before);
});

it('every menu text and exam tip has Bangla', () => {
  const { Menus, Store, guide } = window.GG, before = { ...Store.settings };
  const file = JSON.parse(read('src/data/menu-bn.json')), bangla = /[\u0980-\u09FF]/;
  const numbers = s => (s.replace(/\{.?\}/g, '').match(/\d+/g) || []).sort().join();
  for (const part of ['menu', 'tips']) for (const [en, bn] of Object.entries(file[part])) {
    if (!/\{t\}/.test(en)) assert.match(bn, bangla, en);
    assert.doesNotMatch(bn, /[\u0900-\u0963\u0966-\u097F]|undefined|^\s|\s$/, en);
    // Same numbers and the same German quotes: a shifted line would show.
    assert.equal(numbers(bn), numbers(en), en);
    assert.equal(new Set(bn.match(/\{\d\}/g)).size, (en.match(/\{[nt]?\}/g) || []).length, en);
    if (part === 'tips') for (const q of en.match(/"[^"]+"/g) || []) assert.ok(bn.includes(q), q);
  }
  for (const [en, bn] of Object.entries(file.dates)) assert.match(bn, bangla, en);
  // The tips: exactly those of the guide.
  const tips = new Set([
    ...Object.values(guide.strategy).flatMap(s => s[1]), ...Object.values(guide.exam).flatMap(e => Object.values(e).flat()),
    ...['bring', 'arrive', 'breaks', 'time'].flatMap(k => guide.examDay[k].flat()), ...Object.values(guide.examDay.pause)]);
  assert.deepEqual(Object.keys(file.tips).sort(), [...tips].sort());

  // The English texts in the code (the word cards are in the test above; rules.js names notes of the guide). German words, class names and texts for the AI are no menus.
  const known = Object.keys(file.menu).join('\n'), missing = [];
  const english = /\b(the|your|you|to|and|of|is|are|for|days?|with|not|no|this|it|answers?)\b/i;
  const other = /[{<=]|^[\w-]+$|^(word|term|card)-? |^(so|Tage|Eine|Die|Lies) |^src\/|\/v1\/|^\.opt,|bleiben|Prüfung|startet|Stimme/i;
  const src = ['js', 'src/ui', 'src/lib', 'src/engine'].flatMap(d => readdirSync(new URL('../' + d + '/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'wordcard.js' && f !== 'rules.js').map(f => `${d}/${f}`));
  for (const f of src) {
    const code = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of code.match(/'(?:[^'\\\n]|\\.)*'/g) || []) {
      const text = m.slice(1, -1).replace(/\\'/g, "'").replace(/\\n/g, ' ').trim();
      if (!english.test(text) || other.test(text)) continue;
      for (const s of text.replace(/([.!?]) (?=[A-Z“])/g, '$1\n').split('\n')) {
        const t = s.replace(/^[?·.,:;\s]+|[·,:;.\s]+$/g, '');
        if (!known.includes(t)) missing.push(`${f}: ${s}`);
      }
    }
  }
  const forAI = /^(src\/lib\/ai\.js|src\/engine\/diagnosis\.js): (Give|1 point|0 points|Other sol|" \/|The candidate|Role|Points|Possible|The partner|The plan|Exam date|days from|You are|From this|Give|a 7-day|Each task|"retry)|^src\/ui\/parts\.js: (I am learning|Explain|why the|Quote|MY|CORRECT)|^js\/sync\.js: no answer|^src\/ui\/help\.js: simple English and/;
  assert.deepEqual(missing.filter(m => !forAI.test(m)), []);

  // Messages of the marking function reach the learner as well.
  const fromServer = [...read('api/evaluate.js').matchAll(/new Problem\(\d+, '\w+', (?:field === 'prompt' \? '[^']+' : )?['`]([^'`]+)['`]/g)].map(m => m[1].replace(/\$\{[^}]+\}/g, '{n}'));
  assert.ok(fromServer.length >= 10);
  for (const m of fromServer) assert.ok(m === 'Only POST is supported.' || file.menu[m] || (m.match(/[^.!?]+[.!?]/g) || []).every(s => file.menu[s.trim()]), m);

  Menus.add(file);
  const same = (en, bn) => assert.equal(Menus.bangla(en), bn);
  same('Settings', 'সেটিংস');
  same('30 answers to your daily goal', 'দৈনিক লক্ষ্যে আর 30টি উত্তর');
  same('Reading · 5 tips', 'পড়া · 5টি টিপস');
  same('Wednesday, 3 February 2027', 'বুধবার, 3 ফেব্রুয়ারি 2027');
  same('Pass: Lesen 45/75 and Sprechen 15/25', 'পাস: Lesen 45/75 ও Sprechen 15/25');
  same('You are offline. Your progress is still saved on this device.', 'আপনি অফলাইনে আছেন। আপনার অগ্রগতি এই ডিভাইসে এখনও সেভ আছে।');
  same('Greeting and introducing', window.GG.help.bn.titles.greet);
  for (const t of ['', '45', 'Weiter →', 'Lesen', 'Modul abgeben', 'Something nobody wrote. Settings']) same(t, '');
  // The hints under the exam answers and the regional words: exactly those of the exams.
  const hintsFile = JSON.parse(read('src/data/hints-bn.json')), traps = new Set(), regional = new Set();
  for (const f of readdirSync(join(root, 'src/data/exams')).filter(f => /-\d+\.json$/.test(f))) (function find(o) {
    if (!o || typeof o !== 'object') return;
    if (o.trap) traps.add(o.trap);
    for (const r of o.regional || []) if (r.en) regional.add(r.en);
    Object.values(o).forEach(find);
  })(JSON.parse(read('src/data/exams/' + f)));
  assert.deepEqual(Object.keys(hintsFile.hints).sort(), [...traps].sort());
  assert.deepEqual(Object.keys(hintsFile.regional).sort(), [...regional].sort());
  const notes = new Set(Object.values(specs.rubrics).flatMap(r => r.criteria.map(c => c.note)).filter(Boolean));
  assert.deepEqual(Object.keys(hintsFile.points).sort(), [...notes].sort());
  const inOrder = s => (s.match(/-?\d+(\.\d+)?/g) || []).join();
  for (const [en, bn] of Object.entries(hintsFile.points)) assert.equal(inOrder(bn), inOrder(en), en);   // the points in the same order
  const meanings = ['"I am asleep"', '"said nothing"', '"almost never"', '"instead of"'];   // English in quotes, not German
  for (const [en, bn] of [...Object.entries(hintsFile.hints), ...Object.entries(hintsFile.regional), ...Object.entries(hintsFile.points)]) {
    assert.match(bn, bangla, en);
    assert.doesNotMatch(bn, /[\u0900-\u0963\u0966-\u097F\u09E6-\u09EF]|undefined|^\s|\s$/, en);
    assert.equal(numbers(bn), numbers(en), en);
    for (const q of en.match(/"[^"]+"/g) || []) assert.ok(bn.includes(q) || meanings.includes(q), `${q} in: ${en}`);
  }
  Menus.add(hintsFile);
  for (const [en, bn] of Object.entries({ ...hintsFile.hints, ...hintsFile.points })) same(en, bn);
  same('· January', '· জানুয়ারি');
  same('Wednesday, 3 February 2027', 'বুধবার, 3 ফেব্রুয়ারি 2027');
  // What is read, heard or answered in the exams stays as it is.
  const walk = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => /^(id|title|en|trap)$/.test(k) ? [] : walk(v)) : [];
  for (const t of [test, oesd, a2test, ...Object.values(newTests)]) for (const s of walk(t.modules)) assert.equal(Menus.bangla(s), '', s);
  Object.assign(Store.settings, { help: true, helpLang: 'both' });
  assert.equal(Menus.say('Discard this exam?'), 'Discard this exam?\n\nএই পরীক্ষাটা বাতিল করবেন?');
  Store.settings.helpLang = 'bn';
  assert.equal(Menus.say('Discard this exam?'), 'এই পরীক্ষাটা বাতিল করবেন?');
  Store.settings.help = false;
  assert.equal(Menus.say('Discard this exam?'), 'Discard this exam?');
  for (const k of Object.keys(Store.settings)) delete Store.settings[k];
  Object.assign(Store.settings, before);
});

it('every word card has a Bangla meaning and example, and they follow the help language', () => {
  const { Words, Store } = window.GG, before = { ...Store.settings }, had = window.GG.data;
  const data = window.GG.data = {}, toPlain = x => JSON.parse(JSON.stringify(x));
  const files = ['a1', 'a2', 'b1', 'b2'].map(l => JSON.parse(read(`src/data/words/bn-${l}.json`)));
  const lists = ['a1', 'a2', 'b1', 'b2'].map(l => JSON.parse(read(`src/data/words/${l}.json`)).words);
  lists.forEach((words, i) => {
    assert.deepEqual(Object.keys(files[i].words).sort(), words.map(w => Words.key(w)).sort());
    assert.deepEqual(Object.keys(files[i].examples).sort(), words.map(w => Words.key(w)).sort());
    const seen = {};
    for (const w of words) {
      const bn = files[i].words[Words.key(w)];
      assert.match(bn, /[\u0980-\u09FF]/, w.w);
      assert.doesNotMatch(bn, /[\u0900-\u0963\u0966-\u097F]|undefined|^\s|\s$/, w.w);
      assert.equal(bn.split('(').length, bn.split(')').length, w.w);
      // Two cards of one level must not look the same.
      assert.equal(seen[w.p + bn], undefined, `${w.w} and ${seen[w.p + bn]}: ${bn}`);
      seen[w.p + bn] = w.w;
      const ex = files[i].examples[Words.key(w)], numbers = s => (s.match(/\d+/g) || []).sort().join();
      assert.match(ex, /[\u0980-\u09FF].*[।?!”.]$/, w.w);
      assert.doesNotMatch(ex, /[\u0900-\u0963\u0966-\u097F]|undefined|^\s/, w.w);
      // Same numbers (20 Uhr may be 8 in the evening) and same kind of sentence: a shifted line would show.
      if (!/\d Uhr/.test(w.ex)) assert.equal(numbers(ex), numbers(w.ex), w.w);
      assert.equal(ex.includes('?'), w.ex.includes('?'), w.w);
      const digits = /\(\d[\d,]*\)/.exec(w.en);
      if (digits && w.p === 'num') assert.ok(bn.includes(digits[0]), w.w);
    }
  });
  const all = lists.flat(), own = { w: 'Eigenes', a: '', p: 'adv', l: 'A1', en: 'my own word' };
  data.vokabeln = [...all, own];
  Words.addBangla(data.vokabeln, files);
  const haus = all.find(w => w.w === 'Haus'), say = v => toPlain(Words.meaning(v)), sayEx = v => toPlain(Words.example(v));
  Object.assign(Store.settings, { help: true, helpLang: 'en' });
  assert.deepEqual(say(haus), [['en', 'house']]);
  Store.settings.helpLang = 'both';
  assert.deepEqual(say(haus), [['en', 'house'], ['bn', haus.bn]]);
  assert.deepEqual(sayEx(haus), [['en', haus.exEn], ['bn', haus.exBn]]);
  Store.settings.helpLang = 'bn';
  assert.deepEqual(say(haus), [['bn', haus.bn]]);
  assert.deepEqual(sayEx(haus), [['bn', haus.exBn]]);
  assert.deepEqual(say(own), [['en', 'my own word']]);
  assert.equal(Words.search(all, 'বাড়ি')[0].word.w, 'Haus');
  assert.equal(Words.search(all, 'Häuser')[0].word.w, 'Haus');
  // A second word that means the same in Bangla is no mistake either.
  const by = w => all.find(x => x.w === w);
  assert.equal(Words.twin('der Lift', by('Aufzug'), all).w, 'Lift');
  // The verbs of the Verben drill take their Bangla from the lists.
  vm.runInContext('var GG = window.GG;' + read('data/verben.js'), sandbox);
  for (const v of data.verben) assert.equal(say(v)[0][0], 'bn', v.inf);
  assert.match(say(data.verben.find(v => v.inf === 'sich verlassen'))[0][1], /ভরসা/);
  Store.settings.help = false;
  assert.deepEqual(say(haus), [['en', 'house']]);
  assert.deepEqual(sayEx(haus), [['en', haus.exEn]]);
  window.GG.data = had;
  for (const w of all) { delete w.bn; delete w.exBn; }
  for (const k of Object.keys(Store.settings)) delete Store.settings[k];
  Object.assign(Store.settings, before);
});

// ---- the word lists ----
const a1 = JSON.parse(read('src/data/words/a1.json'));
const a2 = JSON.parse(read('src/data/words/a2.json'));
const b1 = JSON.parse(read('src/data/words/b1.json'));
const b2 = JSON.parse(read('src/data/words/b2.json'));
const every = [...a1.words, ...a2.words, ...b1.words, ...b2.words];
// B2 words of earlier versions: their progress keys must stay.
const OLD_B2 = [
  'Auseinandersetzung', 'Wahrnehmung', 'Zusammenhalt', 'Nachhaltigkeit', 'Erkenntnis', 'Vermutung', 'Widerspruch',
  'Einschränkung', 'Ausmaß', 'Aufwand', 'Ertrag', 'Belastung', 'Zunahme', 'Rückgang', 'Maßnahme', 'Ansatz', 'Vielfalt',
  'Verzicht', 'Vorurteil', 'Anforderung', 'Zuständigkeit', 'Verlauf', 'Bereitschaft', 'voraussetzen', 'einräumen',
  'bezweifeln', 'nachvollziehen', 'beitragen', 'scheitern', 'bewältigen', 'veranlassen', 'gewährleisten', 'in Kauf nehmen',
  'sich durchsetzen', 'nachvollziehbar', 'maßgeblich', 'erheblich', 'geringfügig', 'unzureichend', 'umstritten', 'voreilig',
  'aufwendig', 'vorausgesetzt', 'hingegen', 'ohnehin', 'keineswegs'
];
const key = v => v.id ?? v.w;
const list = (words, bad) => assert.deepEqual(words.filter(bad).map(key), []);
const filled = v => typeof v === 'string' && v.trim() !== '';

for (const { level, words } of [a1, a2, b1, b2]) {
  const ofPos = pos => words.filter(v => v.pos === pos);

  it(`${level} words: every entry has a meaning, an example, a known topic and type`, () => {
    const topics = new Set(a1.topics.map(t => t.id));
    list(words, v => !filled(v.w) || !filled(v.en) || !filled(v.ex) || !filled(v.exEn) || v.l !== level);
    list(words, v => !topics.has(v.t) || !['noun', 'verb', 'adjective', 'other'].includes(v.pos));
    list(words, v => window.GG.Words.kind(v) !== v.pos);
    // The B2 list has no words for food, for example.
    if (level !== 'B2') for (const t of topics) assert.ok(words.some(v => v.t === t), `empty topic ${t}`);
  });

  it(`${level} nouns: article, plural (or a reason for none), genitive, rule and trick`, () => {
    list(ofPos('noun'), v => !['der', 'die', 'das'].includes(v.a) && !v.noart);
    list(ofPos('noun'), v => !filled(v.pl) && !['sg', 'pl'].includes(v.num));
    list(ofPos('noun'), v => v.num !== 'pl' && !filled(v.gen));
    list(ofPos('noun'), v => !filled(v.rule) || !filled(v.trick));
    list(ofPos('noun'), v => v.w[0] !== v.w[0].toUpperCase());
  });

  it(`${level} nouns: the ending rules agree with the articles`, () => {
    const must = [[/(ung|heit|keit|schaft|ion|tät)$/, 'die'], [/chen$/, 'das']];
    for (const [ending, article] of must) list(ofPos('noun'), v => v.num !== 'pl' && ending.test(v.w) && v.a !== article && !['Kuchen', 'Knochen', 'Stadion'].includes(v.w));
    // "Compound nouns take the article of the last part: der Plan."
    list(ofPos('noun'), v => { const m = /last part: (der|die|das) /.exec(v.rule); return m && m[1] !== v.a; });
  });

  it(`${level} verbs: all three forms, matching helper verb, and a type`, () => {
    list(ofPos('verb'), v => !v.forms || !['er', 'praet', 'perf'].every(k => filled(v.forms[k])));
    list(ofPos('verb'), v => !v.forms.perf.startsWith(v.aux === 'sein' ? 'ist ' : 'hat '));
    list(ofPos('verb'), v => !['regular', 'irregular', 'mixed', 'modal'].includes(v.kind));
    list(ofPos('verb'), v => !!v.refl !== v.w.startsWith('sich '));
  });
}

it('the verbs of all levels agree with the conjugation tables', () => {
  vm.runInContext('window.GG.data = {}; var GG = window.GG;' + read('data/verben.js'), sandbox);
  for (const t of window.GG.data.verben) {
    const v = every.find(x => x.pos === 'verb' && x.w === t.inf);
    if (!v) continue;
    assert.equal(v.forms.perf.replace(' sich ', ' '), `${t.aux === 'sein' ? 'ist' : 'hat'} ${t.pp}`, v.w);
    assert.equal(v.forms.er, t.pres[2], v.w);
    if (t.prat) assert.equal(v.forms.praet, t.prat[2], v.w);
  }
});

it('the verb drill asks only forms that exist and are used', () => {
  vm.runInContext('window.GG.data = {}; var GG = window.GG;' + read('data/verben.js'), sandbox);
  const verbs = [...window.GG.data.verben], find = inf => verbs.find(v => v.inf === inf);
  assert.equal(new Set(verbs.map(v => v.inf)).size, verbs.length, 'no verb twice');
  assert.equal(verbs.filter(v => v.l === 'B1').length, 55);
  const asks = inf => [...window.GG.verbQuestions(find(inf))].map(q => `${q.tense} ${q.p} ${q.answer}`);
  assert.ok(asks('sich durchsetzen').includes('Perfekt 0 habe mich durchgesetzt'));
  assert.ok(asks('sich durchsetzen').includes('Perfekt 4 habt euch durchgesetzt'));
  for (const inf of ['passieren', 'stattfinden']) assert.ok(asks(inf).every(a => / [25] /.test(a)), inf);
  assert.deepEqual(asks('genießen').filter(a => a.startsWith('Präteritum')).map(a => a.split(' ')[1]), ['0', '2', '3', '5']);
  assert.equal(asks('sein').filter(a => a.startsWith('Präteritum')).length, 6);
  for (const v of verbs) for (const q of window.GG.verbQuestions(v)) assert.ok(q.answer && !/undefined/.test(q.answer), v.inf);
});

it('every A1 and A2 writing task has English help and enough choice', () => {
  vm.runInContext(read('data/pruefung.js'), sandbox);
  const tasks = [...window.GG.data.pruefung].filter(t => t.skill === 'Schreiben');
  assert.equal(new Set(tasks.map(t => t.task)).size, tasks.length);
  assert.equal(tasks.filter(t => t.l === 'A1').length, 12);
  for (const t of tasks.filter(t => /A[12]/.test(t.l))) for (const s of [t.teil, t.task, ...t.bullets]) assert.ok(window.GG.help.translate(s), s);
});

it('words of all levels: no duplicate keys, meanings or examples, also across the lists', () => {
  const none = (name, of) => {
    const seen = new Set();
    list(every, v => seen.size === seen.add(of(v)).size);
  };
  none('key', key);
  none('meaning', v => v.en.toLowerCase());
  none('example', v => v.ex);
});

it('the word lists replace the same word at other levels and keep progress keys', () => {
  vm.runInContext(read('data/vokabeln.js'), sandbox);
  const rest = [{ w: 'Neuwort', a: 'das', p: 'n', l: 'B2' }];
  const all = window.GG.Words.merge([...rest, { ...a1.words[0], l: 'B2' }], every);
  assert.equal(all.length, rest.length + every.length, 'a word is at two levels');
  list([...rest], v => every.some(x => key(x) === key(v)));
  // Keys saved by earlier versions.
  for (const w of ['Haus', 'sein', 'aufstehen', 'gern', 'E-Mail', 'sich freuen', 'Problem']) assert.ok(a1.words.some(v => key(v) === w), w);
  for (const w of ['Ausbildung', 'Besprechung', 'Umwelt', 'Erlebnis', 'vorschlagen', 'sich interessieren', 'sich erinnern', 'sich bewerben',
    'entscheiden', 'funktionieren', 'gemütlich', 'ähnlich', 'trotzdem', 'ungefähr', 'sich beschweren', 'kostenlos']) assert.ok(a2.words.some(v => key(v) === w), w);
  for (const w of ['Voraussetzung', 'Verantwortung', 'Ausbildungsstelle', 'Arbeitgeber', 'Vertrauen', 'sich gewöhnen', 'sich verhalten', 'berücksichtigen',
    'zusammenfassen', 'zuverlässig', 'umweltfreundlich', 'allerdings', 'jedenfalls', 'Auswahl', 'Gewohnheit', 'hinweisen']) assert.ok(b1.words.some(v => key(v) === w), w);
  for (const w of OLD_B2) assert.ok(b2.words.some(v => key(v) === w), w);
});

it('vocabulary stays at the chosen level, even when a list did not load', () => {
  const setLevels = levels => { window.GG.Store.settings.levels = levels; };
  const before = window.GG.Store.settings.levels, rest = window.GG.data.vokabeln;
  window.GG.data.vokabeln = window.GG.Words.merge(rest, every);
  setLevels(['A1']);
  assert.equal(window.GG.levelWords().length, a1.words.length);
  setLevels(['B1']);
  assert.equal(window.GG.levelWords().length, b1.words.length);
  setLevels(['B2']);
  assert.equal(window.GG.levelWords().length, b2.words.length);
  setLevels(['A1', 'A2', 'B1', 'B2']);
  assert.equal(window.GG.levelWords().length, every.length);
  window.GG.data.vokabeln = rest;
  setLevels(['A1']);
  assert.equal(window.GG.levelWords().length, 0, 'no words of another level');
  setLevels(before);
});

it('topic and type filters', () => {
  const { pick } = window.GG.Words;
  assert.equal(pick(a1.words, '', '').length, a1.words.length);
  assert.ok(pick(a1.words, 'food', '').every(v => v.t === 'food'));
  assert.ok(pick(a1.words, 'food', 'verb').some(v => v.w === 'essen'));
});

it('the umlaut shortcut: Alt with A, O, U, S, and nothing else', () => {
  const press = o => window.GG.Umlaut.forKey({ altKey: true, ctrlKey: false, metaKey: false, shiftKey: false, ...o });
  assert.equal(press({ key: 'a', code: 'KeyA' }), 'ä');
  assert.equal(press({ key: 'U', code: 'KeyU', shiftKey: true }), 'Ü');
  assert.equal(press({ key: 'S', code: 'KeyS', shiftKey: true }), 'ß');
  assert.equal(press({ key: 'å', code: 'KeyA' }), 'ä', 'Mac');
  assert.equal(press({ key: 'x', code: 'KeyX' }), null);
  assert.equal(press({ key: 'a', code: 'KeyA', altKey: false }), null);
  assert.equal(press({ key: 'a', code: 'KeyA', ctrlKey: true }), null, 'AltGr');
});

it('every noun gets a reason for its article, also without its own note', () => {
  const { why } = window.GG.WordCard;
  assert.match(why({ w: 'Erfahrung', a: 'die' }).rule, /-ung are always die/);
  assert.match(why({ w: 'Grund', a: 'der' }).rule, /No strict ending rule/);
  assert.equal(why(a1.words.find(v => v.w === 'Wohnung')).trick.length > 0, true);
});

// ---- ÖSD A1 ----
const rate = (key, rubric, pick) => Object.fromEntries(specs.rubrics[rubric].criteria.map(c => [`${key}:${c.id}`, pick(c)]));
const best = c => c.steps[0];
const oesdAnswers = (text, wrong = []) => {
  const a = { s2: { value: text } };
  for (const m of ['lesen', 'hoeren', 'schreiben']) for (const p of oesd.modules[m].parts) for (const it of p.items ?? []) {
    a[it.id] = { value: wrong.includes(p.id) ? 'zzz' : [].concat(it.answer)[0] };
  }
  return a;
};
const wordsOf = n => Array(n).fill('Wort').join(' ');
const oesdScores = (answers, self) => Object.fromEntries(oesdSpec.order.map(m => [m, G.module(oesdSpec, oesd, m, answers, self, specs.rubrics)]));
const allBest = { ...rate('s2', 'oesd-a1-writing', best), ...rate('sprechen', 'oesd-a1-speaking', best) };

it('ÖSD A1 is offered as a full mock, in its own order, with 10 minutes to prepare speaking', () => {
  assert.deepEqual([...S.blockers(oesdSpec, oesd)], []);
  const s = S.create(oesd, { mode: 'mock', timed: true, spec: oesdSpec });
  assert.deepEqual([...s.modules], ['lesen', 'hoeren', 'schreiben', 'sprechen']);
  const o = { spec: oesdSpec, rubrics: specs.rubrics, test: oesd };
  s.index = 3;
  S.start(s, o, 0);
  assert.equal(s.phase, 'prep');
  assert.equal(s.prepEndAt, 10 * MIN);
  S.tick(s, o, 10 * MIN);
  assert.equal(s.phase, 'run');
  assert.equal(s.endAt, 20 * MIN);
});

it('a perfect ÖSD A1 paper scores 30, 30, 15 and 25', () => {
  const scores = oesdScores(oesdAnswers(wordsOf(30)), allBest);
  assert.deepEqual(oesdSpec.order.map(m => scores[m].points), [30, 30, 15, 25]);
  const list = G.verdicts(oesdSpec, scores);
  assert.deepEqual([...list].map(v => [v.status, v.points]), [['pass', 75], ['pass', 25]]);
  const total = G.overall(oesdSpec, list);
  assert.equal(total.points, 100);
  assert.equal(total.grade.label, 'Sehr gut bestanden');
});

it('ÖSD A1 floors: under 6 in Lesen fails the written exam, and written points never save the oral', () => {
  const low = oesdScores(oesdAnswers(wordsOf(30), ['l1', 'l2', 'l3']), allBest);
  assert.equal(low.lesen.points, 0);
  const [written, oral] = G.verdicts(oesdSpec, low);
  assert.equal(written.points, 45, 'enough points in total');
  assert.equal(written.status, 'fail');
  assert.equal(written.floorFailed, true);
  assert.equal(oral.status, 'pass');
  assert.equal(G.overall(oesdSpec, [written, oral]).pass, false);

  const weakOral = { ...allBest, ...rate('sprechen', 'oesd-a1-speaking', c => (c.id === 'vocabulary' ? 1 : 2)) };
  const v = G.verdicts(oesdSpec, oesdScores(oesdAnswers(wordsOf(30)), weakOral));
  assert.deepEqual([...v].map(x => [x.points, x.status]), [[75, 'pass'], [11, 'fail']]);
});

it('ÖSD A1 writing: short texts lose points, very short or off-topic ones score 0', () => {
  const task = (n, self) => G.module(oesdSpec, oesd, 'schreiben', oesdAnswers(wordsOf(n)), self, specs.rubrics);
  assert.deepEqual([25, 24, 20, 19, 15, 14].map(n => task(n, allBest).parts[1].points), [10, 9, 9, 8, 8, 0]);
  assert.equal(task(30, { ...allBest, 's2:task': 'fail' }).parts[1].points, 0);
  assert.equal(task(30, { ...allBest, 's2:task': -2 }).parts[1].points, 8);
  assert.equal(task(20, rate('s2', 'oesd-a1-writing', c => c.steps.at(-1))).parts[1].points, 0, 'never below zero');
  assert.equal(task(30, {}), null, 'unrated stays open');
  assert.equal(task(10, {}).points, 5, 'too short needs no rating');
});

it('one missing speaking criterion keeps the oral exam open', () => {
  const self = { ...allBest };
  delete self['sprechen:accuracy'];
  assert.equal(oesdScores(oesdAnswers(wordsOf(30)), self).sprechen, null);
});

it('ÖSD grade bands start at the official points', () => {
  const [w, o] = oesdSpec.groups;
  const name = (g, n) => G.band(g, n)?.label ?? null;
  assert.deepEqual([75, 66, 65, 56, 55, 38, 37].map(n => name(w.grades, n)), ['Sehr gut bestanden', 'Sehr gut bestanden', 'Gut bestanden', 'Gut bestanden', 'Bestanden', 'Bestanden', null]);
  assert.deepEqual([22, 21, 19, 18, 12, 11].map(n => name(o.grades, n)), ['Sehr gut bestanden', 'Gut bestanden', 'Gut bestanden', 'Bestanden', 'Bestanden', null]);
  assert.equal(Pr.grade(50, oesdSpec.overall).pass, true);
  assert.equal(Pr.grade(49, oesdSpec.overall).pass, false);
});

it('numbers count by their digits, however they are grouped', () => {
  const phone = oesd.modules.hoeren.parts[1].items[4], time = oesd.modules.hoeren.parts[1].items[2], born = oesd.modules.schreiben.parts[0].items[1];
  for (const v of ['4081537', '408 1537', '408/15-37']) assert.equal(G.correct(phone, v), true, v);
  assert.equal(G.correct(phone, '4081573'), false);
  for (const v of ['15.30', '15:30 Uhr', 'halb vier']) assert.equal(G.correct(time, v), true, v);
  assert.equal(G.correct(time, '16:30'), false);
  for (const v of ['04/02/1995', '4.2.1995', '4. Februar 1995']) assert.equal(G.correct(born, v), true, v);
  assert.equal(G.correct(born, '2.4.1995'), false);
});

it('ÖSD regional words are explained in reading and in listening', () => {
  const notes = m => oesd.modules[m].parts.flatMap(p => p.items.flatMap(i => i.regional ?? []));
  for (const m of ['lesen', 'hoeren']) assert.deepEqual([...new Set(notes(m).map(r => r.region))].sort(), ['AT', 'CH']);
  assert.ok(notes('lesen').concat(notes('hoeren')).every(r => r.en));
});

it('the speaking sheet is graded in one request, with what was said in each task', () => {
  const body = AI.request({ type: 'sprechen', test: oesd, parts: oesd.modules.sprechen.parts, texts: ['Ich heiße Ana.', '', 'Gern.'] });
  assert.equal(body.part, '');
  assert.ok(/Task 3:/.test(body.prompt));
  assert.equal(body.userText, 'Task 1:\nIch heiße Ana.\n\nTask 2:\n(nothing said)\n\nTask 3:\nGern.');
});

it('a finished ÖSD mock gives a diagnosis without broken numbers', () => {
  const s = S.create(oesd, { mode: 'mock', timed: true, spec: oesdSpec });
  const o = { spec: oesdSpec, rubrics: specs.rubrics, test: oesd };
  s.answers = oesdAnswers(wordsOf(30));
  s.self = { ...allBest, 's2:task': -1, 'sprechen:task2': 1 };
  s.results = Object.fromEntries(oesdSpec.order.map(m => [m, { seconds: 60, parts: oesd.modules[m].parts.map(p => ({ id: p.id, seconds: 20, budget: 60, total: 1, answered: 1, flag: 'ok' })) }]));
  const p = window.GG.Diagnosis.profile(s, oesdSpec, oesd, oesdScores(s.answers, s.self), specs.rubrics, 0);
  assert.deepEqual([...p.weakCriteria].map(c => [c.module, c.part, c.points, c.max]), [['sprechen', null, 1, 4], ['schreiben', 2, 1, 2]]);
  window.GG.Diagnosis.rulePlan(p, { now: 0, mistakes: 0 });
});

// ---- Goethe A2 ----
const a2answers = (n1 = 25, n2 = 35) => {
  const a = { s1: { value: wordsOf(n1) }, s2: { value: wordsOf(n2) } };
  for (const m of ['lesen', 'hoeren']) for (const p of a2test.modules[m].parts) for (const x of p.items) a[x.id] = { value: x.answer };
  return a;
};
const a2best = { ...rate('s1', 'goethe-a2-writing', best), ...rate('s2', 'goethe-a2-writing', best),
  ...rate('p1', 'goethe-a2-speaking-1', best), ...rate('p2', 'goethe-a2-speaking-23', best), ...rate('p3', 'goethe-a2-speaking-23', best),
  ...rate('sprechen', 'goethe-a2-pronunciation', best) };
const a2score = (m, answers, self) => G.module(a2spec, a2test, m, answers, self, specs.rubrics);

it('a perfect Goethe A2 paper scores 25 in every module and passes both exams', () => {
  assert.deepEqual([...S.blockers(a2spec, a2test)], []);
  const scores = Object.fromEntries(S.ORDER.map(m => [m, a2score(m, a2answers(), a2best)]));
  assert.deepEqual([...S.ORDER].map(m => scores[m].points), [25, 25, 25, 25]);
  assert.deepEqual([...G.verdicts(a2spec, scores)].map(v => [v.status, v.points]), [['pass', 75], ['pass', 25]]);
  const s = S.create(a2test, { mode: 'mock', timed: true, spec: a2spec });
  s.answers = a2answers(); s.self = { ...a2best, 'p3:task': 1 };
  s.results = Object.fromEntries(S.ORDER.map(m => [m, { seconds: 60, parts: a2test.modules[m].parts.map(p => ({ id: p.id, seconds: 20, budget: 60, total: 1, answered: 1, flag: 'ok' })) }]));
  const p = window.GG.Diagnosis.profile(s, a2spec, a2test, scores, specs.rubrics, 0);
  assert.deepEqual([...p.weakCriteria].map(c => [c.module, c.part, c.points, c.max]), [['sprechen', 3, 1, 4]]);
  window.GG.Diagnosis.rulePlan(p, { now: 0, mistakes: 0 });
});

it('Goethe A2 rounds writing, speaking and the total as the rules say', () => {
  const at = (m, self, wrong = 0) => {
    const a = a2answers();
    for (const k of Object.keys(a).filter(k => (m === 'lesen' ? /^l/ : /^h/).test(k)).slice(0, wrong)) delete a[k];
    return a2score(m, a, { ...a2best, ...self });
  };
  // 14.5 of 25 in speaking is 15, a pass; 14 is not.
  const half = { 'p1:task': 1.5, 'p1:language': 1, 'p2:task': 2, 'p2:language': 2, 'p3:task': 2, 'p3:language': 2 };
  const oral = pron => at('sprechen', { ...half, 'sprechen:pronunciation': pron });
  assert.equal(oral(3.5).points, 14);
  assert.equal(at('sprechen', { ...half, 'p1:language': 1.5, 'sprechen:pronunciation': 3.5 }).points, 15, '14.5 goes up');
  assert.equal(G.verdicts(a2spec, { sprechen: at('sprechen', { ...half, 'p1:language': 1.5, 'sprechen:pronunciation': 3.5 }) })[1].status, 'pass');
  assert.equal(G.verdicts(a2spec, { sprechen: oral(3.5) })[1].status, 'fail');
  // Writing: 3.5 + 5 + 5 + 5 = 18.5, rounded to 19 before the factor.
  assert.equal(at('schreiben', { 's1:task': 3.5 }).points, 23.75);
  // The written part itself is not rounded: 44.75 of 75 fails, whatever the total is.
  const two = (written, spoken) => [{ points: written, open: [], status: written >= 45 ? 'pass' : 'fail' }, { points: spoken, open: [], status: 'pass' }];
  assert.equal(G.overall(a2spec, two(44.75, 25)).pass, false);
  assert.deepEqual([[45, 15], [68.75, 21], [68.25, 21], [54.5, 15]].map(x => { const o = G.overall(a2spec, two(...x)); return [o.points, o.grade.label]; }),
    [[60, 'Ausreichend'], [90, 'Sehr gut'], [89, 'Gut'], [70, 'Befriedigend']]);
});

it('Goethe A2 writing: under half the words, or 0 for the task, scores 0', () => {
  const points = (n1, n2, self = a2best) => a2score('schreiben', a2answers(n1, n2), self)?.parts.map(p => p.points);
  assert.deepEqual([...points(10, 15)], [10, 10]);
  assert.deepEqual([...points(9, 14)], [0, 0]);
  assert.deepEqual([...points(25, 35, { ...a2best, 's1:task': 0 })], [0, 10], 'language does not save it');
  assert.deepEqual([...points(25, 35, { ...a2best, 's1:language': 0 })], [5, 10]);
  assert.equal(points(25, 35, { ...a2best, 's2:task': undefined }), undefined, 'unrated stays open');
  assert.equal(G.length(specs.rubrics['goethe-a2-writing'], wordsOf(9), 20).min, 10);
});

it('Goethe A2 without a pronunciation mark keeps the oral exam open', () => {
  const self = { ...a2best };
  delete self['sprechen:pronunciation'];
  assert.equal(a2score('sprechen', {}, self), null);
});

it('Goethe A2 pictures have a description, answers are spread, and the planning talk has a partner', () => {
  const { hoeren, lesen, sprechen } = a2test.modules;
  for (const o of [...hoeren.parts[1].options, ...hoeren.parts[2].items.flatMap(i => i.options)]) assert.ok(o.icon && filled(o.alt));
  assert.equal(lesen.parts[3].items.filter(i => i.answer === 'none').length, 1);
  for (const p of [...lesen.parts, ...hoeren.parts].filter(p => p.type === 'multiple_choice')) assert.equal(new Set(p.items.map(i => i.answer)).size, 3, p.id);
  assert.match(AI.taskText(newTests['goethe-b2-01'].modules.sprechen.parts[0]), /Eine neue Sprache lernen \[asked afterwards: Vielen Dank/);
  const planning = AI.taskText(sprechen.parts[2]);
  assert.ok(planning.includes('Ihr Kalender') && planning.includes('Und wo treffen wir uns?'));
  for (const p of [...a2test.modules.schreiben.parts, ...sprechen.parts]) for (const text of [p.prompt, ...p.points]) assert.ok(window.GG.help.translate(text), text);
  assert.match(window.GG.help.translate('Textlänge: 8 Wörter. Unter 10 Wörtern gibt es 0 Punkte.'), /Under 10 words/);
});

// ---- grammar and phrases ----
it('the grammar of all levels and the phrases are complete, and tasks only name existing groups', () => {
  const g = window.GG.guide, ids = [...g.phrases].map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const seen = new Set();
  for (const level of ['A1', 'A2', 'B1', 'B2']) for (const group of g.grammar[level]) for (const t of group.topics) {
    assert.ok(filled(group.icon) && filled(group.title), level);
    for (const [de] of t[2]) { assert.ok(!seen.has(de), 'twice: ' + de); seen.add(de); }
    assert.ok(filled(t[0]) && filled(t[1]) && t[2].length, t[0]);
    assert.ok([...t[2]].every(e => e.length === 2 && filled(e[0]) && filled(e[1])), t[0]);
    if (t[3]) assert.equal(new Set([...t[3]].map(r => r.length)).size, 1, 'uneven table: ' + t[0]);
  }
  for (const p of g.phrases) {
    assert.ok([...p.lines].every(l => l.length === 2 && filled(l[0]) && filled(l[1])), p.id);
    assert.ok(p.skills.length && [...p.skills].every(s => ['sprechen', 'schreiben'].includes(s)), p.id);
  }
  vm.runInContext(read('data/pruefung.js'), sandbox);
  const drills = [...window.GG.data.pruefung].filter(t => t.l === 'A1');
  assert.ok(drills.every(t => t.sit?.length));
  const used = drills.flatMap(t => [...t.sit]);
  for (const t of [test, oesd, a2test]) for (const m of ['schreiben', 'sprechen']) for (const p of t.modules[m].parts) {
    if (p.type !== 'form') assert.ok(p.situations?.length, `${t.id} ${p.id}`);
    used.push(...(p.situations ?? []));
  }
  assert.deepEqual(used.filter(id => !ids.includes(id)), []);
});

it('phrases are read aloud without gaps', () => {
  const say = window.GG.Phrases.spoken;
  assert.equal(say('Ich komme aus … und wohne in …'), 'Ich komme aus und wohne in');
  assert.equal(say('Kein Problem! / Macht nichts!'), 'Kein Problem! Macht nichts!');
});

// ---- voices ----
const withVoices = (list, fn) => {
  const V = window.GG.Speech, before = window.GG.Store.settings.voice;
  window.speechSynthesis = { getVoices: () => list.map(([name, lang, localService = true]) => ({ name, lang, localService, voiceURI: name })) };
  try { fn(V, window.GG.Audio); } finally { delete window.speechSynthesis; window.GG.Store.settings.voice = before; }
};
it('German voices: natural ones first, German and Austrian before Swiss, no other languages', () => {
  withVoices([['Microsoft Hedda - German (Germany)', 'de-DE'], ['Microsoft Leni Online (Natural) - German (Switzerland)', 'de-CH', false],
    ['Microsoft Aria', 'en-US'], ['Microsoft Ingrid Online (Natural) - German (Austria)', 'de-AT', false], ['Microsoft Conrad Online (Natural) - German (Germany)', 'de-DE', false]], V => {
    assert.deepEqual([...V.german()].map(v => v.name), ['Conrad', 'Ingrid', 'Leni', 'Hedda']);
    assert.deepEqual([...V.german()].map(v => v.region), ['Deutschland', 'Österreich', 'Schweiz', 'Deutschland']);
    assert.equal(V.pickVoice().name.includes('Conrad'), true);
    window.GG.Store.settings.voice = 'Microsoft Hedda - German (Germany)';
    assert.equal(V.pickVoice().name.includes('Hedda'), true);
    window.GG.Store.settings.voice = 'gone';
    assert.equal(V.pickVoice().name.includes('Conrad'), true, 'a missing choice falls back');
  });
  withVoices([], V => assert.equal(V.pickVoice(), null));
});
it('dialogues use the chosen voice for its own part and a second voice for the other', () => {
  withVoices([['Katja', 'de-DE'], ['Conrad', 'de-DE'], ['Ingrid', 'de-AT']], (V, A) => {
    window.GG.Store.settings.voice = 'Ingrid';
    const pick = k => A.pickVoice(k, V.german(), V.chosen()).voice.name;
    assert.deepEqual([pick('f'), pick('m')], ['Ingrid', 'Conrad']);
  });
  withVoices([['Google Deutsch', 'de-DE', false]], (V, A) => {
    const a = A.pickVoice('f', V.german(), null), b = A.pickVoice('m', V.german(), null);
    assert.ok(a.voice === b.voice || a.voice.name === b.voice.name);
    assert.notEqual(a.pitch, b.pitch);
  });
  assert.equal(window.GG.Audio.pickVoice('f', [], null).voice, null);
});

// ---- the word list ----
it('the word list finds a word by English, German, plural and other forms', () => {
  const find = q => window.GG.Words.search(a1.words, q);
  const first = (q, w) => assert.equal(find(q)[0]?.word.w, w, q);
  first('house', 'Haus'); first('Haus', 'Haus'); first('das haus', 'Haus'); first('Häuser', 'Haus'); first('haeuser', 'Haus');
  first('doctor', 'Arzt'); first('Ärztin', 'Arzt'); first('fährt', 'fahren'); first('größer', 'groß');
  assert.ok(find('gefahren').some(x => x.word.w === 'fahren' && /gefahren/.test(x.note)));
  assert.ok(find('hauser').some(x => x.word.w === 'Haus'), 'without umlauts');
  assert.equal(find('').length, a1.words.length);
  assert.equal(find('qqqq').length, 0);
});
it('a second word with the same meaning is recognised, other words are not', () => {
  const { twin, full } = window.GG.Words, v = a1.words.find(w => full(w) === 'der Ehemann');
  assert.equal(twin('der Mann', v, a1.words)?.w, 'Mann');
  assert.equal(twin('Der  mann', v, a1.words)?.w, 'Mann', 'spelled loosely');
  assert.equal(twin('der Ehemann', v, a1.words), null, 'the word itself is no twin');
  assert.equal(twin('die Frau', v, a1.words), null);
  assert.equal(twin('helfen', a1.words.find(w => full(w) === 'die Hilfe'), a1.words), null, 'a verb is not a second noun');
});

it('deleting progress also removes texts, mock results and mistakes, but no settings', () => {
  const B = window.GG.Backup, kept = Object.fromEntries(B.KEYS.map(k => [k, '{}']));
  B.forget({ removeItem: k => { delete kept[k]; } });
  for (const k of ['gg.drafts', 'gg.exam.lastmock.v1', 'gg.exam.mistakes.v1', 'gg.exam.history.v1', 'gg.exam.diagnosis.v1', 'gg.exam.plan.v1', 'gg.exam.goal.v1', 'gg.exam.session.v1'])
    assert.equal(k in kept, false, k);
  for (const k of ['gg.settings.v1', 'gg.theme.v1', 'gg.exam.config.v1']) assert.equal(k in kept, true, k);
});

it('a verdict knows how much the unmarked modules can still bring', () => {
  const none = Object.fromEntries(['hoeren', 'lesen', 'schreiben'].map(m => [m, { points: 0, floorMet: true }]));
  const [v] = G.verdicts(ctx.spec, none);
  assert.equal(v.needed, 60);
  assert.ok(v.left > 24 && v.left <= 25, 'only Sprechen is open');
});

// ---- exam date and study plan ----
const SP = window.GG.StudyPlan, plain = x => JSON.parse(JSON.stringify(x));
const planFor = (left, extra = {}, from = '2027-01-01') => {
  const day = n => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);
  const start = extra.passed ?? 0;
  return plain(SP.build({
    goal: { date: day(start + left), body: 'goethe', level: 'A1', from }, today: day(start),
    words: { total: 800, unseen: 600, open: 700, due: 12, weak: 9 }, weakest: null, mistakes: 0, mock: 80,
    modules: { lesen: 25, hoeren: 20, schreiben: 20, sprechen: 15 }, grammar: ['Word order', 'Cases'], ...extra
  }));
};

it('the countdown: no date, days ahead, exam day, and past', () => {
  const g = { date: '2027-03-29', body: 'goethe', level: 'A1', from: '2027-01-01' };
  assert.equal(SP.countdown(null, '2027-01-01').big, 'Set exam date');
  const c = SP.countdown(g, '2027-02-15');
  assert.equal(c.big + ' ' + c.text, '42 days until Goethe A1');
  assert.equal(SP.countdown(g, '2027-03-28').text, 'day until Goethe A1', 'also over the change to summer time');
  assert.equal(SP.countdown(g, '2027-03-29').big, 'Exam day!');
  assert.equal(SP.countdown({ ...g, body: 'oesd' }, '2027-03-30').state, 'past');
});

it('a damaged or impossible exam date is ignored, and a saved plan keeps its start', () => {
  const g = { date: '2027-03-29', body: 'goethe', level: 'A1', from: '2027-01-01' };
  for (const bad of [null, {}, 'x', { ...g, date: '2027-02-30' }, { ...g, level: 'C3' }, { ...g, body: 'constructor' }, { ...g, date: 5 }]) assert.equal(SP.clean(bad), null);
  assert.deepEqual(plain(SP.clean(g)), g);
  assert.equal(SP.clean({ ...g, from: 'x' }).from, g.date);
  assert.ok(SP.problem('', '2027-01-01') && SP.problem('2026-12-31', '2027-01-01') && SP.problem('2030-01-01', '2027-01-01'));
  assert.equal(SP.problem('2027-01-01', '2027-01-01'), '');
  assert.equal(SP.goal(g, { ...g, body: 'oesd' }, '2027-02-01').from, '2027-01-01');
  assert.equal(SP.goal(g, { ...g, date: '2027-04-01' }, '2027-02-01').from, '2027-02-01');
});

it('phases fill exactly the days there are, and the last 13 days are for mocks', () => {
  for (let n = 1; n <= 730; n++) {
    const p = plain(SP.phases(n));
    assert.equal(p.reduce((a, x) => a + x.days, 0), n);
    assert.ok(p.every(x => x.days > 0) && p.at(-1).id === 'mocks');
    if (n >= 14) assert.ok(p.at(-1).days >= 13, String(n));
  }
  assert.deepEqual(plain(SP.phases(60)).map(p => p.id), ['foundation', 'drills', 'mocks']);
  assert.equal(SP.phases(0).length, 0);
});

it('the plan moves through its phases as days pass', () => {
  const at = passed => planFor(60 - passed, { passed }).phases.find(p => p.current).id;
  assert.deepEqual([0, 27, 40, 46, 47, 59].map(at), ['foundation', 'foundation', 'drills', 'drills', 'mocks', 'mocks']);
  assert.deepEqual([90, 46, 45, 14, 13, 2, 1, 0].map(n => planFor(n).mode), ['steady', 'steady', 'balanced', 'balanced', 'intensive', 'intensive', 'light', 'today']);
  assert.equal(planFor(-1), null);
});

it('every day has two to four different tasks that the app can open', () => {
  const ids = ['vokabeln', 'grammar', 'artikel', 'verben', 'kasus', 'lesen', 'hoeren', 'schreiben', 'sprechen', 'mock', 'module', 'retry', 'day', 'phrases'];
  const none = { mock: 0, modules: null };
  for (const extra of [{}, { weakest: 'schreiben' }, { weakest: 'lesen', mistakes: 4 }, { weakest: 'hoeren', ...none }, none, { words: { total: 0, unseen: 0, open: 0, due: 0, weak: 0 } }]) {
    for (let left = 0; left <= 120; left++) {
      const p = planFor(left, extra), names = p.focus.map(t => t.id + (t.module ?? ''));
      assert.ok(names.length >= 2 && names.length <= 4, left + ' ' + names);
      assert.equal(new Set(names).size, names.length, left + ' ' + names);
      assert.ok(p.focus.every(t => ids.includes(t.id) && t.title && t.sub && t.minutes > 0), left + ' ' + JSON.stringify(p.focus));
      if (extra.mock === 0) assert.ok(!names.some(n => /^mo/.test(n)), 'no mock where there is none');
    }
  }
});

it('intensive days bring timed practice and weak words, balanced weeks one mock, a steady start none', () => {
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  for (const n of range(2, 13)) {
    const f = planFor(n).focus;
    assert.ok(f.some(t => t.id === 'mock' || t.id === 'module'), 'timed ' + n);
    assert.ok(f.some(t => t.weak), 'weak words ' + n);
  }
  const mocks = days => days.filter(n => planFor(n, { passed: 45 - n }).focus.some(t => t.id === 'mock')).length;
  assert.equal(mocks(range(30, 36)), 1);
  assert.equal(mocks(range(16, 22)), 1);
  assert.ok(!planFor(42).focus.some(t => t.id === 'mock'), 'not on the first day');
  const start = planFor(42, { words: { total: 800, unseen: 800, open: 800, due: 0, weak: 0 } }).focus[0];
  assert.deepEqual([start.id, start.sub, start.cards], ['vokabeln', '20 new', 20]);
  for (const n of range(60, 90)) assert.ok(!planFor(n).focus.some(t => t.id === 'mock' || t.id === 'module'));
  assert.ok(planFor(2).focus.some(t => t.id === 'day') && planFor(1).focus.some(t => t.id === 'day'));
});

it('the pace follows the words left and stays realistic', () => {
  const words = { total: 800, unseen: 600, open: 700, due: 12, weak: 9 };
  const long = SP.pace(100, words), short = SP.pace(20, words), done = SP.pace(20, { ...words, unseen: 0, due: 5 });
  assert.deepEqual([long.fresh, long.reach], [8, 600]);
  assert.ok(short.fresh === 20 && short.reach === 300 && short.goal === 50);
  assert.deepEqual([done.fresh, done.cards, done.goal], [0, 5, 20]);
  for (let n = 0; n < 200; n++) { const p = SP.pace(n, words); assert.ok([20, 30, 50, 80].includes(p.goal) && p.fresh <= 20 && p.reach <= 600); }
});

it('new learners see practice first, until a mock or 100 answers', () => {
  assert.deepEqual([SP.beginner(0, 0), SP.beginner(99, 0), SP.beginner(100, 0), SP.beginner(0, 1)], [true, true, false, false]);
});

it('a backup carries the exam date over', () => {
  const B = window.GG.Backup, goal = '{"date":"2027-03-29","body":"goethe","level":"A1","from":"2027-01-01"}';
  const made = B.make({ getItem: k => (k === 'gg.exam.goal.v1' ? goal : null) }, 0);
  assert.equal(B.read(JSON.stringify(made)).data['gg.exam.goal.v1'], goal);
});

// ---- the B1, B2 and ÖSD A2 mocks ----
/* Every answer right, texts long enough, and the first of two writing tasks chosen. */
const paper = (t, words = t.level[0] === 'C' ? 250 : 130) => {
  const answers = {}, picks = {}, self = {}, spec = S.specFor(specs, t);
  for (const [m, mod] of Object.entries(t.modules)) for (const p of mod.parts) {
    const rule = spec.modules[m].parts.find(r => r.id === p.id);
    if (p.type === 'writing') answers[p.id] = { value: wordsOf(words) };
    if (p.variants && !p.follows) picks[p.id] = [p.variants[0].id];
    if (rule.score.kind === 'rubric') Object.assign(self, rate(p.id, rule.score.rubric, best));
    if (p.type === 'multi_select') answers[p.id] = { value: p.items.map(i => i.answer) };
    if (p.type === 'corrections') answers[p.id] = { value: p.items.map(i => `${i.row}:${i.answer[0]}`) };
    for (const i of p.items ?? []) answers[i.id] = { value: Array.isArray(i.answer) && !(i.options || /grid_multi/.test(p.type)) ? i.answer[0] : i.answer };
  }
  const sheet = spec.modules.sprechen.moduleRubric;
  if (sheet) Object.assign(self, rate('sprechen', sheet, best));
  const score = m => G.module(spec, t, m, answers, self, specs.rubrics);
  return { spec, answers, picks, self, score, scores: () => Object.fromEntries(S.ORDER.map(m => [m, score(m)])) };
};

it('perfect new mocks reach every point, pass, and give a diagnosis', () => {
  const totals = { 'goethe-b1-01': [100, 100, 100, 100], 'oesd-b1-at-01': [225, 75], 'oesd-a2-01': [70, 20], 'goethe-b2-01': [100, 100, 100, 100], 'oesd-b2-01': [70, 30], 'oesd-c1-01': [70, 30], 'oesd-c2-01': [40, 40, 40, 40], 'goethe-c1-01': [100, 100, 100, 100], 'goethe-c2-01': [100, 100, 100, 100] };
  for (const [id, t] of Object.entries(newTests)) {
    const x = paper(t), scores = x.scores();
    assert.equal(S.blockers(x.spec, t).length, 0, id);
    const list = G.verdicts(x.spec, scores);
    assert.deepEqual([...list].map(v => v.status), totals[id].map(() => 'pass'), id);
    assert.deepEqual([...list].map(v => Math.round(v.points)), totals[id], id);
    if (x.spec.overall) assert.equal(G.overall(x.spec, list).grade.label, 'Sehr gut bestanden', id);
    const s = S.create(t, { mode: 'mock', timed: true, spec: x.spec });
    Object.assign(s, { answers: x.answers, self: x.self, picks: x.picks });
    s.results = Object.fromEntries(S.ORDER.map(m => [m, { seconds: 60, parts: t.modules[m].parts.map(p => ({ id: p.id, seconds: 20, budget: 60, total: 1, answered: 1, flag: 'ok' })) }]));
    window.GG.Diagnosis.rulePlan(window.GG.Diagnosis.profile(s, x.spec, t, scores, specs.rubrics, 0), { now: 0, mistakes: 0 });
    // Nothing answered: 0 points in reading and listening.
    for (const m of ['lesen', 'hoeren']) assert.equal(G.module(x.spec, t, m, {}, {}, specs.rubrics).points, 0, id + ' ' + m);
  }
});

it('B1 is one paper for Goethe and ÖSD, and ÖSD B1 Österreich has rules of its own', () => {
  const all = [...window.GG.ExamStore.twins([newTests['goethe-b1-01'], newTests['oesd-b1-at-01']])];
  assert.deepEqual(all.map(t => [t.id, S.specKey(t)]), [['goethe-b1-01', 'goethe-b1'], ['oesd-b1-01', 'oesd-b1'], ['oesd-b1-at-01', 'oesd-b1-at']]);
  assert.equal(all[1].modules, all[0].modules);
  assert.equal(S.specFor(specs, all[1]).modules.lesen.minutes, 65);
  assert.equal(S.specFor(specs, all[2]).modules.lesen.minutes, 90);
});

it('B1 writing: 0 for the task or under half the words gives 0 for that text only', () => {
  const x = paper(newTests['goethe-b1-01'], 80), points = () => x.score('schreiben').parts.map(p => p.points);
  assert.deepEqual([...points()], [40, 40, 20]);
  x.answers.s1.value = wordsOf(39); x.answers.s3.value = wordsOf(20);
  assert.deepEqual([...points()], [0, 40, 20]);
  x.self['s2:task'] = 0;
  assert.deepEqual([...points()], [0, 0, 20]);
});

it('Goethe B2 follows the official points: 60 and 40, 44 and 40 and 16', () => {
  const t = newTests['goethe-b2-01'], x = paper(t, 150), points = m => [...x.score(m).parts].map(p => p.points);
  assert.deepEqual(points('schreiben'), [60, 40]);
  assert.deepEqual(['goethe-b2-speaking-1', 'goethe-b2-speaking-2', 'goethe-b2-pronunciation'].map(r => specs.rubrics[r].max), [44, 40, 16]);
  assert.deepEqual([...t.modules.lesen.parts, ...t.modules.hoeren.parts].map(p => p.items.length), [9, 6, 6, 6, 3, 10, 6, 6, 8]);
  // 18 of 30 right is the first pass: 60 points.
  const items = t.modules.lesen.parts.flatMap(p => p.items);
  for (const i of items.slice(18)) delete x.answers[i.id];
  assert.equal(Math.round(x.score('lesen').points), 60);
  delete x.answers[items[17].id];
  assert.equal(G.verdicts(x.spec, x.scores())[0].status, 'fail');
  // Under half the words, or nothing for the task: 0 for that text only.
  x.answers.s1.value = wordsOf(74); x.answers.s2.value = wordsOf(50);
  assert.deepEqual(points('schreiben'), [0, 40]);
  x.answers.s1.value = wordsOf(75);
  assert.deepEqual(points('schreiben'), [60, 40]);
  x.self['s2:task'] = 0;
  assert.deepEqual(points('schreiben'), [60, 0]);
  x.self['p1:questions'] = 0;
  assert.equal(points('sprechen')[0], 32, 'no answer after the talk costs 12 points');
});

it('ÖSD A2 Hören 1: five ticks cost 3 points, more bring none', () => {
  const x = paper(newTests['oesd-a2-01']), h1 = () => x.score('hoeren').parts[0].points;
  const options = newTests['oesd-a2-01'].modules.hoeren.parts[0].options.map(o => o.id), right = x.answers.h1.value;
  const wrong = options.filter(o => !right.includes(o));
  assert.equal(h1(), 10);
  x.answers.h1.value = [...right, wrong[0]];
  assert.equal(h1(), 7);
  x.answers.h1.value = [...right, ...wrong.slice(0, 2)];
  assert.equal(h1(), 0);
});

it('ÖSD B2 Hören: one answer everywhere scores 0, and the table of offers follows the official steps', () => {
  const t = newTests['oesd-b2-01'], x = paper(t), [h1, h2] = t.modules.hoeren.parts;
  const all = v => { for (const i of h1.items) x.answers[i.id] = { value: v }; return x.score('hoeren').parts[0].points; };
  assert.equal(x.score('hoeren').parts[0].points, 10);
  assert.deepEqual([all('richtig'), all('falsch')], [0, 0]);
  assert.equal(G.cells(h2, x.answers), 45);
  const row = h2.rows.find(r => h2.items.some(i => i.row === r.id && i.options)), line = h2.items.filter(i => i.row === row.id);
  for (const i of line) x.answers[i.id] = { value: [...i.options].map(o => o.id) };
  assert.equal(G.cells(h2, x.answers), 39, 'everything ticked brings nothing in that row');
  for (const i of h2.items.filter(i => !i.options)) delete x.answers[i.id];
  assert.equal(G.cells(h2, x.answers), 24);
  assert.equal(x.score('hoeren').parts[1].points, 5);
});

it('ÖSD B1 Österreich and B2 writing: 0 in one criterion or off topic gives 0', () => {
  for (const [id, max] of [['oesd-b1-at-01', 15], ['oesd-b2-01', 15]]) {
    const x = paper(newTests[id]), s1 = () => x.score('schreiben').parts[0].points;
    assert.equal(s1(), max, id);
    x.self['s1:task'] = -2;
    assert.equal(s1(), max - 2, id);
    x.self['s1:vocabulary'] = 0;
    assert.equal(s1(), 0, id);
    x.self['s1:vocabulary'] = 5; x.self['s1:task'] = 'fail';
    assert.equal(s1(), 0, id);
  }
  const b2 = paper(newTests['oesd-b2-01'], 59);
  assert.deepEqual([...b2.score('schreiben').parts].map(p => p.points), [15, 0], 'under half of 120 words, second text only');
  const oral = paper(newTests['oesd-b2-01']);
  oral.self['sprechen:accuracy'] = 0;
  assert.equal(G.verdicts(oral.spec, oral.scores())[1].status, 'fail');
});

it('ÖSD C1 and C2 writing: each text has its own minimum, and one below it takes the whole module', () => {
  for (const [id, s1] of [['oesd-c1-01', 7], ['oesd-c2-01', 10]]) {
    const x = paper(newTests[id]), writing = () => x.score('schreiben');
    assert.deepEqual([writing().raw, writing().below.length], [writing().rawMax ?? writing().max, 0], id);
    // Text 1 one point below its minimum, text 2 perfect.
    const rubric = specs.rubrics[id.slice(0, 7) + '-writing-1'], full = rubric.max;
    let down = full - (s1 - 1);
    for (const c of rubric.criteria.slice(1)) { const off = Math.min(down, c.steps[0] - 1); x.self['s1:' + c.id] = c.steps[0] - off; down -= off; }
    if (down) x.self['s1:task'] = -down;
    assert.equal(writing().parts[0].points, s1 - 1, id);
    assert.deepEqual([writing().raw, writing().floorMet, plain(writing().below)], [0, false, [{ part: 1, points: s1 - 1, min: s1 }]], id);
    // One point more, and both texts count.
    const lowered = rubric.criteria.slice(1).find(c => x.self['s1:' + c.id] < c.steps[0]);
    x.self['s1:' + lowered.id]++;
    assert.equal(writing().raw, s1 + specs.rubrics[id.slice(0, 7) + '-writing-2'].max, id);
  }
  for (const [n, off] of [[250, 0], [249, 1], [230, 1], [229, 2], [210, 2], [209, 3], [190, 3], [189, 4], [170, 4]]) {
    assert.equal(paper(newTests['oesd-c1-01'], n).score('schreiben').parts[1].points, 15 - off, n + ' words');
  }
  assert.equal(paper(newTests['oesd-c2-01'], 169).score('schreiben').raw, 0, 'under 170 words: text 2 has 0, so the module has 0');
});

it('ÖSD C2 Lesen 3: a wrong line costs nothing until there are more than ten corrections', () => {
  const x = paper(newTests['oesd-c2-01']), part = newTests['oesd-c2-01'].modules.lesen.parts[2], l3 = () => x.score('lesen').parts[2].points;
  assert.equal(l3(), 10);
  x.answers.l3.value = [...x.answers.l3.value, '2:keine'];
  assert.equal(l3(), 9);
  x.answers.l3.value = [...x.answers.l3.value, '3:Den', '5:die'];
  assert.equal(l3(), 7);
  // Ten corrections, two of them in lines without a mistake.
  for (const i of part.items.slice(8)) x.answers[i.id].value = 'Zeile 2: keine';
  x.answers.l3.value = x.answers.l3.value.slice(0, 10);
  assert.equal(l3(), 8);
});

it('ÖSD C1 and C2 notes: small spelling mistakes are fine, other words are not', () => {
  const psych = newTests['oesd-c1-01'].modules.hoeren.parts[1].items[6], years = newTests['oesd-c1-01'].modules.hoeren.parts[1].items[1];
  for (const v of ['Psychologin', 'psychologin', 'Psichologin', 'Psycholgin']) assert.ok(G.correct(psych, v), v);
  for (const v of ['Biologin', 'Archiv', '']) assert.ok(!G.correct(psych, v), v);
  assert.ok(G.correct(years, '75') && G.correct(years, '75 Jahre') && !G.correct(years, '103'));
  const cut = newTests['oesd-c2-01'].modules.lesen.parts[3].items[6];
  assert.ok(G.correct(cut, 'chen') && !G.correct(cut, 'chn'), 'spelling counts in Lesen');
});

it('ÖSD C1: three gaps make a point, and an average C2 pass needs every module', () => {
  const x = paper(newTests['oesd-c1-01']), items = newTests['oesd-c1-01'].modules.lesen.parts[3].items, l4 = () => x.score('lesen').parts[3].points;
  delete x.answers[items[0].id];
  assert.equal(l4(), 4);
  for (const i of items.slice(0, 13)) delete x.answers[i.id];
  assert.equal(l4(), 0);
  const c2 = paper(newTests['oesd-c2-01']);
  c2.self['sprechen:vocabulary'] = 0;
  assert.deepEqual([...G.verdicts(c2.spec, c2.scores())].map(v => v.status), ['pass', 'pass', 'pass', 'fail']);
});

it('C1 and C2 are offered for Goethe and ÖSD, and the drills stay at B2', () => {
  assert.deepEqual(['A1', 'B2', 'C1', 'C2'].map(window.GG.drillLevel), ['A1', 'B2', 'B2', 'B2']);
  for (const body of ['goethe', 'oesd']) assert.deepEqual(plain(SP.levels(body)), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], body);
  assert.deepEqual(plain(SP.levels('constructor')), []);
  const goal = body => SP.clean({ date: '2027-05-01', from: '2027-01-01', level: 'C1', body });
  assert.deepEqual([goal('goethe').level, goal('oesd').level], ['C1', 'C1']);
});

it('Goethe C1 follows the official points: 30 questions, 60 and 40, 52 and 32 and 16', () => {
  const t = newTests['goethe-c1-01'], x = paper(t), points = m => [...x.score(m).parts].map(p => p.points);
  assert.deepEqual([...t.modules.lesen.parts, ...t.modules.hoeren.parts].map(p => p.items.length), [8, 7, 8, 7, 6, 9, 8, 7]);
  assert.deepEqual(points('schreiben'), [60, 40]);
  assert.deepEqual(['speaking-1', 'speaking-2', 'pronunciation'].map(r => specs.rubrics['goethe-c1-' + r].max), [52, 32, 16]);
  const items = t.modules.hoeren.parts.flatMap(p => p.items);
  for (const i of items.slice(18)) delete x.answers[i.id];
  assert.equal(Math.round(x.score('hoeren').points), 60, '18 of 30 right is the first pass');
  delete x.answers[items[17].id];
  assert.equal(G.verdicts(x.spec, x.scores())[1].status, 'fail');
  x.answers.s1.value = wordsOf(114);
  assert.deepEqual(points('schreiben'), [0, 40], 'under half of 230 words');
  x.answers.s1.value = wordsOf(115); x.self['s2:task'] = 0;
  assert.deepEqual(points('schreiben'), [60, 0]);
  assert.equal(t.modules.lesen.parts[3].items.filter(i => i.answer === 'none').length, 2);
});

it('Goethe C2 follows the official points, and each part has its own weight', () => {
  const t = newTests['goethe-c2-01'], x = paper(t), points = m => [...x.score(m).parts].map(p => p.points);
  assert.deepEqual([points('lesen'), points('hoeren'), points('schreiben'), points('sprechen')], [[40, 18, 18, 24], [30, 20, 50], [20, 80], [50, 50]]);
  assert.deepEqual([...t.modules.lesen.parts, ...t.modules.hoeren.parts].map(p => p.items.length), [10, 6, 6, 8, 15, 5, 10]);
  x.answers.s2.value = wordsOf(174);
  assert.deepEqual(points('schreiben'), [20, 0], 'under half of 350 words');
  x.answers.s2.value = wordsOf(175);
  assert.deepEqual(points('schreiben'), [20, 80]);
  for (const c of ['task', 'structure', 'coherence', 'vocabulary', 'structures']) {
    const was = x.self['s2:' + c];
    x.self['s2:' + c] = 0;
    assert.deepEqual(points('schreiben'), [20, 0], c + ' 0 takes the whole text');
    x.self['s2:' + c] = was;
  }
});

it('Goethe C2 rephrasing: accepted solutions count at once, empty ones not, the rest waits for a rating', () => {
  const t = newTests['goethe-c2-01'], part = t.modules.schreiben.parts[0], x = paper(t), s1 = () => { const m = x.score('schreiben'); return m && m.parts[0].points; };
  for (const c of specs.rubrics['goethe-c2-rewrite'].criteria) delete x.self['s1:' + c.id];
  assert.equal(s1(), 20, 'the first accepted solution of every passage');
  for (const i of part.items) for (const a of i.answer) {
    assert.ok(G.correct(i, a) && G.correct(i, a + '.'), a);
    assert.ok(a.split(/[^\p{L}\d]+/u).includes(i.word), `${a} uses ${i.word}`);
  }
  delete x.answers[part.items[0].id];
  assert.equal(s1(), 18);
  x.answers[part.items[1].id].value = 'darf man auch';
  assert.equal(s1(), null, 'another solution has to be rated first');
  x.self['s1:i2'] = 1;
  assert.equal(s1(), 17);
  for (const [n, word, bad] of [[7, 'empfiehlt', 'ist es zu empfehlen, nicht so lange zu schlafen'], [5, 'fiel', 'Das Ergebnis fiele deutlicher aus'], [0, 'trotz', 'trotzdem er gut wirkt']]) {
    assert.equal(part.items[n].word, word);
    assert.ok(!G.uses(part.items[n], bad) && G.uses(part.items[n], 'Und ' + word + ', so'), bad);
  }
  const was = x.answers[part.items[7].id].value;
  x.answers[part.items[7].id].value = 'ist es zu empfehlen, nicht so lange zu schlafen'; x.self['s1:i8'] = 2;
  assert.equal(s1(), 15, 'without the given word there are no points, whatever the AI says');
  x.answers[part.items[7].id].value = was;
  x.self['s1:i3'] = 0;
  assert.equal(s1(), 17, 'a listed solution keeps its points, whatever the AI says');
  x.self['s1:i1'] = 2;
  assert.equal(s1(), 17, 'nothing written stays 0');
  const ai = { score: 20, maxScore: 20, tip: 'x', criteria: specs.rubrics['goethe-c2-rewrite'].criteria.map((c, i) => ({ id: c.id, label: c.label, points: i === 4 ? 1 : 2, reason: 'r' })) };
  const fixed = G.settled(ai, part, specs.rubrics['goethe-c2-rewrite'], { [part.items[1].id]: { value: 'darf man auch' }, [part.items[4].id]: { value: part.items[4].answer[0] } });
  assert.deepEqual(plain([fixed.score, fixed.maxScore, fixed.tip, fixed.criteria.map(c => c.points)]), [4, 20, 'x', [0, 2, 0, 0, 2, 0, 0, 0, 0, 0]], 'the AI box cannot contradict the certain points');
  const text = AI.taskText(part);
  assert.ok(!/\{(s1-)?\d+\}/.test(text), 'every gap is filled in for the AI');
  for (const i of part.items) assert.ok(text.includes(i.passage) && text.includes('given word: ' + i.word) && text.includes(i.answer[0]));
});

it('a talk and the questions after it belong to the same topic', () => {
  const [, talk, questions] = newTests['oesd-c2-01'].modules.sprechen.parts;
  assert.equal(S.variant(questions, {}), null);
  for (const v of talk.variants) {
    const s = { picks: { p2: [v.id] } };
    assert.equal(S.variant(talk, s).sample, v.sample);
    assert.equal(S.variant(questions, s).partner.lines.length, 4);
    assert.equal(S.variant(questions, s).title, questions.variants.find(q => q.for === v.id).title);
  }
});

it('every C1 and C2 task fits what the grading function accepts', () => {
  const limits = /prompt: (\d+), userText: (\d+)/.exec(read('api/evaluate.js'));
  for (const id of ['oesd-c1-01', 'oesd-c2-01', 'goethe-c1-01', 'goethe-c2-01']) for (const m of ['schreiben', 'sprechen']) {
    const parts = newTests[id].modules[m].parts;
    const n = p => Math.max(...(p.variants ? p.variants.map(v => window.GG.AI.taskText({ ...p, ...v }).length) : [window.GG.AI.taskText(p).length]));
    if (m === 'schreiben') for (const p of parts) assert.ok(n(p) < +limits[1], id + p.id);
    else assert.ok(parts.reduce((sum, p) => sum + n(p), 0) + 60 < +limits[1], id + ' speaking');
    for (const p of parts) for (const v of p.variants ?? [p]) if (v.sample) assert.ok(v.sample.length < +limits[2] / 3, id + p.id);
  }
});

it('the chosen writing task is filled in, and nothing is shown before the choice', () => {
  const part = newTests['oesd-b2-01'].modules.schreiben.parts[1], [a, b] = part.variants;
  assert.equal(S.variant(part, {}), null);
  assert.deepEqual([...S.variant(part, { picks: { s2: [b.id] } }).points], [...b.points]);
  assert.notDeepEqual([...a.points], [...b.points]);
  const plainPart = newTests['oesd-b2-01'].modules.schreiben.parts[0];
  assert.equal(S.variant(plainPart, {}), plainPart);
});

it('the new mocks: answers are spread, pictures exist, and partners have lines', () => {
  for (const [id, t] of Object.entries(newTests)) {
    for (const m of ['lesen', 'hoeren']) for (const p of t.modules[m].parts) {
      if (!/multiple_choice|true_false|yes_no|grid_single|matching/.test(p.type)) continue;
      const tally = {};
      for (const i of p.items) tally[i.answer] = (tally[i.answer] || 0) + 1;
      assert.ok(Math.max(...Object.values(tally)) <= Math.ceil(p.items.length * 0.7), `${id} ${p.id} ${JSON.stringify(tally)}`);
    }
  }
  for (const img of ['team', 'kueche']) assert.match(read(`src/data/exams/img/oesd-c1-01-${img}.svg`), /^<svg/);
  for (const img of ['tisch', 'baum', 'lernen']) assert.match(read(`src/data/exams/img/oesd-b2-01-${img}.svg`), /^<svg/);
});

it('every drill answer is one of its options, and saved keys do not clash', () => {
  for (const f of ['kasus', 'lesen', 'hoeren', 'pruefung']) vm.runInContext(read(`data/${f}.js`), sandbox);
  const D = window.GG.data, ids = [];
  const ok = x => { assert.ok(x.opts.includes(x.a) && new Set(x.opts).size === x.opts.length, x.q); if (/A[12]/.test(x.l)) assert.ok(window.GG.help.translate(x.why), x.why); };
  D.kasus.forEach(ok);
  for (const f of ['lesen', 'hoeren']) for (const t of D[f]) {
    if (t.id) ids.push(t.id);
    for (const l of ['A2', 'B1']) assert.ok(D[f].filter(x => x.l === l).length >= 7, f + l);
    for (const q of t.fragen) ok({ ...q, l: t.l });
  }
  for (const t of D.pruefung) if (t.id) ids.push(t.id);
  // The B2 texts got their official part numbers; progress is still found under the old ones.
  assert.deepEqual(plain(D.lesen.concat(D.hoeren).filter(t => t.l === 'B2' && t.id).map(t => [t.id, t.teil])), [['Teil 2:B2:5', 'Teil 3'], ['Teil 1:B2:5', 'Teil 4'], ['Teil 4:B2:5', 'Teil 3']]);
  // A writing drill asks for the words its official table is made for.
  for (const t of D.pruefung) if (t.l === 'B2' && !t.exam && t.words) assert.equal(t.words, /^Teil 1/.test(t.teil) ? 150 : 100, t.teil);
  assert.equal(new Set(ids).size, ids.length);
});

it('the exam-day checklist covers every exam, and modules run in the official order', () => {
  const d = window.GG.guide.examDay;
  for (const k of ['bring', 'arrive', 'breaks', 'time']) assert.ok(d[k][2].length >= 5 && [...d[k][2]].every(filled), k);
  assert.deepEqual(Object.keys(d.pause).sort(), Object.keys(specs.exams).sort(), 'every exam says whether there are breaks');
  assert.match(d.pause['goethe-a2'], /no break/);
  for (const id of Object.keys(specs.exams)) {
    const first = S.timetable(S.resolveSpec(specs, id), true)[0].modules[0];
    assert.equal(first, id === 'goethe-a1' ? 'hoeren' : 'lesen', id);
    for (const m of S.ORDER) assert.ok(window.GG.guide.exam[id][m].every(filled), id);
  }
});

it('a word is weak after a mistake until it is remembered for a week', () => {
  const weak = window.GG.Words.weak;
  assert.equal(weak(undefined), false);
  assert.equal(weak({ lapses: 0, ivl: 1 }), false);
  assert.equal(weak({ lapses: 1, ivl: 0 }), true);
  assert.equal(weak({ lapses: 2, ivl: 7 }), false);
});

// ---- the last mock ----
it('the last mock stays saved while other sittings come and go', () => {
  const kept = {}, before = { ...sandbox.localStorage };
  Object.assign(sandbox.localStorage, {
    getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); }, removeItem: k => { delete kept[k]; }
  });
  try {
    vm.runInContext(read('src/lib/examstore.js'), sandbox);
    const E = window.GG.ExamStore;
    assert.equal(E.lastMock(), null);
    const mock = { ...S.create(oesd, { mode: 'mock', spec: oesdSpec }), phase: 'finished', historyAt: 5 };
    E.saveLastMock(mock);
    E.saveSession(S.create(oesd, { mode: 'practice', module: 'lesen' }));
    assert.equal(E.lastMock().historyAt, 5);
    assert.equal(E.session().mode, 'practice', 'the sitting in progress is untouched');
    E.clearSession();
    assert.equal(E.lastMock().historyAt, 5);
    // A mock finished before the last mock had its own place moves there.
    E.saveSession({ ...mock, historyAt: 9 });
    assert.equal(E.lastMock().historyAt, 9);
    assert.equal(E.session(), null);
  } finally { delete sandbox.localStorage.removeItem; Object.assign(sandbox.localStorage, before); }
});

it('the browser bar colour matches the page background in both themes', () => {
  const [dark, light] = [...read('assets/style.css').matchAll(/--bg: (#\w+)/g)].map(m => m[1]);
  assert.ok(read('src/ui/theme.js').includes(`'light' ? '${light}' : '${dark}'`));
  assert.ok(read('index.html').includes(`<meta name="theme-color" content="${dark}">`));
});

// ---- everything for your exam ----
it('the overview counts words, mocks, topics and phrases from the data itself', () => {
  const GG = window.GG, before = GG.data.vokabeln, guide = GG.guide;
  vm.runInContext(read('data/vokabeln.js'), sandbox);
  const lists = ['a1', 'a2', 'b1', 'b2'].map(l => JSON.parse(read(`src/data/words/${l}.json`)).words);
  GG.data.vokabeln = GG.Words.merge(GG.data.vokabeln, lists.flat());
  const lib = { specs, tests: GG.ExamStore.twins(JSON.parse(read('src/data/exams/index.json')).tests.map(f => JSON.parse(read('src/data/exams/' + f)))) };
  try {
    const f = GG.Overview.facts(lib);
    const count = Object.fromEntries(f.levels.map(l => [l.level, l.count]));
    assert.deepEqual([count.A1, count.A2, count.B1, count.B2], lists.map(l => l.length));
    assert.equal(f.total, count.A1 + count.A2 + count.B1 + count.B2, 'the levels add up to the total');
    assert.deepEqual(plain(f.mocks.map(m => [m.name, m.minutes, m.modules])).sort(), [['Goethe A1', 80, 4], ['Goethe A2', 105, 4], ['Goethe B1', 195, 4], ['Goethe B2', 210, 4], ['Goethe C1', 220, 4], ['Goethe C2', 225, 4], ['ÖSD A1', 75, 4], ['ÖSD A2', 95, 4], ['ÖSD B1 Österreich', 185, 4], ['ÖSD B1', 195, 4], ['ÖSD B2', 245, 4], ['ÖSD C1', 260, 4], ['ÖSD C2', 260, 4]]);
    assert.equal(f.grammar, ['A1', 'A2', 'B1', 'B2'].reduce((n, l) => n + guide.grammar[l].length, 0));
    assert.equal(f.situations, guide.phrases.length);
    assert.ok(f.tricks > 1000 && f.regional > 0);
    GG.data.vokabeln = GG.data.vokabeln.concat({ w: 'Neu', a: '', l: 'B2' });
    assert.equal(GG.Overview.facts(lib).total, f.total + 1, 'a new word changes the count');
    assert.equal(GG.Overview.facts({ specs, tests: lib.tests.slice(0, 1) }).mocks.length, 1);
  } finally { GG.data.vokabeln = before; }
});
it('the film is small, starts before it is fully loaded, and its line follows the scenes', () => {
  const film = readFileSync(join(root, 'assets/demo.mp4')), poster = readFileSync(join(root, 'assets/demo.webp'));
  assert.ok(film.length < 7e6 && poster.length < 9e4, `${film.length} ${poster.length}`);
  assert.ok(film.indexOf('moov') < film.indexOf('mdat'), 'the index comes first');
  const { sceneAt: at, scenes } = window.GG.Overview, starts = Array.from(scenes, s => s[0]);
  assert.deepEqual(starts.map(at), starts.map((_, i) => i), 'every scene is found by its start');
  assert.equal(at(starts[2] - 0.1), 1);
  assert.ok(starts.every((s, i) => !i || s - starts[i - 1] >= 2), 'no scene is too short to read its line');
  const head = film.indexOf('mvhd'), seconds = film.readUInt32BE(head + 20) / film.readUInt32BE(head + 16);
  assert.ok(seconds > starts.at(-1) + 2, `the last scene starts at ${starts.at(-1)} of ${seconds} s`);
});
it('modules that share a clock are one entry of the timetable, but only in a full mock', () => {
  const list = (key, together) => Array.from(S.timetable(S.resolveSpec(specs, key), together), b => b.modules.join('+') + ' ' + b.prep + '+' + b.minutes);
  assert.deepEqual(list('goethe-a1', true), ['hoeren 0+20', 'lesen+schreiben 0+45', 'sprechen 0+15']);
  assert.equal(list('goethe-a1', false).length, 4);
  assert.deepEqual(list('oesd-a1', true), ['lesen 0+25', 'hoeren 0+10', 'schreiben 0+20', 'sprechen 10+10']);
});
it('the footer links to the public profile', () => {
  assert.ok(read('js/app.js').includes("link.href = 'https://github.com/Shefa21';"));
});

// ---- the hero particles ----
const HAND_OFF = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
const KINDS = ['winter', 'spring', 'summer', 'autumn', 'rain'];
it('hero particles: few enough on phones and desktops', () => {
  for (const kind of KINDS) {
    const desktop = window.GG.HeroFx.count(kind, 1200), phone = window.GG.HeroFx.count(kind, 343);
    assert.ok(desktop >= 30 && desktop <= 45 && phone >= 20 && phone <= 25, kind);
  }
});
it('hero particles: a hand pushes them away, then they return to their natural fall', () => {
  const { make, step } = window.GG.HeroFx;
  for (const kind of KINDS) {
    const at = () => Object.assign(make(kind, 0, 1, 800, 400, () => 0.5), { x: 430, y: 200 });
    const free = at(), pushed = at(), hand = { x: 400, y: 200, vx: 0, vy: 0, on: 1 };
    for (let i = 0; i < 12; i++) { step(kind, free, 1 / 60, i / 60, HAND_OFF, 800, 400); step(kind, pushed, 1 / 60, i / 60, hand, 800, 400); }
    assert.ok(pushed.x > free.x + 3, kind + ' moves away');
    assert.ok(Math.hypot(pushed.vx, pushed.vy) < 460, kind + ' stays gentle');
    for (let i = 0; i < 240; i++) step(kind, pushed, 1 / 60, i / 60, HAND_OFF, 800, 400);
    assert.ok(Math.hypot(pushed.vx, pushed.vy) < 1, kind + ' calms down');
  }
});
it('hero particles: a tap pushes outward, and nothing is ever lost', () => {
  const { make, step, gust } = window.GG.HeroFx;
  for (const kind of KINDS) {
    const list = Array.from({ length: 30 }, (_, i) => make(kind, i, 30, 800, 400, Math.random));
    gust(list, 400, 200);
    for (const p of list) {
      const dx = p.x - 400, dy = p.y - 200;
      if (Math.hypot(dx, dy) < 270) assert.ok(dx * p.vx + dy * p.vy >= 0, 'outward');
    }
    for (let i = 0; i < 1800; i++) {
      for (const p of list) {
        step(kind, p, 0.05, i * 0.05, i < 200 ? { x: 300, y: 100, vx: 900, vy: -900, on: 1 } : HAND_OFF, 800, 400);
        assert.ok(p.x >= -27 && p.x <= 827 && p.y >= -27 && p.y <= 427, kind + ' stays near the hero');
      }
    }
  }
});

// ---- account, guest and sync ----
/* A browser of its own with real storage and a pretend server: reply(path, options) -> [status, body] or an Error. */
function browser(stored = {}, reply = () => [200, {}], online = true, more = []) {
  const kept = new Map(Object.entries(stored)), calls = [];
  const w = { GG: { config: { supabaseUrl: 'https://sync.test', supabaseKey: 'k' } } };
  const box = {
    window: w, GG: w.GG, navigator: { onLine: online }, setTimeout, clearTimeout,
    document: { addEventListener() {} },
    localStorage: { getItem: k => kept.has(k) ? kept.get(k) : null, setItem: (k, v) => kept.set(k, String(v)), removeItem: k => kept.delete(k) },
    fetch: async (url, o) => {
      const path = url.replace('https://sync.test', '');
      calls.push([o.method, path, o.body && JSON.parse(o.body)]);
      const r = reply(path, o);
      if (r instanceof Error) throw r;
      return { ok: r[0] < 300, status: r[0], text: async () => r[1] === undefined ? '' : JSON.stringify(r[1]) };
    }
  };
  vm.createContext(box);
  for (const f of ['js/core.js', 'js/sync.js', 'src/engine/studyplan.js', 'src/lib/examstore.js', 'src/ui/account.js', ...more]) vm.runInContext(read(f), box);
  return { GG: w.GG, kept, calls };
}
const plainly = x => JSON.parse(JSON.stringify(x));
const failure = async job => { try { await job; } catch (e) { return e; } throw new Error('should have failed'); };
const down = () => new TypeError('Failed to fetch');
const signedIn = { access_token: 't', refresh_token: 'r', user: { id: 'u1', email: 'a@b.de' } };

{
  const gone = browser({}, down), off = browser({}, down, false), up = browser(), paused = browser({}, () => [540, 'x']);
  const states = await Promise.all([gone, off, up, paused].map(b => b.GG.Sync.check()));
  const e1 = await failure(gone.GG.Sync.signIn('a@b.de', 'secret1')), e2 = await failure(gone.GG.Sync.signUp('a@b.de', 'secret1'));
  const e3 = await failure(off.GG.Sync.signIn('a@b.de', 'secret1'));
  it('an unreachable sync server is explained, never shown as "Failed to fetch"', () => {
    assert.deepEqual(states, ['down', 'offline', 'ok', 'down']);
    for (const e of [e1, e2]) {
      const text = gone.GG.Sync.explain(e);
      assert.match(text, /cannot be reached/);
      assert.match(text, /still saved on this device/);
      assert.match(text, /backup/);
    }
    assert.match(off.GG.Sync.explain(e3), /offline.*still saved on this device/);
    for (const e of [e1, e2, e3, down(), {}, undefined, new Error('duplicate key value violates'), { status: 503 }]) {
      assert.doesNotMatch(up.GG.Sync.explain(e), /fetch|duplicate|undefined|TypeError/i);
    }
    assert.equal(gone.GG.Sync.signedIn(), false);
  });
}
{
  const say = (status, body) => { const b = browser({}, () => [status, body]); return failure(b.GG.Sync.signIn('a@b.de', 'secret1')).then(e => b.GG.Sync.explain(e)); };
  const [wrong, old, mail, busy, odd] = await Promise.all([
    say(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }),
    say(400, { error: 'invalid_grant', error_description: 'Invalid login credentials' }),
    say(400, { error_code: 'email_not_confirmed', msg: 'Email not confirmed' }), say(429, {}), say(418, { msg: 'raw server text' })
  ]);
  const twice = browser({}, () => [200, { id: 'x', identities: [] }]), taken = await failure(twice.GG.Sync.signUp('a@b.de', 'secret1'));
  it('wrong passwords, unconfirmed emails and taken addresses each say what to do', () => {
    assert.match(wrong, /Email or password is not right/);
    assert.equal(old, wrong);
    assert.match(mail, /link in the email/);
    assert.match(busy, /wait a few minutes/);
    assert.match(odd, /did not work.*418/);
    assert.doesNotMatch(odd, /raw server text/);
    assert.match(twice.GG.Sync.explain(taken), /already an account/);
  });
}
{
  const guest = {
    'gg.progress.v1': JSON.stringify({ 'v:a': { due: '2026-12-30', reps: 3 } }),
    'gg.stats.v2': JSON.stringify({ days: { '2026-12-24': { phone: { n: 20, ok: 15 } } }, best: { artikel: 9 } }),
    'gg.drafts': JSON.stringify({ d1: { text: 'Hallo', at: 5 } }),
    'gg.skill.v1': JSON.stringify({ n: { A1: { vokabeln: 20 } }, log: { A1: { vokabeln: [1, 0, 1] } } }),
    'gg.exam.history.v1': JSON.stringify([{ at: 200, testId: 'goethe-a1-01', mode: 'mock' }])
  };
  const cloud = { v: 2, cards: { 'v:b': { due: '2026-12-28', reps: 1 } }, days: { '2026-12-24': { laptop: { n: 5, ok: 5 } } }, best: { artikel: 12 }, drafts: {} };
  let row = null;
  const b = browser(guest, (path, o) => path.startsWith('/auth') ? [200, signedIn] : o.method === 'GET' ? [200, [{ data: cloud }]] : (row = JSON.parse(o.body).data, [201]));
  await b.GG.Sync.signIn('a@b.de', 'secret1');
  it('what a guest did moves into the account, and what was in the account stays', () => {
    assert.deepEqual(Object.keys(row.cards).sort(), ['v:a', 'v:b']);
    assert.deepEqual(plainly(row.days['2026-12-24']), { phone: { n: 20, ok: 15 }, laptop: { n: 5, ok: 5 } });
    assert.equal(row.best.artikel, 12);
    assert.equal(row.drafts.d1.text, 'Hallo');
    assert.equal(row.skill.n.A1.vokabeln, 20);
    assert.equal(row.history[0].at, 200);
    for (const k of Object.keys(guest)) assert.ok(b.kept.get(k).length >= guest[k].length, k + ' is still on the device');
    assert.equal(JSON.parse(b.kept.get('gg.exam.history.v1')).length, 1);
  });

  const half = browser(guest, path => path.startsWith('/auth') ? [200, signedIn] : [404, { code: 'PGRST205', message: "Could not find the table 'public.progress'" }]);
  await half.GG.Sync.signIn('a@b.de', 'secret1');
  it('a sync that fails right after signing in loses nothing and is explained', () => {
    assert.equal(half.GG.Sync.signedIn(), true);
    assert.match(half.GG.Sync.lastError, /no place for your progress yet/);
    assert.equal(half.kept.get('gg.progress.v1'), guest['gg.progress.v1']);
  });
}

it('the path counts what is known now: the last answer was right', () => {
  const { GG } = browser({}, undefined, true, ['data/vokabeln.js', 'data/verben.js', 'data/kasus.js', 'data/lesen.js', 'data/hoeren.js', 'data/pruefung.js', 'src/lib/words.js', 'src/ui/path.js', 'js/modes.js']);
  const { SRS, SkillPath: P } = GG;
  GG.data.vokabeln = GG.Words.merge(GG.data.vokabeln, ['a1', 'a2', 'b1', 'b2'].flatMap(l => JSON.parse(read(`src/data/words/${l}.json`)).words));
  assert.equal(SRS.learned('v:x'), false);
  SRS.grade('v:x', 0); assert.equal(SRS.learned('v:x'), false, 'seen is not learned');
  SRS.grade('v:x', 2); assert.equal(SRS.learned('v:x'), true);
  SRS.grade('v:x', 0); assert.equal(SRS.learned('v:x'), false, 'forgotten again');
  SRS.miss('a:x'); assert.equal(SRS.learned('a:x'), false);
  SRS.hit('a:x'); assert.equal(SRS.learned('a:x'), true);
  SRS.hit('l:x'); SRS.settle('l:x', false); assert.equal(SRS.learned('l:x'), false, 'a text with a mistake');
  SRS.hit('l:x'); SRS.settle('l:x', true); assert.equal(SRS.learned('l:x'), true);
  for (const s of P.STOPS) for (const level of ['A1', 'A2', 'B1', 'B2']) {
    const x = P.learned(s[0], level);
    assert.equal(x.count, 0, s[0]);
    assert.ok(x.total > 0, `${s[0]} ${level} has something to learn`);
  }
  assert.equal(P.learned('vokabeln', 'A1').total, 810);
  for (const id of ['verben', 'kasus', 'lesen', 'hoeren']) {
    const ids = GG.data[id].map(GG.modes.find(m => m.id === id).idOf, GG.modes.find(m => m.id === id));
    assert.equal(new Set(ids).size, ids.length, id + ': each has a key of its own');
  }
  const t = GG.data.pruefung.find(t => t.l === 'A1' && t.skill === 'Schreiben');
  SRS.hit(P.taskId(t)); SRS.hit(P.taskId(t));
  assert.equal(P.learned('schreiben', 'A1').count, 1, 'the same task twice is one task');
});

// ---- the exam in progress, on two devices ----
{
  let row = null;
  const server = (path, o) => path.startsWith('/auth') ? [200, signedIn]
    : o.method === 'GET' ? [200, row ? [path.includes('select=exam') ? { exam: row.exam } : { data: row }] : []]
    : (row = JSON.parse(o.body).data, [201]);
  const device = async () => { const b = browser({}, server); b.moved = []; b.GG.onExamMoved = s => b.moved.push(s && s.id); await b.GG.Sync.signIn('a@b.de', 'secret1'); b.GG.Sync.flush(); return b; };
  const sit = (phase, more) => ({ v: 1, testId: 'goethe-a1-01', mode: 'mock', timed: true, modules: ['hoeren', 'lesen'], index: 0, phase, results: {}, answers: {}, ...more });
  const pc = await device(), phone = await device(), P = pc.GG.ExamStore, H = phone.GG.ExamStore;
  const both = async (...order) => { for (const b of order) { await b.GG.Sync.flushNow(); b.GG.Sync.flush(); } };

  const s = sit('ready');
  P.claim(s); P.saveSession(s);
  await both(pc, phone);
  const intro = [row.exam, H.session()];
  s.phase = 'run'; s.startAt = 1000; s.endAt = 9e12; s.answers.a1 = { value: 'b', seconds: 3 };
  P.saveSession(s);
  await both(pc, phone);
  const arrived = plainly(H.session());

  // The phone goes on; the computer still has the older copy open.
  const t = H.session();
  H.claim(t); t.answers.a2 = { value: 'c', seconds: 4 }; H.saveSession(t);
  await both(phone);
  s.answers.a1.value = 'a'; P.saveSession(s);
  await pc.GG.Sync.peek(); pc.GG.Sync.flush();
  const taken = plainly(P.session());
  s.answers.a3 = { value: 'x', seconds: 1 }; P.saveSession(s);
  const after = plainly(P.session());
  await both(pc, phone);
  const kept = plainly(H.session());

  // Finished on the phone.
  H.clearSession(t);
  await both(phone, pc);
  const ended = [P.session(), H.session(), row.exam.s];
  P.saveSession(s);
  const stillEnded = P.session();

  // A new one on the phone, thrown away on the computer while the phone goes on answering.
  const u = sit('run', { startAt: 2000, endAt: 9e12 });
  H.claim(u); H.saveSession(u);
  await both(phone, pc);
  P.discardSession();
  u.answers.a1 = { value: 'b', seconds: 1 }; H.saveSession(u);
  await both(phone, pc, phone);
  const thrown = [P.session(), H.session(), row.exam.s];

  it('an exam in progress follows the account, but not its first intro page', () => {
    assert.deepEqual(plainly(intro), [null, null]);
    assert.equal(arrived.answers.a1.value, 'b');
    assert.equal(arrived.endAt, 9e12, 'the clock keeps its end time');
  });
  it('the device that opened the exam last holds it, and an older copy cannot save over it', () => {
    for (const x of [taken, after, kept]) {
      assert.equal(x.answers.a1.value, 'b');
      assert.equal(x.answers.a2.value, 'c');
      assert.equal(x.answers.a3, undefined);
    }
    assert.equal(pc.moved[0], s.id, 'the computer is told');
  });
  it('a finished or discarded exam is over on every device and does not come back', () => {
    assert.deepEqual(plainly(ended), [null, null, null]);
    assert.equal(stillEnded, null);
    assert.deepEqual(plainly(thrown), [null, null, null]);
  });
}
{
  let row = null, down = false;
  const server = (path, o) => path.startsWith('/auth') ? [200, signedIn] : down ? [503, {}] : o.method === 'GET' ? [200, row ? [{ data: row }] : []] : (row = JSON.parse(o.body).data, [201]);
  const stats = n => ({ 'gg.stats.v2': JSON.stringify({ days: { '2026-12-24': { [n]: { n: 20, ok: 15 } } }, best: {} }), 'gg.exam.mistakes.v1': '[{"testId":"t"}]' });
  const device = async n => { const b = browser(stats(n), server, true, ['src/lib/backup.js']); await b.GG.Sync.signIn('a@b.de', 'secret1'); return b; };
  const a = await device('a'), b = await device('b');
  await a.GG.Sync.flushNow();
  const before = a.GG.Store.xp();
  // Deleted on a while the server cannot be reached.
  down = true;
  a.GG.Store.reset(); a.GG.Backup.forget({ removeItem: k => a.kept.delete(k) });
  await a.GG.Sync.overwriteRemote().catch(() => {});
  down = false;
  await a.GG.Sync.flushNow(); await b.GG.Sync.flushNow(); await a.GG.Sync.flushNow();
  const left = [a.GG.Store.xp(), b.GG.Store.xp(), Object.keys(row.days).length, b.kept.get('gg.exam.mistakes.v1')];
  const guest = await device('c');
  it('deleted progress is gone on every device, and a new guest signing in keeps theirs', () => {
    assert.ok(before > 300, 'both devices counted');
    assert.deepEqual(left, [0, 0, 0, undefined]);
    assert.ok(guest.GG.Store.xp() > 0);
    assert.equal(Object.keys(row.days).length, 1);
  });
}
it('exams saved before syncing existed are sent too, and damaged ones are ignored', () => {
  const old = { v: 1, testId: 'goethe-a1-01', mode: 'mock', modules: ['hoeren'], index: 0, phase: 'run', startAt: 500, markAt: 700, answers: {} };
  const { ExamStore: E } = browser({ 'gg.exam.session.v1': JSON.stringify(old) }).GG;
  assert.deepEqual(plainly(E.current()), { turn: 500, at: 700, s: old });
  for (const bad of [null, undefined, 5, {}, { turn: 9e12, at: 1, s: { v: 2 } }, { turn: '9', at: 1 }]) { E.adopt(bad); assert.equal(E.session().startAt, 500); }
  const x = { turn: 5, at: 5, s: null }, y = { turn: 5, at: 9, s: old }, z = { turn: 6, at: 1, s: old };
  assert.equal(E.newer(x, y), y); assert.equal(E.newer(y, x), y);
  assert.equal(E.newer(y, z), z); assert.equal(E.newer(z, y), z);
  assert.equal(E.newer(null, x), x); assert.equal(E.newer(undefined, null), null);
});
it('one sitting handed in on two devices counts once, with the better result', () => {
  const { history } = browser().GG.Sync._merge;
  const a = { at: 1, sid: 's1', modules: { lesen: { right: 12 } } }, b = { at: 2, sid: 's1', modules: { lesen: { right: 3 } } }, c = { at: 3, modules: {} };
  for (const list of [history([a], [b, c]), history([b, c], [a]), history(history([a], [b]), [c, a])]) assert.deepEqual(plainly(list), [c, a]);
});

it('exam results and skills merge the same way round and twice over', () => {
  const { history, skill } = browser().GG.Sync._merge;
  const a = [{ at: 3, r: 1 }, { at: 1 }], b = [{ at: 3, r: 1, self: { s1: 5 } }, { at: 2 }];
  const ab = plainly(history(a, b));
  assert.deepEqual(ab.map(h => h.at), [3, 2, 1]);
  assert.deepEqual(ab[0].self, { s1: 5 });
  assert.deepEqual(plainly(history(b, a)), ab);
  assert.deepEqual(plainly(history(ab, a)), ab);
  assert.equal(history(Array.from({ length: 30 }, (_, i) => ({ at: i + 1 })), []).length, 20);
  const x = { n: { A1: { lesen: 5 } }, log: { A1: { lesen: [1, 1] } } }, y = { n: { A1: { lesen: 7 }, B1: { kasus: 2 } }, log: { A1: { lesen: [0] }, B1: { kasus: [1] } } };
  assert.deepEqual(plainly(skill(x, y)), plainly(skill(y, x)));
  assert.deepEqual(plainly(skill(x, y)), y);
  assert.deepEqual(plainly(skill(undefined, x)), x);
});

it('the welcome card is only for someone new, and only once', () => {
  const wanted = (stored, change) => { const b = browser(stored); if (change) change(b.GG); return [b.GG.Account.wanted(), b.kept.get('gg.welcome.v1')]; };
  assert.deepEqual(wanted({}), [true, undefined]);
  assert.deepEqual(wanted({ 'gg.welcome.v1': 'guest' }), [false, 'guest']);
  const day = { days: { '2026-12-24': { d: { n: 1, ok: 1 } } }, best: {} };
  for (const known of [
    { 'gg.stats.v2': JSON.stringify(day) }, { 'gg.progress.v1': '{"v:a":{"due":"2026-12-30"}}' }, { 'gg.drafts': '{"d":{"text":"x"}}' },
    { 'gg.exam.session.v1': '{"v":1,"phase":"run","mode":"mock"}' }, { 'gg.exam.history.v1': '[{"at":1}]' }
  ]) assert.deepEqual(wanted(known), [false, 'known'], Object.keys(known)[0]);
  assert.equal(wanted({}, GG => { GG.Sync.signedIn = () => true; })[0], false);
  assert.equal(wanted({}, GG => { GG.config = {}; })[0], false);
});

it('the circle in the top bar shows the first letter of the email address', () => {
  const { initial } = browser().GG.Account;
  assert.equal(initial('shirin@example.org'), 'S');
  assert.equal(initial(' özlem@example.org'), 'Ö');
  assert.equal(initial('7up@example.org'), '7');
  for (const none of [null, undefined, '', '  ']) assert.equal(initial(none), '?');
});
it('guests with something to lose are reminded of an account, at most twice', () => {
  const DAY = 864e5, NOW = Date.UTC(2026, 11, 26);
  const days = n => JSON.stringify({ days: Object.fromEntries(Array.from({ length: n }, (_, i) => ['2026-12-1' + i, { d: { n: 5, ok: 4 } }])), best: {} });
  const due = (stored, now = NOW, change) => { const b = browser(stored); if (change) change(b.GG); return b.GG.Account.due(now); };
  assert.equal(due({}), false, 'nothing to lose yet');
  assert.equal(due({ 'gg.stats.v2': days(2) }), false);
  assert.equal(due({ 'gg.stats.v2': days(3) }), true);
  assert.equal(due({ 'gg.exam.history.v1': '[{"at":1}]' }), true, 'one finished mock is enough');
  assert.equal(due({ 'gg.stats.v2': days(5) }, NOW, GG => { GG.Sync.signedIn = () => true; }), false);
  assert.equal(due({ 'gg.stats.v2': days(5) }, NOW, GG => { GG.config = {}; }), false, 'no accounts here');
  const b = browser({ 'gg.stats.v2': days(5) }), A = b.GG.Account;
  A.close(NOW);
  assert.equal(A.due(NOW + 13 * DAY), false);
  assert.equal(A.due(NOW + 14 * DAY), true);
  A.close(NOW + 14 * DAY);
  assert.equal(A.due(NOW + 400 * DAY), false, 'closed twice: never again');
  assert.equal(due({ 'gg.stats.v2': days(5), 'gg.remind.v1': 'broken' }), true);
});

// ---- the app: installing and without internet ----
it('the app details name icons that exist in the size they claim', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.ok(read('index.html').includes('<link rel="manifest" href="manifest.webmanifest">'));
  assert.deepEqual([m.start_url, m.scope, m.display, m.short_name], ['/', '/', 'standalone', 'DeutschPass']);
  for (const i of m.icons) {
    const png = readFileSync(join(root, i.src));
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), i.sizes, i.src);
  }
  for (const [size, purpose] of [['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]) assert.ok(m.icons.some(i => i.sizes === size && i.purpose === purpose));
});
it('the install button fits the browser: asked, by hand on iPhones and iPads, not in the app itself', () => {
  const { kind } = browser({}, undefined, true, ['src/ui/install.js']).GG.Install;
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', android = 'Mozilla/5.0 (Linux; Android 15)';
  assert.equal(kind({ agent: android, touch: 5, ask: true }), 'ask');
  assert.equal(kind({ agent: android, touch: 5 }), 'menu');
  assert.equal(kind({ agent: phone, touch: 5 }), 'ios');
  assert.equal(kind({ agent: mac, touch: 5 }), 'ios', 'an iPad');
  assert.equal(kind({ agent: mac, touch: 0 }), 'menu');
  assert.equal(kind({ agent: android, touch: 5, done: true }), 'done');
  assert.equal(kind({ agent: phone, touch: 5, app: true, ask: true }), 'app');
});

/* sw.js with a pretend network and store. net: what the site answers with, or null for no internet. */
function worker(net = path => readFileSync(join(root, path === '/' ? 'index.html' : path))) {
  const store = new Map(), on = {}, asked = [];
  const w = { net };
  const cache = { match: async p => store.get(p)?.clone(), put: async (p, r) => { store.set(p, r); } };
  const box = {
    self: { addEventListener: (n, f) => { on[n] = f; }, location: { origin: 'https://dp.test' }, skipWaiting() {}, clients: { claim() {} } },
    caches: { open: async () => cache, keys: async () => ['deutschpass-v0', 'deutschpass-v1', 'other'], delete: async n => { w.gone = (w.gone || []).concat(n); } },
    fetch: async r => {
      const path = typeof r === 'string' ? r : new URL(r.url).pathname;
      asked.push(path);
      if (!w.net) throw new TypeError('Failed to fetch');
      let body;
      try { body = w.net(path); } catch (e) { return new Response('', { status: 404 }); }
      const answer = new Response(body);
      Object.defineProperty(answer, 'type', { value: 'basic' });
      return answer;
    },
    Response, URL, Promise, setTimeout: (f, ms) => setTimeout(f, Math.min(ms, 30)), Date, console
  };
  vm.createContext(box);
  vm.runInContext(read('sw.js'), box);
  const wait = async name => { let p; on[name]({ data: 'refill', waitUntil: x => { p = x; } }); await p; };
  /* undefined: left to the browser */
  const open = async (url, o = {}) => {
    let p;
    on.fetch({ request: { url: new URL(url, 'https://dp.test').href, method: o.method || 'GET', mode: o.page ? 'navigate' : 'no-cors', headers: new Headers(o.headers) },
      clientId: o.client || 'c0', resultingClientId: o.page, respondWith: x => { p = x; } });
    return p && (await p).text();
  };
  return Object.assign(w, { store, asked, wait, open });
}
{
  const w = worker();
  await w.wait('install');
  const saved = [...w.store.keys()], html = await w.store.get('/').clone().text();
  await w.wait('activate');
  const before = w.asked.length;
  await w.wait('message');
  const quiet = w.asked.length === before;
  w.net = null;
  const page = await w.open('/', { page: 'c1' }), n = w.asked.length;
  const words = await w.open('/src/data/words/bn-a2.json', { client: 'c1' }), direct = w.asked.length === n;
  const other = await w.open('/js/core.js', { client: 'c2' });
  const outside = [await w.open('https://sync.test/rest/v1/progress'), await w.open('/api/evaluate', { method: 'POST' }), await w.open('/api/evaluate'), await w.open('/assets/demo.mp4')];
  it('without internet the whole app is there: every script, word list, exam and translation', () => {
    for (const src of [...html.matchAll(/(?:src|href)="((?:js|src|data|assets)\/[^"]+)"/g)].map(m => '/' + m[1])) assert.ok(saved.includes(src), src);
    for (const dir of ['src/data', 'src/data/words', 'src/data/exams']) {
      for (const f of readdirSync(join(root, dir)).filter(f => f.endsWith('.json'))) assert.ok(saved.includes('/' + dir + '/' + f), dir + '/' + f);
    }
    assert.equal(page, html);
    assert.equal(words, read('src/data/words/bn-a2.json'));
    assert.ok(direct, 'a page from the copy takes its files from the copy');
    assert.equal(other, read('js/core.js'), 'the internet went away while the page was open');
  });
  it('accounts, the AI and the film never go through the copy; old copies are removed', () => {
    assert.deepEqual(outside, [undefined, undefined, undefined, undefined]);
    assert.deepEqual(plainly(w.gone), ['deutschpass-v0']);
    assert.ok(quiet, 'the copy is renewed once a day, not on every visit');
  });
}
{
  const w = worker();
  await w.wait('install');
  w.net = path => 'new ' + path;
  const fresh = [await w.open('/', { page: 'c1' }), await w.open('/js/core.js', { client: 'c1' })];
  await new Promise(r => setTimeout(r, 5));
  w.net = null;
  const later = await w.open('/js/core.js', { client: 'c2' });
  const half = worker(path => { if (path.includes('bn-b1')) throw new Error('gone'); return readFileSync(join(root, path === '/' ? 'index.html' : path)); });
  const e = await failure(half.wait('install'));
  it('with internet an update is there at once, and a copy is stored whole or not at all', () => {
    assert.deepEqual(fresh, ['new /', 'new /js/core.js']);
    assert.equal(later, 'new /js/core.js');
    assert.match(e.message, /bn-b1.*404/);
    assert.equal(half.store.size, 0);
  });
}

// ---- the German skyline ----
it('the skyline is small, and its layers slide against the hand, the nearest the most', () => {
  vm.runInContext(read('src/ui/skyline.js'), sandbox);
  const { layers, shift } = window.GG.Skyline, all = JSON.stringify(layers());
  assert.equal(layers().length, 3);
  assert.doesNotMatch(all, /NaN|undefined|null,/);
  assert.ok(all.length < 12000, String(all.length));
  const right = [0, 1, 2].map(i => shift(i, 1, 0)[0]);
  assert.ok(right[0] < 0 && right[1] < right[0] && right[2] < right[1], right.join());
  assert.ok(shift(2, 0, 1)[1] < 0 && Math.abs(shift(2, 0, 1)[1]) <= 8, 'never lifts off the ground');
  assert.equal(Math.abs(shift(2, 0, 0)[0]), 0);
});

// ---- rules and exercises ----
it('every question leads to its rule, and every rule only to questions of its own', () => {
  for (const f of ['data/kasus.js', 'data/verben.js', 'src/engine/rules.js']) vm.runInContext(read(f), sandbox);
  const { LIST, note, place, exercise } = window.GG.Rules, D = window.GG.data;
  for (const r of LIST) for (const n of r.notes) assert.ok(place(n), 'no such rule: ' + n.join(' / '));
  const missing = D.kasus.filter(it => !note('kasus', it)).map(it => it.why);
  assert.deepEqual([...missing], []);
  const verbs = D.verben.flatMap(v => [...window.GG.verbQuestions(v)]);
  for (const q of verbs) assert.ok(note('verben', q), q.verb.inf + ' ' + q.tense);
  assert.equal(note('artikel', { w: 'Tisch', a: 'der', l: 'B2' }).title, 'der, die, das');
  const of = (inf, tense) => { const n = note('verben', verbs.find(q => q.verb.inf === inf && q.tense === tense)); return n.level + ' ' + n.title; };
  assert.equal(of('sein', 'Präsens'), 'A1 sein and haben');
  assert.equal(of('fahren', 'Präsens'), 'A1 Verbs that change their vowel');
  assert.equal(of('einkaufen', 'Präsens'), 'A1 Separable verbs');
  assert.equal(of('gehen', 'Perfekt'), 'A1 Perfekt with sein');
  assert.equal(of('fliegen', 'Perfekt'), 'A2 Perfekt: haben or sein?');
  assert.equal(of('können', 'Präteritum'), 'A2 Modal verbs in the past');
  const levels = ['A1', 'A2', 'B1', 'B2'];
  let linked = 0;
  for (const l of levels) for (const s of window.GG.guide.grammar[l]) for (const t of s.topics) {
    const x = exercise(l, s.title, t[0]);
    if (!x) continue;
    linked++;
    assert.match(x.drill, /^(artikel|verben|kasus)$/);
    if (x.items) assert.ok(x.items.length >= 3 && x.items.every(i => levels.indexOf(i.l || i.verb.l) <= levels.indexOf(l)), l + ' ' + t[0]);
  }
  assert.ok(linked >= 20, String(linked));
  assert.ok(exercise('A2', 'Prepositions and cases', 'gegenüber: opposite').items.length >= 5);
  // The connectors have enough for a full round, explained in both help languages.
  for (const t of ['als or wenn', 'Contrast: obwohl, trotzdem, trotz', 'Purpose: um … zu and damit']) {
    const { items } = exercise('B1', 'Connectors', t);
    assert.ok(items.length >= 10, t + ' ' + items.length);
    for (const it of items) for (const lang of ['en', 'bn']) assert.ok(window.GG.help.translate(it.why, lang), it.why);
  }
});

console.log(`\n${count} tests passed`);
