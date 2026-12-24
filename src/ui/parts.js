/* parts.js - draws Lesen and Hören tasks. Used by the runner and by Retry. */
(function (GG) {
  'use strict';
  var el = GG.el;

  var SPEAKERS = { f: 'Sprecherin', m: 'Sprecher' };

  var REGIONS = { AT: 'Österreich', CH: 'Schweiz', DE: 'Deutschland' };

  function choices(part, item) {
    if (item.options) return item.options.map(function (o) { return { id: o.id, text: o.text || o.alt, icon: o.icon, textId: o.textId }; });
    if (part.type === 'true_false') return [{ id: 'richtig', text: 'Richtig' }, { id: 'falsch', text: 'Falsch' }];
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
      box.appendChild(marked(el('div', 'source-body'), text.body || '', quotes));
    }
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

    var multi = part.type === 'grid_multi';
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
    if (!ok) box.appendChild(el('div', '', 'Richtige Antwort: ' + label(part, item, part.type === 'grid_multi' ? item.answer : [].concat(item.answer)[0])));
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
    if (!ok) box.appendChild(GG.AiUI.copyButton(explainPrompt(part, item, value, text)));
    return box;
  }

  function explainPrompt(part, item, value, text) {
    var passage = (text ? [text] : part.texts || []).map(function (t) {
      return t.lines ? t.lines.map(function (l) { return (l.speaker || SPEAKERS[l.voice]) + ': ' + l.text; }).join('\n') : t.body;
    }).join('\n\n');
    return ['I am learning German and got this exam question wrong. Explain in simple English, in at most 120 words, ' +
      'why the correct answer is right and why mine is not. Quote the decisive German words.',
      'TEXT\n' + passage,
      'QUESTION: ' + (item.prompt || ''),
      'MY ANSWER: ' + label(part, item, value),
      'CORRECT ANSWER: ' + label(part, item, part.type === 'grid_multi' ? item.answer : [].concat(item.answer)[0])
    ].join('\n\n');
  }

  /* One whole part. opts also has: play(text) -> node (Hören only), after(item) -> node */
  function render(card, part, opts) {
    opts.typed = [];
    draw(card, part, opts);
    if (!opts.typed.length) return;
    /* One row of umlaut keys for all blanks, above the first one. */
    var first = opts.typed[0].closest('.question-box');
    first.parentNode.insertBefore(GG.Umlaut.bar(opts.typed), first);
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

    var ads = sheet(part);
    if (ads) card.appendChild(ads);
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
    offset: offset, render: render, question: question, feedback: feedback, source: source, sheet: sheet,
    sourceOf: sourceOf, label: label, textById: textById
  };
})(window.GG);
