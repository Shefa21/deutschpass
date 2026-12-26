/* modes.js - the five drills. Each mode exposes mount(root) and optionally
   onKey(event) and unmount(). app.js does the routing and the chrome.        */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, pick = GG.pick, shuffle = GG.shuffle;
  var Store = GG.Store, SRS = GG.SRS, Sound = GG.Sound, Speech = GG.Speech;

  var PRON = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];

  function card(cls) { return el('div', 'card ' + (cls || '')); }
  function button(label, cls, fn) {
    var b = el('button', cls || 'btn', label);
    b.addEventListener('click', fn);
    return b;
  }
  function speakerBtn(text) {
    var b = button('▶ anhören', 'btn ghost sm', function () { Speech.say(text); });
    b.title = 'Vorlesen (Taste: H)';
    return b;
  }
  /* Opens the note that explains this question; closing it leads on to "Weiter". */
  function ruleBtn(drill, item) {
    var n = GG.Drawer.ready() && GG.Rules.note(drill, item);
    if (!n) return null;
    return button('Regel lesen', 'btn ghost sm', function () {
      GG.Drawer.open('grammar', n.level, this.closest('.card').querySelector('.btn.primary'), n.section, n.topic);
    });
  }
  function afterwards(text, drill, item) {
    var row = el('div', 'row gap wrap'), rule = ruleBtn(drill, item);
    row.appendChild(speakerBtn(text));
    if (rule) row.appendChild(rule);
    return row;
  }
  /* Above a round that trains one rule only, with the way back to all exercises. */
  function ruleLine(mode) {
    var box = el('div', 'rule-line'), text = el('div', 'rule-line-text');
    text.appendChild(el('span', 'muted sm', 'Übung zur Regel'));
    text.appendChild(GG.WordCard.note(mode.rule.title, 'rule-line-title', 'b'));
    box.appendChild(text);
    box.appendChild(button('Alle Aufgaben', 'btn ghost sm', function () { mode.rule = null; mode.streak = 0; mode.restart(); }));
    return box;
  }
  /* Up to n different ones, those that are hard or new more likely. */
  function several(list, idOf, n) {
    var left = list.slice(), out = [];
    while (left.length && out.length < n) {
      var one = SRS.weightedPick(left, idOf);
      left.splice(left.indexOf(one), 1);
      out.push(one);
    }
    return out;
  }
  function flash(node, ok) {
    node.classList.remove('flash-ok', 'flash-no');
    void node.offsetWidth;
    node.classList.add(ok ? 'flash-ok' : 'flash-no');
  }

  /* ====================================================================== *
   * 1. VOKABELN - spaced repetition flashcards
   * ====================================================================== */
  /* No words at the chosen level: only when the word lists did not load. */
  function noWords(root) {
    clear(root);
    var c = card('center');
    c.appendChild(el('h2', '', 'Keine Wörter geladen'));
    c.appendChild(el('p', 'muted', 'Die Wortliste für dein Niveau fehlt. Prüfe die Verbindung und lade die Seite neu.'));
    c.appendChild(button('Neu laden', 'btn primary', function () { location.reload(); }));
    root.appendChild(c);
    GG.Juice.progress(0);
  }

  /* The browser's speech recognition, where it has one. */
  function Recognition() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }

  var Vokabeln = {
    id: 'vokabeln', title: 'Vokabeln', icon: 'V',
    hint: 'Enter = prüfen / weiter · H = anhören',

    mount: function (root, again) {
      this.root = root;
      this.browsing = false;
      var all = this.chosen(), self = this;
      if (!all.length) { this.queue = []; noWords(root); return; }
      this.extra = false;
      /* Weak words are practised whether or not they are due today. */
      var weak = Store.settings.vocabWeak;
      var due = again || all.filter(function (v) { return weak || SRS.isDue(self.idOf(v)); });
      if (!due.length) { due = shuffle(all).slice(0, 20); this.extra = true; }
      /* Words you have met come back before new ones. */
      var known = due.filter(function (v) { return Store.progress[self.idOf(v)]; });
      var fresh = due.filter(function (v) { return !Store.progress[self.idOf(v)]; });
      /* The study plan can ask for a round of a certain size, once. */
      var size = GG.roundSize || Math.max(10, Store.settings.goal);
      GG.roundSize = 0;
      this.queue = shuffle(known).concat(shuffle(fresh)).slice(0, size);
      this.total = this.queue.length;
      this.round = GG.Juice.round(this.total, !!again);
      this.shown = false;
      this.right = false;
      this.given = null;
      this.render();
    },
    idOf: function (v) { return 'v:' + GG.Words.key(v); },

    weakWords: function () {
      var self = this;
      return GG.levelWords().filter(function (v) { return GG.Words.weak(Store.progress[self.idOf(v)]); });
    },
    /* All words of the levels, or only the weak ones. The switch turns itself
       off when no weak word is left. */
    base: function () {
      if (Store.settings.vocabWeak) {
        var weak = this.weakWords();
        if (weak.length) return weak;
        Store.setSetting('vocabWeak', false);
      }
      return GG.levelWords();
    },

    /* The words of the chosen topic and type; everything if that leaves none. */
    chosen: function () {
      var all = this.base(), s = Store.settings;
      var some = GG.Words.pick(all, s.vocabTopic, s.vocabType);
      return some.length ? some : all;
    },

    /* Topic, word type, and the way to the word list. */
    tools: function () {
      var self = this, s = Store.settings, all = this.base();
      var filtered = GG.Words.pick(all, s.vocabTopic, s.vocabType).length > 0;
      var bar = el('div', 'vocab-tools');
      bar.lang = 'en';
      function chooser(name, setting, value, options) {
        var sel = el('select', 'input sm');
        sel.setAttribute('aria-label', name);
        options.forEach(function (o) {
          var opt = el('option', '', o[1] + ' (' + o[2] + ')');
          opt.value = o[0];
          opt.disabled = !o[2];
          sel.appendChild(opt);
        });
        sel.value = filtered ? value || '' : '';
        sel.addEventListener('change', function () {
          if (!filtered) { Store.setSetting('vocabTopic', ''); Store.setSetting('vocabType', ''); }
          Store.setSetting(setting, sel.value);
          if (self.browsing) self.browse(); else { self.unmount(); self.mount(self.root); }
        });
        bar.appendChild(sel);
      }
      var type = filtered ? s.vocabType : '', topic = filtered ? s.vocabTopic : '';
      function count(t, k) { return GG.Words.pick(all, t, k).length; }
      if (all.some(function (v) { return v.t; })) {
        chooser('Topic', 'vocabTopic', topic, [['', 'All topics', count('', type)]].concat(
          GG.Words.topics().map(function (t) { return [t.id, t.en, count(t.id, type)]; })));
      }
      chooser('Word type', 'vocabType', type, [['', 'All word types'], ['noun', 'Nouns'], ['verb', 'Verbs'],
        ['adjective', 'Adjectives'], ['other', 'Phrases and other']].map(function (k) { return [k[0], k[1], count(topic, k[0])]; }));
      var weak = this.weakWords().length;
      var only = button('Practice only weak words (' + weak + ')', 'chip toggle' + (s.vocabWeak ? ' on' : ''), function () {
        Store.setSetting('vocabWeak', !s.vocabWeak);
        if (self.browsing) self.browse(); else { self.unmount(); self.mount(self.root); }
      });
      only.disabled = !weak;
      only.title = weak ? 'Words you got wrong and do not know safely yet' : 'Words you get wrong are collected here';
      only.setAttribute('aria-pressed', String(!!s.vocabWeak));
      bar.appendChild(only);
      bar.appendChild(button(this.browsing ? 'Practise' : 'Word list', 'btn ghost sm', function () {
        self.unmount();
        if (self.browsing) self.mount(self.root); else self.browse();
      }));
      return bar;
    },

    /* The word list: search, and open a word to see its full card. */
    browse: function () {
      var root = this.root, self = this, words = this.chosen(), shown = 60;
      this.browsing = true;
      clear(root);
      GG.Juice.progress(0);
      root.appendChild(this.tools());
      var c = card('');
      var search = el('input', 'input');
      search.type = 'search';
      search.placeholder = 'Search: Haus, Häuser, house, ' + (GG.Help.langs().indexOf('bn') !== -1 ? 'বাড়ি' : 'gegangen') + ' …';
      search.setAttribute('aria-label', 'Search the word list');
      c.appendChild(search);
      c.appendChild(GG.Umlaut.bar([search]));
      var info = el('div', 'muted sm');
      info.setAttribute('role', 'status');
      info.lang = 'en';
      c.appendChild(info);
      var list = el('div', 'word-list');
      c.appendChild(list);
      root.appendChild(c);
      function row(v, note) {
        var d = el('details', 'word-item'), sum = el('summary');
        var de = el('span', 'word-item-de');
        de.lang = 'de';
        if (v.a) de.appendChild(el('b', 'art-' + v.a, v.a + ' '));
        de.appendChild(document.createTextNode(v.w));
        if (note) de.appendChild(el('span', 'word-item-form', note));
        if (GG.Words.weak(Store.progress[self.idOf(v)])) {
          var tag = el('span', 'word-item-weak', 'weak');
          tag.lang = 'en';
          de.appendChild(tag);
        }
        sum.appendChild(de);
        sum.appendChild(GG.WordCard.meaning(v, 'muted sm', 'span'));
        d.appendChild(sum);
        d.addEventListener('toggle', function () {
          if (d.open && d.children.length === 1) d.appendChild(GG.WordCard.details(v));
        });
        return d;
      }
      function draw() {
        var hits = GG.Words.search(words, search.value);
        clear(list);
        info.textContent = hits.length ? hits.length + (hits.length === 1 ? ' word' : ' words') : 'No word found' +
          (words.length < GG.levelWords().length ? ' with these filters. Try "All topics" and "All word types".' : '. Check the spelling, or try what it means.');
        hits.slice(0, shown).forEach(function (h) { list.appendChild(row(h.word, h.note)); });
        if (hits.length > shown) {
          list.appendChild(button('Show more', 'btn ghost', function () { shown += 100; draw(); }));
        }
      }
      search.addEventListener('input', function () { shown = 60; draw(); });
      draw();
    },

    render: function () {
      var root = this.root, self = this;
      clear(root);

      var r = this.round;
      r.bar();
      if (!this.queue.length) {
        GG.Juice.summary(root, r, {
          title: 'Stapel geschafft',
          note: r.done + ' Karten geübt.',
          skill: 'vokabeln',
          onContinue: function () { self.mount(root); },
          onRetry: function () { self.mount(root, r.missed); }
        });
        return;
      }

      root.appendChild(this.tools());
      var v = this.queue[0];

      var meta = el('div', 'row between muted sm');
      meta.appendChild(el('span', '', 'Level ' + v.l + ' · ' + this.posLabel(v.p)));
      meta.appendChild(el('span', '', r.done + ' / ' + this.total + (this.extra ? '  (Extrarunde)' : '')));
      root.appendChild(meta);

      var c = card('flash' + (this.shown ? ' flipped' : ''));
      this.cardNode = c;
      var input = null;

      if (!this.shown) {
        /* Answer first: right waits for Weiter, wrong or unknown turns the card. */
        c.appendChild(GG.WordCard.meaning(v, 'term'));
        c.appendChild(el('p', 'muted', 'Wie heißt das auf Deutsch?'));
        var form = el('form', 'answer-form');
        input = el('input', 'input');
        input.type = 'text';
        input.autocomplete = 'off';
        input.autocapitalize = 'off';
        input.spellcheck = false;
        input.maxLength = 80;
        input.placeholder = v.a ? 'der / die / das + word' : 'Type the German word';
        input.setAttribute('aria-label', 'Your German answer');
        form.appendChild(input);
        form.appendChild(el('button', 'btn primary', 'Prüfen'));
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (input.value.trim()) self.answer([input.value.trim()], false);
        });
        c.appendChild(form);
        c.appendChild(GG.Umlaut.bar([input]));

        var row = el('div', 'row gap wrap center-row');
        var note = el('div', 'muted sm center-text');
        note.lang = 'en';
        note.setAttribute('role', 'status');
        if (Recognition()) {
          row.appendChild(button('🎤 Sprechen', 'btn', function () { self.listen(note); }));
        }
        row.appendChild(button('Weiß ich nicht', 'btn ghost', function () { self.reveal(); }));
        c.appendChild(row);
        if (Recognition()) {
          note.textContent = 'To check speech, your browser sends the audio to its online speech service.';
        }
        c.appendChild(note);
        this.typed = { input: input, note: note };
      } else {
        var res = null;
        if (this.given) {
          var verdict = this.compare(this.given.text, v, this.given.spoken);
          res = el('div', 'result ' + verdict.cls, verdict.text);
          res.lang = 'en';
        }
        c.appendChild(GG.WordCard.details(v, { verdict: res }));
        c.appendChild(button('Weiter →', 'btn primary wide', function () { self.grade(self.right ? 2 : 0); }));
        if (!this.right) {
          /* Speech recognition mishears, so the learner has the last word. */
          if (this.given && this.given.spoken) {
            c.appendChild(button('Ich habe es richtig gesagt', 'btn ghost', function () { self.grade(2); }));
          }
        }
      }
      root.appendChild(c);
      /* Not on touch screens: the keyboard would cover the card. */
      if (input && window.matchMedia('(pointer: fine)').matches) input.focus();
    },

    /* How an answer compares. Nouns want their article too. */
    compare: function (given, v, spoken) {
      var full = GG.Words.full(v), accept = [full].concat(v.alt || []);
      if (v.num === 'pl') accept.push(v.w);
      /* Speech recognition writes "fünf" as 5. */
      var digits = v.p === 'num' && /\((\d[\d,]*)/.exec(v.en);
      if (digits) accept.push(digits[1].replace(/,/g, ''));
      function same(x) { return GG.answerMatches(given, x); }
      function plain(x) { return x.toLowerCase().trim().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
      if (accept.some(same)) return { ok: true, cls: 'ok', text: 'Correct ✓' };
      if (v.a && GG.answerMatches(given.replace(/^(der|die|das)\s+/i, ''), v.w)) {
        return { ok: false, cls: 'no', text: 'Right word. Learn it with its article: ' + full };
      }
      if (/[äöüß]/i.test(full) && plain(given) === plain(full)) {
        return { ok: false, cls: 'no', text: 'Almost! Watch the ' + (/[äöü]/i.test(full) ? 'umlaut' : 'ß') + ': ' + full };
      }
      return { ok: false, cls: 'no', text: (spoken ? 'I heard: ' : 'You typed: ') + given };
    },

    /* guesses: what was typed, or the recogniser's alternatives, best first. */
    answer: function (guesses, spoken) {
      if (this.shown || this.right || !this.queue.length) return;
      var v = this.queue[0], self = this;
      var hit = guesses.filter(function (g) { return self.compare(g, v).ok; })[0];
      this.stopListening();
      /* A second word with the same meaning is no mistake: ask for this one. */
      if (!hit && GG.Words.twin(guesses[0], v, GG.levelWords())) {
        this.typed.note.textContent = '"' + guesses[0] + '" is right too, but this card is about another word. Try again.';
        this.typed.input.value = '';
        return;
      }
      this.given = { text: hit || guesses[0], spoken: spoken };
      if (!hit) { this.reveal(); return; }
      /* Right: show it until the learner goes on. */
      this.right = true;
      var ok = el('div', 'result ok', 'Correct ✓ ' + GG.Words.full(v));
      ok.lang = 'en';
      ok.setAttribute('role', 'status');
      this.cardNode.appendChild(ok);
      Array.prototype.forEach.call(this.cardNode.querySelectorAll('input,button'), function (n) { n.disabled = true; });
      var forms = GG.WordCard.formsLine(v);
      if (forms) this.cardNode.appendChild(el('div', 'word-forms', forms));
      var next = button('Weiter →', 'btn primary wide', function () { self.grade(2); });
      /* The Enter that sent the answer, held a little too long, must not press this too. */
      next.addEventListener('keydown', function (e) { if (e.repeat) e.preventDefault(); });
      this.cardNode.appendChild(next);
      this.cardNode.appendChild(button('Karte ansehen', 'btn ghost sm', function () {
        self.shown = true;
        self.render();
      }));
      next.focus();
    },

    listen: function (note) {
      var self = this, Rec = Recognition();
      this.stopListening();
      var rec = new Rec(), heard = false;
      rec.lang = 'de-DE';
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.onresult = function (e) {
        if (self.rec !== rec) return;
        heard = true;
        self.answer(Array.prototype.map.call(e.results[0], function (a) { return a.transcript.trim(); }), true);
      };
      rec.onerror = function (e) {
        if (self.rec !== rec) return;
        heard = true;
        note.textContent = e.error === 'not-allowed' ? 'The microphone was not allowed. You can type instead.'
          : e.error === 'no-speech' ? 'I did not hear anything. Try again.'
          : 'Speech checking is not available right now. You can type instead.';
      };
      rec.onend = function () {
        if (self.rec === rec && !heard) note.textContent = 'I did not catch that. Try again.';
      };
      this.rec = rec;
      note.textContent = 'Listening… say the German word.';
      try { rec.start(); } catch (e) { note.textContent = 'Speech checking is not available right now. You can type instead.'; }
    },
    stopListening: function () {
      var rec = this.rec;
      this.rec = null;
      if (rec) { try { rec.abort(); } catch (e) {} }
    },
    unmount: function () {
      this.stopListening();
      this.right = false;
      this.given = null;
    },
    posLabel: function (p) {
      return { n: 'Nomen', v: 'Verb', adj: 'Adjektiv', adv: 'Adverb', prep: 'Präposition', conj: 'Konjunktion',
        pron: 'Pronomen', num: 'Zahl', phr: 'Ausdruck' }[p] || p;
    },
    reveal: function () {
      this.stopListening();
      this.shown = true;
      this.render();
      Speech.say(GG.Words.spoken(this.queue[0]), 0, { auto: true });
    },
    grade: function (g) {
      if (!this.queue.length) return;
      var rect = this.cardNode.getBoundingClientRect();
      var v = this.queue.shift();
      this.right = false;
      this.given = null;
      SRS.grade(this.idOf(v), g);
      Store.record(g > 0, { level: v.l, skill: 'vokabeln' });
      if (g > 0) Sound.right(); else Sound.wrong();
      this.round.count(g > 0, v);
      if (g === 0) {
        var at = Math.min(this.queue.length, 4);
        this.queue.splice(at, 0, v);   /* lapsed cards come back this session */
      } else {
        this.round.done++;
      }
      this.shown = false;
      this.render();
      GG.Juice.answer(this.queue.length ? this.cardNode : null, g > 0, rect);
      GG.refreshHeader();
    },
    onKey: function (e) {
      var v = this.queue[0];
      /* While typing, the form handles Enter. */
      if (this.browsing || !v || e.repeat || (e.target && /^(INPUT|SELECT|SUMMARY)$/.test(e.target.tagName))) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (this.right) this.grade(2);
        else if (!this.shown) this.reveal();
        else this.grade(0);
      } else if (this.shown && (e.key === 'h' || e.key === 'H')) {
        Speech.say(v.ex);
      }
    }
  };

  /* ====================================================================== *
   * 2. ARTIKEL - der/die/das: rounds without a clock, or 60 seconds of speed
   * ====================================================================== */
  var Artikel = {
    id: 'artikel', title: 'Artikel', icon: 'A',
    hint: '1/2/3 oder ← ↓ → = der/die/das',
    ROUND: 60,      /* seconds of the speed round */
    NOUNS: 20,      /* nouns in a round without a clock */

    mount: function (root) {
      this.root = root;
      this.nouns = GG.levelWords().filter(function (v) { return v.a && v.num !== 'pl'; });
      this.state = 'idle';
      if (!this.nouns.length) { this.state = 'empty'; noWords(root); return; }
      GG.Juice.progress(0);
      this.renderIdle();
    },
    unmount: function () { clearInterval(this.timer); this.timer = null; clearTimeout(this.wait); },
    idOf: function (v) { return 'a:' + GG.Words.key(v); },

    renderIdle: function () {
      var root = this.root, self = this;
      clear(root);
      var c = card('center');
      c.appendChild(el('div', 'big', 'der die das'));
      c.appendChild(el('h2', '', 'In Ruhe üben'));
      c.appendChild(el('p', 'muted', 'Eine Runde hat bis zu 20 Nomen. Nach jeder Antwort siehst du, warum. Weiter geht es erst, wenn du willst.'));
      c.appendChild(button('Start', 'btn primary wide', function () { self.practise(); }));
      c.appendChild(el('p', 'muted sm', this.nouns.length + ' Nomen im aktuellen Niveau'));
      root.appendChild(c);

      var fast = card('center art-fast');
      fast.appendChild(el('p', 'muted', 'Für Wörter, die du schon kannst. Jeder Treffer in Serie zählt mehr.'));
      fast.appendChild(button('Tempo-Runde: 60 Sekunden', 'btn wide', function () { self.sprint(); }));
      var best = Store.stats.best.artikel;
      if (best) fast.appendChild(el('div', 'best', 'Bestwert: ' + best));
      root.appendChild(fast);
    },

    /* The same kind of round once more. */
    start: function () { if (this.fast) this.sprint(); else this.practise(); },
    /* Every noun once, those that are hard or new more likely. */
    practise: function () {
      this.fast = false;
      this.calm(several(this.nouns, this.idOf, this.NOUNS));
    },
    sprint: function () {
      var self = this;
      this.fast = true;
      this.state = 'run';
      this.score = 0; this.hits = 0; this.tries = 0; this.combo = 0; this.maxCombo = 0;
      this.round = GG.Juice.round(0);
      this.queue = null;
      this.left = this.ROUND;
      this.next();
      this.timer = setInterval(function () {
        if (self.locked) return;      /* reading the explanation costs no time */
        self.left--;
        if (self.left <= 0) { self.finish(); }
        else {
          if (self.left <= 5) Sound.tick();
          self.paint();
        }
      }, 1000);
    },
    /* A list of nouns without the clock: a round, or the missed ones once more. */
    calm: function (list, retry) {
      this.state = 'run';
      this.score = 0; this.hits = 0; this.tries = 0; this.combo = 0; this.maxCombo = 0;
      this.queue = list.slice();
      this.round = GG.Juice.round(list.length, retry);
      this.next();
    },
    next: function () {
      if (this.queue) {
        if (!this.queue.length) return this.finish();
        this.current = this.queue.shift();
        this.round.bar();
      } else {
        this.current = SRS.weightedPick(this.nouns, this.idOf, this.current ? this.idOf(this.current) : null);
      }
      clearTimeout(this.wait);
      this.locked = false;
      this.renderRound();
    },
    renderRound: function () {
      var root = this.root, self = this;
      clear(root);

      var hud = el('div', 'hud');
      this.clock = el('div', 'clock', this.queue ? (this.round.done + 1) + ' / ' + this.round.total : String(this.left));
      hud.appendChild(this.clock);
      var mid = el('div', 'hud-mid');
      this.scoreNode = el('div', 'score', String(this.score));
      if (!this.queue) mid.appendChild(this.scoreNode);      /* points belong to the speed round */
      this.comboNode = el('div', 'combo', this.streak());
      mid.appendChild(this.comboNode);
      hud.appendChild(mid);
      this.timeBar = el('div', 'timebar');
      this.timeFill = el('div', 'timebar-fill');
      this.timeFill.style.width = (100 * this.left / this.ROUND) + '%';
      this.timeBar.appendChild(this.timeFill);
      root.appendChild(hud);
      if (!this.queue) {
        root.appendChild(this.timeBar);
        GG.Juice.progress(1 - this.left / this.ROUND);
      }

      var c = card('center arcade');
      this.cardNode = c;
      c.appendChild(el('div', 'term de big-word', this.current.w));
      c.appendChild(GG.WordCard.meaning(this.current, 'muted sm'));
      var opts = el('div', 'opts three');
      ['der', 'die', 'das'].forEach(function (a, i) {
        var b = button(a, 'btn opt art-' + a, function () { self.answer(a); });
        b.dataset.art = a;
        b.appendChild(el('span', 'kbd', String(i + 1)));
        opts.appendChild(b);
      });
      c.appendChild(opts);
      this.after = el('div', 'art-after');
      this.after.setAttribute('role', 'status');
      c.appendChild(this.after);
      root.appendChild(c);
    },
    streak: function () {
      if (this.combo < 2) return ' ';
      return (this.queue ? '' : '×' + (1 + Math.floor(this.combo / 5)) + ' ') + 'Serie ' + this.combo;
    },
    /* The answer explained: a short reason when right, reason and trick when wrong. */
    explain: function (given, ok) {
      var v = this.current, self = this, why = GG.WordCard.why(v), box = this.after;
      var known = !/^No strict/.test(why.rule);
      Array.prototype.forEach.call(this.cardNode.querySelectorAll('.opt'), function (b) {
        b.disabled = true;
        b.classList.add(b.dataset.art === v.a ? 'correct' : b.dataset.art === given ? 'wrong' : 'dim');
      });
      box.lang = 'en';
      var head = el('div', 'result ' + (ok ? 'ok' : 'no'));
      head.appendChild(document.createTextNode(ok ? 'Right! ' : 'Not ' + given + '. It is '));
      head.appendChild(el('b', 'art-' + v.a, v.a));
      head.appendChild(document.createTextNode(' ' + v.w + (v.pl ? ', plural die ' + v.pl : '')));
      box.appendChild(head);
      if (ok) box.appendChild(GG.WordCard.note(known ? why.rule : why.trick || why.rule, 'art-badge edge-' + v.a));
      else box.appendChild(GG.WordCard.articleNote(v));
      var next = button('Weiter →', 'btn primary wide', function () { self.next(); });
      var rule = this.queue && ruleBtn('artikel', v);      /* not while the speed round waits */
      if (rule) box.appendChild(rule);
      box.appendChild(next);
      if (this.queue) return;
      box.appendChild(el('div', 'muted sm center-text', 'The clock is paused.'));
      if (ok) this.wait = setTimeout(function () { if (self.state === 'run') self.next(); }, 2600);
    },
    paint: function () {
      GG.Juice.progress(1 - this.left / this.ROUND);
      if (this.clock) this.clock.textContent = String(this.left);
      if (this.timeFill) this.timeFill.style.width = (100 * this.left / this.ROUND) + '%';
      if (this.left <= 10 && this.clock) this.clock.classList.add('urgent');
    },
    answer: function (a) {
      if (this.locked || this.state !== 'run') return;
      this.locked = true;
      this.tries++;
      var v = this.current, ok = (a === v.a);
      if (ok) {
        this.hits++; this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 1 + Math.floor(this.combo / 5);
        SRS.hit(this.idOf(v));
        Sound.right();
        flash(this.cardNode, true);
      } else {
        this.combo = 0;
        SRS.miss(this.idOf(v));
        Sound.wrong();
        flash(this.cardNode, false);
      }
      Store.record(ok, { level: v.l, skill: 'artikel' });
      this.round.count(ok, v);
      if (this.queue) this.round.done++;
      GG.Juice.answer(this.cardNode, ok);
      GG.refreshHeader();
      this.scoreNode.textContent = String(this.score);
      this.comboNode.textContent = this.streak();
      this.explain(a, ok);
    },
    finish: function () {
      clearInterval(this.timer); this.timer = null;
      this.state = 'done';
      var root = this.root, self = this, r = this.round;
      var timed = !this.queue, record = timed && Store.setBest('artikel', this.score);
      clear(root);
      GG.Juice.summary(root, r, {
        title: record ? 'Neuer Bestwert!' : r.retry ? 'Retry done' : timed ? 'Zeit um' : 'Runde geschafft',
        note: !timed ? '' : this.score + ' Punkte · längste Serie ' + this.maxCombo,
        skill: 'artikel',
        onContinue: function () { self.start(); },
        onRetry: function () { self.calm(r.missed, true); }
      });
      root.querySelector('.summary').appendChild(this.fast ? button('In Ruhe üben', 'btn ghost wide', function () { self.practise(); })
        : button('Tempo-Runde: 60 Sekunden', 'btn ghost wide', function () { self.sprint(); }));
      if (r.missed.length) {
        var list = el('div', 'misslist');
        r.missed.slice(0, 12).forEach(function (v) {
          var m = el('div', 'missitem');
          m.appendChild(el('b', 'art-' + v.a, v.a));
          m.appendChild(el('span', '', ' ' + v.w));
          list.appendChild(m);
        });
        root.appendChild(list);
      }
      GG.refreshHeader();
    },
    onKey: function (e) {
      if (this.state === 'idle' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.start(); return; }
      if (this.state === 'done' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.start(); return; }
      if (this.state !== 'run') return;
      if (this.locked) {
        if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.next(); }
        return;
      }
      var map = { '1': 'der', '2': 'die', '3': 'das', ArrowLeft: 'der', ArrowDown: 'die', ArrowRight: 'das' };
      if (map[e.key]) { e.preventDefault(); this.answer(map[e.key]); }
    }
  };

  /* ====================================================================== *
   * 3. VERBEN - conjugation, typed
   * ====================================================================== */
  var Verben = {
    id: 'verben', title: 'Verben', icon: 'K',
    hint: 'Tippen und Enter · Tab = Tipp',
    /* The first third of the answer. */
    tip: function () {
      var a = this.q.answer;
      this.hintNode.textContent = 'Tipp: ' + a.slice(0, Math.ceil(a.length / 3)) + '…';
    },

    mount: function (root) {
      this.root = root;
      this.verbs = GG.byLevel(GG.data.verben);
      this.rule = GG.Rules.take('verben');
      this.streak = 0;
      this.restart();
    },
    idOf: function (v) { return 'k:' + v.inf; },

    restart: function (again) {
      var self = this;
      this.queue = again ? again.slice() : this.rule ? several(this.rule.items, function (q) { return self.idOf(q.verb); }, 10) : null;
      this.round = GG.Juice.round(this.queue ? this.queue.length : 10, !!again);
      this.next();
    },

    next: function () {
      if (this.round.done >= this.round.total) return this.finish();
      if (this.queue) {
        this.q = this.queue[this.round.done];
        this.state = 'ask';
        return this.render();
      }
      var v = SRS.weightedPick(this.verbs, this.idOf, this.q ? this.idOf(this.q.verb) : null);
      var asks = GG.verbQuestions(v);
      var tense = pick(asks.map(function (q) { return q.tense; }).filter(function (t, i, all) { return all.indexOf(t) === i; }));
      this.q = pick(asks.filter(function (q) { return q.tense === tense; }));
      this.state = 'ask';
      this.render();
    },

    render: function () {
      var root = this.root, self = this, q = this.q;
      clear(root);
      this.round.bar();
      if (this.rule) root.appendChild(ruleLine(this));

      var meta = el('div', 'row between muted sm');
      var about = el('span', '', 'Level ' + q.verb.l + ' · ');
      about.appendChild(GG.WordCard.meaning(q.verb, 'inline', 'span'));
      meta.appendChild(about);
      meta.appendChild(el('span', '', this.streak ? 'Serie ' + this.streak : ' '));
      root.appendChild(meta);

      var c = card('');
      this.cardNode = c;
      var head = el('div', 'row gap wrap');
      head.appendChild(el('span', 'chip', q.tense));
      head.appendChild(el('span', 'chip ghost', q.verb.inf));
      c.appendChild(head);

      var line = el('div', 'conj-line');
      line.appendChild(el('span', 'pron', PRON[q.p]));
      var slot = el('span', 'slot', this.state === 'ask' ? '?' : q.answer);
      if (this.state !== 'ask') slot.className = 'slot filled';
      line.appendChild(slot);
      c.appendChild(line);

      if (this.state === 'ask') {
        var form = el('form', 'answer-form');
        this.input = el('input', 'input');
        this.input.type = 'text';
        this.input.autocomplete = 'off';
        this.input.autocapitalize = 'off';
        this.input.spellcheck = false;
        this.input.maxLength = 80;
        this.input.placeholder = 'Verbform eingeben';
        form.appendChild(this.input);
        form.appendChild(button('Prüfen', 'btn primary', function () {}));
        form.addEventListener('submit', function (e) { e.preventDefault(); self.check(); });
        c.appendChild(form);
        c.appendChild(GG.Umlaut.bar([this.input]));
        var help = el('div', 'row gap wrap');
        help.appendChild(button('Tipp', 'btn ghost sm', function () { self.tip(); self.input.focus(); }));
        this.hintNode = el('div', 'muted sm', '');
        this.hintNode.setAttribute('role', 'status');
        help.appendChild(this.hintNode);
        c.appendChild(help);
      } else {
        var ok = this.state === 'ok';
        var res = el('div', 'result ' + (ok ? 'ok' : 'no'));
        res.textContent = ok ? 'Richtig' : 'Deine Antwort: ' + (this.given || '—');
        c.appendChild(res);
        var full = PRON[q.p].split('/')[0] + ' ' + q.answer;
        c.appendChild(el('div', 'example', full + '.'));
        c.appendChild(afterwards(full, 'verben', q));
        if (q.tense === 'Perfekt') {
          c.appendChild(el('div', 'muted sm', 'Hilfsverb: ' + q.verb.aux + ' · Partizip II: ' + q.verb.pp));
        }
        c.appendChild(button('Weiter  ↵', 'btn primary wide', function () { self.next(); }));
      }
      root.appendChild(c);
      if (this.input) this.input.focus();
    },

    check: function () {
      var given = this.input.value;
      if (!given.trim()) return;
      /* A leading pronoun is fine - "ich habe gemacht" counts as "habe gemacht". */
      var stripped = given.replace(/^\s*(ich|du|er|sie|es|wir|ihr|Sie)\s+/i, '');
      var ok = GG.answerMatches(stripped, this.q.answer) || GG.answerMatches(given, this.q.answer);
      this.given = given;
      this.state = ok ? 'ok' : 'no';
      if (ok) { this.streak++; SRS.hit(this.idOf(this.q.verb)); Sound.right(); }
      else { this.streak = 0; SRS.miss(this.idOf(this.q.verb)); Sound.wrong(); }
      Store.record(ok, { level: this.q.verb.l, skill: 'verben' });
      this.round.count(ok, this.q);
      this.round.done++;
      this.render();
      flash(this.cardNode, ok);
      GG.Juice.answer(this.cardNode, ok);
      GG.refreshHeader();
    },
    finish: function () {
      var self = this, r = this.round;
      this.state = 'sum';
      this.input = null;
      clear(this.root);
      if (this.rule) this.root.appendChild(ruleLine(this));
      GG.Juice.summary(this.root, r, {
        skill: 'verben',
        onContinue: function () { self.restart(); },
        onRetry: function () { self.restart(r.missed); }
      });
    },

    onKey: function (e) {
      if (this.state === 'sum') return;
      if (this.state !== 'ask' && (e.key === 'Enter' || e.key === ' ')) {
        /* Still holding the Enter that checked the answer. */
        e.preventDefault(); if (!e.repeat) this.next();
      } else if (this.state === 'ask' && e.key === 'Tab' && !e.shiftKey && e.target === this.input && !this.hintNode.textContent) {
        /* The first Tab gives the hint; after that it moves on as usual. */
        e.preventDefault(); this.tip();
      }
    }
  };

  /* ====================================================================== *
   * 4. KASUS - the case and preposition drill
   * ====================================================================== */
  var Kasus = {
    id: 'kasus', title: 'Kasus', icon: 'G',
    hint: '1-4 = antworten · Enter = weiter',

    mount: function (root) {
      this.root = root;
      this.items = GG.byLevel(GG.data.kasus);
      this.rule = GG.Rules.take('kasus');
      this.streak = 0;
      this.restart();
    },
    idOf: function (it) { return 'g:' + it.q; },

    restart: function (again) {
      this.queue = again ? again.slice() : this.rule ? several(this.rule.items, this.idOf, 10) : null;
      this.round = GG.Juice.round(this.queue ? this.queue.length : 10, !!again);
      this.next();
    },

    next: function () {
      if (this.round.done >= this.round.total) return this.finish();
      this.item = this.queue ? this.queue[this.round.done]
        : SRS.weightedPick(this.items, this.idOf, this.item ? this.idOf(this.item) : null);
      this.opts = shuffle(this.item.opts);
      this.state = 'ask';
      this.render();
    },
    render: function () {
      var root = this.root, self = this, it = this.item;
      clear(root);
      this.round.bar();
      if (this.rule) root.appendChild(ruleLine(this));

      var meta = el('div', 'row between muted sm');
      meta.appendChild(el('span', '', 'Level ' + it.l));
      meta.appendChild(el('span', '', this.streak ? 'Serie ' + this.streak : ' '));
      root.appendChild(meta);

      var c = card('');
      this.cardNode = c;

      var parts = it.q.split('___');
      var sent = el('div', 'sentence');
      sent.appendChild(el('span', '', parts[0]));
      var gap = el('span', this.state === 'ask' ? 'gap' : 'gap filled',
                   this.state === 'ask' ? ' ' : it.a);
      sent.appendChild(gap);
      sent.appendChild(el('span', '', parts[1] || ''));
      c.appendChild(sent);

      var opts = el('div', 'opts four');
      this.opts.forEach(function (o, i) {
        var cls = 'btn opt';
        if (self.state !== 'ask') {
          if (o === it.a) cls += ' correct';
          else if (o === self.given) cls += ' wrong';
          else cls += ' dim';
        }
        var b = button(o, cls, function () { self.answer(o); });
        b.appendChild(el('span', 'kbd', String(i + 1)));
        opts.appendChild(b);
      });
      c.appendChild(opts);

      if (this.state !== 'ask') {
        c.appendChild(el('div', 'why', it.why));
        var full = it.q.replace('___', it.a);
        c.appendChild(afterwards(full, 'kasus', it));
        c.appendChild(button('Weiter  ↵', 'btn primary wide', function () { self.next(); }));
      }
      root.appendChild(c);
    },
    answer: function (o) {
      if (this.state !== 'ask') return;
      var ok = o === this.item.a;
      this.given = o;
      this.state = ok ? 'ok' : 'no';
      if (ok) { this.streak++; SRS.hit(this.idOf(this.item)); Sound.right(); }
      else { this.streak = 0; SRS.miss(this.idOf(this.item)); Sound.wrong(); }
      Store.record(ok, { level: this.item.l, skill: 'kasus' });
      this.round.count(ok, this.item);
      this.round.done++;
      this.render();
      flash(this.cardNode, ok);
      GG.Juice.answer(this.cardNode, ok);
      GG.refreshHeader();
    },
    finish: function () {
      var self = this, r = this.round;
      this.state = 'sum';
      clear(this.root);
      if (this.rule) this.root.appendChild(ruleLine(this));
      GG.Juice.summary(this.root, r, {
        skill: 'kasus',
        onContinue: function () { self.restart(); },
        onRetry: function () { self.restart(r.missed); }
      });
    },
    onKey: function (e) {
      if (this.state === 'sum') return;
      if (this.state === 'ask') {
        var i = '1234'.indexOf(e.key);
        if (i !== -1 && this.opts[i]) { e.preventDefault(); this.answer(this.opts[i]); }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); this.next();
      }
    }
  };

  /* ====================================================================== *
   * 5. PRÜFUNG - real task shapes with the real clock
   * ====================================================================== */
  function makePruefung(id, title, skill) { return {
    id: id, title: title, icon: 'P', skill: skill,
    hint: 'Leertaste = Uhr starten/stoppen · N = neue Aufgabe',

    mount: function (root) {
      this.root = root;
      this.next();
    },
    unmount: function () { clearInterval(this.timer); this.timer = null; GG.Dictation.stop(); },

    /* Only this skill. If the chosen levels have no such task, fall back to
       every level rather than showing an empty screen. */
    pool: function () {
      var skill = this.skill;
      var ofSkill = function (t) { return t.skill === skill; };
      var list = GG.byLevel(GG.data.pruefung).filter(ofSkill);
      return list.length ? list : GG.data.pruefung.filter(ofSkill);
    },
    next: function () {
      clearInterval(this.timer); this.timer = null;
      GG.Dictation.stop();
      var pool = this.pool();
      var prev = this.task;
      this.only = pool.length < 2;
      this.task = pool.length > 1
        ? (function (p, pr) { var t; do { t = pick(p); } while (pr && t.task === pr.task); return t; })(pool, prev)
        : pool[0];
      this.left = this.task.sec;
      this.running = false;
      this.recorded = false;
      this.showRedemittel = false;
      this.heard = '';
      this.evaluated();
      this.render();
    },

    render: function () {
      var root = this.root, self = this, t = this.task;
      /* Drawn again while someone writes: the cursor stays where it was. */
      var old = document.activeElement;
      var at = old && old.classList.contains('writer') && root.contains(old) ? [old.selectionStart, old.selectionEnd, old.scrollTop] : null;
      clear(root);
      GG.Juice.progress(1 - this.left / t.sec);

      var c = card('task');
      var head = el('div', 'row gap wrap');
      head.appendChild(el('span', 'chip', t.l));
      if (t.exam === 'oesd') head.appendChild(el('span', 'chip ghost', 'ÖSD'));
      head.appendChild(el('span', 'chip ghost', t.teil));
      if (t.words) head.appendChild(el('span', 'chip ghost', '≈ ' + t.words + ' Wörter'));
      c.appendChild(head);

      c.appendChild(el('p', 'task-text', t.task));

      var ul = el('ul', 'bullets');
      t.bullets.forEach(function (b) { ul.appendChild(el('li', '', b)); });
      c.appendChild(ul);

      /* clock */
      var clockRow = el('div', 'row gap center-row');
      this.clockNode = el('div', 'clock big-clock' + (this.running ? ' running' : ''), this.fmt(this.left));
      clockRow.appendChild(this.clockNode);
      var ctrl = el('div', 'row gap');
      ctrl.appendChild(button(this.running ? 'Pause' : 'Start', 'btn primary', function () { self.toggle(); }));
      ctrl.appendChild(button('Reset', 'btn ghost', function () {
        clearInterval(self.timer); self.timer = null; self.running = false;
        self.left = t.sec; self.render();
      }));
      clockRow.appendChild(ctrl);
      c.appendChild(clockRow);
      if (this.left <= 0) {
        var up = el('p', 'muted sm center-text', 'Die Zeit ist um. Schreib oder sprich ruhig zu Ende.');
        up.setAttribute('role', 'status');
        c.appendChild(up);
      }

      if (t.skill === 'Schreiben') {
        var ta = el('textarea', 'writer');
        ta.placeholder = 'Hier schreiben …';
        ta.value = this.draft(t) || '';
        var count = el('div', 'muted sm wordcount');
        function upd() {
          var n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
          count.textContent = n + ' Wörter' + (t.words ? ' / Ziel ' + t.words : '');
          count.className = 'muted sm wordcount' + (t.words && n >= t.words ? ' hit' : '');
        }
        ta.addEventListener('input', function () { upd(); self.saveDraft(t, ta.value); });
        upd();
        c.appendChild(GG.Umlaut.bar([ta]));
        c.appendChild(ta);
        c.appendChild(count);
      } else {
        c.appendChild(el('p', 'muted sm', 'Starte die Uhr, drück auf 🎤 und sprich laut. Sprich weiter, auch wenn du hängst.'));
      }

      var rmBtn = button((this.showRedemittel ? '▾ ' : '▸ ') + 'Redemittel', 'btn ghost sm', function () {
        self.showRedemittel = !self.showRedemittel; self.render();
      });
      c.appendChild(rmBtn);
      if (this.showRedemittel) {
        var box = el('div', 'redemittel');
        t.redemittel.forEach(function (r) {
          var line = el('div', 'rm-line');
          line.appendChild(el('span', '', r));
          line.appendChild(button('▶', 'btn ghost xs', function () { Speech.say(r); }));
          box.appendChild(line);
        });
        c.appendChild(box);
        if (t.sit) c.appendChild(GG.Phrases.bank(t.sit, t.skill.toLowerCase()));
      }

      c.appendChild(this.aiNode);
      if (this.only) c.appendChild(el('p', 'muted sm', 'Das ist die einzige Aufgabe für dieses Niveau. Schreib sie noch einmal mit anderen Worten oder übe mit den Modelltests auf der Startseite.'));
      else c.appendChild(button('Neue Aufgabe  (N)', 'btn wide' + (this.recorded ? ' primary' : ''), function () { self.next(); }));
      root.appendChild(c);
      if (at) {
        var again = root.querySelector('.writer');
        again.focus({ preventScroll: true });
        again.setSelectionRange(at[0], at[1]);
        again.scrollTop = at[2];
      }
    },

    fmt: function (s) {
      var m = Math.floor(s / 60), r = s % 60;
      return m + ':' + String(r).padStart(2, '0');
    },

    /* The AI part keeps its node while the rest is drawn again, so that a text
       being spoken or graded is not lost. */
    evaluated: function (result, verdict) {
      var self = this, t = this.task, spoken = t.skill === 'Sprechen';
      var node = GG.AiUI.panel({
        id: 'drill:' + t.task,
        result: result,
        verdict: verdict,
        label: result ? 'Noch einmal prüfen' : 'Fertig: Antwort prüfen ✓',
        failed: 'Your answer is not counted yet.',
        refuse: function (body) {
          var missing = GG.AI.wordsMissing(body.userText, t.words);
          return missing ? 'Too short to check: ' + (spoken ? 'say' : 'write') + ' at least ' + missing + (missing === 1 ? ' more word.' : ' more words.') : '';
        },
        spoken: spoken ? [{ label: 'What you said', get: function () { return self.heard; }, set: function (v) { if (self.task === t) self.heard = v; } }] : null,
        request: function () {
          return {
            type: t.skill.toLowerCase(), exam: t.exam || 'goethe', spec: t.spec, level: t.l, part: (spoken ? 'p' : 's') + (t.teil.match(/\d/) || [''])[0],
            prompt: t.teil + '\n' + t.task + '\n' + t.bullets.map(function (b) { return '- ' + b; }).join('\n') + (t.words ? '\nAbout ' + t.words + ' words.' : ''),
            userText: (spoken ? self.heard : self.draft(t)) || ''
          };
        },
        keep: function (r, node, body) { if (self.task === t) self.judge(r, body.userText); }
      });
      if (this.aiNode && this.aiNode.parentNode) this.aiNode.parentNode.replaceChild(node, this.aiNode);
      this.aiNode = node;
    },
    /* The task counts only when the checked answer reaches the pass mark. */
    judge: function (r, text) {
      var t = this.task, pct = GG.AI.percent(r), ok = GG.AI.passed(r), pass = GG.AI.PASS;
      var written = t.skill === 'Schreiben', old = written && this.counted(t);
      var first = ok && !this.recorded && !old;
      clearInterval(this.timer); this.timer = null; this.running = false;
      if (first) {
        this.recorded = true;
        Store.record(true, { level: t.l, skill: this.id });
        SRS.hit(GG.SkillPath.taskId(t));
        if (written) this.markCounted(t, text);
      }
      this.evaluated(r, ok
        ? { ok: true, title: first ? '✓ Task done · +10 XP' : '✓ Passed', text: pct + ' %. ' + (first ? 'It counts for your skill path. The corrections below show what to polish.' : 'This task already counted, so there are no new points.') }
        : { ok: false, title: 'Not done yet: ' + pct + ' %', text: 'You need ' + pass + ' %. Use the corrections, improve your answer and check it again.' });
      this.render();
      var v = this.aiNode.querySelector('.ai-verdict');
      v.scrollIntoView({ block: 'center' });
      if (first) { GG.Juice.answer(v, true); GG.Juice.celebrate(); GG.refreshHeader(); }
    },
    counted: function (t) {
      try { return !!JSON.parse(localStorage.getItem('gg.drafts') || '{}')[t.task].counted; } catch (e) { return false; }
    },
    /* Until the text is edited, handing the same one in again brings nothing. */
    markCounted: function (t, text) {
      if ((this.draft(t) || '').trim() !== text.trim()) return;
      try {
        var all = JSON.parse(localStorage.getItem('gg.drafts') || '{}');
        all[t.task].counted = true;
        localStorage.setItem('gg.drafts', JSON.stringify(all));
      } catch (e) {}
    },
    /* Drafts carry a timestamp so sync can tell which device edited last.
       Older saves were bare strings; read those too. */
    draft: function (t) {
      try {
        var d = JSON.parse(localStorage.getItem('gg.drafts') || '{}')[t.task];
        return (d && typeof d === 'object') ? d.text : (d || '');
      } catch (e) { return ''; }
    },
    saveDraft: function (t, v) {
      try {
        var all = JSON.parse(localStorage.getItem('gg.drafts') || '{}');
        all[t.task] = { text: v, at: Date.now() };
        localStorage.setItem('gg.drafts', JSON.stringify(all));
        Store.touch();
      } catch (e) {}
    },
    toggle: function () {
      var self = this;
      if (this.running) {
        clearInterval(this.timer); this.timer = null; this.running = false;
        this.render();
        return;
      }
      if (this.left <= 0) this.left = this.task.sec;
      this.running = true;
      this.render();
      this.timer = setInterval(function () {
        self.left--;
        if (self.clockNode) self.clockNode.textContent = self.fmt(Math.max(0, self.left));
        GG.Juice.progress(1 - self.left / self.task.sec);
        if (self.left <= 5 && self.left > 0) Sound.tick();
        if (self.left <= 0) {
          clearInterval(self.timer); self.timer = null; self.running = false;
          Sound.level();
          self.render();
        }
      }, 1000);
    },
    onKey: function (e) {
      if (!this.task || (e.target && e.target.tagName === 'TEXTAREA')) return;
      if (e.key === ' ') { e.preventDefault(); this.toggle(); }
      else if ((e.key === 'n' || e.key === 'N') && !this.only) { this.next(); }
    }
  }; }

  /* ====================================================================== *
   * 6 & 7. LESEN / HÖREN - one engine, two surfaces.
   *
   * Reading shows the text. Listening speaks it and keeps it hidden: you get
   * two plays, exactly like the exam, and the transcript unlocks only once
   * you have answered everything.
   * ====================================================================== */
  function makeTextMode(cfg) { return {
    id: cfg.id, title: cfg.title, icon: cfg.icon, spoken: cfg.spoken,
    hint: cfg.spoken
      ? 'Leertaste = abspielen · 1-4 = antworten · Enter = weiter'
      : '1-4 = antworten · Enter = weiter · H = vorlesen',

    mount: function (root) {
      this.root = root;
      this.next();
    },
    unmount: function () { Speech.stop(); },

    pool: function () {
      var list = GG.byLevel(GG.data[cfg.data]);
      return list.length ? list : GG.data[cfg.data];
    },
    /* Texts added later have a name of their own; the first ones keep their old key. */
    idOf: function (it) { return cfg.id.charAt(0) + ':' + (it.id || it.teil + ':' + it.l + ':' + it.fragen.length); },

    next: function (again) {
      Speech.stop();
      var pool = this.pool(), prev = this.item;
      if (!again) this.item = SRS.weightedPick(pool, this.idOf, prev ? this.idOf(prev) : null);
      /* A retry keeps the text and asks only what was missed. */
      this.qs = again || this.item.fragen;
      this.round = GG.Juice.round(this.qs.length, !!again);
      this.qi = 0;
      this.state = 'ask';
      this.plays = 0;
      this.revealed = !this.spoken;
      this.render();
    },

    play: function () {
      if (this.state === 'sum') { Speech.say(this.item.text); return; }
      if (this.plays >= 2) return;
      this.plays++;
      var self = this, item = this.item;
      /* A play that never sounded does not count. */
      Speech.say(item.text, 0.92, { fail: function () {
        if (self.item === item && self.plays) { self.plays--; if (self.state === 'ask') self.render(); }
      } });
      this.render();
    },

    render: function () {
      var root = this.root, self = this, it = this.item;
      clear(root);

      this.round.bar();

      var head = el('div', 'row gap wrap');
      head.appendChild(el('span', 'chip', it.l));
      head.appendChild(el('span', 'chip ghost', it.teil));
      head.appendChild(el('span', 'chip ghost', it.typ));
      root.appendChild(head);

      /* the source: a text to read, or a player */
      var src = card('source');
      if (this.spoken) {
        src.appendChild(el('div', 'muted sm', it.sprecher));
        var playRow = el('div', 'row gap center-row');
        var canPlay = this.state === 'sum' || this.plays < 2;
        var pb = button(this.plays === 0 ? '▶  Anhören' : '▶  Nochmal hören',
                        'btn primary' + (canPlay ? '' : ' disabled'),
                        function () { self.play(); });
        if (!canPlay) pb.disabled = true;
        playRow.appendChild(pb);
        playRow.appendChild(button('■', 'btn ghost sm', function () {
          Speech.stop();
        }));
        src.appendChild(playRow);
        src.appendChild(el('div', 'muted sm center-text',
          this.state === 'sum' ? 'Beliebig oft anhören' : this.plays + ' von 2 Durchgängen'));
        if (!Speech.ready()) {
          src.appendChild(el('div', 'why', 'Dieser Browser kann keine Sprache ausgeben. Öffne das Transkript, um die Aufgabe trotzdem zu lösen.'));
        }
        if (this.revealed) {
          src.appendChild(el('div', 'sep'));
          src.appendChild(el('pre', 'passage', it.text));
        } else if (this.state === 'sum' || !Speech.ready()) {
          src.appendChild(button('Transkript zeigen', 'btn ghost sm', function () {
            self.revealed = true; self.render();
          }));
        }
      } else {
        src.appendChild(el('div', 'muted sm', it.quelle));
        src.appendChild(el('pre', 'passage', it.text));
        src.appendChild(speakerBtn(it.text));
      }
      root.appendChild(src);

      /* summary */
      if (this.state === 'sum') {
        var r = this.round;
        GG.Juice.summary(root, r, {
          title: r.wrong ? 'Durch' : 'Alles richtig',
          skill: cfg.id,
          onContinue: function () { self.next(); },
          onRetry: function () { self.next(r.missed); }
        });
        return;
      }

      /* one question at a time, with the reason shown after answering */
      var f = this.qs[this.qi];
      var c = card('');
      this.cardNode = c;
      c.appendChild(el('div', 'muted sm', 'Frage ' + (this.qi + 1) + ' von ' + this.qs.length));
      c.appendChild(el('div', 'question', f.q));

      var opts = el('div', 'opts ' + (f.opts.length === 2 ? 'two' : f.opts.length > 4 ? 'six' : 'four'));
      f.opts.forEach(function (o, i) {
        var cls = 'btn opt';
        if (self.state !== 'ask') {
          if (o === f.a) cls += ' correct';
          else if (o === self.given) cls += ' wrong';
          else cls += ' dim';
        }
        var b = button(o, cls, function () { self.answer(o); });
        if (i < 9) b.appendChild(el('span', 'kbd', String(i + 1)));
        opts.appendChild(b);
      });
      c.appendChild(opts);

      if (this.state !== 'ask') {
        if (f.why) c.appendChild(el('div', 'why', f.why));
        var last = this.qi >= this.qs.length - 1;
        c.appendChild(button(last ? 'Ergebnis  ↵' : 'Weiter  ↵', 'btn primary wide', function () {
          self.advance();
        }));
      }
      root.appendChild(c);
    },

    answer: function (o) {
      if (this.state !== 'ask') return;
      var f = this.qs[this.qi];
      var ok = o === f.a;
      this.given = o;
      this.state = ok ? 'ok' : 'no';
      if (ok) { SRS.hit(this.idOf(this.item)); Sound.right(); }
      else { SRS.miss(this.idOf(this.item)); Sound.wrong(); }
      Store.record(ok, { level: this.item.l, skill: cfg.id });
      this.round.count(ok, f);
      this.round.done++;
      this.render();
      flash(this.cardNode, ok);
      GG.Juice.answer(this.cardNode, ok);
      GG.refreshHeader();
    },
    advance: function () {
      if (this.qi >= this.qs.length - 1) {
        this.state = 'sum';
        SRS.settle(this.idOf(this.item), !this.round.wrong);
      } else {
        this.qi++;
        this.state = 'ask';
      }
      this.render();
    },
    onKey: function (e) {
      if (this.state === 'sum') {
        if (e.key === ' ' && this.spoken) { e.preventDefault(); this.play(); }
        return;
      }
      if (this.state === 'ask') {
        if (e.key === ' ' && this.spoken) { e.preventDefault(); this.play(); return; }
        if (!this.spoken && (e.key === 'h' || e.key === 'H')) { Speech.say(this.item.text); return; }
        var f = this.qs[this.qi];
        var i = '123456'.indexOf(e.key);
        if (i !== -1 && f.opts[i]) { e.preventDefault(); this.answer(f.opts[i]); }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); this.advance();
      }
    }
  }; }

  var Lesen = makeTextMode({ id: 'lesen', title: 'Lesen', icon: 'L', data: 'lesen', spoken: false });
  var Hoeren = makeTextMode({ id: 'hoeren', title: 'Hören', icon: 'H', data: 'hoeren', spoken: true });
  GG.modes = [
    Vokabeln, Artikel, Verben, Kasus,
    Lesen, Hoeren,
    makePruefung('schreiben', 'Schreiben', 'Schreiben'),
    makePruefung('sprechen', 'Sprechen', 'Sprechen')
  ];
})(window.GG);
