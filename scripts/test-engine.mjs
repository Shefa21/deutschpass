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
for (const f of ['js/core.js', 'src/engine/pacing.js', 'src/engine/session.js']) vm.runInContext(read(f), sandbox);
const { Session: S, Pacing: P } = window.GG;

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
  for (const m of ['hoeren', 'lesen', 'schreiben', 'sprechen']) {
    assert.equal(S.moduleId(s), m);
    S.start(s, ctx, now);
    assert.equal(s.phase, 'run', 'A1 has no preparation time');
    S.submit(s, ctx, now += MIN, false);
    S.next(s);
  }
  assert.equal(s.phase, 'finished');
  assert.equal(Object.keys(s.results).length, 4);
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

console.log(`\n${count} tests passed`);
