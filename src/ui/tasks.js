/* tasks.js - Schreiben and Sprechen: the task screens and the self-assessment.
   render(card, part, o)  o: session, value(key), put(key, v), progress(), save(),
                             locked (no model phrases), rule, rubrics, parts (the
                             whole module), prep (preparation time: look, do not speak)
   assess(o)              o: session, test, spec, rubrics, module, rate(key, points),
                             apply({key: points}), keep(partId, aiResult, node) */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  var LEVELS = ['erfüllt', 'teilweise', 'nicht erfüllt'];

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }
  function num(n) { return String(n).replace('.', ','); }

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
    right.appendChild(GG.Umlaut.bar(fields));
    right.appendChild(sheet);
    split.appendChild(left);
    split.appendChild(right);
    card.appendChild(split);
  }

  /* A talk with ten marked passages: each is written again with a given word. */
  function passages(part, t) {
    var box = el('div', 'source'), body = el('div', 'source-body');
    if (t.title) box.appendChild(el('div', 'source-title', t.title));
    t.body.split(/(\{[\w-]+\})/).forEach(function (piece) {
      var at = part.items.map(function (i) { return '{' + i.id + '}'; }).indexOf(piece);
      if (at === -1 && piece !== '{0}') return body.appendChild(document.createTextNode(piece));
      var m = el('span', 'passage' + (at === -1 ? ' passage-example' : ''));
      m.appendChild(el('sup', 'gap-no', String(at + 1)));
      m.appendChild(document.createTextNode((at === -1 ? part.example : part.items[at]).passage));
      body.appendChild(m);
    });
    box.appendChild(body);
    return box;
  }
  /* The word that has to stay as it is, and the passage it replaces. */
  function given(item, n) {
    var head = el('div', 'again-head');
    head.appendChild(el('span', 'again-no', String(n)));
    head.appendChild(el('b', 'again-word', item.word));
    head.appendChild(el('span', 'again-old', item.passage));
    return head;
  }
  function rewrite(card, part, o) {
    var split = el('div', 'split'), left = el('div', 'stack'), right = el('div', 'stack'), fields = [];
    part.texts.forEach(function (t) { left.appendChild(passages(part, t)); });
    var list = el('div', 'again');
    var first = el('div', 'again-row again-example');
    first.appendChild(given(part.example, 0));
    first.appendChild(el('div', 'again-solution', part.example.answer));
    list.appendChild(first);
    part.items.forEach(function (item, i) {
      var row = el('div', 'again-row');
      row.appendChild(given(item, i + 1));
      var area = plain(el('textarea', 'input again-input'));
      area.rows = 2;
      area.value = o.value(item.id) || '';
      area.setAttribute('aria-label', 'Passage ' + (i + 1) + ' mit „' + item.word + '“');
      area.addEventListener('input', function () { o.put(item.id, area.value.trim() ? area.value : ''); o.progress(); });
      fields.push(area);
      row.appendChild(area);
      list.appendChild(row);
    });
    right.appendChild(GG.Umlaut.bar(fields));
    right.appendChild(list);
    split.appendChild(left);
    split.appendChild(right);
    card.appendChild(split);
  }

  function writing(card, part, o) {
    if (part.variants) versions(card, part, o, sheet); else sheet(card, part, o);
  }

  /* Tasks to choose from: a text stays when the learner changes their mind. A part that
     follows another one uses the choice made there and shows it only while it is open. */
  function versions(card, part, o, show) {
    var from = part.follows ? o.parts.filter(function (p) { return p.id === part.follows; })[0] : part;
    var inner = el('div', 'stack');
    var pick = chooser({ id: from.id, choose: { count: 1, options: from.variants } }, o, paint);
    pick.firstChild.remove();
    card.appendChild(pick);
    card.appendChild(inner);
    function paint() {
      clear(inner);
      var chosen = GG.Session.variant(part, o.session);
      pick.hidden = from !== part && !!chosen;
      if (chosen) show(inner, chosen, o);
      else inner.appendChild(el('p', 'muted sm', part.prompt || 'Wählen Sie zuerst eine Aufgabe.'));
    }
    paint();
  }

  function sheet(card, part, o) {
    var split = el('div', 'split');
    var left = el('div', 'stack');
    var task = el('div', 'source');
    task.appendChild(el('p', '', part.prompt));
    left.appendChild(task);
    (part.texts || []).forEach(function (t) { left.appendChild(GG.Parts.source(t)); });
    (part.texts ? left.appendChild(el('div', 'source')) : task).appendChild(points(part.points));
    var right = el('div', 'stack desk');
    var area = plain(el('textarea', 'input editor'));
    area.value = o.value(part.id) || '';
    area.setAttribute('aria-label', 'Dein Text');
    area.placeholder = 'Schreib hier deinen Text …';
    var count = el('div', 'muted sm');
    var target = (o.rule.words || {}).target, least = (o.rule.words || {}).atLeast;
    function recount() {
      var n = GG.Score.words(area.value);
      count.textContent = n + (n === 1 ? ' Wort' : ' Wörter') + (target ? (least ? ' · Ziel: mindestens ' : ' · Ziel: etwa ') + target : '');
    }
    area.addEventListener('input', function () {
      /* Blank text counts as no answer. */
      o.put(part.id, area.value.trim() ? area.value : '');
      recount();
      o.progress();
    });
    recount();
    right.appendChild(GG.Umlaut.bar([area]));
    right.appendChild(area);
    right.appendChild(count);
    right.appendChild(button('Bewertungsbogen drucken', 'btn ghost sm self-start', function () {
      printSheet(part, o.rubrics[(o.rule.score || {}).rubric], area.value, target);
    }));
    split.appendChild(left);
    split.appendChild(right);
    card.appendChild(split);
    phrases(card, part, o, 'schreiben');
  }

  /* The phrase bank: the task's own phrases, then the ones for its situations.
     A mock says that it is locked instead. */
  function phrases(card, part, o, skill) {
    if (!part.phrases && !part.situations) return;
    if (o.locked) {
      card.appendChild(el('p', 'muted sm', '🔒 Redemittel sind in der Prüfung gesperrt.'));
      return;
    }
    var bank = el('details', 'phrases');
    bank.appendChild(el('summary', '', 'Redemittel zeigen'));
    (part.phrases || []).forEach(function (p) { bank.appendChild(listen(p)); });
    if (part.situations) bank.appendChild(GG.Phrases.bank(part.situations, skill));
    card.appendChild(bank);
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

  /* ---------- choosing topics or a picture ------------------------------ */
  function picked(o, part) {
    var ids = (o.session.picks || {})[part.id] || [];
    return part.choose.options.filter(function (x) { return ids.indexOf(x.id) !== -1; });
  }

  /* change() runs after every choice. */
  function chooser(part, o, change) {
    var count = part.choose.count, box = el('div', 'stack');
    var note = el('div', 'muted sm');
    var grid = el('div', part.choose.options.some(function (x) { return x.image; }) ? 'pick-pictures' : 'choices');
    function paint() {
      var chosen = picked(o, part);
      note.textContent = chosen.length + ' von ' + count + ' gewählt';
      part.choose.options.forEach(function (x, i) {
        var on = chosen.indexOf(x) !== -1, b = grid.children[i];
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        b.disabled = !on && count > 1 && chosen.length >= count;
      });
    }
    part.choose.options.forEach(function (x, i) {
      var b = button('', x.image ? 'pick-picture' : 'choice', function () {
        o.session.picks = o.session.picks || {};
        var ids = picked(o, part).map(function (p) { return p.id; }), at = ids.indexOf(x.id);
        if (count === 1) ids = [x.id];
        else if (at === -1) ids.push(x.id);
        else ids.splice(at, 1);
        o.session.picks[part.id] = ids;
        o.save();
        paint();
        if (change) change();
      });
      if (x.image) {
        var img = el('img');
        img.src = x.image;
        img.alt = 'Bild ' + (i + 1) + ': ' + x.alt;
        b.appendChild(img);
        b.appendChild(el('span', '', 'Bild ' + (i + 1)));
      } else b.appendChild(el('span', '', x.title));
      grid.appendChild(b);
    });
    paint();
    box.appendChild(note);
    box.appendChild(grid);
    return box;
  }

  function choosing(card, part, o) {
    var asked = el('div', 'deck');
    function paint() {
      var list = picked(o, part).filter(function (x) { return x.question; });
      clear(asked);
      asked.hidden = o.prep || !list.length;
      asked.appendChild(el('div', 'source-title', part.choose.count === 1 ? 'Die Prüfer fragen danach' : 'Das fragt deine Gesprächspartnerin vielleicht'));
      list.forEach(function (x) { asked.appendChild(listen(x.question)); });
    }
    card.appendChild(chooser(part, o, paint));
    paint();
    card.appendChild(asked);
  }

  /* What the other person says, heard line by line and not shown. */
  function partnerLines(box, title, lines) {
    box.appendChild(el('div', 'source-title', title));
    lines.forEach(function (l, i) {
      var b = listen(l.question);
      b.textContent = '🔊 ' + (i + 1) + '. Satz';
      box.appendChild(b);
    });
    return box;
  }

  /* Planning together: the learner's own calendar, and a partner with another one. */
  function planning(card, part, o) {
    var split = el('div', 'split');
    (part.pictures || []).forEach(function (p) {
      var fig = el('figure', 'deck'), img = el('img', 'scene-picture');
      img.src = p.image;
      img.alt = p.alt;
      fig.appendChild(img);
      fig.appendChild(el('figcaption', 'source-title', p.title));
      split.appendChild(fig);
    });
    (part.texts || []).forEach(function (t) { split.appendChild(GG.Parts.source(t)); });
    if (part.partner && !o.prep) split.appendChild(partnerLines(el('div', 'deck'), part.sample ? 'Fragen nach deinem Vortrag: höre und antworte' : 'Dein Partner sagt: höre und antworte', part.partner.lines));
    if (split.children.length) card.appendChild(split);
  }

  /* The role play belongs to the picture chosen in the part before. */
  function scenes(card, part, o) {
    var from = o.parts.filter(function (p) { return p.id === part.follows; })[0];
    var box = el('div', 'stack');
    function paint() {
      clear(box);
      var choice = picked(o, from)[0];
      if (!choice) {
        box.appendChild(el('p', 'muted sm', 'Wähle zuerst ein Bild. Es gilt für Aufgabe 2 und 3.'));
        box.appendChild(chooser(from, o, paint));
        return;
      }
      var scene = part.scenes.filter(function (s) { return s.for === choice.id; })[0];
      var split = el('div', 'split');
      var img = el('img', 'scene-picture');
      img.src = choice.image;
      img.alt = choice.alt;
      split.appendChild(img);
      var side = el('div', 'deck');
      side.appendChild(el('p', '', scene.situation));
      if (!o.prep) partnerLines(side, 'Deine Gesprächspartnerin sagt: höre und antworte', scene.lines);
      split.appendChild(side);
      box.appendChild(split);
    }
    paint();
    card.appendChild(box);
  }

  function clipKey(session, partId) { return session.testId + ':' + session.mode + ':' + partId; }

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
    /* Shown only after the exam, to be checked and graded. */
    function hear(text) {
      o.session.heard = o.session.heard || {};
      o.session.heard[part.id] = text;
      o.save();
    }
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
        hear('');
        mark('recorded');
      }, hear);
    });
    var row = el('div', 'row gap wrap');
    if (GG.Recorder.supported()) row.appendChild(rec);
    else note.textContent = 'Dieser Browser kann nicht aufnehmen.';
    row.appendChild(done);
    box.appendChild(row);
    box.appendChild(note);
    box.appendChild(player(key));
    box.appendChild(el('div', 'muted xs', 'Die Aufnahme bleibt nur in diesem Tab und ist nach dem Neuladen weg.' +
      (GG.Dictation.withRecording() ? ' Dein Browser schreibt beim Sprechen mit; Chrome und Edge nutzen dafür einen Dienst von Google oder Microsoft.' : '')));
    var v = o.value(part.id);
    done.classList.toggle('on', !!v);
    done.textContent = v ? 'Erledigt ✓' : 'Ohne Aufnahme erledigt';
    return box;
  }

  function speaking(card, part, o) {
    if (part.variants) return versions(card, part, o, speaking);
    card.appendChild(el('p', '', part.prompt));
    card.appendChild(points(part.points));
    if (part.choose) choosing(card, part, o);
    if (part.scenes) scenes(card, part, o);
    planning(card, part, o);
    cards(card, part, o);
    if (o.prep) return;
    card.appendChild(recorder(part, o));
    phrases(card, part, o, 'sprechen');
  }

  function render(card, part, o) {
    if (part.type === 'form') form(card, part, o);
    else if (part.type === 'rewrite') rewrite(card, part, o);
    else if (part.type === 'writing') writing(card, part, o);
    else if (part.type === 'speaking') speaking(card, part, o);
    else card.appendChild(el('p', 'muted', 'Dieser Aufgabentyp wird noch nicht unterstützt.'));
  }

  function stepName(c, i, gap) {
    var name = c.levels ? c.levels[i] : c.steps.length === 3 ? LEVELS[i] : '';
    return num(c.steps[i]) + (name ? gap + name : '');
  }

  function countsWords(rubric) { return !!(rubric.lengthDeductions || rubric.failBelowWordShare); }
  function lengthNote(rubric, text, target) {
    var len = GG.Score.length(rubric, text, target);
    return 'Textlänge: ' + len.words + (len.words === 1 ? ' Wort' : ' Wörter') + (len.fail
      ? '. Unter ' + len.min + ' Wörtern gibt es 0 Punkte.'
      : len.points ? ', das kostet ' + num(-len.points) + (len.points === -1 ? ' Punkt.' : ' Punkte.') : ', kein Abzug.');
  }

  /* ---------- printable rubric ------------------------------------------ */
  function printSheet(part, rubric, text, target) {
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
          tr.appendChild(el('td', '', '☐ ' + stepName(c, i, ' ')));
        });
        if (c.canFail) tr.appendChild(el('td', '', '☐ Thema verfehlt: alles 0'));
        table.appendChild(tr);
      });
      sheet.appendChild(table);
      if (countsWords(rubric)) sheet.appendChild(el('p', '', lengthNote(rubric, text, target)));
      sheet.appendChild(el('p', '', 'Summe: ______ / ' + num(rubric.max)));
    }
    document.body.appendChild(sheet);
    window.print();
  }

  /* ---------- after the module ------------------------------------------ */
  /* id: the part, or the module where one sheet covers every task. */
  function criteria(box, id, rubric, o) {
    var self = o.session.self || {};
    /* What the points stand for, in English like the other help. */
    if (rubric.criteria.some(function (c) { return c.note; })) {
      var what = el('details', 'phrases');
      what.lang = 'en';
      what.appendChild(el('summary', '', 'What the points mean'));
      rubric.criteria.forEach(function (c) {
        if (!c.note) return;
        var p = el('p', '');
        p.appendChild(el('b', '', c.label + ': '));
        p.appendChild(document.createTextNode(c.note));
        what.appendChild(p);
      });
      box.appendChild(what);
    }
    rubric.criteria.forEach(function (c) {
      var key = id + ':' + c.id;
      var row = el('div', 'criterion');
      row.appendChild(el('span', '', c.label));
      var steps = el('div', 'choices');
      function add(name, step) {
        var b = button(name, 'choice' + (self[key] === step ? ' on' : ''), function () { o.rate(key, step); });
        b.setAttribute('aria-pressed', self[key] === step ? 'true' : 'false');
        steps.appendChild(b);
      }
      c.steps.forEach(function (step, i) { add(stepName(c, i, ' · '), step); });
      if (c.canFail) add('Thema verfehlt: alles 0', 'fail');
      row.appendChild(steps);
      box.appendChild(row);
    });
  }

  /* The ten passages after the module: what was written, the solution, and the points. */
  function rewriteSheet(box, part, rubric, o) {
    var answers = o.session.answers, points = GG.Score.rewritten(part, rubric, answers, o.session.self);
    box.appendChild(el('p', 'muted sm', '2 Punkte: richtig, gleicher Sinn, das Wort ist unverändert. 1 Punkt: noch ein kleiner Fehler. 0 Punkte: Sinn oder Wort fehlt. ' +
      'Bekannte Lösungen sind schon bewertet. Es gibt oft mehrere richtige.'));
    part.items.forEach(function (item, i) {
      var c = rubric.criteria[i], key = part.id + ':' + c.id;
      var text = answers[item.id] ? answers[item.id].value : '';
      var row = el('div', 'again-row');
      row.appendChild(given(item, i + 1));
      var mine = el('div', '', 'Deine Antwort: ' + (text || 'keine Antwort'));
      row.appendChild(mine);
      row.appendChild(el('div', 'again-solution', 'Lösung: ' + item.answer.slice(0, 2).join(' / ')));
      if (item.trap) { var why = el('div', 'why', item.trap); why.lang = 'en'; row.appendChild(why); }
      if (text && GG.Score.correct(item, text)) row.appendChild(el('div', 'again-right', '✓ ' + c.steps[0] + ' Punkte'));
      else if (text && !GG.Score.uses(item, text)) row.appendChild(el('div', 'again-wrong', '0 Punkte: Das Wort „' + item.word + '“ fehlt oder ist verändert.'));
      else if (text) {
        var steps = el('div', 'choices');
        steps.setAttribute('role', 'group');
        steps.setAttribute('aria-label', 'Punkte für Passage ' + (i + 1));
        c.steps.forEach(function (step) {
          var on = points[key] === step;
          var b = button(step + (step === 1 ? ' Punkt' : ' Punkte'), 'choice' + (on ? ' on' : ''), function () { o.rate(key, step); });
          b.setAttribute('aria-pressed', String(on));
          steps.appendChild(b);
        });
        row.appendChild(steps);
      }
      box.appendChild(row);
    });
    var all = part.items.map(function (it, i) { return (i + 1) + '. ' + ((answers[it.id] || {}).value || '(nothing written)'); });
    if (part.items.some(function (it) { return answers[it.id]; })) box.appendChild(aiPanel(o, part.id, [part], all.join('\n'), function (r) {
      return GG.Score.settled(r, part, rubric, answers);
    }));
  }

  function zeroNote(box, rubric) {
    if (rubric.zeroIfZero) box.appendChild(el('p', 'muted sm', Array.isArray(rubric.zeroIfZero)
      ? '0 Punkte bei ' + rubric.criteria.filter(function (c) { return rubric.zeroIfZero.indexOf(c.id) !== -1; }).map(function (c) { return c.label; }).join(', ') + ' heißt: insgesamt 0 Punkte.'
      : '0 Punkte für die Aufgabenerfüllung heißt: Die ganze Aufgabe bekommt 0 Punkte.'));
  }

  /* tasks: one part, or every part of a module marked on one sheet. */
  function aiPanel(o, id, tasks, text, settle) {
    var result = (o.session.ai || {})[id];
    var group = o.spec.groups.filter(function (g) { return g.modules.indexOf(o.module) !== -1; })[0];
    var speaking = o.module === 'sprechen';
    function heard(p) { return (o.session.heard || {})[p.id] || ''; }
    return GG.AiUI.panel({
      id: o.session.testId + ':' + id,
      result: result,
      pass: group ? Math.round(100 * group.pass / group.max) : 0,
      spoken: speaking ? tasks.map(function (p, i) {
        return {
          label: tasks.length > 1 ? 'What you said in task ' + (i + 1) : 'What you said',
          get: function () { return heard(p); },
          set: function (v) { o.session.heard = o.session.heard || {}; o.session.heard[p.id] = v; o.save(); }
        };
      }) : null,
      request: function () {
        return GG.AI.request({ type: o.module, test: o.test, parts: tasks, texts: speaking ? tasks.map(heard) : [text] });
      },
      keep: function (r, node) { o.keep(id, settle ? settle(r) : r, node); },
      apply: function () {
        var points = {};
        result.criteria.forEach(function (c) { points[id + ':' + c.id] = c.points; });
        o.apply(points);
      }
    });
  }

  function model(part, o) {
    var d = el('details', 'phrases');
    d.appendChild(el('summary', '', 'Beispiele ansehen'));
    if (part.sample) d.appendChild(el('p', 'sample-talk', part.sample));
    var all = [].concat(part.cards || []);
    (part.topics || []).forEach(function (t) { all = all.concat(t.cards); });
    all.forEach(function (c) { d.appendChild(el('p', '', (c.icon ? c.icon + ' ' : '') + c.question + ' – ' + c.reply)); });
    /* What was chosen comes first; without a choice, show everything. */
    if (part.choose) (picked(o, part).length ? picked(o, part) : part.choose.options).forEach(function (x) {
      d.appendChild(el('b', '', x.title));
      d.appendChild(el('p', '', x.sample));
    });
    (part.scenes || []).filter(function (s) {
      var ids = (o.session.picks || {})[part.follows] || [];
      return !ids.length || ids.indexOf(s.for) !== -1;
    }).forEach(function (s) {
      d.appendChild(el('b', '', s.situation));
      s.lines.forEach(function (l) { d.appendChild(el('p', '', l.question + ' – ' + l.reply)); });
    });
    if (part.partner) part.partner.lines.forEach(function (l) { d.appendChild(el('p', '', l.question + ' – ' + l.reply)); });
    (part.phrases || []).forEach(function (p) { d.appendChild(el('p', '', p)); });
    return d;
  }

  /* The chosen task, or the first one where nothing was chosen. */
  function version(part, o) {
    if (!part.variants) return part;
    var first = {};
    first[part.follows || part.id] = [part.variants[0].for || part.variants[0].id];
    return GG.Session.variant(part, o.session) || GG.Session.variant(part, { picks: first });
  }

  function assess(o) {
    var m = o.module;
    var card = el('div', 'card');
    card.appendChild(el('h2', '', 'Selbstbewertung: ' + GG.ExamNames[m]));
    card.appendChild(el('p', 'muted sm', 'Sei streng mit dir. Erst wenn alle Kriterien bewertet sind, zählt das Modul.'));
    var answers = o.session.answers;
    o.test.modules[m].parts.forEach(function (whole, n) {
      var part = version(whole, o);
      var box = el('div', 'question-box');
      box.appendChild(el('div', 'question', 'Teil ' + (n + 1)));
      var rule = o.spec.modules[m].parts.filter(function (r) { return r.id === part.id; })[0] || { score: {} };
      var rubric = o.rubrics[rule.score.rubric];
      var target = (rule.words || {}).target;
      var value = answers[part.id] ? answers[part.id].value : '';

      if (part.type === 'form') {
        part.items.forEach(function (item, i) {
          box.appendChild(el('div', '', '(' + (i + 1) + ') ' + item.prompt));
          box.appendChild(GG.Parts.feedback(part, item, answers[item.id] ? answers[item.id].value : undefined, false));
        });
      } else if (part.type === 'rewrite') {
        rewriteSheet(box, part, rubric, o);
      } else if (part.type === 'writing') {
        box.appendChild(el('p', '', part.prompt));
        (part.texts || []).forEach(function (t) { box.appendChild(GG.Parts.source(t)); });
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
          if (countsWords(rubric)) box.appendChild(el('p', 'length-note', lengthNote(rubric, value, target)));
          if (!GG.Score.length(rubric, value, target).fail) {
            zeroNote(box, rubric);
            criteria(box, part.id, rubric, o);
            box.appendChild(aiPanel(o, part.id, [part], value));
          }
        }
        box.appendChild(button('Bewertungsbogen drucken', 'btn ghost sm self-start', function () {
          printSheet(part, rubric, value, target);
        }));
      } else {
        box.appendChild(el('p', '', part.prompt));
        box.appendChild(player(clipKey(o.session, part.id)));
        box.appendChild(model(part, o));
        if (rubric) {
          zeroNote(box, rubric);
          criteria(box, part.id, rubric, o);
          box.appendChild(aiPanel(o, part.id, [part]));
        }
      }
      card.appendChild(box);
    });
    var sheet = o.rubrics[o.spec.modules[m].moduleRubric];
    if (sheet) {
      var all = el('div', 'question-box');
      all.appendChild(el('div', 'question', 'Bewertung für alle Aufgaben zusammen'));
      zeroNote(all, sheet);
      criteria(all, m, sheet, o);
      /* Only text is sent, so a sheet for pronunciation alone stays with the learner. */
      if (sheet.criteria.some(function (c) { return c.id !== 'pronunciation'; })) all.appendChild(aiPanel(o, m, o.test.modules[m].parts.map(function (p) { return version(p, o); })));
      else all.appendChild(el('p', 'muted sm', 'Die KI hört deine Aussprache nicht. Hör dir deine Aufnahmen an und bewerte sie selbst.'));
      card.appendChild(all);
    }
    return card;
  }

  GG.Tasks = { render: render, assess: assess };
})(window.GG);
