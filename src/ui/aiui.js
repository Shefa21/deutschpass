/* aiui.js - the "Evaluate with AI" button, the scorecard, and what was said as text.
   Everything a model returns is inserted as text, never as HTML. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;
  var pending = {};

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  /* The same rule as the notes drawer: nothing helps while a mock's clock runs. */
  function locked() { return !GG.Drawer.allowed(GG.ExamStore.session(), false, Date.now()); }

  function block(cls, title) {
    var b = el('div', cls);
    b.appendChild(el('b', '', title));
    return b;
  }

  /* The remarks are written in English; menus.js shows the Bangla that came with them. */
  function teach(r) {
    function one(from, name) { GG.Menus.teach(from[name], from[name + 'Bn']); }
    one(r, 'justification');
    one(r, 'tip');
    r.criteria.forEach(function (c) { one(c, 'reason'); });
    (r.corrections || []).forEach(function (c) { one(c, 'explanation'); });
  }

  function scoreBox(r, pass) {
    teach(r);
    var box = el('div', 'ai-card');
    box.lang = 'en';
    var pct = Math.round(100 * r.score / r.maxScore);
    var top = el('div', 'ai-top');
    var points = el('div', 'ai-score', String(r.score));
    points.appendChild(el('span', '', ' / ' + r.maxScore));
    top.appendChild(points);
    var text = el('div', 'ai-why');
    text.appendChild(el('div', 'muted sm', 'AI estimate · ' + pct + ' %' + (pass && r.official && !(r.notRated || []).length ? ' · ' + (pct >= pass ? 'above' : 'below') + ' the ' + pass + ' % pass mark' : '')));
    text.appendChild(el('div', '', r.justification));
    top.appendChild(text);
    box.appendChild(top);
    var zero = GG.AI.zeroText(r);
    if (zero) box.appendChild(el('div', 'ai-zero', zero));
    if (!r.official) box.appendChild(el('div', 'muted xs', 'Practice points: this level has no confirmed official points table in the app yet, so every criterion counts 0 to 5.'));

    var list = el('ul', 'ai-criteria');
    r.criteria.forEach(function (c) {
      var li = el('li');
      li.appendChild(el('b', '', c.label));
      li.appendChild(el('span', 'ai-points', c.points === 'fail' ? 'off topic: 0 in total' : String(c.points)));
      li.appendChild(el('span', 'muted sm', c.reason));
      list.appendChild(li);
    });
    box.appendChild(list);
    if ((r.notRated || []).length) box.appendChild(el('div', 'muted xs', 'Not rated, because only text is sent: ' + r.notRated.join(', ') + '. Rate that yourself.'));

    var fixes = block('ai-block', 'Corrections');
    (r.corrections || []).forEach(function (c) {
      var row = el('div', 'ai-fix');
      var line = el('div');
      line.lang = 'de';
      line.appendChild(el('del', '', c.original));
      line.appendChild(document.createTextNode(' → '));
      line.appendChild(el('ins', '', c.corrected));
      row.appendChild(line);
      row.appendChild(el('div', 'muted sm', c.explanation));
      fixes.appendChild(row);
    });
    if (!(r.corrections || []).length) fixes.appendChild(el('div', 'muted sm', 'No mistakes found. Well done!'));
    box.appendChild(fixes);

    if (r.betterAnswer) {
      var better = block('ai-block ai-better', 'A better answer');
      var german = el('div', 'ai-text', r.betterAnswer);
      german.lang = 'de';
      better.appendChild(german);
      box.appendChild(better);
    }
    if (r.tip) {
      var tip = block('ai-block ai-tip', 'Next step');
      tip.appendChild(el('div', '', r.tip));
      box.appendChild(tip);
    }
    return box;
  }

  /* What was said, as text to correct. o: { label, get(), set(text) } */
  function transcript(o) {
    var box = el('div', 'stack transcript');
    box.lang = 'en';
    var area = el('textarea', 'input');
    area.rows = 4;
    area.lang = 'de';
    area.maxLength = 3500;
    area.value = o.get() || '';
    area.setAttribute('aria-label', o.label);
    area.placeholder = 'Speak or type your German here …';
    area.addEventListener('input', function () { o.set(area.value); });
    box.appendChild(el('div', 'muted sm', o.label));
    box.appendChild(area);
    if (!GG.Dictation.supported()) {
      box.appendChild(el('div', 'muted xs', 'This browser cannot turn speech into text. Type what you said, or use Chrome or Edge.'));
      return box;
    }
    var on = false, note = el('span', 'muted sm');
    note.setAttribute('role', 'status');
    function show(now, text) { on = now; mic.textContent = on ? '■ Stop' : '🎤 Speak'; mic.setAttribute('aria-pressed', String(on)); note.textContent = text; }
    var mic = button('🎤 Speak', 'btn sm', function () {
      if (on) { GG.Dictation.stop(); show(false, 'Check the text and correct what was heard wrongly.'); return; }
      GG.Speech.stop();
      var before = area.value.trim();
      show(true, 'Listening … speak German.');
      GG.Dictation.start(function (text) {
        area.value = (before ? before + ' ' : '') + text;
        o.set(area.value);
      }, function (error) {
        show(false, error === 'not-allowed' ? 'The microphone was not allowed. You can type instead.'
          : 'Speech recognition stopped. Try again, or type instead.');
      });
    });
    var row = el('div', 'row gap wrap');
    row.appendChild(mic);
    row.appendChild(note);
    box.appendChild(row);
    return box;
  }

  /* o: { id, result, pass, spoken: [transcript options], request(): body for GG.AI.evaluate,
         keep(result, node, body), apply() }
     In a drill also: label (of the one button that hands the answer in), refuse(body): why it
     is too early to grade, verdict: { ok, title, text }, failed: added to an error. */
  function panel(o) {
    var box = el('div', 'stack ai-panel');
    var old = GG.AI.usable(o.result) ? o.result : null;
    (o.spoken || []).forEach(function (t) { box.appendChild(transcript(t)); });

    var note = el('div', 'sm ai-note');
    note.lang = 'en';
    note.setAttribute('role', 'status');
    var go = button(o.label || (old ? 'Evaluate again with AI' : 'Evaluate with AI'),
      'btn' + (o.label ? (o.verdict && o.verdict.ok ? '' : ' primary') + ' wide' : (old ? '' : ' primary') + ' self-start'), function () {
      GG.Dictation.stop();
      if (locked()) { note.textContent = 'AI grading is locked while your timed mock is running.'; return; }
      var body = o.request();
      if (!body.userText.trim()) { note.textContent = o.spoken ? 'Say or type your answer first.' : 'Write your text first.'; return; }
      var early = o.refuse && o.refuse(body);
      if (early) { note.textContent = early; return; }
      pending[o.id] = true;
      go.disabled = true;
      note.textContent = 'Reading your answer … this can take up to a minute.';
      GG.AI.evaluate(body).then(function (result) {
        delete pending[o.id];
        note.textContent = '';
        o.keep(result, box, body);
      }, function (e) {
        delete pending[o.id];
        go.disabled = false;
        note.textContent = e.message + (o.failed ? ' ' + o.failed : '');
      });
    });
    if (!o.label) go.lang = 'en';
    go.disabled = !!pending[o.id];
    box.appendChild(go);
    box.appendChild(note);
    var privacy = el('div', 'muted xs', 'Only this task and your text are sent, to Google Gemini, when you press the button. Google may use them to improve its products, so leave out personal details.');
    privacy.lang = 'en';
    box.appendChild(privacy);
    if (o.verdict) {
      var v = block('ai-verdict ' + (o.verdict.ok ? 'ok' : 'no'), o.verdict.title);
      v.lang = 'en';
      v.setAttribute('role', 'status');
      v.appendChild(el('span', '', o.verdict.text));
      box.appendChild(v);
    }
    if (old) {
      box.appendChild(scoreBox(old, o.pass));
      if (o.apply) box.appendChild(button('Diese Punkte übernehmen', 'btn primary self-start', o.apply));
    }
    return box;
  }

  /* For questions with a right answer: the question as a text for any AI chat. */
  function copyButton(write) {
    var box = el('div', 'stack');
    var note = el('div', 'muted sm');
    note.lang = 'en';
    note.setAttribute('role', 'status');
    function byHand() {
      var area = el('textarea', 'input');
      area.value = write();
      area.rows = 8;
      clear(note);
      note.appendChild(el('div', '', 'Copy this text by hand:'));
      note.appendChild(area);
      area.select();
    }
    var b = button('Copy question for an AI chat', 'btn ghost sm self-start', function () {
      if (!navigator.clipboard) return byHand();
      navigator.clipboard.writeText(write()).then(function () { note.textContent = 'Copied. Paste it into any AI chat to have it explained further.'; }, byHand);
    });
    b.lang = 'en';
    box.appendChild(b);
    box.appendChild(note);
    return box;
  }

  GG.AiUI = { panel: panel, copyButton: copyButton, locked: locked };
})(window.GG);
