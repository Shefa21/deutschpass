/* juice.js - the little rewards: floating XP, shake, confetti, click sounds, and
   the bookkeeping for one drill round with its summary screen. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear;

  function calm() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function layer(cls) {
    var n = el('div', cls);
    n.setAttribute('aria-hidden', 'true');
    document.body.appendChild(n);
    return n;
  }

  /* "+10 XP" rising from where the card was. */
  function xp(rect, amount) {
    if (!rect || !rect.width) return;
    var n = layer('xp-pop');
    n.textContent = '+' + amount + ' XP';
    n.style.left = (rect.left + rect.width / 2) + 'px';
    n.style.top = Math.max(60, rect.top + Math.min(90, rect.height / 3)) + 'px';
    setTimeout(function () { n.remove(); }, 900);
  }

  function shake(node) {
    if (!node) return;
    node.classList.remove('shake');
    void node.offsetWidth;
    node.classList.add('shake');
  }

  /* Feedback for an answer on `node` (measure before re-rendering if it moves). */
  function answer(node, ok, rect) {
    if (ok) xp(rect || (node && node.getBoundingClientRect()), 10);
    else shake(node);
  }

  function confetti() {
    if (calm()) return;
    var box = layer('confetti');
    var colors = ['var(--accent)', 'var(--ok)', '#ffcf4d', 'var(--die)', 'var(--der)'];
    for (var i = 0; i < 70; i++) {
      var p = el('i');
      p.style.left = (Math.random() * 100) + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      p.style.animationDuration = (1.5 + Math.random() * 1.1) + 's';
      p.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
      box.appendChild(p);
    }
    setTimeout(function () { box.remove(); }, 3200);
  }

  function celebrate() { confetti(); GG.Sound.level(); }

  /* Once a day, when the goal is reached; an exam screen is never interrupted. */
  function goal(count, target) {
    var today = GG.today(), seen = null;
    try { seen = localStorage.getItem('gg.goalCelebrated'); } catch (e) {}
    if (count < target || seen === today || document.body.classList.contains('view-focus')) return;
    try { localStorage.setItem('gg.goalCelebrated', today); } catch (e) {}
    celebrate();
  }

  /* ---------- one drill round ------------------------------------------- */
  /* total 0 means the drill drives the bar itself (timed rounds). */
  function round(total, retry) {
    return {
      total: total, retry: !!retry, done: 0, right: 0, wrong: 0, xp: 0, missed: [],
      /* Counts one answer; `item` is kept for Retry Mistakes when wrong. */
      count: function (ok, item) {
        if (ok) { this.right++; this.xp += 10; }
        else {
          this.wrong++; this.xp += 2;
          if (item !== undefined && this.missed.indexOf(item) === -1) this.missed.push(item);
        }
      },
      bar: function () { if (this.total) progress(this.done / this.total); }
    };
  }

  function progress(share) {
    var fill = document.querySelector('.drillbar-fill');
    if (!fill) return;
    var pct = Math.max(0, Math.min(1, share)) * 100;
    fill.style.width = pct + '%';
    fill.parentNode.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  /* o: {title, note, skill, onContinue, onRetry}; skill: the drill, to say how far the level is. r.wrong/right may both be 0
     where nothing is marked. */
  function summary(root, r, o) {
    var tried = r.right + r.wrong;
    var box = el('div', 'card center summary');
    box.appendChild(el('div', 'summary-badge', tried && r.right / tried < 0.5 ? '💪' : '🏆'));
    box.appendChild(el('h2', '', o.title || (r.retry ? 'Retry done' : 'Round complete')));
    if (o.note) box.appendChild(el('p', 'muted', o.note));
    var far = o.skill && GG.SkillPath.sum(o.skill, GG.activeLevels());
    if (far && far.total) {
      var line = el('p', 'muted sm', far.count.toLocaleString('en') + ' of ' + far.total.toLocaleString('en') + ' ' + far.unit + ' learned at ' + GG.activeLevels().join(', ') + '.');
      line.lang = 'en';
      box.appendChild(line);
    }
    var grid = el('div', 'summary-grid');
    function stat(value, name, cls) {
      var s = el('div', 'summary-stat ' + cls);
      s.appendChild(el('b', '', value));
      s.appendChild(el('span', 'muted sm', name));
      grid.appendChild(s);
    }
    stat('+' + r.xp, 'XP earned', 'gold');
    if (tried) {
      stat(Math.round(100 * r.right / tried) + '%', 'accuracy', 'good');
      stat(String(r.wrong), r.wrong === 1 ? 'mistake' : 'mistakes', r.wrong ? 'bad' : '');
    }
    box.appendChild(grid);
    function button(label, cls, fn) {
      var b = el('button', cls, label);
      b.addEventListener('click', fn);
      box.appendChild(b);
      return b;
    }
    if (r.missed.length && o.onRetry) button('Retry Mistakes (' + r.missed.length + ')', 'btn wide', o.onRetry);
    var go = button('Continue', 'btn primary wide', o.onContinue);
    root.appendChild(box);
    progress(1);
    go.focus({ preventScroll: true });
    /* The screen can be redrawn (transcript shown); celebrate only once. */
    if (!r.celebrated) { r.celebrated = true; if (!tried || r.right / tried >= 0.5) celebrate(); }
  }

  /* A soft click on buttons. Answers have their own sounds, and the exam stays quiet. */
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b || b.disabled || document.body.classList.contains('view-focus')) return;
    if (b.matches('.opt, .grade, .answer-form .btn')) return;
    GG.Sound.click();
  });

  GG.Juice = { answer: answer, xp: xp, shake: shake, confetti: confetti, celebrate: celebrate, goal: goal, round: round, progress: progress, summary: summary };
})(window.GG);
