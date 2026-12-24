/* modes.js - the five drills. Each mode exposes mount(root) and optionally
   onKey(event) and unmount(). app.js does the routing and the chrome.        */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, pick = GG.pick, shuffle = GG.shuffle;
  var Store = GG.Store, SRS = GG.SRS, Sound = GG.Sound, Speech = GG.Speech;

  var PRON = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
  var AUX = {
    haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'],
    sein:  ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']
  };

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
  function flash(node, ok) {
    node.classList.remove('flash-ok', 'flash-no');
    void node.offsetWidth;
    node.classList.add(ok ? 'flash-ok' : 'flash-no');
  }

  /* ====================================================================== *
   * 1. VOKABELN - spaced repetition flashcards
   * ====================================================================== */
  var Vokabeln = {
    id: 'vokabeln', title: 'Vokabeln', icon: 'V',
    hint: 'Leertaste = umdrehen · 1-4 = bewerten · H = anhören',

    mount: function (root, again) {
      this.root = root;
      var all = GG.byLevel(GG.data.vokabeln);
      var self = this;
      this.extra = false;
      var due = again || all.filter(function (v) { return SRS.isDue(self.idOf(v)); });
      if (!due.length) { due = shuffle(all).slice(0, 20); this.extra = true; }
      this.queue = shuffle(due).slice(0, Math.max(10, Store.settings.goal));
      this.total = this.queue.length;
      this.round = GG.Juice.round(this.total, !!again);
      this.shown = false;
      this.render();
    },
    idOf: function (v) { return 'v:' + v.w; },

    render: function () {
      var root = this.root, self = this;
      clear(root);

      var r = this.round;
      r.bar();
      if (!this.queue.length) {
        GG.Juice.summary(root, r, {
          title: 'Stapel geschafft',
          note: r.done + ' Karten wiederholt.',
          onContinue: function () { self.mount(root); },
          onRetry: function () { self.mount(root, r.missed); }
        });
        return;
      }

      var v = this.queue[0];
      var front = v.a ? v.a + ' ' + v.w : v.w;

      var meta = el('div', 'row between muted sm');
      meta.appendChild(el('span', '', v.l + ' · ' + this.posLabel(v.p)));
      meta.appendChild(el('span', '', r.done + ' / ' + this.total + (this.extra ? '  (Extrarunde)' : '')));
      root.appendChild(meta);

      var c = card('flash' + (this.shown ? ' flipped' : ''));
      this.cardNode = c;

      if (!this.shown) {
        c.appendChild(el('div', 'term', v.en));
        c.appendChild(el('p', 'muted', 'Wie heißt das auf Deutsch?'));
        c.appendChild(button('Umdrehen', 'btn primary wide', function () { self.reveal(); }));
      } else {
        c.appendChild(el('div', 'term de', front));
        if (v.pl) c.appendChild(el('div', 'muted sm', 'Plural: die ' + v.pl));
        c.appendChild(el('div', 'sep'));
        c.appendChild(el('div', 'example', v.ex));
        c.appendChild(el('div', 'muted sm', v.exEn));
        c.appendChild(speakerBtn(v.ex));

        var grades = el('div', 'grades');
        [['Nochmal', 0, 'g0'], ['Schwer', 1, 'g1'], ['Gut', 2, 'g2'], ['Leicht', 3, 'g3']]
          .forEach(function (g, i) {
            var b = button(g[0], 'btn grade ' + g[2], function () { self.grade(g[1]); });
            b.appendChild(el('span', 'kbd', String(i + 1)));
            grades.appendChild(b);
          });
        c.appendChild(grades);
      }
      root.appendChild(c);
    },
    posLabel: function (p) {
      return { n: 'Nomen', v: 'Verb', adj: 'Adjektiv', adv: 'Adverb' }[p] || p;
    },
    reveal: function () {
      this.shown = true;
      this.render();
      var v = this.queue[0];
      Speech.say(v.a ? v.a + ' ' + v.w : v.w);
    },
    grade: function (g) {
      if (!this.queue.length) return;
      var rect = this.cardNode.getBoundingClientRect();
      var v = this.queue.shift();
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
      if (!v) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!this.shown) this.reveal();
        else this.grade(2);
      } else if (this.shown && '1234'.indexOf(e.key) !== -1) {
        this.grade(parseInt(e.key, 10) - 1);
      } else if (e.key === 'h' || e.key === 'H') {
        Speech.say(this.shown ? v.ex : (v.a ? v.a + ' ' + v.w : v.w));
      }
    }
  };

  /* ====================================================================== *
   * 2. ARTIKEL - 60 seconds of der/die/das
   * ====================================================================== */
  var Artikel = {
    id: 'artikel', title: 'Artikel', icon: 'A',
    hint: '1/2/3 oder ← ↓ → = der/die/das',
    ROUND: 60,

    mount: function (root) {
      this.root = root;
      this.nouns = GG.byLevel(GG.data.vokabeln).filter(function (v) { return v.a; });
      this.state = 'idle';
      GG.Juice.progress(0);
      this.renderIdle();
    },
    unmount: function () { clearInterval(this.timer); this.timer = null; },
    idOf: function (v) { return 'a:' + v.w; },

    renderIdle: function () {
      var root = this.root, self = this;
      clear(root);
      var c = card('center');
      c.appendChild(el('div', 'big', 'der die das'));
      c.appendChild(el('h2', '', '60 Sekunden'));
      c.appendChild(el('p', 'muted', 'So viele Artikel wie möglich. Jeder Treffer in Serie zählt mehr — ein Fehler setzt die Serie zurück.'));
      var best = Store.stats.best.artikel;
      if (best) c.appendChild(el('div', 'best', 'Bestwert: ' + best));
      c.appendChild(button('Start', 'btn primary wide', function () { self.start(); }));
      c.appendChild(el('p', 'muted sm', this.nouns.length + ' Nomen im aktuellen Niveau'));
      root.appendChild(c);
    },

    start: function () {
      var self = this;
      this.state = 'run';
      this.score = 0; this.hits = 0; this.tries = 0; this.combo = 0; this.maxCombo = 0;
      this.round = GG.Juice.round(0);
      this.queue = null;
      this.left = this.ROUND;
      this.next();
      this.timer = setInterval(function () {
        self.left--;
        if (self.left <= 0) { self.finish(); }
        else {
          if (self.left <= 5) Sound.tick();
          self.paint();
        }
      }, 1000);
    },
    /* The missed nouns once more, without the clock. */
    again: function (misses) {
      this.state = 'run';
      this.score = 0; this.hits = 0; this.tries = 0; this.combo = 0; this.maxCombo = 0;
      this.queue = misses.slice();
      this.round = GG.Juice.round(misses.length, true);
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
      this.locked = false;
      this.renderRound();
    },
    renderRound: function () {
      var root = this.root, self = this;
      clear(root);

      var hud = el('div', 'hud');
      this.clock = el('div', 'clock', this.queue ? '∞' : String(this.left));
      hud.appendChild(this.clock);
      var mid = el('div', 'hud-mid');
      this.scoreNode = el('div', 'score', String(this.score));
      mid.appendChild(this.scoreNode);
      this.comboNode = el('div', 'combo', this.combo > 1 ? '×' + (1 + Math.floor(this.combo / 5)) + ' Serie ' + this.combo : ' ');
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
      c.appendChild(el('div', 'muted sm', this.current.en));
      this.feedback = el('div', 'feedback', ' ');
      c.appendChild(this.feedback);

      var opts = el('div', 'opts three');
      ['der', 'die', 'das'].forEach(function (a, i) {
        var b = button(a, 'btn opt art-' + a, function () { self.answer(a); });
        b.appendChild(el('span', 'kbd', String(i + 1)));
        opts.appendChild(b);
      });
      c.appendChild(opts);
      root.appendChild(c);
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
      var v = this.current, ok = (a === v.a), self = this;
      if (ok) {
        this.hits++; this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 1 + Math.floor(this.combo / 5);
        SRS.hit(this.idOf(v));
        Sound.right();
        flash(this.cardNode, true);
        this.feedback.textContent = v.a + ' ' + v.w + (v.pl ? '  ·  die ' + v.pl : '');
        this.feedback.className = 'feedback ok';
      } else {
        this.combo = 0;
        SRS.miss(this.idOf(v));
        Sound.wrong();
        flash(this.cardNode, false);
        this.feedback.textContent = 'richtig: ' + v.a + ' ' + v.w;
        this.feedback.className = 'feedback no';
      }
      Store.record(ok, { level: v.l, skill: 'artikel' });
      this.round.count(ok, v);
      if (this.queue) this.round.done++;
      GG.Juice.answer(this.cardNode, ok);
      GG.refreshHeader();
      this.scoreNode.textContent = String(this.score);
      this.comboNode.textContent = this.combo > 1 ? '×' + (1 + Math.floor(this.combo / 5)) + ' Serie ' + this.combo : ' ';
      setTimeout(function () { if (self.state === 'run') self.next(); }, ok ? 260 : 800);
    },
    finish: function () {
      clearInterval(this.timer); this.timer = null;
      this.state = 'done';
      var root = this.root, self = this, r = this.round;
      var record = !r.retry && Store.setBest('artikel', this.score);
      clear(root);
      GG.Juice.summary(root, r, {
        title: record ? 'Neuer Bestwert!' : r.retry ? 'Retry done' : 'Zeit um',
        note: r.retry ? '' : this.score + ' Punkte · längste Serie ' + this.maxCombo,
        onContinue: function () { self.start(); },
        onRetry: function () { self.again(r.missed); }
      });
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

    mount: function (root) {
      this.root = root;
      this.verbs = GG.byLevel(GG.data.verben);
      this.streak = 0;
      this.restart();
    },
    idOf: function (v) { return 'k:' + v.inf; },

    restart: function (again) {
      this.queue = again ? again.slice() : null;
      this.round = GG.Juice.round(again ? again.length : 10, !!again);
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
      var tenses = ['praesens', 'perfekt'];
      if (v.prat) tenses.push('praeteritum');
      var tense = pick(tenses);
      var p = Math.floor(Math.random() * 6);
      var answer, label;
      if (tense === 'praesens') { answer = v.pres[p]; label = 'Präsens'; }
      else if (tense === 'praeteritum') { answer = v.prat[p]; label = 'Präteritum'; }
      else { answer = AUX[v.aux][p] + ' ' + v.pp; label = 'Perfekt'; }
      this.q = { verb: v, p: p, tense: label, answer: answer };
      this.state = 'ask';
      this.render();
    },

    render: function () {
      var root = this.root, self = this, q = this.q;
      clear(root);
      this.round.bar();

      var meta = el('div', 'row between muted sm');
      meta.appendChild(el('span', '', q.verb.l + ' · ' + q.verb.en));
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
        this.input.placeholder = 'Verbform eingeben';
        form.appendChild(this.input);
        form.appendChild(button('Prüfen', 'btn primary', function () {}));
        form.addEventListener('submit', function (e) { e.preventDefault(); self.check(); });
        c.appendChild(form);
        this.hintNode = el('div', 'muted sm', ' ');
        c.appendChild(this.hintNode);
      } else {
        var ok = this.state === 'ok';
        var res = el('div', 'result ' + (ok ? 'ok' : 'no'));
        res.textContent = ok ? 'Richtig' : 'Deine Antwort: ' + (this.given || '—');
        c.appendChild(res);
        var full = PRON[q.p].split('/')[0] + ' ' + q.answer;
        c.appendChild(el('div', 'example', full + '.'));
        c.appendChild(speakerBtn(full));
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
      GG.Juice.summary(this.root, r, {
        onContinue: function () { self.restart(); },
        onRetry: function () { self.restart(r.missed); }
      });
    },

    onKey: function (e) {
      if (this.state === 'sum') return;
      if (this.state !== 'ask' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault(); this.next();
      } else if (this.state === 'ask' && e.key === 'Tab') {
        e.preventDefault();
        var a = this.q.answer;
        this.hintNode.textContent = 'Tipp: ' + a.slice(0, Math.ceil(a.length / 3)) + '…';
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
      this.streak = 0;
      this.restart();
    },
    idOf: function (it) { return 'g:' + it.q; },

    restart: function (again) {
      this.queue = again ? again.slice() : null;
      this.round = GG.Juice.round(again ? again.length : 10, !!again);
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

      var meta = el('div', 'row between muted sm');
      meta.appendChild(el('span', '', it.l));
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
        c.appendChild(speakerBtn(full));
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
      GG.Juice.summary(this.root, r, {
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
    unmount: function () { clearInterval(this.timer); this.timer = null; },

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
      var pool = this.pool();
      var prev = this.task;
      this.task = pool.length > 1
        ? (function (p, pr) { var t; do { t = pick(p); } while (pr && t.task === pr.task); return t; })(pool, prev)
        : pool[0];
      this.left = this.task.sec;
      this.running = false;
      this.started = false;
      this.recorded = false;
      this.showRedemittel = false;
      this.render();
    },

    render: function () {
      var root = this.root, self = this, t = this.task;
      clear(root);
      GG.Juice.progress(1 - this.left / t.sec);

      var c = card('task');
      var head = el('div', 'row gap wrap');
      head.appendChild(el('span', 'chip', t.l));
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
        c.appendChild(ta);
        c.appendChild(count);
      } else {
        c.appendChild(el('p', 'muted sm', 'Laut sprechen. Die Uhr läuft wie in der Prüfung — sprich weiter, auch wenn du hängst.'));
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
      }

      this.doneNote = el('div', 'muted sm center-text');
      c.appendChild(button('Fertig ✓', 'btn primary wide', function () { self.finish(); }));
      c.appendChild(this.doneNote);
      c.appendChild(button('Neue Aufgabe  (N)', 'btn wide', function () { self.next(); }));
      root.appendChild(c);
    },

    fmt: function (s) {
      var m = Math.floor(s / 60), r = s % 60;
      return m + ':' + String(r).padStart(2, '0');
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
      this.running = true;
      this.started = true;
      this.render();
      this.timer = setInterval(function () {
        self.left--;
        if (self.clockNode) self.clockNode.textContent = self.fmt(Math.max(0, self.left));
        GG.Juice.progress(1 - self.left / self.task.sec);
        if (self.left <= 5 && self.left > 0) Sound.tick();
        if (self.left <= 0) {
          clearInterval(self.timer); self.timer = null; self.running = false;
          Sound.level();
          self.credit();
          self.render();
        }
      }, 1000);
    },
    /* One finished task counts once. */
    credit: function () {
      if (this.recorded) return;
      this.recorded = true;
      Store.record(true, { level: this.task.l, skill: this.id });
      GG.refreshHeader();
    },
    finish: function () {
      var t = this.task, self = this;
      var written = (this.draft(t) || '').trim().split(/\s+/).filter(Boolean).length;
      if (t.skill === 'Schreiben' ? written < 5 : !this.started) {
        this.doneNote.textContent = t.skill === 'Schreiben' ? 'Schreib zuerst ein paar Sätze.' : 'Starte zuerst die Uhr und sprich.';
        return;
      }
      clearInterval(this.timer); this.timer = null; this.running = false;
      this.credit();
      var r = GG.Juice.round(1);
      r.xp = 10;
      this.task = null;
      clear(this.root);
      GG.Juice.summary(this.root, r, {
        title: 'Aufgabe fertig',
        note: t.skill === 'Schreiben' ? written + ' Wörter geschrieben.' : 'Gut gesprochen.',
        onContinue: function () { self.task = t; self.next(); }
      });
    },
    onKey: function (e) {
      if (!this.task || (e.target && e.target.tagName === 'TEXTAREA')) return;
      if (e.key === ' ') { e.preventDefault(); this.toggle(); }
      else if (e.key === 'n' || e.key === 'N') { this.next(); }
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
    unmount: function () { try { window.speechSynthesis.cancel(); } catch (e) {} },

    pool: function () {
      var list = GG.byLevel(GG.data[cfg.data]);
      return list.length ? list : GG.data[cfg.data];
    },
    idOf: function (it) { return cfg.id.charAt(0) + ':' + it.teil + ':' + it.l + ':' + it.fragen.length; },

    next: function (again) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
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
      Speech.say(this.item.text, 0.92);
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
          try { window.speechSynthesis.cancel(); } catch (e) {}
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
        } else if (this.state === 'sum') {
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
        if (e.key === 'h' || e.key === 'H') { Speech.say(this.item.text); return; }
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
