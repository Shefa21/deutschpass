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

    mount: function (root) {
      this.root = root;
      var all = GG.byLevel(GG.data.vokabeln);
      var self = this;
      var due = all.filter(function (v) { return SRS.isDue(self.idOf(v)); });
      this.extra = false;
      if (!due.length) { due = shuffle(all).slice(0, 20); this.extra = true; }
      this.queue = shuffle(due).slice(0, Math.max(10, Store.settings.goal));
      this.total = this.queue.length;
      this.done = 0;
      this.shown = false;
      this.render();
    },
    idOf: function (v) { return 'v:' + v.w; },

    render: function () {
      var root = this.root, self = this;
      clear(root);

      if (!this.queue.length) {
        var d = card('done');
        d.appendChild(el('div', 'big', '✓'));
        d.appendChild(el('h2', '', 'Stapel geschafft'));
        d.appendChild(el('p', 'muted', this.total + ' Karten wiederholt. Komm morgen wieder — oder leg gleich noch eine Runde nach.'));
        d.appendChild(button('Noch eine Runde', 'btn primary', function () { self.mount(root); }));
        root.appendChild(d);
        Sound.level();
        return;
      }

      var v = this.queue[0];
      var front = v.a ? v.a + ' ' + v.w : v.w;

      var bar = el('div', 'progress');
      var fill = el('div', 'progress-fill');
      fill.style.width = (100 * this.done / this.total) + '%';
      bar.appendChild(fill);
      root.appendChild(bar);

      var meta = el('div', 'row between muted sm');
      meta.appendChild(el('span', '', v.l + ' · ' + this.posLabel(v.p)));
      meta.appendChild(el('span', '', this.done + ' / ' + this.total + (this.extra ? '  (Extrarunde)' : '')));
      root.appendChild(meta);

      var c = card('flash');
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
      var v = this.queue.shift();
      SRS.grade(this.idOf(v), g);
      Store.record(g > 0);
      if (g > 0) Sound.right(); else Sound.wrong();
      if (g === 0) {
        var at = Math.min(this.queue.length, 4);
        this.queue.splice(at, 0, v);   /* lapsed cards come back this session */
      } else {
        this.done++;
      }
      this.shown = false;
      this.render();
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
      this.misses = [];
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
    next: function () {
      this.current = SRS.weightedPick(this.nouns, this.idOf, this.current ? this.idOf(this.current) : null);
      this.locked = false;
      this.renderRound();
    },
    renderRound: function () {
      var root = this.root, self = this;
      clear(root);

      var hud = el('div', 'hud');
      this.clock = el('div', 'clock', String(this.left));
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
      root.appendChild(this.timeBar);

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
        this.misses.push(v);
        Sound.wrong();
        flash(this.cardNode, false);
        this.feedback.textContent = 'richtig: ' + v.a + ' ' + v.w;
        this.feedback.className = 'feedback no';
      }
      Store.record(ok);
      this.scoreNode.textContent = String(this.score);
      this.comboNode.textContent = this.combo > 1 ? '×' + (1 + Math.floor(this.combo / 5)) + ' Serie ' + this.combo : ' ';
      setTimeout(function () { if (self.state === 'run') self.next(); }, ok ? 260 : 800);
    },
    finish: function () {
      clearInterval(this.timer); this.timer = null;
      this.state = 'done';
      var root = this.root, self = this;
      var record = Store.setBest('artikel', this.score);
      clear(root);
      var c = card('center');
      c.appendChild(el('div', 'big', String(this.score)));
      c.appendChild(el('h2', '', record ? 'Neuer Bestwert!' : 'Zeit um'));
      var acc = this.tries ? Math.round(100 * this.hits / this.tries) : 0;
      c.appendChild(el('p', 'muted', this.hits + ' von ' + this.tries + ' richtig · ' + acc + '% · längste Serie ' + this.maxCombo));
      if (this.misses.length) {
        c.appendChild(el('div', 'sep'));
        c.appendChild(el('div', 'muted sm', 'Diese kommen wieder:'));
        var list = el('div', 'misslist');
        this.misses.slice(0, 12).forEach(function (v) {
          var m = el('div', 'missitem');
          m.appendChild(el('b', 'art-' + v.a, v.a));
          m.appendChild(el('span', '', ' ' + v.w));
          list.appendChild(m);
        });
        c.appendChild(list);
      }
      c.appendChild(button('Nochmal', 'btn primary wide', function () { self.start(); }));
      root.appendChild(c);
      Sound.level();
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
      this.next();
    },
    idOf: function (v) { return 'k:' + v.inf; },

    next: function () {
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
      Store.record(ok);
      this.render();
      flash(this.cardNode, ok);
      GG.refreshHeader();
    },

    onKey: function (e) {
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
      this.next();
    },
    idOf: function (it) { return 'g:' + it.q; },

    next: function () {
      this.item = SRS.weightedPick(this.items, this.idOf, this.item ? this.idOf(this.item) : null);
      this.opts = shuffle(this.item.opts);
      this.state = 'ask';
      this.render();
    },
    render: function () {
      var root = this.root, self = this, it = this.item;
      clear(root);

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
      Store.record(ok);
      this.render();
      flash(this.cardNode, ok);
      GG.refreshHeader();
    },
    onKey: function (e) {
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
  var Pruefung = {
    id: 'pruefung', title: 'Prüfung', icon: 'P',
    hint: 'Leertaste = Uhr starten/stoppen · N = neue Aufgabe',

    mount: function (root) {
      this.root = root;
      this.filter = this.filter || 'alle';
      this.next();
    },
    unmount: function () { clearInterval(this.timer); this.timer = null; },

    pool: function () {
      var list = GG.byLevel(GG.data.pruefung), f = this.filter;
      if (f !== 'alle') list = list.filter(function (t) { return t.skill === f; });
      return list.length ? list : GG.byLevel(GG.data.pruefung);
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
      this.showRedemittel = false;
      this.render();
    },

    render: function () {
      var root = this.root, self = this, t = this.task;
      clear(root);

      var tabs = el('div', 'tabs');
      ['alle', 'Sprechen', 'Schreiben'].forEach(function (f) {
        var b = button(f === 'alle' ? 'Alle' : f, 'tab' + (self.filter === f ? ' on' : ''), function () {
          self.filter = f; self.next();
        });
        tabs.appendChild(b);
      });
      root.appendChild(tabs);

      var c = card('task');
      var head = el('div', 'row gap wrap');
      head.appendChild(el('span', 'chip', t.l));
      head.appendChild(el('span', 'chip ghost', t.skill + ' · ' + t.teil));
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

      c.appendChild(button('Neue Aufgabe  (N)', 'btn wide', function () { self.next(); }));
      root.appendChild(c);
    },

    fmt: function (s) {
      var m = Math.floor(s / 60), r = s % 60;
      return m + ':' + String(r).padStart(2, '0');
    },
    draft: function (t) {
      try { return JSON.parse(localStorage.getItem('gg.drafts') || '{}')[t.task]; }
      catch (e) { return ''; }
    },
    saveDraft: function (t, v) {
      try {
        var all = JSON.parse(localStorage.getItem('gg.drafts') || '{}');
        all[t.task] = v;
        localStorage.setItem('gg.drafts', JSON.stringify(all));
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
      this.render();
      this.timer = setInterval(function () {
        self.left--;
        if (self.clockNode) self.clockNode.textContent = self.fmt(Math.max(0, self.left));
        if (self.left <= 5 && self.left > 0) Sound.tick();
        if (self.left <= 0) {
          clearInterval(self.timer); self.timer = null; self.running = false;
          Sound.level();
          Store.record(true);
          GG.refreshHeader();
          self.render();
        }
      }, 1000);
    },
    onKey: function (e) {
      if (e.target && e.target.tagName === 'TEXTAREA') return;
      if (e.key === ' ') { e.preventDefault(); this.toggle(); }
      else if (e.key === 'n' || e.key === 'N') { this.next(); }
    }
  };

  GG.modes = [Vokabeln, Artikel, Verben, Kasus, Pruefung];
})(window.GG);
