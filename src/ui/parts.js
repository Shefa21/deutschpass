/* parts.js - draws Lesen and Hören tasks. Used by the runner and by Retry. */
(function (GG) {
  'use strict';
  var el = GG.el;

  var SPEAKERS = { f: 'Sprecherin', m: 'Sprecher' };

  var REGIONS = { AT: 'Österreich', CH: 'Schweiz', DE: 'Deutschland' };

  function choices(part, item) {
    if (item.options) return item.options.map(function (o) { return { id: o.id, text: o.text || o.alt, icon: o.icon, textId: o.textId }; });
    if (part.type === 'true_false' || part.type === 'mixed') return [{ id: 'richtig', text: 'Richtig' }, { id: 'falsch', text: 'Falsch' }];
    if (part.type === 'yes_no') return [{ id: 'ja', text: 'Ja' }, { id: 'nein', text: 'Nein' }];
    if (part.options) {
      var list = part.options.map(function (o) { return { id: o.id, text: o.title || o.text || o.alt, icon: o.icon }; });
      if (part.noneOption) list.push({ id: 'none', text: 'Keine passt' });
      return list;
    }
    return null;
  }

  function label(part, item, value) {
    if (value === undefined || value === '' || value === null) return 'keine Antwort';
    var list = choices(part, item);
    if (!list) return [].concat(value).join(', ');
    return [].concat(value).map(function (v) {
      var c = list.filter(function (x) { return x.id === v; })[0];
      if (!c) return v;
      if (c.icon) return v + ') ' + c.icon + ' ' + c.text;
      return v.length === 1 && c.text !== v ? v + ') ' + c.text : c.text;
    }).join(', ');
  }

  function textById(part, id) {
    return (part.texts || []).filter(function (t) { return t.id === id; })[0];
  }

  /* Lesen and Hören number their questions straight through the module. */
  function offset(module, part) {
    var n = 0, parts = module.parts;
    for (var i = 0; i < parts.length && parts[i] !== part; i++) n += (parts[i].items || []).length;
    return n;
  }

  /* Several answers at once: a grid, or a table cell with boxes. */
  function multiple(part, item) { return part.type === 'grid_multi' || (!!item.options && Array.isArray(item.answer)); }
  function rightAnswer(part, item) { return multiple(part, item) ? item.answer : [].concat(item.answer)[0]; }

  /* Texts with gaps carry the item ids: "Danke {l4-1} deine Mail." Outside the task
     itself a gap is a numbered line. */
  var GAP = /\{([\w-]+?)(\d+)\}/g;
  function plain(body) { return (body || '').replace(GAP, '($2) _____'); }
  /* Notes to complete while listening stand on a sheet of their own, next to the talk. */
  function gapTexts(part) { return part.sheet ? [part.sheet] : part.texts || []; }
  function hasGaps(part) { return gapTexts(part).some(function (t) { return /\{[\w-]+\}/.test(t.body || ''); }); }

  /* The text an item's evidence comes from. */
  function sourceOf(part, item) {
    if (item.textId) return textById(part, item.textId);
    var advert = adverts(part).filter(function (o) {
      /* No ad fits: show the one that seemed to. */
      return item.answer === 'none' ? o.text.indexOf([].concat(item.evidence)[0]) !== -1 : o.id === item.answer;
    })[0];
    if (advert) return { title: advert.id + ') ' + advert.title, body: advert.text };
    var right = (item.options || []).filter(function (o) { return o.id === item.answer; })[0];
    return right && right.textId ? textById(part, right.textId) : null;
  }

  /* Options that are whole texts, such as small ads: shown once above the questions. */
  function adverts(part) {
    return (part.options || []).filter(function (o) { return o.title && o.text; });
  }
  function sheet(part) {
    var list = adverts(part);
    if (!list.length) return null;
    var box = el('div', 'sites adverts');
    list.forEach(function (o) { box.appendChild(source({ title: o.id + ')  ' + o.title, body: o.text })); });
    return box;
  }

  function marked(node, text, quotes) {
    GG.Score.segments(text, quotes).forEach(function (seg) {
      node.appendChild(seg.hit ? el('mark', '', seg.text) : document.createTextNode(seg.text));
    });
    return node;
  }

  /* A reading text, or a transcript; `quotes` get highlighted. */
  function source(text, quotes) {
    var box = el('div', 'source');
    if (text.title) box.appendChild(el('div', 'source-title', text.title));
    if (text.lines) {
      text.lines.forEach(function (l) {
        var p = el('p', 'line');
        p.appendChild(el('span', 'speaker', (l.speaker || SPEAKERS[l.voice]) + ': '));
        box.appendChild(marked(p, l.text, quotes));
      });
    } else {
      box.appendChild(marked(el('div', 'source-body'), plain(text.body), quotes));
    }
    return box;
  }

  /* For the review: the texts of a part whose questions all belong to the whole text, with
     the right answers in the gaps. null for every other part. */
  function solved(part) {
    if (part.type === 'corrections') return corrected(part);
    if (!hasGaps(part) && part.type !== 'offers') return null;
    var box = el('div', 'stack');
    part.texts.concat(part.sheet || []).forEach(function (t) {
      if (t.lines) return box.appendChild(source(t));
      var one = el('div', 'source'), body = el('div', 'source-body');
      if (t.title) one.appendChild(el('div', 'source-title', t.title));
      t.body.split(/(\{[\w-]+\})/).forEach(function (piece) {
        var item = part.items.filter(function (i) { return piece === '{' + i.id + '}'; })[0];
        if (!item) return body.appendChild(document.createTextNode(piece));
        var pick = (choices(part, item) || []).filter(function (c) { return c.id === item.answer; })[0];
        body.appendChild(el('mark', '', pick ? pick.text : [].concat(item.answer)[0]));
        body.appendChild(el('sup', 'gap-no', String(part.items.indexOf(item) + 1)));
      });
      one.appendChild(body);
      box.appendChild(one);
    });
    return box;
  }

  /* The lines of a text or a plan with mistakes in them. */
  function lineName(row, i) { return row.label ? (row.head ? row.head + ', ' : '') + row.label : 'Zeile ' + (i + 1); }
  function lineText(part) {
    return part.rows.map(function (r, i) { return (r.label ? lineName(r, i) + ': ' : '') + r.text; }).join('\n');
  }

  /* For the review: every line, the wrong word crossed out and the right one behind it. */
  function corrected(part) {
    var box = el('div', 'stack'), one = el('div', 'source fix-solved' + (part.rows[0].label ? ' labelled' : ''));
    (part.texts || []).forEach(function (t) { box.appendChild(source(t)); });
    if (part.title) one.appendChild(el('div', 'source-title', part.title));
    part.rows.forEach(function (r, i) {
      var item = part.items.filter(function (x) { return x.row === i + 1; })[0];
      var wrong = item ? item.wrong : r.wrong, right = item ? [].concat(item.answer)[0] : r.example;
      if (r.head && (!i || part.rows[i - 1].head !== r.head)) one.appendChild(el('div', 'fix-head', r.head));
      var line = el('div', 'fix-line');
      line.appendChild(el('span', 'fix-no', r.label || String(i + 1)));
      var text = el('span'), at = wrong ? r.text.indexOf(wrong) : -1;
      text.appendChild(document.createTextNode(at === -1 ? r.text : r.text.slice(0, at)));
      if (at !== -1) {
        text.appendChild(el('s', '', wrong));
        text.appendChild(document.createTextNode(' '));
        text.appendChild(el('mark', '', right));
        text.appendChild(document.createTextNode(r.text.slice(at + wrong.length)));
      }
      line.appendChild(text);
      one.appendChild(line);
    });
    box.appendChild(one);
    return box;
  }

  /* opts: value(itemId), onAnswer(itemId, value), locked(itemId) */
  function question(part, item, number, opts) {
    var box = el('div', 'question-box');
    box.appendChild(el('div', 'question', number + '. ' + (item.prompt || '')));
    var list = choices(part, item);
    var locked = opts.locked && opts.locked(item.id);
    var value = opts.value(item.id);

    if (!list) {
      var input = el('input', 'input');
      input.value = value || '';
      input.disabled = !!locked;
      input.setAttribute('aria-label', item.prompt || item.id);
      /* On leaving the field: the umlaut keys do not cause a change event. */
      var sent = input.value;
      input.addEventListener('blur', function () {
        if (input.value !== sent) { sent = input.value; opts.onAnswer(item.id, input.value.trim()); }
      });
      if (!locked && !opts.typed) box.appendChild(GG.Umlaut.bar([input]));
      if (!locked && opts.typed) opts.typed.push(input);
      box.appendChild(input);
      return box;
    }

    var multi = multiple(part, item);
    var websites = list.some(function (c) { return c.textId; });
    /* Many pictures stay small: the text may play only once, so little scrolling. */
    var row = el('div', websites ? 'sites' : 'choices' + (list.length > 6 && list[0].icon ? ' compact' : ''));
    var buttons = [];
    function paint() {
      var v = opts.value(item.id);
      buttons.forEach(function (b) {
        var on = multi ? (v || []).indexOf(b.dataset.id) !== -1 : v === b.dataset.id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    list.forEach(function (c) {
      var b = el('button', websites ? 'site' : 'choice');
      b.dataset.id = c.id;
      b.disabled = !!locked;
      if (websites) {
        var t = textById(part, c.textId) || {};
        b.appendChild(el('span', 'site-url', c.id + ')  ' + (t.title || c.text)));
        b.appendChild(el('span', 'site-body', t.body || ''));
      } else {
        if (c.id.length === 1) b.appendChild(el('span', 'choice-key', c.id));
        if (c.icon) {
          b.classList.add('picture');
          b.setAttribute('aria-label', c.id + ': ' + c.text);
          b.appendChild(el('span', 'choice-icon', c.icon));
        } else b.appendChild(el('span', '', c.text));
      }
      b.addEventListener('click', function () {
        if (multi) {
          var v = (opts.value(item.id) || []).slice(), i = v.indexOf(c.id);
          if (i === -1) v.push(c.id); else v.splice(i, 1);
          opts.onAnswer(item.id, v.length ? v : '');
        } else {
          opts.onAnswer(item.id, c.id);
        }
        paint();
      });
      buttons.push(b);
      row.appendChild(b);
    });
    paint();
    box.appendChild(row);
    return box;
  }

  /* Why an answer is right or wrong, with the proof highlighted. */
  function feedback(part, item, value, withSource) {
    var ok = GG.Score.correct(item, value);
    var box = el('div', 'fb ' + (ok ? 'ok' : 'no'));
    box.appendChild(el('div', 'fb-head', ok ? '✓ Richtig' : '✗ Nicht richtig'));
    box.appendChild(el('div', '', 'Deine Antwort: ' + label(part, item, value)));
    if (!ok) box.appendChild(el('div', '', 'Richtige Antwort: ' + label(part, item, rightAnswer(part, item))));
    var text = sourceOf(part, item);
    if (withSource) {
      (text ? [text] : part.texts || []).forEach(function (t) { box.appendChild(source(t, item.evidence)); });
    } else {
      [].concat(item.evidence || []).forEach(function (q) {
        var p = el('div', 'proof');
        p.appendChild(el('mark', '', q));
        box.appendChild(p);
      });
    }
    if (item.trap) {
      var trap = el('div', 'why', item.trap);
      trap.lang = 'en';
      box.appendChild(trap);
    }
    (item.regional || []).forEach(function (r) {
      var callout = el('div', 'regional');
      if (r.region) {
        var tag = el('span', 'region-tag', r.region);
        tag.title = REGIONS[r.region];
        callout.appendChild(tag);
      }
      callout.appendChild(el('b', '', r.term));
      callout.appendChild(document.createTextNode(' = ' + r.standard));
      if (r.en) { var en = el('span', 'muted', ' · ' + r.en); en.lang = 'en'; callout.appendChild(en); }
      box.appendChild(callout);
    });
    if (!ok) box.appendChild(GG.AiUI.copyButton(function () { return explainPrompt(part, item, value, text); }));
    return box;
  }

  function explainPrompt(part, item, value, text) {
    var passage = (text ? [text] : part.texts || []).map(function (t) {
      return t.lines ? t.lines.map(function (l) { return (l.speaker || SPEAKERS[l.voice]) + ': ' + l.text; }).join('\n') : plain(t.body);
    }).join('\n\n');
    if (part.rows && part.type === 'corrections') passage += '\n\n' + lineText(part);
    return ['I am learning German and got this exam question wrong. Explain in ' + GG.Help.tongue() + ', in at most 120 words, ' +
      'why the correct answer is right and why mine is not. Quote the decisive German words.',
      'TEXT\n' + passage,
      'QUESTION: ' + (item.prompt || ''),
      'MY ANSWER: ' + label(part, item, value),
      'CORRECT ANSWER: ' + label(part, item, rightAnswer(part, item))
    ].join('\n\n');
  }

  /* One whole part. opts also has: play(text) -> node (Hören only), after(item) -> node */
  function render(card, part, opts) {
    opts.typed = [];
    draw(card, part, opts);
    if (!opts.typed.length) return;
    /* One row of umlaut keys for all blanks, above the first one. */
    var first = opts.typed[0].closest('.question-box, .source, .offers');
    first.parentNode.insertBefore(GG.Umlaut.bar(opts.typed), first);
  }

  /* An answer's feedback, for the tasks that are not question by question. */
  function slots(card, part, opts) {
    if (opts.after) part.items.forEach(function (item) {
      card.appendChild(el('div'));
      card.appendChild(opts.after(item));
    });
  }

  function field(item, opts, cls) {
    var input = el('input', 'input ' + cls), sent;
    input.value = sent = opts.value(item.id) || '';
    input.setAttribute('aria-label', item.prompt);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.spellcheck = false;
    input.lang = 'de';
    input.disabled = !!(opts.locked && opts.locked(item.id));
    input.addEventListener('blur', function () {
      if (input.value === sent) return;
      sent = input.value;
      opts.onAnswer(item.id, input.value.trim());
      input.disabled = !!(opts.locked && opts.locked(item.id));
    });
    if (!input.disabled) opts.typed.push(input);
    return input;
  }

  /* A text with gaps: answered right in the text, by typing or from a list. */
  function cloze(card, part, opts) {
    var short = part.type === 'gap_text' && part.items.every(function (i) { return i.answer.every(function (a) { return a.length <= 5; }); });
    /* Whole sentences to choose from: a list box would cut them off. */
    var long = (part.options || []).some(function (o) { return o.text.length > 30; });
    if (part.options) {
      var bank = el('div', 'word-bank' + (long ? ' sentences' : ''));
      part.options.forEach(function (o) {
        var w = el('span', 'bank-word');
        w.appendChild(el('b', '', o.id));
        w.appendChild(document.createTextNode(' ' + o.text));
        bank.appendChild(w);
      });
      card.appendChild(bank);
    }
    function used() {
      if (!part.options) return;
      var taken = part.items.map(function (i) { return opts.value(i.id); });
      part.options.forEach(function (o, i) { card.querySelectorAll('.bank-word')[i].classList.toggle('used', taken.indexOf(o.id) !== -1); });
    }
    function picker(item) {
      var s = el('select', 'input gap-pick'), v = opts.value(item.id);
      s.setAttribute('aria-label', item.prompt);
      s.lang = 'de';
      s.appendChild(new Option('…', ''));
      choices(part, item).forEach(function (c) { s.appendChild(new Option(c.text, c.id, false, c.id === v)); });
      s.disabled = !!(opts.locked && opts.locked(item.id));
      s.addEventListener('change', function () {
        opts.onAnswer(item.id, s.value);
        s.disabled = !!(opts.locked && opts.locked(item.id));
        used();
      });
      return s;
    }
    /* The chosen sentence stands in the text; the list lies invisibly on top of it. */
    function sentence(gap, item) {
      var s = picker(item), shown = el('span', 'gap-sentence');
      function paint() {
        var o = part.options.filter(function (x) { return x.id === s.value; })[0];
        shown.textContent = o ? o.text : '… ▾';
        gap.classList.toggle('filled', !!o);
      }
      shown.setAttribute('aria-hidden', 'true');
      s.addEventListener('change', paint);
      gap.classList.add('long');
      gap.appendChild(shown);
      gap.appendChild(s);
      paint();
    }
    if (part.sheet && opts.play) part.texts.forEach(function (t) { card.appendChild(opts.play(t)); });
    gapTexts(part).forEach(function (t) {
      var box = el('div', 'source'), body = el('div', 'source-body cloze' + (short ? ' cut' : ''));
      if (t.title) box.appendChild(el('div', 'source-title', t.title));
      t.body.split(/(\{[\w-]+\})/).forEach(function (piece) {
        var item = part.items.filter(function (i) { return piece === '{' + i.id + '}'; })[0];
        if (!item) return body.appendChild(document.createTextNode(piece));
        var gap = el('span', 'gap-box');
        if (long) sentence(gap, item);
        else gap.appendChild(part.type === 'gap_text' || part.type === 'notes' ? field(item, opts, short ? 'gap-short' : 'gap-word') : picker(item));
        /* Behind the box, so that it never looks like a part of the word. */
        gap.appendChild(el('sup', 'gap-no', String(part.items.indexOf(item) + 1)));
        body.appendChild(gap);
      });
      box.appendChild(body);
      card.appendChild(box);
    });
    used();
    slots(card, part, opts);
  }

  /* The table of offers: one block per row, one cell per offer. */
  function offers(card, part, opts) {
    part.texts.forEach(function (t) { card.appendChild(opts.play(t)); });
    var table = el('div', 'offers');
    table.style.setProperty('--cols', part.columns.length);
    var head = el('div', 'offer-row offer-head');
    head.setAttribute('aria-hidden', 'true');
    head.appendChild(el('div', 'offer-label'));
    part.columns.forEach(function (c) { head.appendChild(el('div', 'offer-col', c.text)); });
    table.appendChild(head);
    part.rows.forEach(function (row) {
      var line = el('div', 'offer-row');
      line.appendChild(el('div', 'offer-label', row.label));
      part.columns.forEach(function (c) {
        var item = part.items.filter(function (i) { return i.row === row.id && i.col === c.id; })[0];
        var cell = el('div', 'offer-cell');
        cell.setAttribute('role', 'group');
        cell.setAttribute('aria-label', c.text + ', ' + row.label);
        cell.appendChild(el('span', 'offer-name', c.text));
        if (!item.options) {
          var line2 = el('span', 'offer-field');
          if (row.before) line2.appendChild(el('span', 'muted', row.before));
          line2.appendChild(field(item, opts, 'offer-input'));
          if (row.unit) line2.appendChild(el('span', 'muted', row.unit));
          cell.appendChild(line2);
        } else item.options.forEach(function (o) {
          var b = el('button', 'offer-tick', o.text);
          function paint() {
            var on = (opts.value(item.id) || []).indexOf(o.id) !== -1;
            b.classList.toggle('on', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          }
          b.type = 'button';
          b.disabled = !!(opts.locked && opts.locked(item.id));
          b.addEventListener('click', function () {
            var v = (opts.value(item.id) || []).slice(), i = v.indexOf(o.id);
            if (i === -1) v.push(o.id); else v.splice(i, 1);
            opts.onAnswer(item.id, v.length ? v : '');
            paint();
          });
          paint();
          cell.appendChild(b);
        });
        line.appendChild(cell);
      });
      table.appendChild(line);
    });
    card.appendChild(table);
    slots(card, part, opts);
  }

  /* "Four of these eight are right": one set of boxes. Every right tick answers its
     own item; a wrong one takes the place of an item still open. All ticks together
     are kept under the part's id, because too many cost points. */
  function ticks(card, part, opts) {
    var row = el('div', 'choices');
    function now() { return opts.value(part.id) || []; }
    part.options.forEach(function (o) {
      var b = el('button', 'choice');
      if (o.icon) { b.appendChild(el('span', '', o.icon)); }
      b.appendChild(el('span', '', o.text || o.alt));
      function paint() {
        var on = now().indexOf(o.id) !== -1;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      b.addEventListener('click', function () {
        var v = now().slice(), i = v.indexOf(o.id);
        if (i === -1) v.push(o.id); else v.splice(i, 1);
        opts.onTicks(part.id, v.length ? v : '');
        var wrong = v.filter(function (id) { return !part.items.some(function (it) { return it.answer === id; }); });
        part.items.forEach(function (it) { opts.onTicks(it.id, v.indexOf(it.answer) !== -1 ? it.answer : wrong.shift() || ''); });
        paint();
      });
      paint();
      row.appendChild(b);
    });
    card.appendChild(row);
  }

  /* A text or a plan with some wrong lines: the right word is written next to the line,
     as on paper. All written lines are kept under the part's id as "number:word", because
     too many cost points. A line without a mistake takes the place of an item still open,
     so the number of answers never tells which lines are right. */
  function corrections(card, part, opts) {
    if (opts.play) (part.texts || []).forEach(function (t) { card.appendChild(opts.play(t)); });
    var all = {}, box = el('div', 'source fixes'), tally = el('div', 'muted sm');
    (opts.value(part.id) || []).forEach(function (x) { var at = x.indexOf(':'); all[x.slice(0, at)] = x.slice(at + 1); });
    function count() {
      var n = Object.keys(all).length, most = part.items.length;
      tally.textContent = n + ' von ' + most + ' Fehlern verbessert' + (n > most ? '. Das sind zu viele: Es gibt nur ' + most + ' Fehler.' : '');
      tally.classList.toggle('over', n > most);
    }
    function store() {
      var lines = Object.keys(all).sort(function (a, b) { return a - b; });
      opts.onTicks(part.id, lines.length ? lines.map(function (n) { return n + ':' + all[n]; }) : '');
      var wrong = lines.filter(function (n) { return !part.items.some(function (it) { return it.row === +n; }); });
      part.items.forEach(function (it) {
        var n = all[it.row] ? null : wrong.shift();
        opts.onTicks(it.id, all[it.row] || (n ? lineName(part.rows[n - 1], n - 1) + ': ' + all[n] : ''));
      });
      count();
    }
    if (part.title) box.appendChild(el('div', 'source-title', part.title));
    part.rows.forEach(function (r, i) {
      if (r.head && (!i || part.rows[i - 1].head !== r.head)) box.appendChild(el('div', 'fix-head', r.head));
      var line = el('label', 'fix-row' + (r.label ? ' labelled' : ''));
      line.appendChild(el('span', 'fix-no', r.label || String(i + 1)));
      line.appendChild(el('span', 'fix-text', r.text));
      var input = el('input', 'input fix-input'), n = String(i + 1), sent;
      input.setAttribute('aria-label', lineName(r, i) + ', richtig');
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('autocapitalize', 'off');
      input.spellcheck = false;
      input.lang = 'de';
      if (r.example) {
        input.value = r.example;
        input.disabled = true;
        input.classList.add('fix-example');
        input.setAttribute('aria-label', lineName(r, i) + ', Beispiel');
      } else {
        input.value = sent = all[n] || '';
        input.addEventListener('blur', function () {
          var v = input.value.trim();
          if (v === sent) return;
          sent = v;
          if (v) all[n] = v; else delete all[n];
          store();
        });
        opts.typed.push(input);
      }
      line.appendChild(input);
      box.appendChild(line);
    });
    count();
    card.appendChild(box);
    card.appendChild(tally);
  }

  function draw(card, part, opts) {
    var listening = !!opts.play;
    var items = part.items;
    var websites = items.some(function (i) { return (i.options || []).some(function (o) { return o.textId; }); });
    var grouped = !websites && items.every(function (i) { return i.textId; });
    function add(item) {
      card.appendChild(question(part, item, (opts.offset || 0) + items.indexOf(item) + 1, opts));
      var extra = opts.after && opts.after(item);
      if (extra) card.appendChild(extra);
    }
    function show(t) { card.appendChild(listening ? opts.play(t) : source(t)); }

    if (hasGaps(part)) return cloze(card, part, opts);
    if (part.type === 'offers') return offers(card, part, opts);
    if (part.type === 'corrections') return corrections(card, part, opts);
    var ads = sheet(part);
    if (ads) card.appendChild(ads);
    if (part.type === 'multi_select' && opts.onTicks) {
      part.texts.forEach(show);
      return ticks(card, part, opts);
    }
    if (websites) return items.forEach(add);
    if (grouped) {
      return (part.texts || []).forEach(function (t) {
        show(t);
        items.filter(function (i) { return i.textId === t.id; }).forEach(add);
      });
    }
    (part.texts || []).forEach(show);
    items.forEach(add);
  }

  GG.Parts = {
    offset: offset, render: render, question: question, solved: solved, feedback: feedback, source: source, sheet: sheet,
    sourceOf: sourceOf, lineText: lineText, label: label, multiple: multiple, plain: plain, textById: textById
  };
})(window.GG);
