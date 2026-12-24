/* review.js - answers with evidence after a module, and the Retry Mistakes drill. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  function button(label, cls, fn) {
    var b = el('button', cls, label);
    b.addEventListener('click', fn);
    return b;
  }

  /* data: {test, spec, answers, modules} */
  function review(root, data, back) {
    clear(root);
    root.appendChild(button('← Zurück', 'btn ghost sm self-start', back));
    var wrongOnly = false, holder = el('div', 'stack');

    var toggle = button('Nur Fehler zeigen', 'chip toggle self-start', function () {
      wrongOnly = !wrongOnly;
      toggle.classList.toggle('on', wrongOnly);
      paint();
    });
    root.appendChild(toggle);
    root.appendChild(holder);

    function paint() {
      clear(holder);
      data.modules.forEach(function (m) {
        if (GG.Score.AUTO.indexOf(m) === -1) return;
        data.test.modules[m].parts.forEach(function (part, p) {
          var card = el('div', 'card');
          card.appendChild(el('h2', '', GG.ExamNames[m] + ' · Teil ' + (p + 1)));
          part.items.forEach(function (item, i) {
            var value = data.answers[item.id] ? data.answers[item.id].value : undefined;
            if (wrongOnly && GG.Score.correct(item, value)) return;
            var box = el('div', 'question-box');
            box.appendChild(el('div', 'question', (GG.Parts.offset(data.test.modules[m], part) + i + 1) + '. ' + item.prompt));
            box.appendChild(GG.Parts.feedback(part, item, value, true));
            card.appendChild(box);
          });
          if (card.children.length > 1) holder.appendChild(card);
        });
      });
      if (!holder.children.length) holder.appendChild(el('p', 'muted center-text', 'Keine Fehler.'));
    }
    paint();
    window.scrollTo(0, 0);
  }

  /* Untimed, one missed question at a time, audio as often as you like. */
  function retry(root, lib, back) {
    var queue = GG.ExamStore.mistakes().map(function (m) {
      var test = lib.tests.filter(function (t) { return t.id === m.testId; })[0];
      var part = test && test.modules[m.module].parts.filter(function (p) { return p.id === m.partId; })[0];
      var item = part && part.items.filter(function (x) { return x.id === m.itemId; })[0];
      return item ? { test: test, module: m.module, part: part, item: item } : null;
    }).filter(Boolean);
    var i = 0, cleared = 0;

    function show() {
      GG.Audio.stop();
      clear(root);
      root.appendChild(button('← Zurück zur Übersicht', 'btn ghost sm self-start', function () { GG.Audio.stop(); back(); }));

      if (i >= queue.length) {
        var done = el('div', 'card center');
        done.appendChild(el('h2', '', queue.length ? 'Runde fertig' : 'Keine offenen Fehler'));
        done.appendChild(el('p', 'muted', queue.length
          ? cleared + ' von ' + queue.length + ' jetzt richtig. ' + GG.ExamStore.mistakes().length + ' bleiben in der Liste.'
          : 'Fehler aus Lesen und Hören landen hier.'));
        done.appendChild(button('Zur Übersicht', 'btn primary', back));
        root.appendChild(done);
        return;
      }

      var q = queue[i], value, answered = false;
      var listening = q.module === 'hoeren';
      var card = el('div', 'card');
      card.appendChild(el('div', 'muted sm', 'Fehler ' + (i + 1) + ' von ' + queue.length + ' · ' +
        GG.ExamNames[q.module] + ' · ' + q.test.title));
      card.appendChild(el('p', '', q.part.instructions));

      var websites = (q.item.options || []).some(function (o) { return o.textId; });
      var texts = q.item.textId ? [GG.Parts.textById(q.part, q.item.textId)] : websites ? [] : q.part.texts;
      (texts || []).forEach(function (t) {
        if (!listening) return card.appendChild(GG.Parts.source(t));
        var play = button('▶ Anhören', 'btn', function () {
          GG.Audio.play(t.lines, function (ok) { if (!ok) alert('Keine Sprachausgabe verfügbar.'); });
        });
        card.appendChild(play);
      });

      var ads = GG.Parts.sheet(q.part);
      if (ads) card.appendChild(ads);

      var after = el('div', 'stack');
      var number = GG.Parts.offset(q.test.modules[q.module], q.part) + q.part.items.indexOf(q.item) + 1;
      card.appendChild(GG.Parts.question(q.part, q.item, number, {
        value: function () { return value; },
        locked: function () { return answered; },
        onAnswer: function (id, v) {
          if (answered || v === '') return;
          value = v;
          answered = true;
          Array.prototype.forEach.call(card.querySelectorAll('.question-box button, .question-box input'), function (b) { b.disabled = true; });
          var right = GG.Score.correct(q.item, v);
          if (right) { cleared++; GG.ExamStore.removeMistake(q.test.id, q.item.id); }
          GG.Store.record(right, { level: q.test.level, skill: 'retry-' + q.module }); GG.refreshHeader();
          if (GG.Juice) GG.Juice.answer(card, right);
          after.appendChild(GG.Parts.feedback(q.part, q.item, v, listening));
          after.appendChild(button('Weiter →', 'btn primary wide', function () { i++; show(); }));
        }
      }));
      card.appendChild(after);
      root.appendChild(card);
    }
    show();
  }

  GG.Review = { review: review, retry: retry };
})(window.GG);
