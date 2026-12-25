// Checks src/data/specs.json and the model tests in src/data/exams/.
//
//   node scripts/validate-exams.mjs                 every test listed in index.json
//   node scripts/validate-exams.mjs path/to/x.json  one file, listed or not
//
// Errors exit with code 1. Warnings do not.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EXAMS = join(ROOT, 'src/data/exams');
const MODULES = ['lesen', 'hoeren', 'schreiben', 'sprechen'];
const TYPES = ['true_false', 'yes_no', 'multiple_choice', 'matching', 'multi_select',
  'grid_single', 'grid_multi', 'notes', 'form', 'gap_text', 'mixed', 'offers', 'corrections', 'rewrite', 'writing', 'speaking'];
const SHARED_OPTIONS = ['matching', 'multi_select', 'grid_single', 'grid_multi'];
// These belong in specs.json. A copy in a test file could silently disagree with it.
const RULE_KEYS = ['minutes', 'prepMinutes', 'plays', 'pass', 'min', 'max', 'factor', 'score'];

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = v => (Array.isArray(v) ? v : []);
const filled = v => typeof v === 'string' && v.trim() !== '';
const squash = s => String(s).replace(/\s+/g, ' ').trim();
const readJson = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));

/** ÖSD B1 shares Goethe B1's format; follow `sameAs` and keep its own name and sources. */
export function resolveSpec(specs, key) {
  const own = specs.exams?.[key];
  if (!own?.sameAs) return own;
  return { ...specs.exams[own.sameAs], ...own };
}

const baseKey = x => `${x.body}-${String(x.level).toLowerCase()}`;
/** The rules a test follows: its own "spec", or its body and level. */
export const specKey = test => test.spec ?? baseKey(test);

/** Highest score a part can give, or null when the rule is not confirmed. */
export function partMax(part, specs) {
  const s = part.score ?? {};
  switch (s.kind) {
    case 'perItem': return part.items * s.points;
    case 'table': case 'cells': return s.table.at(-1);
    case 'gridRow': return part.items * s.byErrors[0];
    case 'rubric': return s.rubric ? specs.rubrics[s.rubric]?.max ?? null : s.max ?? null;
    case 'module': return 0; // scored once for the whole module
    default: return null;
  }
}

export function validateSpecs(specs) {
  const errors = [];
  const err = (where, msg) => errors.push(`specs.json ${where}: ${msg}`);

  for (const [id, r] of Object.entries(specs.rubrics)) {
    const top = r.criteria.reduce((n, c) => n + Math.max(...c.steps), 0);
    if (top !== r.max) err(`rubric ${id}`, `criteria add up to ${top}, max is ${r.max}`);
    if (!specs.sources[r.source]) err(`rubric ${id}`, `unknown source "${r.source}"`);
  }

  for (const key of Object.keys(specs.exams)) {
    const own = specs.exams[key];
    if (own.sameAs && !specs.exams[own.sameAs]) { err(key, `sameAs points to missing "${own.sameAs}"`); continue; }
    const exam = resolveSpec(specs, key);
    // A second format at the same level adds a suffix: oesd-b1-at.
    if (key !== baseKey(exam) && !key.startsWith(`${baseKey(exam)}-`)) err(key, 'key does not match body and level');
    for (const s of exam.sources) if (!specs.sources[s]) err(key, `unknown source "${s}"`);

    const gaps = list(exam.unverified);
    const needGap = (path, why) => { if (!gaps.includes(path)) err(key, `${why}, so "${path}" must be in unverified`); };
    if (exam.dictionary === null) needGap('dictionary', 'dictionary is null');

    const rounding = (at, o) => { if (o && o.rounding !== undefined && !['nearest', 'none'].includes(o.rounding)) err(at, `unknown rounding "${o.rounding}"`); };
    rounding(`${key} overall`, exam.overall);
    for (const g of exam.groups) rounding(`${key} group ${g.id}`, g);
    for (const m of MODULES) {
      const mod = exam.modules[m];
      if (!mod) { err(key, `module ${m} is missing`); continue; }
      const at = `${key}.${m}`;
      rounding(at, mod);
      if (!(mod.minutes > 0)) err(at, 'minutes must be above 0');
      if (mod.min > mod.rawMax) err(at, 'floor is above the maximum');
      if (m === 'sprechen' && mod.prepMinutes === null) needGap('modules.sprechen.prepMinutes', 'prepMinutes is null');
      if (mod.parts === null) { needGap(`modules.${m}.parts`, 'parts are null'); continue; }

      const ids = new Set();
      let total = mod.pronunciationMax ?? mod.moduleRubricMax ?? 0;
      if (mod.moduleRubric) {
        const r = specs.rubrics[mod.moduleRubric];
        if (!r) err(at, `unknown rubric "${mod.moduleRubric}"`); else total += r.max;
      }
      if (mod.moduleRubricMax || mod.pronunciationMax) needGap(`modules.${m}.rubrics`, 'criteria are missing');

      for (const p of mod.parts) {
        const pa = `${at}.${p.id}`;
        if (ids.has(p.id)) err(pa, 'duplicate part id');
        ids.add(p.id);
        if (!TYPES.includes(p.type)) err(pa, `unknown type "${p.type}"`);
        if (m === 'hoeren' && !(p.plays >= 1)) err(pa, 'plays is missing');
        if (SHARED_OPTIONS.includes(p.type) && !(p.options > 1)) err(pa, 'options count is missing');
        if (p.score?.kind === 'rubric') {
          if (p.score.rubric === null) needGap(`modules.${m}.rubrics`, 'a rubric is null');
          else if (!specs.rubrics[p.score.rubric]) err(pa, `unknown rubric "${p.score.rubric}"`);
        }
        if (p.score?.kind === 'table') {
          const t = p.score.table;
          if (t.length !== p.items + 1) err(pa, `table needs ${p.items + 1} entries (0 to ${p.items} correct), has ${t.length}`);
          if (t.some((v, i) => i && v < t[i - 1])) err(pa, 'table goes down as answers go up');
        }
        if (p.score?.kind === 'cells') {
          const t = p.score.table, want = p.items - p.ticks + 2 * p.ticks + 1;
          if (t.length !== want) err(pa, `table needs ${want} entries, has ${t.length}`);
          if (t.some((v, i) => i && v < t[i - 1])) err(pa, 'table goes down as answers go up');
        }
        const max = partMax(p, specs);
        if (p.min > max) err(pa, 'the minimum is above the maximum');
        if (max === null) err(pa, 'cannot work out the maximum score'); else total += max;
      }
      if (total !== mod.rawMax) err(at, `parts add up to ${total}, rawMax is ${mod.rawMax}`);
      const fixed = mod.parts.reduce((n, p) => n + (p.minutes ?? 0), 0);
      if (fixed > mod.minutes) err(at, `part minutes add up to ${fixed}, module has ${mod.minutes}`);
    }

    /* Modules that sit on one clock in a mock. Their own minutes are the recommended split. */
    for (const block of list(exam.shared)) {
      const at = `${key} shared ${list(block.modules).join('+')}`;
      const sitting = ['hoeren', 'lesen', 'schreiben', 'sprechen'];
      const from = sitting.indexOf(list(block.modules)[0]);
      if (list(block.modules).length < 2 || list(block.modules).some((m, i) => sitting[from + i] !== m)) err(at, 'must name modules that follow each other');
      const sum = list(block.modules).reduce((n, m) => n + (exam.modules[m]?.minutes ?? 0), 0);
      if (sum !== block.minutes) err(at, `modules add up to ${sum} minutes, the shared clock has ${block.minutes}`);
    }

    if (exam.order && [...exam.order].sort().join() !== [...MODULES].sort().join()) err(key, 'order must name each module once');

    // Grade bands run from the best down, and the last one starts at the pass mark.
    const bands = (at, o) => {
      const mins = list(o.grades).map(g => g.min);
      if (o.grades && (mins.some((n, i) => i && n >= mins[i - 1]) || mins.at(-1) !== o.pass || mins[0] > o.max || !o.grades.every(g => filled(g.label)))) err(at, 'grades must go down to the pass mark');
    };
    for (const g of exam.groups) bands(`${key} group ${g.id}`, g);
    if (exam.overall) {
      bands(`${key} overall`, exam.overall);
      if (exam.overall.max !== exam.groups.reduce((n, g) => n + g.max, 0)) err(`${key} overall`, 'max does not match the groups');
    }

    const grouped = exam.groups.flatMap(g => g.modules);
    if (grouped.length !== 4 || MODULES.some(m => !grouped.includes(m))) err(key, 'groups must cover each module exactly once');
    for (const g of exam.groups) {
      if (g.pass > g.max) err(`${key} group ${g.id}`, 'pass mark is above the maximum');
      const sum = g.modules.reduce((n, m) => n + (exam.modules[m]?.rawMax ?? 0) * (exam.modules[m]?.factor ?? 0), 0);
      const got = g.rounding === 'nearest' ? Math.round(sum) : sum;
      if (Math.abs(got - g.max) > 1e-9) err(`${key} group ${g.id}`, `modules give ${got} points, max is ${g.max}`);
    }
  }
  return errors;
}

export function validateExam(test, specs, fileName) {
  const errors = [], warnings = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  const done = blockers => ({ errors, warnings, blockers });

  if (!isObj(test)) { err('file', 'must contain one JSON object'); return done([]); }
  for (const k of ['id', 'title', 'body', 'level']) if (!filled(test[k])) err('test', `"${k}" is missing`);
  if (fileName && test.id && `${test.id}.json` !== fileName) err('test', `file must be named ${test.id}.json`);

  const spec = resolveSpec(specs, specKey(test));
  if (!spec) { err('test', `no rules for "${specKey(test)}"`); return done([]); }
  if (test.spec && (spec.body !== test.body || spec.level !== test.level || !filled(test.name))) err('test', 'a test with its own "spec" needs the same body and level, and a "name"');
  // One paper, two certificates: the app offers the same test under the other body too.
  if (test.joint && (!filled(test.joint.id) || !filled(test.joint.title) || specs.exams[baseKey({ ...test, ...test.joint })]?.sameAs !== specKey(test))) {
    err('test', '"joint" needs an "id", a "title" and a body whose rules are the same as this one');
  }
  if (!isObj(test.modules)) { err('test', '"modules" is missing'); return done([]); }

  const seen = new Set();
  const claim = (id, where) => {
    if (!filled(id)) return err(where, '"id" is missing');
    if (seen.has(id)) err(where, `id "${id}" is used twice; retry tracking needs unique ids`);
    seen.add(id);
  };

  for (const m of Object.keys(test.modules)) if (!MODULES.includes(m)) err('test', `unknown module "${m}"`);

  const blockers = list(spec.unverified).map(u => `rule not confirmed: ${u}`);
  for (const m of MODULES) {
    const mod = test.modules[m];
    if (!mod) { blockers.push(`module ${m} is missing`); continue; }
    noRuleKeys(mod, m);
    if (!Array.isArray(mod.parts) || !mod.parts.length) { err(m, '"parts" is missing or empty'); continue; }
    const rules = spec.modules[m].parts;
    if (rules) {
      const want = rules.map(p => p.id).join(', '), got = mod.parts.map(p => p?.id).join(', ');
      if (want !== got) err(m, `parts must be [${want}] in that order, found [${got}]`);
    } else warnings.push(`${m}: the official split is not confirmed, so part and item counts were not checked`);
    for (const part of mod.parts) checkPart(part, m, rules?.find(r => r.id === part?.id));
  }
  return done(blockers);

  function noRuleKeys(o, where) {
    for (const k of RULE_KEYS) if (k in o) err(where, `"${k}" is an exam rule; it belongs in specs.json`);
  }

  function checkPart(part, m, rule) {
    if (!isObj(part)) return err(m, 'every part must be an object');
    const at = `${m}.${part.id ?? '?'}`;
    noRuleKeys(part, at);
    if (!TYPES.includes(part.type)) return err(at, `unknown type "${part.type}"`);
    if (rule && part.type !== rule.type) return err(at, `type must be ${rule.type}, found ${part.type}`);
    if (!filled(part.instructions)) err(at, '"instructions" is missing');
    if (part.type === 'writing' || part.type === 'speaking') return checkTask(part, at, m, rule);
    if (part.type === 'rewrite') return checkRewrite(part, at, rule);
    if (part.type === 'matching' && rule && !!part.noneOption !== !!rule.noneOption) err(at, `"noneOption" must be ${!!rule.noneOption}`);

    // Everything evidence can quote: reading texts, transcripts, and the ads or headings themselves.
    const texts = new Map();
    for (const t of list(part.texts)) {
      claim(t?.id, `${at} text`);
      let body = t?.body;
      if (m === 'hoeren') {
        const lines = list(t?.lines);
        if (!lines.length || lines.some(l => !filled(l?.speaker) || !filled(l?.text))) {
          err(`${at} text ${t?.id}`, 'needs "lines", each with "speaker" and "text"');
        }
        if (lines.some(l => !['f', 'm'].includes(l?.voice))) err(`${at} text ${t?.id}`, 'every line needs "voice": "f" or "m"');
        body = lines.map(l => l?.text ?? '').join('\n');
      } else if (!filled(body)) err(`${at} text ${t?.id}`, '"body" is missing');
      texts.set(t?.id, squash(body ?? ''));
    }
    let options = null;
    if (SHARED_OPTIONS.includes(part.type)) {
      options = checkOptions(part.options, at, rule?.options);
      if (m === 'lesen') for (const o of list(part.options)) if (filled(o?.text)) texts.set(o.id, squash(o.text));
    }
    // A text or a plan with mistakes in it: its lines can be quoted too.
    if (part.type === 'corrections') texts.set(`${part.id}-rows`, squash(list(part.rows).map(r => r?.text ?? '').join(' ')));
    if (!texts.size || (m === 'hoeren' && !list(part.texts).length)) err(at, '"texts" is missing or empty');
    if (part.sheet && (part.type !== 'notes' || !filled(part.sheet.title) || !filled(part.sheet.body))) err(at, '"sheet" belongs to notes and needs a "title" and a "body"');
    const gaps = (part.sheet ? [part.sheet.body ?? ''] : [...texts.values()]).flatMap(t => [...t.matchAll(/\{([\w-]+)\}/g)].map(x => x[1]));

    const items = list(part.items);
    if (!items.length) return err(at, '"items" is missing or empty');
    if (rule && items.length !== rule.items) err(at, `needs ${rule.items} items, found ${items.length}`);

    const used = new Set();
    for (const item of items) {
      const ia = `${at} item ${item?.id ?? '?'}`;
      if (!isObj(item)) { err(at, 'every item must be an object'); continue; }
      claim(item.id, ia);
      noRuleKeys(item, ia);
      if (!filled(item.prompt)) err(ia, '"prompt" is missing');
      checkAnswer(item, part, rule, options, used, ia);
      checkFeedback(item, m, texts, ia, (gaps.length > 0 && !part.sheet) || part.type === 'offers' || (part.type === 'corrections' && m === 'lesen'));
    }
    if ((gaps.length || part.type === 'gap_text') && gaps.join() !== items.map(i => i?.id).join()) err(at, 'the gaps {id} in the text must be the items, in the same order');
    if (part.type === 'offers') checkOffers(part, items, rule, at);
    if (part.type === 'corrections') checkCorrections(part, items, at);
    if (part.type === 'form') checkForm(part, items, at);
  }

  // Rows by columns; every cell is one item, and a row is either written or ticked.
  function checkOffers(part, items, rule, at) {
    const rows = list(part.rows), columns = list(part.columns);
    if (rows.some(r => !filled(r?.id) || !filled(r?.label)) || columns.some(c => !filled(c?.id) || !filled(c?.text))) err(at, 'rows need "id" and "label", columns "id" and "text"');
    const want = rows.flatMap(r => columns.map(c => `${r.id}/${c.id}`)).join(' '), got = items.map(i => `${i?.row}/${i?.col}`).join(' ');
    if (!rows.length || want !== got) err(at, 'items must fill the table row by row');
    if (rule && items.filter(i => i?.options).length !== rule.ticks) err(at, `needs ${rule.ticks} cells with boxes`);
    for (const r of rows) {
      const ticks = items.filter(i => i?.row === r.id && i.options);
      const boxes = ticks.reduce((n, i) => n + i.options.length, 0), on = ticks.reduce((n, i) => n + list(i.answer).length, 0);
      if (ticks.length && (!on || on === boxes)) err(at, `row "${r.id}" cannot have every box or no box as the answer; it would score 0`);
    }
  }

  // Marked passages, each to be said again with a given word that stays as it is.
  function checkRewrite(part, at, rule) {
    const items = list(part.items), body = list(part.texts).map(t => t?.body ?? '').join('\n');
    for (const t of list(part.texts)) { claim(t?.id, `${at} text`); if (!filled(t?.body)) err(`${at} text ${t?.id}`, '"body" is missing'); }
    if (rule && items.length !== rule.items) err(at, `needs ${rule.items} items, found ${items.length}`);
    if (rule && specs.rubrics[rule.score.rubric].criteria.length !== rule.items) err(at, 'the rubric needs one criterion per item');
    const gaps = [...body.matchAll(/\{([\w-]+)\}/g)].map(x => x[1]);
    if (gaps.join() !== ['0', ...items.map(i => i?.id)].join()) err(at, 'the passages {id} in the text must be {0} for the example and then the items, in the same order');
    for (const [i, item] of [part.example, ...items].entries()) {
      const ia = `${at} ${i ? `item ${item?.id}` : 'example'}`, answers = [item?.answer ?? []].flat();
      if (i) { claim(item?.id, ia); noRuleKeys(item ?? {}, ia); }
      if (!filled(item?.passage) || !filled(item?.word)) { err(ia, 'needs a "passage" and a "word"'); continue; }
      if (!answers.length || !answers.every(filled)) err(ia, '"answer" is missing');
      const has = text => ` ${text.replace(/[.,;:!?„“]/g, '')} `.includes(` ${item.word} `);
      for (const a of answers) if (!has(a)) err(ia, `the word "${item.word}" is not in "${a}"`);
      if (has(item.passage)) err(ia, `the word "${item.word}" is in the passage already`);
    }
  }

  // Every line holds one mistake at most, and the examples are solved already.
  function checkCorrections(part, items, at) {
    const rows = list(part.rows), taken = new Set();
    if (!rows.length || rows.some(r => !filled(r?.text))) return err(at, '"rows" need a "text" each');
    if (!rows.some(r => r.example)) err(at, 'needs an example row');
    for (const [i, r] of rows.entries()) if (r.example !== undefined && !(filled(r.example) && filled(r.wrong) && r.text.includes(r.wrong))) err(`${at} row ${i + 1}`, 'an example needs the "wrong" word of its line');
    for (const item of items) {
      const row = rows[item?.row - 1], ia = `${at} item ${item?.id}`;
      if (!row) { err(ia, `row ${item?.row} does not exist`); continue; }
      if (row.example || taken.has(item.row)) err(ia, `row ${item.row} already has a mistake or an example`);
      taken.add(item.row);
      if (!filled(item.wrong) || row.text.split(item.wrong).length !== 2) err(ia, '"wrong" must be in its line exactly once');
      if (list(item.answer).includes(item.wrong)) err(ia, 'the wrong word cannot be an answer');
      if (!filled(item.trap)) err(ia, '"trap" is missing');
    }
  }

  // The form shows filled-in rows and gaps together; every gap must appear once.
  function checkForm(part, items, at) {
    const rows = list(part.form?.rows);
    if (!filled(part.form?.title) || !rows.length) return err(at, '"form" needs a "title" and "rows"');
    if (rows.some(r => !filled(r?.itemId) && !(filled(r?.label) && filled(r?.value)))) err(at, 'every form row needs "itemId", or "label" and "value"');
    const gaps = rows.map(r => r?.itemId).filter(filled).sort().join(', ');
    const want = items.map(i => i?.id).sort().join(', ');
    if (gaps !== want) err(at, `form gaps [${gaps}] do not match the items [${want}]`);
  }

  function checkOptions(opts, at, count) {
    const ids = new Set();
    if (!Array.isArray(opts) || opts.length < 2) { err(at, '"options" is missing'); return ids; }
    if (count && opts.length !== count) err(at, `needs ${count} options, found ${opts.length}`);
    for (const o of opts) {
      if (!filled(o?.id)) err(at, 'every option needs an "id"');
      else if (ids.has(o.id)) err(at, `option id "${o.id}" is used twice`);
      if (!filled(o?.text) && !filled(o?.icon)) err(at, `option ${o?.id} needs "text" or "icon"`);
      if (filled(o?.icon) && !filled(o?.alt)) err(at, `option ${o.id} has a picture but no "alt"`);
      ids.add(o?.id);
    }
    return ids;
  }

  function checkAnswer(item, part, rule, options, used, at) {
    const a = item.answer;
    const oneOf = allowed => { if (!allowed.includes(a)) err(at, `answer must be ${allowed.map(x => `"${x}"`).join(' or ')}, found ${JSON.stringify(a)}`); };
    switch (part.type) {
      case 'true_false': return oneOf(['richtig', 'falsch']);
      case 'yes_no': return oneOf(['ja', 'nein']);
      case 'multiple_choice': return oneOf([...checkOptions(item.options, at, rule?.options)]);
      case 'mixed': return oneOf(item.options ? [...checkOptions(item.options, at, rule?.options)] : ['richtig', 'falsch']);
      case 'offers': {
        if (!item.options) break;
        const ids = checkOptions(item.options, at, rule?.options);
        if (!Array.isArray(a) || a.some(x => !ids.has(x)) || new Set(a).size !== a.length) err(at, 'answer must be a list of different option ids');
        return;
      }
      case 'grid_single': return oneOf([...options]);
      case 'matching':
      case 'multi_select': {
        const none = part.type === 'matching' && rule?.noneOption;
        oneOf(none ? [...options, 'none'] : [...options]);
        if (used.has(a) && !(rule?.reuse || a === 'none')) err(at, `"${a}" is already the answer to another item`);
        used.add(a);
        return;
      }
      case 'grid_multi':
        if (!Array.isArray(a) || !a.length || a.some(x => !options.has(x)) || new Set(a).size !== a.length) {
          err(at, 'answer must be a list of different option ids');
        } else if (a.length === options.size) err(at, 'answer cannot be every option; that row always scores 0');
        return;
      case 'form':
        if (item.options) return oneOf([...checkOptions(item.options, at)]);
    }
    // notes, form, gap_text, offers, corrections: accepted spellings
    if (!Array.isArray(a) || !a.length || !a.every(filled)) err(at, 'answer must be a list of accepted answers');
  }

  // loose: a gap has no sentence to quote, and a table cell explains itself.
  function checkFeedback(item, m, texts, at, loose) {
    const required = !loose && (m === 'lesen' || m === 'hoeren');
    const quotes = [item.evidence ?? []].flat();
    if (item.textId !== undefined && !texts.has(item.textId)) err(at, `textId "${item.textId}" does not exist in this part`);
    if (required && !quotes.length) err(at, '"evidence" is missing');
    if (required && !filled(item.trap)) err(at, '"trap" is missing');
    // When each option has its own text (two websites), the evidence must come from the correct one.
    const linked = list(item.options).filter(o => o?.textId !== undefined);
    for (const o of linked) if (!texts.has(o.textId)) err(at, `option ${o.id}: textId "${o.textId}" does not exist in this part`);
    const source = item.textId ?? linked.find(o => o.id === item.answer)?.textId;
    const pool = texts.has(source) ? [texts.get(source)] : [...texts.values()];
    for (const q of quotes) {
      if (!filled(q)) err(at, 'evidence is empty');
      else if (!pool.some(t => t.includes(squash(q)))) err(at, `evidence is not word for word in the text: "${q}"`);
    }
    if (item.regional === undefined) return;
    if (!spec.regionalGerman) err(at, `regional notes are not used for ${spec.name}`);
    if (!Array.isArray(item.regional)) return err(at, '"regional" must be a list');
    const words = [...texts.values(), squash(item.prompt ?? '')].join(' ').toLowerCase();
    for (const r of item.regional) {
      if (r?.region !== undefined && !['AT', 'CH', 'DE'].includes(r.region)) err(at, `region must be AT, CH or DE, found "${r.region}"`);
      if (!filled(r?.term) || !filled(r?.standard)) err(at, 'each regional note needs "term" and "standard"');
      else if (!words.includes(r.term.toLowerCase())) err(at, `regional term "${r.term}" is not in this part`);
    }
  }

  // "Choose 4 of 6 topics", "choose one picture", and the role play that follows from it.
  function checkChoice(part, at, m) {
    const options = list(part.choose?.options);
    if (part.choose) {
      if (!(part.choose.count >= 1) || options.length <= part.choose.count) err(at, '"choose" needs a count below the number of options');
      for (const o of options) {
        claim(o?.id, `${at} choice`);
        if (!filled(o?.title) || !filled(o?.sample)) err(`${at} choice ${o?.id}`, 'needs a "title" and a "sample"');
        if (o?.image && !(filled(o.alt) && existsSync(join(ROOT, o.image)))) err(`${at} choice ${o.id}`, 'needs an existing image and an "alt"');
      }
    }
    if (!part.scenes) return;
    const from = list(test.modules[m].parts).find(p => p?.id === part.follows);
    const want = list(from?.choose?.options).map(o => o.id).sort().join(), got = list(part.scenes).map(s => s?.for).sort().join();
    if (!want || want !== got) err(at, `scenes [${got}] do not match the choices of "${part.follows}"`);
    for (const s of list(part.scenes)) {
      if (!filled(s?.situation)) err(`${at} scene ${s?.for}`, '"situation" is missing');
      if (!list(s?.lines).length || s.lines.some(l => !filled(l?.question) || !filled(l?.reply))) err(`${at} scene ${s?.for}`, 'needs "lines" with "question" and "reply"');
    }
  }

  function checkTask(part, at, m, rule) {
    if (list(part.variants).length !== (rule?.variants ?? 0)) return err(at, `needs ${rule?.variants ?? 0} "variants"`);
    if (part.variants) {
      // "follows": the choice was made in an earlier part, and "for" names it.
      const from = part.follows && list(list(test.modules[m].parts).find(p => p?.id === part.follows)?.variants).map(v => v?.id);
      if (part.follows && from.join() !== part.variants.map(v => v?.for).join()) err(at, `variants do not match the topics of "${part.follows}"`);
      for (const v of part.variants) {
        claim(v?.id, `${at} variant`);
        if (!filled(v?.title)) err(`${at} variant ${v?.id}`, '"title" is missing');
        checkTask({ ...part, ...v, variants: undefined }, `${at} variant ${v?.id}`, m);
      }
      return;
    }
    for (const t of list(part.texts)) {
      claim(t?.id, `${at} text`);
      if (!filled(t?.body)) err(`${at} text ${t?.id}`, '"body" is missing');
    }
    if (part.situations !== undefined && (!list(part.situations).length || !part.situations.every(filled))) err(at, '"situations" must list groups of useful phrases');
    checkChoice(part, at, m);
    if (part.partner && (!list(part.partner.lines).length || part.partner.lines.some(l => !filled(l?.question) || !filled(l?.reply)))) err(at, '"partner" needs "lines" with "question" and "reply"');
    for (const p of list(part.pictures)) if (!filled(p?.title) || !filled(p?.alt) || !filled(p?.image) || !existsSync(join(ROOT, p.image))) err(at, 'every picture needs a "title", an existing image and an "alt"');
    if (!filled(part.prompt)) err(at, '"prompt" is missing');
    if (!list(part.points).length || !part.points.every(filled)) err(at, '"points" must list what to cover');
    if (part.type === 'writing' && !filled(part.sample)) err(at, '"sample" answer is missing');
    if (part.type === 'speaking' && (!list(part.phrases).length || !part.phrases.every(filled))) err(at, '"phrases" is missing');
    const topics = list(part.topics);
    if (topics.some(t => !filled(t?.title) || !list(t?.cards).length)) err(at, 'every topic needs a "title" and "cards"');
    for (const c of [...topics.flatMap(t => list(t?.cards)), ...list(part.cards)]) {
      const ca = `${at} card ${c?.id ?? '?'}`;
      claim(c?.id, ca);
      if (!filled(c?.text) && !(filled(c?.icon) && filled(c?.alt))) err(ca, 'needs "text", or "icon" and "alt"');
      if (!filled(c?.question) || !filled(c?.reply)) err(ca, 'needs a sample "question" and "reply"');
    }
  }
}

function main(args) {
  const specs = readJson(join(ROOT, 'src/data/specs.json'));
  const specErrors = validateSpecs(specs);
  let failed = specErrors.length;
  specErrors.forEach(e => console.log(`ERROR ${e}`));
  if (!failed) console.log(`OK    specs.json (${Object.keys(specs.exams).length} exams)`);

  let files = args.map(a => resolve(a));
  if (!files.length) {
    const listed = list(readJson(join(EXAMS, 'index.json')).tests);
    files = listed.map(f => join(EXAMS, f));
    for (const f of readdirSync(EXAMS)) {
      if (f.endsWith('.json') && f !== 'index.json' && !listed.includes(f)) console.log(`WARN  ${f} is not in index.json, so the app will not show it`);
    }
    if (!listed.length) console.log('      no model tests listed yet');
  }

  for (const path of files) {
    const name = basename(path);
    let result;
    try { result = validateExam(readJson(path), specs, name); }
    catch (e) { result = { errors: [`cannot check file: ${e.message}`], warnings: [], blockers: [] }; }
    failed += result.errors.length;
    result.errors.forEach(e => console.log(`ERROR ${name} ${e}`));
    result.warnings.forEach(w => console.log(`WARN  ${name} ${w}`));
    if (result.errors.length) continue;
    console.log(`OK    ${name}: ${result.blockers.length ? 'practice only' : 'ready for a full mock'}`);
    result.blockers.forEach(b => console.log(`        ${b}`));
  }
  if (failed) { console.log(`\n${failed} error(s)`); process.exitCode = 1; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
