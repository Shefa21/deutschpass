/* settings.js - the settings window: groups of rows, each with a label and one control. */
(function (GG) {
  'use strict';
  var el = GG.el, Store = GG.Store;
  var LEVELS = ['A1', 'A2', 'B1', 'B2'], GOALS = [20, 30, 50, 80];
  var VOICE_HELP = [
    ['Easiest', 'Open the app in Microsoft Edge. It has free, natural German voices.'],
    ['Windows', 'Settings → Time & language → Speech → Add voices → German.'],
    ['Mac, iPhone, iPad', 'Settings → Accessibility → Spoken Content → Voices → German.'],
    ['Android', 'Install “Speech Services by Google” and download German.']
  ];
  var dialog, body, today, hooks, count = 0;
  var backupNote = '', signIn = false;

  function button(cls, text, click) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', click);
    return b;
  }

  function group(title) {
    var s = el('section', 'set-group');
    s.appendChild(el('h3', '', title));
    var card = el('div', 'set-card');
    s.appendChild(card);
    body.appendChild(s);
    return card;
  }

  /* One line: what it is on the left, the control on the right. */
  function row(card, title, text, control, tag) {
    var r = el(tag || 'div', 'set-row');
    var words = el('span', 'set-words');
    var name = el('span', 'set-name', title);
    name.id = 'set-' + (++count);
    words.appendChild(name);
    if (text) words.appendChild(el('span', 'set-text', text));
    r.appendChild(words);
    if (control) {
      if (!tag) control.setAttribute('aria-labelledby', name.id);
      r.appendChild(control);
    }
    card.appendChild(r);
    return r;
  }

  function toggle(card, title, text, on, change) {
    var box = el('input', 'switch');
    box.type = 'checkbox';
    box.setAttribute('role', 'switch');
    box.checked = on;
    box.addEventListener('change', function () { change(box.checked); });
    row(card, title, text, box, 'label');
  }

  /* Buttons side by side; `isOn` is asked again after every click. */
  function choice(cls, values, isOn, pick) {
    var box = el('div', cls);
    box.setAttribute('role', 'group');
    function paint() {
      Array.prototype.forEach.call(box.children, function (b, i) {
        b.className = isOn(values[i]) ? 'on' : '';
        b.setAttribute('aria-pressed', String(isOn(values[i])));
      });
    }
    values.forEach(function (v) { box.appendChild(button('', String(v), function () { pick(v); paint(); })); });
    paint();
    return box;
  }

  function actions() {
    var box = el('div', 'set-actions');
    box.setAttribute('role', 'group');
    Array.prototype.forEach.call(arguments, function (b) { box.appendChild(b); });
    return box;
  }

  /* ---------- the groups ------------------------------------------------- */
  function learning() {
    var card = group('Learning');
    row(card, 'Levels', 'One or more, for all drills', choice('set-chips', LEVELS, function (l) {
      return Store.settings.levels.indexOf(l) !== -1;
    }, function (l) {
      var now = Store.settings.levels;
      var next = now.indexOf(l) === -1 ? now.concat(l) : now.filter(function (x) { return x !== l; });
      if (!next.length) return;   /* one level always stays on */
      Store.setSetting('levels', next);
      hooks.levels();
      paintToday();
    }));
    row(card, 'Daily goal', 'Answers per day', choice('set-seg', GOALS, function (g) { return Store.settings.goal === g; }, function (g) {
      Store.setSetting('goal', g);
      GG.refreshHeader();
    }));
    toggle(card, 'English help', 'A small English line under German instructions', GG.Help.on(), function (on) {
      Store.setSetting('help', on);
      GG.Help.refresh();
    });
  }

  function sound() {
    var card = group('Sound');
    toggle(card, 'Sound effects', 'For right and wrong answers', !!Store.settings.sound, function (on) {
      Store.setSetting('sound', on);
      hooks.sound();
    });
    toggle(card, 'Read aloud', 'Speak German words and sentences automatically', !!Store.settings.speak, function (on) { Store.setSetting('speak', on); });
    voice(card);
  }

  /* Which German voice reads aloud. Everything here comes from the browser. */
  function voice(card) {
    var S = GG.Speech, list = S.german();
    if (!list.length) {
      row(card, 'German voice', S.ready() ? 'None found in this browser. Listening tasks need one; you can also read their transcripts.'
        : 'This browser cannot read text aloud. You can read the transcripts of listening tasks instead.',
      S.ready() ? actions(button('btn sm', 'Search again', render)) : null);
      var more = el('details', 'set-more');
      more.appendChild(el('summary', '', 'How to get a German voice'));
      var dl = el('dl');
      VOICE_HELP.forEach(function (h) { dl.appendChild(el('dt', '', h[0])); dl.appendChild(el('dd', '', h[1])); });
      more.appendChild(dl);
      card.appendChild(more);
      return;
    }

    var chosen = S.chosen(), select = el('select', 'input');
    select.setAttribute('aria-label', 'German voice');
    var auto = el('option', '', 'Automatic: ' + list[0].name + ' (' + list[0].region + ')');
    auto.value = '';
    select.appendChild(auto);
    ['Deutschland', 'Österreich', 'Schweiz'].concat(list.map(function (v) { return v.region; })).filter(function (r, i, all) {
      return all.indexOf(r) === i;
    }).forEach(function (region) {
      var here = list.filter(function (v) { return v.region === region; });
      if (!here.length) return;
      var set = el('optgroup');
      set.label = region;
      here.forEach(function (v) {
        var o = el('option', '', v.name + (v.gender ? v.gender === 'f' ? ' ♀' : ' ♂' : '') + (v.natural ? ' · natural' : ''));
        o.value = v.id;
        o.selected = !!chosen && chosen.id === v.id;
        set.appendChild(o);
      });
      select.appendChild(set);
    });
    function test() { S.say('Guten Tag! So klingt diese Stimme.'); }
    select.addEventListener('change', function () {
      Store.setSetting('voice', select.value || null);
      S.pickVoice();
      test();
    });

    var natural = list.filter(function (v) { return v.natural; }).length;
    var note = list.length + (list.length === 1 ? ' voice' : ' voices') + ' in this browser' + (natural ? ', ' + natural + ' natural.' : '.');
    if (Store.settings.voice && !chosen) note += ' The one you chose is not available here, so the best one is used.';
    else if (!natural) note += ' Microsoft Edge has more natural ones.';
    if (list.length === 1) note += ' Dialogues use it at two pitches.';
    row(card, 'German voice', note, actions(select, button('btn sm', '▶ Test', test))).classList.add('set-wide');
  }

  function account() {
    var S = GG.Sync, card = group('Account');
    if (!S || !S.configured()) {
      row(card, 'Sync is off', 'Your progress stays in this browser. The README explains how to set up accounts.');
      return;
    }
    if (S.signedIn()) {
      var sync = button('btn sm', 'Sync now', function () {
        sync.disabled = true;
        sync.textContent = 'Syncing …';
        S.flushNow().catch(function () {}).then(render);
      });
      var out = button('btn sm', 'Sign out', function () {
        out.disabled = true;
        S.signOut().then(function () { render(); GG.refreshHeader(); });
      });
      var r = row(card, S.email() || 'Signed in', S.lastError ? 'Last sync failed: ' + S.lastError
        : S.lastSync ? 'Last synced at ' + S.lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Not synced yet', actions(sync, out));
      r.querySelector('.set-name').classList.add('set-status', S.lastError ? 'bad' : 'good');
      return;
    }

    var form = signInForm(S);
    var open = button('btn sm', '', function () {
      signIn = !signIn;
      paint();
      if (signIn) form.querySelector('input').focus();
    });
    function paint() {
      form.hidden = !signIn;
      open.textContent = signIn ? 'Cancel' : 'Sign in';
      open.setAttribute('aria-expanded', String(signIn));
    }
    row(card, 'Sync across devices', 'Sign in to have the same progress everywhere', actions(open));
    card.appendChild(form);
    paint();
  }

  function signInForm(S) {
    var form = el('form', 'set-form');
    function field(label, type, fill) {
      var wrap = el('label', '', label), input = el('input', 'input');
      input.type = type;
      input.autocomplete = fill;
      input.required = true;
      wrap.appendChild(input);
      form.appendChild(wrap);
      return input;
    }
    var mail = field('Email', 'email', 'username');
    var pw = field('Password (at least 6 characters)', 'password', 'current-password');
    pw.minLength = 6;
    var inBtn = el('button', 'btn primary sm', 'Sign in');
    inBtn.type = 'submit';
    var upBtn = button('btn sm', 'Create account', function () {
      if (form.reportValidity()) run(S.signUp(mail.value.trim(), pw.value), 'Creating your account …');
    });
    var msg = el('p', 'set-note');
    msg.setAttribute('role', 'status');

    function say(text, bad) { msg.textContent = text; msg.classList.toggle('err', !!bad); }
    function run(job, working) {
      say(working);
      inBtn.disabled = upBtn.disabled = true;
      job.then(function (res) {
        if (res && !res.access_token) {
          say('Almost done: open the link in your email, then sign in here.');
          inBtn.disabled = upBtn.disabled = false;
          return;
        }
        signIn = false;
        render();
        GG.refreshHeader();
      }).catch(function (e) {
        say(e.message || 'That did not work. Please try again.', true);
        inBtn.disabled = upBtn.disabled = false;
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      run(S.signIn(mail.value.trim(), pw.value), 'Signing in …');
    });
    form.appendChild(actions(inBtn, upBtn));
    form.appendChild(msg);
    return form;
  }

  function data() {
    var card = group('Your data');
    var note = el('p', 'set-note', backupNote);
    note.setAttribute('role', 'status');
    function say(text) { backupNote = note.textContent = text; }

    var file = el('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.hidden = true;
    file.addEventListener('change', function () {
      var chosen = file.files[0];
      file.value = '';
      if (chosen) chosen.text().then(load).catch(function (e) { say(e.message); });
    });
    var r = row(card, 'Backup', 'Save your progress as a file, or load it in another browser', actions(
      button('btn sm', 'Export', function () { save(); say('Saved to your downloads.'); }),
      button('btn sm', 'Import', function () { file.click(); })
    ));
    r.appendChild(file);
    r.appendChild(note);

    var synced = GG.Sync && GG.Sync.signedIn();
    row(card, 'Delete progress', 'Removes your answers, cards, texts, mock results and exam date ' + (synced ? 'here and in your account' : 'from this browser'),
      actions(button('btn sm danger', 'Delete …', function () {
        if (!confirm('Delete all your progress, texts, mock results and your exam date?\n\n' + (synced ? 'It is also deleted in your account, so on all your devices. ' : '') + 'This cannot be undone.')) return;
        /* An exam left open would save itself again: go home first. */
        GG.go('exam');
        Store.reset();
        GG.Backup.forget(localStorage);
        /* Overwrite rather than merge - a merge would just restore it all. */
        if (synced) GG.Sync.overwriteRemote().catch(function () {});
        render();
        hooks.remount();
      })));
  }

  function save() {
    var made = GG.Backup.make(localStorage, Date.now());
    var url = URL.createObjectURL(new Blob([JSON.stringify(made)], { type: 'application/json' }));
    var a = el('a');
    a.href = url;
    a.download = 'deutschpass-backup-' + made.at.slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }

  function load(text) {
    var backup = GG.Backup.read(text);
    var day = new Date(backup.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    if (!confirm('Load ' + (isNaN(new Date(backup.at)) ? 'this backup' : 'the backup from ' + day) + '?\n\nIt replaces the progress in this browser.')) return;
    /* Leaving an exam or a sync under way saves what is in memory: do that first, and
       leave nothing old in memory. */
    GG.go('exam');
    GG.Backup.restore(localStorage, backup.data);
    Store.progress = JSON.parse(backup.data['gg.progress.v1'] || '{}');
    Store.stats = JSON.parse(backup.data['gg.stats.v2'] || '{"days":{},"best":{}}');
    location.reload();
  }

  /* ---------- the window ------------------------------------------------- */
  function paintToday() {
    var right = Store.todayAccuracy(), n = Store.todayCount();
    today.textContent = 'Today: ' + n + (n === 1 ? ' answer' : ' answers') + (right !== null ? ', ' + right + ' % right' : '') +
      ' · ' + GG.dueCount() + ' cards to review';
  }

  function render() {
    var top = body.scrollTop;
    GG.clear(body);
    paintToday();
    learning();
    sound();
    account();
    data();
    body.scrollTop = top;
  }

  /* Something changed in the background: show it, unless a field is being used. */
  function refresh() {
    if (!dialog || !dialog.open) return;
    var at = document.activeElement;
    if (dialog.contains(at) && /^(INPUT|SELECT)$/.test(at.tagName) && at.type !== 'checkbox') return;
    render();
  }

  function open() {
    backupNote = '';
    signIn = false;
    render();
    dialog.showModal();
    body.scrollTop = 0;
  }

  /* on: { levels, sound, remount } - what the rest of the app does after a change. */
  function build(on) {
    hooks = on;
    dialog = el('dialog', 'settings');
    dialog.id = 'settings';
    dialog.lang = 'en';
    var head = el('header', 'set-head'), words = el('div');
    var title = el('h2', '', 'Settings');
    title.id = 'set-title';
    dialog.setAttribute('aria-labelledby', title.id);
    today = el('p', 'set-text');
    words.appendChild(title);
    words.appendChild(today);
    head.appendChild(words);
    var x = button('set-close', '', function () { dialog.close(); });
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.setAttribute('aria-label', 'Close settings');
    head.appendChild(x);
    body = el('div', 'set-body');
    dialog.appendChild(head);
    dialog.appendChild(body);
    /* A press on the dimmed page closes; a text selection dragged out of the window does not. */
    dialog.addEventListener('mousedown', function (e) { if (e.target === dialog) dialog.close(); });
    return dialog;
  }

  GG.Settings = { build: build, open: open, refresh: refresh, isOpen: function () { return !!dialog && dialog.open; } };
})(window.GG);
