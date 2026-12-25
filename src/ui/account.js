/* account.js - the sign-in form (used by the settings and the welcome card) and the one-time
   welcome card: an account, or go on as a guest. */
(function (GG) {
  'use strict';
  var el = GG.el;
  var SEEN = 'gg.welcome.v1';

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
    var state = null, dialog = null, account, guest, note, promise;

    function paint() {
      if (!dialog || !state || state === 'ok') return;
      account.disabled = true;
      account.className = 'btn wide';
      guest.className = 'btn wide primary';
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
        h.textContent = 'Save your progress across devices';
        p.textContent = 'With an email address and a password. Anything you have practised here moves into your account.';
        choices.hidden = true;
        var f = form({ first: 'up', done: function () { remember('account'); dialog.close(); on.signedIn(); } });
        f.appendChild(button('btn sm ghost welcome-back', 'Continue as guest instead', function () { dialog.close(); }));
        body.appendChild(f);
        f.check();
        f.querySelector('input').focus();
      }

      /* Closing it in any way means "as a guest"; it does not come back. */
      dialog.addEventListener('close', function () {
        if (!seen()) remember('guest');
        dialog.remove();
      });
      paint();
      document.body.appendChild(dialog);
      dialog.showModal();
      (account.disabled ? guest : account).focus();
    }

    var check = GG.Sync.check().then(function (s) { state = s; paint(); });
    /* A moment for the answer, so that the card does not change under the finger. */
    return Promise.race([check, new Promise(function (r) { setTimeout(r, 900); })]).then(home).then(function () {
      /* Something else may be open or begun by now. */
      if (document.querySelector('dialog[open]') || !document.body.classList.contains('view-home') || !wanted()) return false;
      build();
      return true;
    });
  }

  GG.Account = { form: form, welcome: welcome, wanted: wanted, hasProgress: hasProgress };
})(window.GG);
