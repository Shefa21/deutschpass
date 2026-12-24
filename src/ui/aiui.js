/* aiui.js - the Gemini buttons, the scorecard and the key setting. Everything a
   model returns is inserted as text, never as HTML. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;
  var pending = {};

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }

  function copy(text, note) {
    function fallback() {
      var area = el('textarea', 'input');
      area.value = text;
      area.rows = 8;
      clear(note);
      note.appendChild(el('div', '', 'Copy this text by hand:'));
      note.appendChild(area);
      area.select();
    }
    if (!navigator.clipboard) return fallback();
    navigator.clipboard.writeText(text).then(function () { note.textContent = 'Copied. Paste it into Claude or Gemini.'; }, fallback);
  }

  function scoreBox(result, pass) {
    var box = el('div', 'ai-card');
    var pct = Math.round(100 * result.points / result.max);
    box.appendChild(el('b', '', 'KI-Schätzung: ' + String(result.points).replace('.', ',') + ' von ' + result.max +
      ' (' + pct + ' %)' + (pass ? ' · ' + (pct >= pass ? 'über' : 'unter') + ' der Bestehensgrenze von ' + pass + ' %' : '')));
    box.lang = 'en';
    result.criteria.forEach(function (c) {
      box.appendChild(el('div', '', c.label + ': ' + (c.points === 'fail' ? 'Thema verfehlt, 0 Punkte' : String(c.points).replace('.', ',')) + '. ' + c.reason));
    });
    if (result.length) box.appendChild(el('div', '', 'Textlänge: ' + result.length + '. The text is shorter than the exam asks.'));
    [['Task', 'taskFulfillment'], ['Coherence', 'coherence'], ['Vocabulary', 'vocabulary'], ['Grammar', 'grammar'],
      ['Pronunciation', 'pronunciation'], ['Heard', 'transcript']].forEach(function (f) {
      if (result[f[1]]) box.appendChild(el('div', '', f[0] + ': ' + result[f[1]]));
    });
    if ((result.corrections || []).length) {
      box.appendChild(el('b', '', 'Corrections'));
      result.corrections.forEach(function (c) {
        var row = el('div');
        row.appendChild(el('del', '', c.original));
        row.appendChild(document.createTextNode(' → '));
        row.appendChild(el('ins', '', c.corrected));
        row.appendChild(el('div', 'muted sm', c.why));
        box.appendChild(row);
      });
    }
    box.appendChild(el('b', '', 'Tips'));
    var ul = el('ul', 'points');
    (result.tips || []).forEach(function (t) { ul.appendChild(el('li', '', t)); });
    box.appendChild(ul);
    return box;
  }

  /* o: {id, result, pass, request: {exam, part or parts, rubric, text}, blobs (one per task),
         keep(result, node), apply()} */
  function panel(o) {
    var box = el('div', 'stack ai-panel');
    var speaking = !!o.request.parts || o.request.part.type === 'speaking';
    var note = el('div', 'muted sm');
    note.setAttribute('role', 'status');
    var missing = speaking && !(o.blobs || []).every(Boolean);

    var grade = button(o.result ? 'Neu bewerten lassen' : 'Mit Gemini bewerten', 'btn', function () {
      if (!GG.AI.getKey()) { note.textContent = 'Add your Gemini API key in Settings (⚙) first.'; return; }
      pending[o.id] = true;
      grade.disabled = true;
      note.textContent = 'Gemini is grading … this can take a minute.';
      GG.AI.grade(o.request, speaking ? o.blobs : null).then(function (result) {
        delete pending[o.id];
        o.keep(result, box);
      }, function (e) {
        delete pending[o.id];
        grade.disabled = false;
        note.textContent = e.message;
      });
    });
    grade.disabled = missing || !!pending[o.id];

    var row = el('div', 'row gap wrap');
    row.appendChild(grade);
    row.appendChild(button('Prompt für Claude/Gemini kopieren', 'btn ghost', function () {
      var text = GG.AI.gradingPrompt(o.request);
      if (speaking) text = text.replace(/The candidate's recordings? (is|are) the attached audio[^.]*\./, 'I will attach my recording to this chat.');
      copy(text, note);
    }));
    box.appendChild(row);
    box.appendChild(el('div', 'muted xs', missing ? (o.request.parts ? 'Zum Bewerten brauchst du eine Aufnahme von jeder Aufgabe.' : 'Zum Bewerten brauchst du zuerst eine Aufnahme.')
      : (speaking ? 'Your recording' : 'Your text') + ' is sent to Google only when you press the button.'));
    box.appendChild(note);
    if (o.result) {
      box.appendChild(scoreBox(o.result, o.pass));
      box.appendChild(button('Diese Punkte übernehmen', 'btn primary self-start', o.apply));
    }
    return box;
  }

  function explainButton(prompt) {
    var box = el('div', 'stack');
    var out = el('div', 'why ai-text');
    out.lang = 'en';
    out.hidden = true;
    var b = button('Gemini genauer erklären lassen', 'btn ghost sm self-start', function () {
      out.hidden = false;
      b.disabled = true;
      out.textContent = 'Asking Gemini …';
      GG.AI.explain(prompt).then(function (text) {
        out.textContent = text.replace(/\*\*/g, '');
      }, function (e) {
        out.textContent = e.message;
        b.disabled = false;
      });
    });
    box.appendChild(b);
    box.appendChild(out);
    return box;
  }

  /* The section in the settings panel. */
  function settings(box) {
    box.appendChild(el('div', 'sep'));
    box.appendChild(el('h3', '', 'KI-Bewertung (optional)'));
    var has = !!GG.AI.getKey();
    var info = el('div', 'muted sm');
    info.lang = 'en';
    info.appendChild(document.createTextNode('Use your own free Gemini API key. Get one at '));
    var link = el('a', '', 'aistudio.google.com/apikey');
    link.href = 'https://aistudio.google.com/apikey';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    info.appendChild(link);
    info.appendChild(document.createTextNode('. The key is stored in this browser only and is not synced.'));
    box.appendChild(info);
    var warn = el('div', 'muted xs', 'On the free tier Google may use what you send to improve its products, and people may read it: ' +
      'do not include personal details. Google\'s terms require age 18+, and paid access for apps offered to users in the EEA, UK or Switzerland.');
    warn.lang = 'en';
    box.appendChild(warn);

    var form = el('form', 'authform');
    var input = el('input', 'input sm');
    input.type = 'password';
    input.autocomplete = 'off';
    input.placeholder = has ? 'Key saved (paste to replace)' : 'Gemini API key';
    input.setAttribute('aria-label', 'Gemini API key');
    var row = el('div', 'row gap');
    var save = el('button', 'btn primary sm', 'Speichern');
    save.type = 'submit';
    row.appendChild(save);
    var state = el('div', 'muted sm', has ? 'Key saved ✓' : '');
    if (has) {
      var remove = button('Entfernen', 'btn ghost sm danger', function () {
        GG.AI.setKey('');
        state.textContent = 'Key removed.';
        input.placeholder = 'Gemini API key';
        remove.remove();
      });
      remove.type = 'button';
      row.appendChild(remove);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      GG.AI.setKey(v);
      input.value = '';
      input.placeholder = 'Key saved (paste to replace)';
      state.textContent = 'Key saved ✓';
    });
    form.appendChild(input);
    form.appendChild(row);
    form.appendChild(state);
    box.appendChild(form);
  }

  GG.AiUI = { panel: panel, explainButton: explainButton, settings: settings };
})(window.GG);
