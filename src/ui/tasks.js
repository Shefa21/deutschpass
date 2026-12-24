/* tasks.js - Schreiben and Sprechen: the task screens and the self-assessment.
   render(card, part, o)  o: session, value(key), put(key, v), progress(), save(),
                             locked (no model phrases), rule, rubrics
   assess(o)              o: session, test, spec, rubrics, module, rate(key, points),
                             apply({key: points}), keep(partId, aiResult, node) */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  var UMLAUTS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
  var LEVELS = ['erfüllt', 'teilweise', 'nicht erfüllt'];

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }
  function num(n) { return String(n).replace('.', ','); }

  /* Inserts into whichever of `fields` was used last. */
  function umlautBar(fields) {
    var last = null, bar = el('div', 'umlauts');
    bar.setAttribute('aria-label', 'Umlaute einfügen');
    fields.forEach(function (f) { f.addEventListener('focus', function () { last = f; }); });
    UMLAUTS.forEach(function (ch) {
      var b = button(ch, 'umlaut', function () {
        var f = last || fields[0];
        if (!f || f.disabled) return;
        f.setRangeText(ch, f.selectionStart, f.selectionEnd, 'end');
        f.focus();
        f.dispatchEvent(new Event('input'));
      });
      /* Keep the cursor where it is. */
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      bar.appendChild(b);
    });
    return bar;
  }

  function plain(field) {
    field.lang = 'de';
    field.spellcheck = false;
    field.setAttribute('autocomplete', 'off');
    field.setAttribute('autocorrect', 'off');
    return field;
  }

  function points(list) {
    var ul = el('ul', 'points');
    (list || []).forEach(function (p) { ul.appendChild(el('li', '', p)); });
    return ul;
  }

  /* ---------- Schreiben ------------------------------------------------- */
  function form(card, part, o) {
    var split = el('div', 'split');
    var left = el('div', 'stack');
    (part.texts || []).forEach(function (t) { left.appendChild(GG.Parts.source(t)); });
    var right = el('div', 'stack');
    var sheet = el('div', 'form-sheet');
    sheet.appendChild(el('div', 'form-title', part.form.title));
    var fields = [], number = 0;
    part.form.rows.forEach(function (row) {
      var line = el('div', 'form-row');
      if (!row.itemId) {
        line.appendChild(el('span', 'form-label', row.label));
        line.appendChild(el('span', '', row.value));
        sheet.appendChild(line);
        return;
      }
      var item = part.items.filter(function (i) { return i.id === row.itemId; })[0];
      var label = el('span', 'form-label', '(' + (++number) + ') ' + item.prompt);
      line.appendChild(label);
      if (item.options) {
        var group = el('div', 'choices');
        item.options.forEach(function (c) {
          var b = button(c.text, 'choice' + (o.value(item.id) === c.id ? ' on' : ''), function () {
            o.put(item.id, c.id);
            Array.prototype.forEach.call(group.children, function (x) { x.classList.toggle('on', x === b); });
            o.progress();
          });
          group.appendChild(b);
        });
        line.appendChild(group);
      } else {
        var input = plain(el('input', 'input'));
        input.value = o.value(item.id) || '';
        input.setAttribute('aria-label', item.prompt);
        input.addEventListener('input', function () { o.put(item.id, input.value); o.progress(); });
        fields.push(input);
        line.appendChild(input);
      }
      sheet.appendChild(line);
    });
    right.appendChild(umlautBar(fields));
    right.appendChild(sheet);
    split.appendChild(left);
    split.appendChild(right);
    card.appendChild(split);
  }

  function writing(card, part, o) {
    var split = el('div', 'split');
    var left = el('div', 'source');
    left.appendChild(el('p', '', part.prompt));
    left.appendChild(points(part.points));
    var right = el('div', 'stack');
    var area = plain(el('textarea', 'input editor'));
    area.value = o.value(part.id) || '';
    area.setAttribute('aria-label', 'Dein Text');
    area.placeholder = 'Schreib hier deinen Text …';
    var count = el('div', 'muted sm');
    var target = (o.rule.words || {}).target;
    function recount() {
      var n = GG.Score.words(area.value);
      count.textContent = n + (n === 1 ? ' Wort' : ' Wörter') + (target ? ' · Ziel: etwa ' + target : '');
    }
    area.addEventListener('input', function () {
      /* Blank text counts as no answer. */
      o.put(part.id, area.value.trim() ? area.value : '');
      recount();
      o.progress();
    });
    recount();
    right.appendChild(umlautBar([area]));
    right.appendChild(area);
    right.appendChild(count);
    right.appendChild(button('Bewertungsbogen drucken', 'btn ghost sm self-start', function () {
      printSheet(part, o.rubrics[(o.rule.score || {}).rubric], area.value);
    }));
    split.appendChild(left);
    split.appendChild(right);
    card.appendChild(split);
  }

  /* ---------- Sprechen -------------------------------------------------- */
  function listen(text) {
    return button('🔊 ' + text, 'listen', function () {
      GG.Audio.play([{ voice: 'm', text: text }], function (ok) {
        if (!ok) alert('Keine Sprachausgabe verfügbar.');
      });
    });
  }

  /* A drawn card is kept in the session, so a reload shows the same one. */
  function drawn(o, key, size, skip) {
    var s = o.session;
    s.cards = s.cards || {};
    var i = s.cards[key];
    if (i === undefined || i >= size || i === skip) {
      i = Math.floor(Math.random() * size);
      if (i === skip) i = (i + 1) % size;
      s.cards[key] = i;
      o.save();
    }
    return i;
  }

  function deck(o, key, cards, show, skip) {
    var box = el('div', 'deck');
    function paint() {
      clear(box);
      var i = drawn(o, key, cards.length, skip);
      show(box, cards[i]);
      box.appendChild(button('Neue Karte', 'btn ghost sm self-start', function () {
        o.session.cards[key] = (i + 1) % cards.length === skip ? (i + 2) % cards.length : (i + 1) % cards.length;
        o.save();
        paint();
      }));
    }
    paint();
    return box;
  }

  function cards(card, part, o) {
    if (part.followUps) {
      var asked = el('div', 'deck');
      asked.appendChild(el('div', 'source-title', 'Die Prüfer fragen danach'));
      part.followUps.forEach(function (q) { asked.appendChild(listen(q)); });
      card.appendChild(asked);
    }
    (part.topics || []).forEach(function (topic, t) {
      var grid = el('div', 'split');
      var key = part.id + ':' + t;
      grid.appendChild(deck(o, key, topic.cards, function (box, c) {
        box.appendChild(el('div', 'source-title', topic.title + ' · deine Karte'));
        box.appendChild(el('div', 'word-card', c.text));
      }));
      grid.appendChild(deck(o, key + ':partner', topic.cards, function (box, c) {
        box.appendChild(el('div', 'source-title', topic.title + ' · du wirst gefragt'));
        box.appendChild(listen(c.question));
      }, drawn(o, key, topic.cards.length)));
      card.appendChild(grid);
    });
    if (part.cards) {
      var pair = el('div', 'split');
      pair.appendChild(deck(o, part.id, part.cards, function (box, c) {
        box.appendChild(el('div', 'source-title', 'Deine Karte: bitte um etwas'));
        var picture = el('div', 'word-card picture', c.icon);
        picture.setAttribute('role', 'img');
        picture.setAttribute('aria-label', c.alt);
        box.appendChild(picture);
      }));
      pair.appendChild(deck(o, part.id + ':partner', part.cards, function (box, c) {
        box.appendChild(el('div', 'source-title', 'Du wirst gebeten: reagiere'));
        box.appendChild(listen(c.question));
      }, drawn(o, part.id, part.cards.length)));
      card.appendChild(pair);
    }
  }

  function clipKey(session, partId) { return session.testId + ':' + partId; }

  function player(key) {
    var audio = el('audio', 'clip');
    audio.controls = true;
    audio.hidden = true;
    GG.Recorder.watch(key, function (url) { audio.src = url; audio.hidden = false; });
    return audio;
  }

  function recorder(part, o) {
    var box = el('div', 'recorder');
    var key = clipKey(o.session, part.id);
    var note = el('div', 'muted sm');
    function mark(v) { o.put(part.id, v); o.progress(); done.classList.toggle('on', !!v); done.textContent = v ? 'Erledigt ✓' : 'Ohne Aufnahme erledigt'; }

    var done = button('', 'chip toggle', function () { mark(o.value(part.id) ? '' : 'done'); });
    var rec = button('● Aufnehmen', 'btn', function () {
      if (GG.Recorder.recording(key)) {
        GG.Recorder.stop();
        rec.textContent = '● Neu aufnehmen';
        note.textContent = '';
        return;
      }
      rec.disabled = true;
      GG.Audio.stop();
      GG.Recorder.start(key, function (ok) {
        rec.disabled = false;
        if (!ok) { note.textContent = 'Kein Zugriff auf das Mikrofon. Erlaube ihn im Browser oder sprich ohne Aufnahme.'; return; }
        rec.textContent = '■ Stopp';
        note.textContent = 'Aufnahme läuft …';
        mark('recorded');
      });
    });
    var row = el('div', 'row gap wrap');
    if (GG.Recorder.supported()) row.appendChild(rec);
    else note.textContent = 'Dieser Browser kann nicht aufnehmen.';
    row.appendChild(done);
    box.appendChild(row);
    box.appendChild(note);
    box.appendChild(player(key));
    box.appendChild(el('div', 'muted xs', 'Die Aufnahme bleibt nur in diesem Tab und ist nach dem Neuladen weg.'));
    var v = o.value(part.id);
    done.classList.toggle('on', !!v);
    done.textContent = v ? 'Erledigt ✓' : 'Ohne Aufnahme erledigt';
    return box;
  }

  function speaking(card, part, o) {
    card.appendChild(el('p', '', part.prompt));
    card.appendChild(points(part.points));
    cards(card, part, o);
    card.appendChild(recorder(part, o));
    if (!part.phrases) return;
    if (o.locked) {
      card.appendChild(el('p', 'muted sm', '🔒 Redemittel sind in der Prüfung gesperrt.'));
      return;
    }
    var bank = el('details', 'phrases');
    bank.appendChild(el('summary', '', 'Redemittel zeigen'));
    part.phrases.forEach(function (p) { bank.appendChild(listen(p)); });
    card.appendChild(bank);
  }

  function render(card, part, o) {
    if (part.type === 'form') form(card, part, o);
    else if (part.type === 'writing') writing(card, part, o);
    else if (part.type === 'speaking') speaking(card, part, o);
    else card.appendChild(el('p', 'muted', 'Dieser Aufgabentyp wird noch nicht unterstützt.'));
  }

  /* ---------- printable rubric ------------------------------------------ */
  function printSheet(part, rubric, text) {
    var old = document.querySelector('.print-sheet');
    if (old) old.remove();
    var sheet = el('div', 'print-sheet');
    sheet.appendChild(el('h1', '', 'Schreiben: Bewertungsbogen'));
    sheet.appendChild(el('p', '', part.prompt));
    sheet.appendChild(points(part.points));
    sheet.appendChild(el('h2', '', 'Text (' + GG.Score.words(text) + ' Wörter)'));
    sheet.appendChild(el('div', 'print-text', text || ''));
    if (rubric) {
      var table = el('table');
      rubric.criteria.forEach(function (c) {
        var tr = el('tr');
        tr.appendChild(el('td', '', c.label));
        c.steps.forEach(function (step, i) {
          tr.appendChild(el('td', '', '☐ ' + num(step) + (c.steps.length === 3 ? ' ' + LEVELS[i] : '')));
        });
        table.appendChild(tr);
      });
      sheet.appendChild(table);
      sheet.appendChild(el('p', '', 'Summe: ______ / ' + num(rubric.max)));
    }
    document.body.appendChild(sheet);
    window.print();
  }

  /* ---------- after the module ------------------------------------------ */
  function criteria(box, part, rubric, o) {
    var self = o.session.self || {};
    rubric.criteria.forEach(function (c) {
      var key = part.id + ':' + c.id;
      var row = el('div', 'criterion');
      row.appendChild(el('span', '', c.label));
      var steps = el('div', 'choices');
      c.steps.forEach(function (step, i) {
        var b = button(num(step) + (c.steps.length === 3 ? ' · ' + LEVELS[i] : ''),
          'choice' + (self[key] === step ? ' on' : ''), function () { o.rate(key, step); });
        b.setAttribute('aria-pressed', self[key] === step ? 'true' : 'false');
        steps.appendChild(b);
      });
      row.appendChild(steps);
      box.appendChild(row);
    });
  }

  function aiPanel(o, part, rubric, text) {
    var result = (o.session.ai || {})[part.id];
    var group = o.spec.groups.filter(function (g) { return g.modules.indexOf(o.module) !== -1; })[0];
    return GG.AiUI.panel({
      id: o.session.testId + ':' + part.id,
      result: result,
      pass: group ? Math.round(100 * group.pass / group.max) : 0,
      request: { exam: o.spec.name, part: part, rubric: rubric, text: text },
      blob: GG.Recorder.blob(clipKey(o.session, part.id)),
      keep: function (r, node) { o.keep(part.id, r, node); },
      apply: function () {
        var points = {};
        result.criteria.forEach(function (c) { points[part.id + ':' + c.id] = c.points; });
        o.apply(points);
      }
    });
  }

  function model(part) {
    var d = el('details', 'phrases');
    d.appendChild(el('summary', '', 'Beispiele ansehen'));
    var all = [].concat(part.cards || []);
    (part.topics || []).forEach(function (t) { all = all.concat(t.cards); });
    all.forEach(function (c) { d.appendChild(el('p', '', (c.icon ? c.icon + ' ' : '') + c.question + ' – ' + c.reply)); });
    (part.phrases || []).forEach(function (p) { d.appendChild(el('p', '', p)); });
    return d;
  }

  function assess(o) {
    var m = o.module;
    var card = el('div', 'card');
    card.appendChild(el('h2', '', 'Selbstbewertung: ' + GG.ExamNames[m]));
    card.appendChild(el('p', 'muted sm', 'Sei streng mit dir. Erst wenn alle Kriterien bewertet sind, zählt das Modul.'));
    var answers = o.session.answers;
    o.test.modules[m].parts.forEach(function (part, n) {
      var box = el('div', 'question-box');
      box.appendChild(el('div', 'question', 'Teil ' + (n + 1)));
      var rule = o.spec.modules[m].parts.filter(function (r) { return r.id === part.id; })[0] || { score: {} };
      var rubric = o.rubrics[rule.score.rubric];
      var value = answers[part.id] ? answers[part.id].value : '';

      if (part.type === 'form') {
        part.items.forEach(function (item, i) {
          box.appendChild(el('div', '', '(' + (i + 1) + ') ' + item.prompt));
          box.appendChild(GG.Parts.feedback(part, item, answers[item.id] ? answers[item.id].value : undefined, false));
        });
      } else if (part.type === 'writing') {
        box.appendChild(el('p', '', part.prompt));
        box.appendChild(points(part.points));
        var split = el('div', 'split');
        var mine = el('div', 'source');
        mine.appendChild(el('div', 'source-title', 'Dein Text · ' + GG.Score.words(value) + ' Wörter'));
        mine.appendChild(el('div', 'source-body', value || 'Kein Text: 0 Punkte.'));
        var sample = el('div', 'source');
        sample.appendChild(el('div', 'source-title', 'Beispiel'));
        sample.appendChild(el('div', 'source-body', part.sample));
        split.appendChild(mine);
        split.appendChild(sample);
        box.appendChild(split);
        if (rubric && value) {
          criteria(box, part, rubric, o);
          box.appendChild(aiPanel(o, part, rubric, value));
        }
        box.appendChild(button('Bewertungsbogen drucken', 'btn ghost sm self-start', function () {
          printSheet(part, rubric, value);
        }));
      } else {
        box.appendChild(el('p', '', part.prompt));
        box.appendChild(player(clipKey(o.session, part.id)));
        box.appendChild(model(part));
        if (rubric) {
          criteria(box, part, rubric, o);
          box.appendChild(aiPanel(o, part, rubric, ''));
        }
      }
      card.appendChild(box);
    });
    return card;
  }

  GG.Tasks = { render: render, assess: assess };
})(window.GG);
