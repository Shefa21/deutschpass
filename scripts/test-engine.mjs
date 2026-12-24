// Tests for the timer, pacing and session logic:  node scripts/test-engine.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
for (const f of ['js/core.js', 'src/lib/words.js', 'src/ui/umlaut.js', 'src/ui/wordcard.js', 'src/engine/pacing.js', 'src/engine/session.js', 'src/engine/score.js', 'src/engine/diagnosis.js', 'src/engine/predict.js', 'src/ui/juice.js', 'src/ui/path.js', 'src/data/help.js', 'src/ui/help.js', 'src/lib/ai.js', 'src/lib/weather.js', 'src/data/guide.js', 'src/ui/drawer.js']) vm.runInContext(read(f), sandbox);
const { Session: S, Pacing: P, Score: G } = window.GG;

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
  assert.ok(S.blockers(S.resolveSpec(specs, 'oesd-a1'), test).length > 0);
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
const writingTask = () => ({
  exam: 'Goethe A1', part: test.modules.schreiben.parts[1],
  rubric: ctx.rubrics['goethe-a1-writing'], text: 'Liebe Frau Schubert'
});

it('the grading request is JSON-schema output, not stored, with no key inside', () => {
  const body = AI.gradingRequest(writingTask());
  assert.equal(body.store, false);
  assert.equal(body.response_format.mime_type, 'application/json');
  assert.ok(body.input[0].text.includes('Liebe Frau Schubert'));
  assert.ok(body.input[0].text.includes('point1'));
  assert.ok(!/key/i.test(Object.keys(body).join()));
});

it('a recording is attached as inline audio', () => {
  const part = test.modules.sprechen.parts[1];
  const body = AI.gradingRequest({ exam: 'Goethe A1', part, rubric: ctx.rubrics['goethe-a1-speaking-23'] },
    { data: 'QUJD', mime: 'audio/webm' });
  assert.deepEqual({ ...body.input[1] }, { type: 'audio', data: 'QUJD', mime_type: 'audio/webm' });
  assert.ok(body.response_format.schema.required.includes('pronunciation'));
});

it('a reply is read from the model_output step; points are snapped and added up', () => {
  const answer = JSON.stringify({
    criteria: [{ id: 'point1', points: 3 }, { id: 'point2', points: 1.4 }, { id: 'point3', points: 9 }, { id: 'form', points: 1 }]
  });
  const text = AI.replyText({ status: 'completed', steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: answer }] }] });
  const card = AI.scorecard(text, ctx.rubrics['goethe-a1-writing']);
  assert.equal(card.points, 8.5);
  assert.throws(() => AI.scorecard('{"criteria":[]}', ctx.rubrics['goethe-a1-writing']));
  assert.throws(() => AI.replyText({ status: 'failed' }));
});

it('key and quota errors get plain messages', () => {
  assert.match(AI.errorMessage(400, [{ error: { message: 'API key not valid.' } }]), /rejected the key/);
  assert.match(AI.errorMessage(429, {}), /limit/);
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

it('a Gemini plan is cleaned: unknown actions dropped, empty plans refused', () => {
  const plan = Dx.parsePlan(JSON.stringify({ days: [{ tasks: [{ text: 'x', minutes: 500, action: 'delete' }] }] }));
  assert.equal(plan.days[0].tasks[0].action, null);
  assert.equal(plan.days[0].tasks[0].minutes, 45);
  assert.throws(() => Dx.parsePlan('{"days":[]}'));
  assert.throws(() => Dx.parsePlan('nope'));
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
const predict = (history, log = {}, level = 'A1') => Pr.predict({ level, body: 'goethe', spec: ctx.spec, history, log });
const flat = n => ({ hoeren: n, lesen: n, schreiben: n, sprechen: n });

it('grade bands follow the official boundaries', () => {
  assert.deepEqual([100, 90, 89, 80, 79, 70, 69, 60, 59, 0].map(n => Pr.grade(n).label), [
    'Sehr gut', 'Sehr gut', 'Gut', 'Gut', 'Befriedigend', 'Befriedigend',
    'Ausreichend', 'Ausreichend', 'Nicht bestanden', 'Nicht bestanden']);
  assert.equal(Pr.grade(59.5).pass, true, 'totals are rounded first');
});

it('no score is made up from nothing or from a handful of answers', () => {
  assert.equal(predict([]).score, null);
  assert.equal(predict([]).confidence, 'none');
  const few = predict([], { lesen: ones(10) });
  assert.equal(few.score, null);
  const more = predict([], { lesen: ones(12), verben: ones(10) });
  assert.equal(more.score, 100);
  assert.equal(more.confidence, 'low');
});

it('mocks count most, newer ones more, and confidence grows', () => {
  const one = predict([sat('mock', flat(80))]);
  assert.equal(one.score, 80);
  assert.equal(one.confidence, 'estimated');
  assert.equal(one.grade.label, 'Gut');
  assert.equal(predict([sat('mock', flat(90)), sat('mock', flat(60))]).score, 78); // weighted 3 to 2
  assert.equal(predict([sat('mock', flat(70)), sat('mock', flat(70))]).confidence, 'solid');
  assert.equal(predict([sat('mock', flat(70)), sat('mock', { hoeren: 70, lesen: 70 })]).confidence, 'estimated',
    'a mock with unmarked modules does not make it solid');
});

it('drills and retried mistakes move a mock result a little', () => {
  const r = predict([sat('mock', flat(80))], { lesen: zeros(10), 'retry-lesen': zeros(10) });
  const lesen = r.modules.find(m => m.id === 'lesen');
  assert.equal(Math.round(lesen.pct), 56); // 0.7 of 80, nothing from the other 0.3
  assert.equal(r.weakest, 'lesen');
  assert.equal(Math.round(lesen.max), 25);
  assert.ok(lesen.toPass > 0.9 && lesen.toPass < 1.1);
});

it('unmarked modules and other levels are left out', () => {
  const half = predict([sat('mock', { hoeren: 60, lesen: 80 })]);
  assert.equal(half.score, 70);
  assert.equal(half.confidence, 'low');
  assert.equal(predict([sat('mock', flat(80))], {}, 'A2').score, null);
});

it('the skill path opens one stop at a time and keeps earlier practice open', () => {
  const states = (counts, seen = {}) => [...window.GG.SkillPath.states(counts, 'A1', seen)].map(x => x.state);
  assert.deepEqual(states({}).slice(0, 3), ['current', 'locked', 'locked']);
  assert.deepEqual(states({ A1: { vokabeln: 5 } }).slice(0, 3), ['current', 'open', 'locked']);
  assert.deepEqual(states({ A1: { vokabeln: 30 } }).slice(0, 3), ['done', 'current', 'locked']);
  assert.equal(states({}, { kasus: true })[3], 'open', 'progress from before the path still counts');
  assert.equal(states({ B1: { vokabeln: 30 } })[0], 'current', 'completion is per level');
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

it('every model test instruction has English help', () => {
  for (const mod of Object.values(test.modules)) {
    for (const part of mod.parts) assert.ok(window.GG.help.translate(part.instructions), part.instructions);
  }
});

// ---- the A1 word list ----
const a1 = JSON.parse(read('src/data/words/a1.json'));
const key = v => v.id ?? v.w;
const list = (words, bad) => assert.deepEqual(words.filter(bad).map(key), []);
const ofPos = pos => a1.words.filter(v => v.pos === pos);
const filled = v => typeof v === 'string' && v.trim() !== '';

it('A1 words: every entry has a meaning, an example, a known topic and type', () => {
  const topics = new Set(a1.topics.map(t => t.id));
  list(a1.words, v => !filled(v.w) || !filled(v.en) || !filled(v.ex) || !filled(v.exEn) || v.l !== 'A1');
  list(a1.words, v => !topics.has(v.t) || !['noun', 'verb', 'adjective', 'other'].includes(v.pos));
  list(a1.words, v => window.GG.Words.kind(v) !== v.pos);
  for (const t of topics) assert.ok(a1.words.some(v => v.t === t), `empty topic ${t}`);
});

it('A1 nouns: article, plural (or a reason for none), genitive, rule and trick', () => {
  list(ofPos('noun'), v => !['der', 'die', 'das'].includes(v.a) && !v.noart);
  list(ofPos('noun'), v => !filled(v.pl) && !['sg', 'pl'].includes(v.num));
  list(ofPos('noun'), v => v.num !== 'pl' && !filled(v.gen));
  list(ofPos('noun'), v => !filled(v.rule) || !filled(v.trick));
  list(ofPos('noun'), v => v.w[0] !== v.w[0].toUpperCase());
});

it('A1 nouns: the ending rules agree with the articles', () => {
  const must = [[/(ung|heit|keit|schaft|ion)$/, 'die'], [/chen$/, 'das']];
  for (const [ending, article] of must) list(ofPos('noun'), v => v.num !== 'pl' && ending.test(v.w) && v.a !== article && v.w !== 'Kuchen');
});

it('A1 verbs: all three forms, matching helper verb, and a type', () => {
  list(ofPos('verb'), v => !v.forms || !['er', 'praet', 'perf'].every(k => filled(v.forms[k])));
  list(ofPos('verb'), v => !v.forms.perf.startsWith(v.aux === 'sein' ? 'ist ' : 'hat '));
  list(ofPos('verb'), v => !['regular', 'irregular', 'mixed', 'modal'].includes(v.kind));
  list(ofPos('verb'), v => !!v.refl !== v.w.startsWith('sich '));
});

it('A1 verbs agree with the conjugation tables', () => {
  vm.runInContext('window.GG.data = {}; var GG = window.GG;' + read('data/verben.js'), sandbox);
  for (const t of window.GG.data.verben) {
    const v = ofPos('verb').find(x => x.w === t.inf);
    if (!v) continue;
    assert.equal(v.forms.perf, `${t.aux === 'sein' ? 'ist' : 'hat'} ${t.pp}`, v.w);
    assert.equal(v.forms.er, t.pres[2], v.w);
    if (t.prat) assert.equal(v.forms.praet, t.prat[2], v.w);
  }
});

it('A1 words: no duplicate keys, words, meanings or examples', () => {
  const none = (name, of) => {
    const seen = new Set();
    list(a1.words, v => seen.size === seen.add(of(v)).size);
  };
  none('key', key);
  none('meaning', v => v.en.toLowerCase());
  none('example', v => v.ex);
});

it('A1 replaces the same word at other levels and keeps progress keys', () => {
  vm.runInContext(read('data/vokabeln.js'), sandbox);
  const rest = window.GG.data.vokabeln;
  assert.ok(!rest.some(v => v.l === 'A1'));
  assert.equal(window.GG.Words.merge(rest, a1.words).length, rest.length + a1.words.length, 'a word is at two levels');
  // Keys saved by earlier versions.
  for (const w of ['Haus', 'sein', 'aufstehen', 'gern', 'E-Mail', 'sich freuen', 'Problem']) assert.ok(a1.words.some(v => key(v) === w), w);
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

console.log(`\n${count} tests passed`);
