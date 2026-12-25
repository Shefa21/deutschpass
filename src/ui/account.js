/* account.js - the sign-in form (used by the settings and the welcome card) and the one-time
   welcome card: an account, or go on as a guest. Guests who have something to lose get a reminder. */
(function (GG) {
  'use strict';
  var el = GG.el;
  var SEEN = 'gg.welcome.v1', REMIND = 'gg.remind.v1';

  function button(cls, text, click) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (click) b.addEventListener('click', click);
    return b;
  }

  /* opts: { first: 'in' | 'up' - the main button; done() - after signing in } */
  function form(opts) {
    var S = GG.Sync, f = el('form', 'set-form'), used = false;
    function field(label, type, fill) {
      var wrap = el('label', '', label), input = el('input', 'input');
      input.type = type;
      input.autocomplete = fill;
      input.required = true;
      wrap.appendChild(input);
      f.appendChild(wrap);
      return input;
    }
    var mail = field('Email', 'email', 'username');
    var pw = field('Password (at least 6 characters)', 'password', opts.first === 'up' ? 'new-password' : 'current-password');
    pw.minLength = 6;

    function go(up) {
      used = true;
      say(up ? 'Creating your account …' : 'Signing in …');
      inBtn.disabled = upBtn.disabled = true;
      (up ? S.signUp(mail.value.trim(), pw.value) : S.signIn(mail.value.trim(), pw.value)).then(function () {
        if (S.signedIn()) return opts.done();
        say('Almost done: open the link in the email we sent you, then sign in here.');
        inBtn.disabled = upBtn.disabled = false;
      }).catch(function (e) {
        say(S.explain(e), true);
        inBtn.disabled = upBtn.disabled = false;
      });
    }
    var up = opts.first === 'up';
    var inBtn = button('btn sm' + (up ? '' : ' primary'), 'Sign in', up ? function () { if (f.reportValidity()) go(false); } : null);
    var upBtn = button('btn sm' + (up ? ' primary' : ''), 'Create account', up ? null : function () { if (f.reportValidity()) go(true); });
    f.addEventListener('submit', function (e) { e.preventDefault(); go(up); });
    (up ? upBtn : inBtn).type = 'submit';   /* so Enter works, and the browser offers to save the password */

    var row = el('div', 'set-actions'), msg = el('p', 'set-note');
    msg.setAttribute('role', 'status');
    function say(text, bad) { msg.textContent = text; msg.classList.toggle('set-alert', !!bad); }
    (up ? [upBtn, inBtn] : [inBtn, upBtn]).forEach(function (b) { row.appendChild(b); });
    f.appendChild(row);
    f.appendChild(msg);
    /* Say so before someone types a password for nothing. */
    f.check = function () {
      S.check().then(function (state) { if (state !== 'ok' && !used) say(S.explain({ kind: state }), true); });
    };
    return f;
  }

  /* ---------- the welcome card ------------------------------------------- */
  function seen() { try { return !!localStorage.getItem(SEEN); } catch (e) { return true; } }
  function remember(how) { try { localStorage.setItem(SEEN, how); } catch (e) {} }

  function any(o) { return !!o && Object.keys(o).length > 0; }
  /* Whether this browser holds anything of a learner's work. */
  function hasProgress() {
    var St = GG.Store, X = GG.ExamStore, drafts = null;
    try { drafts = JSON.parse(localStorage.getItem('gg.drafts')); } catch (e) {}
    return any(St.progress) || any(St.stats.days) || any(St.stats.best) || any(drafts) ||
      !!X.session() || !!X.lastMock() || !!X.goal() || X.history().length > 0 || X.mistakes().length > 0;
  }

  /* Only for someone new, only once, and only where accounts exist. */
  function wanted() {
    if (seen() || !GG.Sync || !GG.Sync.configured()) return false;
    if (GG.Sync.signedIn() || hasProgress()) { remember('known'); return false; }
    return true;
  }

  /* Waits until the home page is drawn; its tests are loaded first. */
  function home() {
    return new Promise(function (done) {
      var tries = 0;
      (function look() {
        if (document.body.classList.contains('view-home') || ++tries > 60) return done();
        setTimeout(look, 150);
      })();
    });
  }

  /* on: { signedIn() } */
  function welcome(on) {
    if (!wanted()) return Promise.resolve(false);
    var state = null, card = null;
    var check = GG.Sync.check().then(function (s) { state = s; if (card) card(s); });
    /* A moment for the answer, so that the card does not change under the finger. */
    return Promise.race([check, new Promise(function (r) { setTimeout(r, 900); })]).then(home).then(function () {
      /* Something else may be open or begun by now. */
      if (document.querySelector('dialog[open]') || !document.body.classList.contains('view-home') || !wanted()) return false;
      card = open(on, false);
      card(state);
      return true;
    });
  }

  /* The card itself; direct: at once with the form, 'up' or 'in' for its main button. Returns what to call when the state of the server is known. */
  function open(on, direct) {
    var dialog, account, guest, note, promise;
    build();
    return paint;

    function paint(state) {
      if (!state || state === 'ok') return;
      var here = document.activeElement === account;
      account.disabled = true;
      account.className = 'btn wide';
      guest.className = 'btn wide primary';
      if (here) guest.focus();
      note.textContent = state === 'offline' ? 'You are offline, so accounts are not available right now. You can add one later in Settings.'
        : 'Accounts are not available right now. Start as a guest: you can add an account later in Settings, and your progress moves into it.';
      note.hidden = false;
      promise.hidden = true;
    }

    function build() {
      dialog = el('dialog', 'settings welcome');
      dialog.lang = 'en';
      dialog.setAttribute('aria-labelledby', 'welcome-title');
      dialog.setAttribute('aria-describedby', 'welcome-text');
      var band = el('div', 'dach-band');
      band.setAttribute('aria-hidden', 'true');
      dialog.appendChild(band);
      var body = el('div', 'welcome-body');
      var h = el('h2', '', 'Welcome to DeutschPass');
      h.id = 'welcome-title';
      body.appendChild(h);
      var p = el('p', 'welcome-text', 'Free practice for the Goethe and ÖSD exams. How do you want to keep your progress?');
      p.id = 'welcome-text';
      body.appendChild(p);

      var choices = el('div', 'welcome-choices');
      account = button('btn wide primary', 'Create account or sign in', openForm);
      choices.appendChild(account);
      promise = el('p', 'set-text', 'Your words, streak and mock scores on your phone and your laptop.');
      choices.appendChild(promise);
      note = el('p', 'set-note set-alert calm');
      note.setAttribute('role', 'status');
      note.hidden = true;
      choices.appendChild(note);
      guest = button('btn wide', 'Continue as guest', function () { dialog.close(); });
      choices.appendChild(guest);
      choices.appendChild(el('p', 'set-text', 'Progress saves automatically on this device. You can create an account or export a backup anytime in Settings.'));
      body.appendChild(choices);
      dialog.appendChild(body);

      function openForm() {
        h.textContent = direct === 'in' ? 'Sign in or create an account' : 'Save your progress across devices';
        p.textContent = 'With an email address and a password. Anything you have practised here moves into your account.';
        choices.hidden = true;
        var f = form({ first: direct || 'up', done: function () { remember('account'); dialog.close(); on.signedIn(); } });
        f.appendChild(button('btn sm ghost welcome-back', direct ? 'Not now' : 'Continue as guest instead', function () { dialog.close(); }));
        body.appendChild(f);
        f.check();
        f.querySelector('input').focus();
      }

      /* Closing it in any way means "as a guest"; it does not come back. */
      dialog.addEventListener('close', function () {
        if (!seen()) remember('guest');
        dialog.remove();
      });
      document.body.appendChild(dialog);
      dialog.showModal();
      if (direct) openForm(); else account.focus();
    }
  }

  /* ---------- the reminder for guests ------------------------------------ */
  var DAY = 864e5, AGAIN = 14, DAYS = 3;
  /* Guest: accounts exist here, but nobody is signed in. */
  function guest() { return !!GG.Sync && GG.Sync.configured() && !GG.Sync.signedIn(); }
  function closed() {
    try { var c = JSON.parse(localStorage.getItem(REMIND)); return c && c.n > 0 ? c : { n: 0, at: 0 }; } catch (e) { return { n: 0, at: 0 }; }
  }
  /* After a finished mock or three days of practice. Closed once, it comes back after two weeks; closed twice, never. */
  function due(now) {
    if (!guest()) return false;
    var X = GG.ExamStore, c = closed();
    if (c.n >= 2 || (c.n && now - c.at < AGAIN * DAY)) return false;
    return X.history().length > 0 || !!X.lastMock() || Object.keys(GG.Store.stats.days).length >= DAYS;
  }
  function close(now) { try { localStorage.setItem(REMIND, JSON.stringify({ n: closed().n + 1, at: now })); } catch (e) {} }

  /* A strip for the home page, or null. It shows itself once the server has answered. */
  var asked = null;
  function reminder(on) {
    if (!due(Date.now())) return null;
    var box = el('section', 'remind');
    box.hidden = true;
    box.lang = 'en';
    box.setAttribute('aria-labelledby', 'remind-title');
    var text = el('div', 'remind-text'), h = el('h2', '', 'Keep your progress: create a free account');
    h.id = 'remind-title';
    text.appendChild(h);
    text.appendChild(el('p', 'muted sm', 'Your words, streak and mock scores are saved only in this browser. If you clear its data or change your phone, they are gone.'));
    box.appendChild(text);
    var row = el('div', 'remind-actions');
    row.appendChild(button('btn sm primary', 'Create account', function () { open(on, 'up'); }));
    row.appendChild(button('btn sm ghost', 'Not now', function () { close(Date.now()); box.remove(); }));
    box.appendChild(row);
    asked = asked || GG.Sync.check();
    asked.then(function (state) { if (state === 'ok') box.hidden = false; else asked = null; });
    return box;
  }

  /* ---------- the button in the top bar ---------------------------------- */
  function initial(email) { return (Array.from(String(email || '').trim())[0] || '?').toUpperCase(); }

  /* Guests: "Sign in", on phones a small person. Signed in: the first letter of the email address.
     on: { signedIn(), settings() }. Call its paint() after signing in or out. */
  function topButton(on) {
    var b = button('acct', '', function () { if (GG.Sync.signedIn()) on.settings(); else open(on, 'in'); }), last = null;
    b.lang = 'en';
    b.paint = function () {
      var email = GG.Sync && GG.Sync.signedIn() ? GG.Sync.email() || '' : null, now = email === null ? 'guest' : 'in:' + email;
      b.hidden = !GG.Sync || !GG.Sync.configured();
      if (b.hidden || now === last) return;
      last = now;
      GG.clear(b);
      b.classList.toggle('acct-in', email !== null);
      if (email !== null) {
        var letter = el('span', '', initial(email));
        letter.setAttribute('aria-hidden', 'true');
        b.appendChild(letter);
      } else {
        b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/></svg>');
        b.appendChild(el('span', 'acct-text', 'Sign in'));
      }
      b.title = email !== null ? 'Your account' : 'Sign in or create an account';
      b.setAttribute('aria-label', b.title);
    };
    b.paint();
    return b;
  }

  GG.Account = { initial: initial, topButton: topButton, guest: guest, due: due, close: close, reminder: reminder, open: open, form: form, welcome: welcome, wanted: wanted, hasProgress: hasProgress };
})(window.GG);
