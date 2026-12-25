/* ai.js - asks the app's own server function (api/evaluate.js) to grade a text.
   No key is needed or stored here; the server has it. */
(function (GG) {
  'use strict';
  var SITE = 'https://deutschpass-red.vercel.app', PATH = '/api/evaluate';
  var OFF = 'AI grading is not available right now. Please rate yourself with the criteria for now.';

  /* Earlier versions kept the learner's own key here. Nothing uses it any more. */
  try { localStorage.removeItem('gg.gemini.key.v1'); } catch (e) {}

  /* The plain local web server has no functions, so it uses the live ones. */
  function address(host) { return /^(localhost|127\.0\.0\.1):8765$/.test(host) ? SITE + PATH : PATH; }

  /* The talk to rephrase, with its passages in place and numbered. */
  function filledIn(part, body) {
    return body.replace(/\{([\w-]+)\}/g, function (all, id) {
      var at = part.items.map(function (i) { return i.id; }).indexOf(id);
      return at === -1 ? part.example.passage : '(' + (at + 1) + ') [' + part.items[at].passage + ']';
    });
  }

  /* A task from a model test as plain text. */
  function taskText(part) {
    var out = [part.instructions || '', part.prompt || ''];
    (part.texts || []).forEach(function (t) { out.push((t.title ? t.title + '\n' : '') + (part.type === 'rewrite' ? filledIn(part, t.body) : t.body)); });
    (part.pictures || []).forEach(function (p) { out.push('Picture ' + p.title + ' (' + p.alt + ')'); });
    if (part.type === 'rewrite') out.push('Give 2 points for a passage that is correct, keeps the meaning and uses the given word unchanged; ' +
      '1 point if only one small mistake is left; 0 points if the meaning or the given word is lost or nothing was written. ' +
      'Other solutions than the model are fine.\n' + part.items.map(function (it, i) {
        return 'Passage ' + (i + 1) + ' (id i' + (i + 1) + '): "' + it.passage + '" / given word: ' + it.word + ' / model: ' + it.answer[0];
      }).join('\n'));
    if (part.choose) out.push('The candidate chooses ' + part.choose.count + ' of: ' +
      part.choose.options.map(function (o) { return o.title + (o.alt ? ' (' + o.alt + ')' : '') + (o.question ? ' [asked afterwards: ' + o.question + ']' : '');
      }).join('; '));
    if (part.scenes) out.push('Role plays, one of them:\n' + part.scenes.map(function (s) { return '- ' + s.situation; }).join('\n'));
    if (part.points) out.push('Points to cover:\n' + part.points.map(function (p) { return '- ' + p; }).join('\n'));
    /* Speaking cards: the learner drew some of these. */
    var cards = [].concat(part.cards || []);
    (part.topics || []).forEach(function (t) { cards = cards.concat(t.cards); });
    if (cards.length) out.push('Possible cards and model exchanges:\n' + cards.map(function (c) {
      return '- ' + (c.text || c.alt) + ': ' + c.question + ' / ' + c.reply;
    }).join('\n'));
    if (part.partner) out.push('The partner says these lines (after each, a model reply):\n' + part.partner.lines.map(function (l) {
      return '- ' + l.question + ' / ' + l.reply;
    }).join('\n'));
    return out.filter(Boolean).join('\n');
  }

  /* What goes to the server. o: { type, test, parts (one, or all tasks marked on one
     sheet), texts (one per task) } */
  function request(o) {
    var many = o.parts.length > 1;
    function all(list, empty) {
      return many ? list.map(function (t, i) { return 'Task ' + (i + 1) + ':\n' + (t || empty); }).join('\n\n') : list[0] || '';
    }
    var said = o.texts.some(function (t) { return (t || '').trim(); });
    return {
      type: o.type, exam: o.test.body, level: o.test.level, spec: o.test.spec, part: many ? '' : o.parts[0].id,
      prompt: all(o.parts.map(taskText)), userText: said ? all(o.texts, '(nothing said)') : ''
    };
  }

  /* Results saved by versions before the server function look different. */
  function usable(r) { return !!r && typeof r.score === 'number' && Array.isArray(r.criteria); }

  /* A drill task counts from Goethe's pass mark on. */
  var PASS = 60;
  function percent(r) { return Math.round(100 * r.score / r.maxScore); }
  function passed(r) { return usable(r) && percent(r) >= PASS; }

  /* Why a task got 0 in total, in words; '' when no rule was the reason. */
  function zeroText(r) {
    var z = r.score === 0 && r.zero;
    if (!z) return '';
    var name = ((r.criteria || []).filter(function (c) { return c.id === z.id; })[0] || {}).label;
    var why = {
      length: 'Too short: your text has ' + z.words + (z.words === 1 ? ' word' : ' words') + ' and this task needs at least ' + z.min + '. So it gets 0 points in total.',
      topic: 'Off topic: the text does not answer the task. So it gets 0 points in total.',
      criterion: '0 points for "' + name + '" means 0 points for the whole task.',
      language: 'Your answer is not in German. So it gets 0 points in total.'
    }[z.why];
    if (!why) return '';
    return why + ((r.criteria || []).some(function (c) { return c.points > 0; }) ? ' The points below only show how good the rest is.' : '');
  }

  /* How many words an answer needs before it is worth grading: half of what the task
     asks for, or five where it names no number. */
  function wordCount(text) { return (text || '').trim().split(/\s+/).filter(function (w) { return /[a-zäöüß]/i.test(w); }).length; }
  function wordsMissing(text, target) { return Math.max(0, Math.max(5, Math.ceil((target || 0) / 2)) - wordCount(text)); }

  /* With Bangla as a help language the remarks come in English and in Bangla, so that a
     later change of the language needs no second marking. */
  function inLanguage(body) {
    var out = {}, k;
    for (k in body) out[k] = body[k];
    if (GG.Help.langs().indexOf('bn') !== -1) out.lang = 'bn';
    return out;
  }

  function evaluate(body) {
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 65000);
    return fetch(address(location.host), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(inLanguage(body)), signal: abort.signal
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (data) {
        if (!r.ok || !usable(data)) throw new Error((data && typeof data.error === 'string' && data.error) || OFF);
        return data;
      });
    }, function () {
      throw new Error('The AI could not be reached. Check your connection and try again.');
    }).finally(function () { clearTimeout(timer); });
  }

  GG.AI = { address: address, taskText: taskText, request: request, usable: usable, PASS: PASS, percent: percent, passed: passed, zeroText: zeroText,
    wordsMissing: wordsMissing, evaluate: evaluate };
})(window.GG);
