/* app.js - shell: navigation, header stats, settings, keyboard routing. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, Store = GG.Store, SRS = GG.SRS;
  var current = null, stage, ring, ringText, streakNode, xpNode, barStreak, barXp, hintNode;

  function modeById(id) {
    for (var i = 0; i < GG.modes.length; i++) if (GG.modes[i].id === id) return GG.modes[i];
    return GG.modes[0];
  }

  function go(id) {
    var m = modeById(id);
    if (m.id !== 'exam') { try { localStorage.setItem('gg.lastDrill', m.id); } catch (e) {} }
    if (current && current !== m && current.unmount) current.unmount();
    current = m;
    if (location.hash !== '#' + m.id) location.hash = m.id;
    document.body.classList.toggle('view-drill', m.id !== 'exam');
    hintNode.textContent = m.hint || '';
    clear(stage);
    if (GG.Juice) GG.Juice.progress(0);
    m.mount(stage);
    refreshHeader();
  }

  /* The mode named in the address; "#hören" means the same as "#hoeren". */
  function route() {
    var id = location.hash.replace('#', '');
    try { id = decodeURIComponent(id); } catch (e) {}
    return id.replace('ö', 'oe');
  }

  function dueCount() {
    var ids = GG.levelWords().map(function (v) { return 'v:' + GG.Words.key(v); });
    return SRS.dueCount(ids);
  }

  function refreshHeader() {
    var goal = Store.settings.goal || 30;
    var n = Store.todayCount();
    var pct = Math.min(1, n / goal);
    var C = 2 * Math.PI * 16;
    ring.style.strokeDasharray = C;
    ring.style.strokeDashoffset = C * (1 - pct);
    ring.classList.toggle('complete', pct >= 1);
    ringText.textContent = n >= goal ? '✓' : String(n);
    streakNode.textContent = barStreak.textContent = Store.streak();
    xpNode.textContent = barXp.textContent = Store.xp();
    if (GG.Juice) GG.Juice.goal(n, goal);
  }

  /* The drill pages' own top bar: way home, session progress, streak and XP. */
  function drillBar(toggle) {
    var bar = el('div', 'drillbar');
    function button(cls, label, name, fn) {
      var b = el('button', cls, label);
      b.title = name;
      b.setAttribute('aria-label', name);
      b.addEventListener('click', fn);
      bar.appendChild(b);
      return b;
    }
    var back = button('btn ghost sm drill-back', '← ', 'Back to Home', function () { go('exam'); window.scrollTo(0, 0); });
    back.appendChild(el('span', 'drill-long', 'Back to Home'));
    var track = el('div', 'drillbar-track');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', 'Session progress');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.appendChild(el('div', 'drillbar-fill'));
    bar.appendChild(track);
    function stat(icon, name) {
      var s = el('span', 'stat');
      s.title = name;
      s.appendChild(el('span', 'stat-icon', icon));
      var v = el('span', 'stat-val', '0');
      s.appendChild(v);
      bar.appendChild(s);
      return v;
    }
    barStreak = stat('🔥', 'Tage in Folge');
    barXp = stat('★', 'XP');
    var mute = button('gear', '', 'Sound effects', function () {
      Store.setSetting('sound', !Store.settings.sound);
      paintMute();
    });
    function paintMute() {
      mute.textContent = Store.settings.sound ? '🔊' : '🔇';
      mute.setAttribute('aria-pressed', String(!!Store.settings.sound));
    }
    paintMute();
    button('gear', '⚙', 'Einstellungen', toggle);
    return bar;
  }

  /* The home page's level is always one of the drill levels, so the skill path
     and the predicted score show what you are actually practising. */
  function followLevels() {
    var cfg = GG.ExamStore.config(), levels = GG.activeLevels();
    if (levels.indexOf(cfg.level) === -1) { cfg.level = levels[0]; GG.ExamStore.saveConfig(cfg); }
  }

  /* ---------- settings panel -------------------------------------------- */
  function toggleSettings() {
    var panel = document.getElementById('settings');
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) renderSettings(panel);
  }

  function renderSettings(panel) {
    clear(panel);
    var box = el('div', 'settings-box');

    box.appendChild(el('h3', '', 'Niveau'));
    var lv = el('div', 'row gap');
    ['A1', 'A2', 'B1', 'B2'].forEach(function (L) {
      var on = Store.settings.levels.indexOf(L) !== -1;
      var b = el('button', 'chip toggle' + (on ? ' on' : ''), L);
      b.addEventListener('click', function () {
        var arr = Store.settings.levels.slice();
        var i = arr.indexOf(L);
        if (i === -1) arr.push(L); else arr.splice(i, 1);
        if (!arr.length) arr = [L];
        Store.setSetting('levels', arr);
        followLevels();
        renderSettings(panel);
        if (current) go(current.id);
      });
      lv.appendChild(b);
    });
    box.appendChild(lv);

    box.appendChild(el('h3', '', 'English help'));
    var helpChip = el('button', 'chip toggle self-start' + (GG.Help.on() ? ' on' : ''), 'English under German instructions');
    helpChip.setAttribute('aria-pressed', String(GG.Help.on()));
    helpChip.addEventListener('click', function () {
      Store.setSetting('help', !GG.Help.on());
      renderSettings(panel);
      GG.Help.refresh();
    });
    box.appendChild(helpChip);

    box.appendChild(el('h3', '', 'Tagesziel'));
    var goalRow = el('div', 'row gap');
    [20, 30, 50, 80].forEach(function (g) {
      var b = el('button', 'chip toggle' + (Store.settings.goal === g ? ' on' : ''), String(g));
      b.addEventListener('click', function () {
        Store.setSetting('goal', g); renderSettings(panel); refreshHeader();
      });
      goalRow.appendChild(b);
    });
    box.appendChild(goalRow);

    box.appendChild(el('h3', '', 'Ton'));
    var sndRow = el('div', 'row gap');
    [['sound', 'Effekte'], ['speak', 'Vorlesen']].forEach(function (p) {
      var on = !!Store.settings[p[0]];
      var b = el('button', 'chip toggle' + (on ? ' on' : ''), p[1]);
      b.addEventListener('click', function () {
        Store.setSetting(p[0], !Store.settings[p[0]]); renderSettings(panel);
      });
      sndRow.appendChild(b);
    });
    box.appendChild(sndRow);
    renderVoices(box, panel);

    box.appendChild(el('div', 'sep'));
    var stats = el('div', 'muted sm');
    var acc = Store.todayAccuracy();
    stats.textContent = 'Heute: ' + Store.todayCount() + ' Antworten' +
      (acc !== null ? ' · ' + acc + '% richtig' : '') +
      ' · ' + dueCount() + ' Karten fällig';
    box.appendChild(stats);

    renderBackup(box);
    renderAccount(box, panel);

    var reset = el('button', 'btn ghost sm danger', 'Fortschritt löschen');
    reset.addEventListener('click', function () {
      var synced = GG.Sync && GG.Sync.signedIn();
      var msg = synced
        ? 'Wirklich den gesamten Fortschritt löschen?\n\nDas löscht ihn auch in deinem Konto und damit auf allen Geräten.'
        : 'Wirklich den gesamten Fortschritt löschen?';
      if (!confirm(msg)) return;
      Store.reset();
      /* Overwrite rather than merge - a merge would just restore it all. */
      if (synced) GG.Sync.overwriteRemote().catch(function () {});
      renderSettings(panel); refreshHeader();
      if (current) go(current.id);
    });
    box.appendChild(reset);
    panel.appendChild(box);
  }

  /* Progress as a file: to keep, or to move to another browser. */
  function renderBackup(box) {
    box.appendChild(el('div', 'sep'));
    box.appendChild(el('h3', '', 'Backup'));
    var part = el('div', 'backup');
    part.lang = 'en';
    part.appendChild(el('div', 'muted sm', 'Save your progress as a file, or load it in another browser.'));
    var note = el('div', 'muted sm');
    note.setAttribute('role', 'status');
    var row = el('div', 'row gap wrap');
    var out = el('button', 'btn ghost sm', 'Export progress');
    out.addEventListener('click', function () {
      var data = GG.Backup.make(localStorage, Date.now());
      var url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
      var a = el('a');
      a.href = url;
      a.download = 'deutschpass-backup-' + data.at.slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      note.textContent = 'Saved to your downloads.';
    });
    var file = el('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.hidden = true;
    file.addEventListener('change', function () {
      var chosen = file.files[0];
      file.value = '';
      if (!chosen) return;
      chosen.text().then(function (text) {
        var backup = GG.Backup.read(text);
        var day = new Date(backup.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        if (!confirm('Load the backup from ' + day + '?\n\nIt replaces the progress in this browser.')) return;
        /* Leaving an exam or a sync under way saves what is in memory: do that first, and
           leave nothing old in memory. */
        go('exam');
        GG.Backup.restore(localStorage, backup.data);
        Store.progress = JSON.parse(backup.data['gg.progress.v1'] || '{}');
        Store.stats = JSON.parse(backup.data['gg.stats.v2'] || '{"days":{},"best":{}}');
        location.reload();
      }).catch(function (e) { note.textContent = e.message; });
    });
    var load = el('button', 'btn ghost sm', 'Import progress');
    load.addEventListener('click', function () { file.click(); });
    row.appendChild(out);
    row.appendChild(load);
    part.appendChild(row);
    part.appendChild(file);
    part.appendChild(note);
    box.appendChild(part);
  }

  /* Which German voice reads aloud. Everything here comes from the browser. */
  function renderVoices(box, panel) {
    var S = GG.Speech, list = S.german();
    box.appendChild(el('h3', '', 'Deutsche Stimme'));

    if (!list.length) {
      var none = el('div', 'voice-none');
      none.setAttribute('role', 'status');
      none.appendChild(el('b', '', S.ready() ? 'No German voice found in this browser.' : 'This browser cannot read text aloud.'));
      none.appendChild(el('p', '', 'Listening tasks and 🔊 buttons need one. Everything else works without it, and you can read the transcript in the Hören drill.'));
      var how = el('ul', 'points');
      ['Easiest: open the app in Microsoft Edge. It has free, natural German voices.',
        'Windows: Settings → Time & language → Speech → Add voices → German.',
        'Mac, iPhone, iPad: Settings → Accessibility → Spoken Content → Voices → German.',
        'Android: install "Speech Services by Google" and download German.'].forEach(function (t) { how.appendChild(el('li', '', t)); });
      none.appendChild(how);
      if (S.ready()) {
        var again = el('button', 'btn ghost sm self-start', 'Search again');
        again.addEventListener('click', function () { renderSettings(panel); });
        none.appendChild(again);
      }
      box.appendChild(none);
      return;
    }

    var chosen = S.chosen(), row = el('div', 'voice-row');
    var select = el('select', 'input');
    select.setAttribute('aria-label', 'Deutsche Stimme');
    var auto = el('option', '', 'Automatic: ' + list[0].name + ' (' + list[0].region + ')');
    auto.value = '';
    select.appendChild(auto);
    ['Deutschland', 'Österreich', 'Schweiz'].concat(list.map(function (v) { return v.region; })).filter(function (r, i, all) {
      return all.indexOf(r) === i;
    }).forEach(function (region) {
      var here = list.filter(function (v) { return v.region === region; });
      if (!here.length) return;
      var group = el('optgroup');
      group.label = region;
      here.forEach(function (v) {
        var o = el('option', '', v.name + (v.gender ? v.gender === 'f' ? ' ♀' : ' ♂' : '') + (v.natural ? ' · natural' : ''));
        o.value = v.id;
        o.selected = !!chosen && chosen.id === v.id;
        group.appendChild(o);
      });
      select.appendChild(group);
    });
    select.addEventListener('change', function () {
      Store.setSetting('voice', select.value || null);
      S.pickVoice();
      test();
    });
    function test() { S.say('Guten Tag! So klingt diese Stimme.'); }
    row.appendChild(select);
    var play = el('button', 'btn sm', '▶ Test');
    play.addEventListener('click', test);
    row.appendChild(play);
    box.appendChild(row);

    var natural = list.filter(function (v) { return v.natural; }).length;
    var note = list.length + (list.length === 1 ? ' German voice' : ' German voices') + ' in this browser' +
      (natural ? ', ' + natural + ' of them natural.' : '.');
    if (Store.settings.voice && !chosen) note += ' The voice you chose is not available here, so the best one is used.';
    else if (!natural) note += ' For more natural voices, open the app in Microsoft Edge.';
    if (list.length === 1) note += ' Dialogues use this voice at two different pitches.';
    box.appendChild(el('p', 'muted sm voice-note', note));
  }
  GG.voicesChanged = function () {
    var panel = document.getElementById('settings');
    /* Do not pull the list away while it is being used. */
    if (panel && panel.classList.contains('open') && !panel.contains(document.activeElement)) renderSettings(panel);
  };

  /* ---------- account ---------------------------------------------------- */
  function renderAccount(box, panel) {
    var S = GG.Sync;
    box.appendChild(el('div', 'sep'));
    box.appendChild(el('h3', '', 'Konto'));

    if (!S || !S.configured()) {
      box.appendChild(el('div', 'muted sm',
        'Sync ist nicht eingerichtet. Der Fortschritt bleibt in diesem Browser. ' +
        'Wie du ein Konto aktivierst, steht in der README unter "Sync across devices".'));
      return;
    }

    if (S.signedIn()) {
      var who = el('div', 'row between');
      who.appendChild(el('span', 'sm', S.email() || 'angemeldet'));
      var dot = el('span', 'syncdot' + (S.lastError ? ' bad' : ' good'), '●');
      who.appendChild(dot);
      box.appendChild(who);

      var status = S.lastError
        ? 'Letzter Sync fehlgeschlagen: ' + S.lastError
        : (S.lastSync ? 'Zuletzt synchronisiert: ' + S.lastSync.toLocaleTimeString()
                      : 'Noch nicht synchronisiert');
      box.appendChild(el('div', 'muted sm', status));

      var row = el('div', 'row gap');
      var syncBtn = el('button', 'btn ghost sm', 'Jetzt synchronisieren');
      syncBtn.addEventListener('click', function () {
        syncBtn.disabled = true;
        syncBtn.textContent = 'Synchronisiere …';
        S.flushNow().catch(function () {}).then(function () { renderSettings(panel); });
      });
      row.appendChild(syncBtn);

      var outBtn = el('button', 'btn ghost sm', 'Abmelden');
      outBtn.addEventListener('click', function () {
        outBtn.disabled = true;
        S.signOut().then(function () { renderSettings(panel); refreshHeader(); });
      });
      row.appendChild(outBtn);
      box.appendChild(row);
      return;
    }

    /* signed out: one form, two buttons */
    box.appendChild(el('div', 'muted sm',
      'Melde dich an, damit dein Fortschritt auf allen Geräten gleich ist.'));

    var form = el('form', 'authform');
    var mail = el('input', 'input sm');
    mail.type = 'email'; mail.placeholder = 'E-Mail';
    mail.autocomplete = 'username'; mail.required = true;
    var pw = el('input', 'input sm');
    pw.type = 'password'; pw.placeholder = 'Passwort (min. 6 Zeichen)';
    pw.autocomplete = 'current-password'; pw.required = true;
    form.appendChild(mail); form.appendChild(pw);

    var msg = el('div', 'muted sm', '');
    var btns = el('div', 'row gap');
    var inBtn = el('button', 'btn primary sm', 'Anmelden');
    inBtn.type = 'submit';
    var upBtn = el('button', 'btn ghost sm', 'Registrieren');
    upBtn.type = 'button';
    btns.appendChild(inBtn); btns.appendChild(upBtn);

    function run(p, working) {
      msg.className = 'muted sm';
      msg.textContent = working;
      inBtn.disabled = upBtn.disabled = true;
      p.then(function (res) {
        if (res && !res.access_token) {
          msg.textContent = 'Fast geschafft: bestätige den Link in deiner E-Mail und melde dich dann an.';
          inBtn.disabled = upBtn.disabled = false;
        } else {
          renderSettings(panel); refreshHeader();
        }
      }).catch(function (e) {
        msg.className = 'muted sm err';
        msg.textContent = e.message || 'Fehlgeschlagen.';
        inBtn.disabled = upBtn.disabled = false;
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      run(S.signIn(mail.value.trim(), pw.value), 'Melde an …');
    });
    upBtn.addEventListener('click', function () {
      if (!mail.value.trim() || pw.value.length < 6) {
        msg.className = 'muted sm err';
        msg.textContent = 'E-Mail und mindestens 6 Zeichen Passwort.';
        return;
      }
      run(S.signUp(mail.value.trim(), pw.value), 'Erstelle Konto …');
    });

    form.appendChild(btns);
    form.appendChild(msg);
    box.appendChild(form);
  }

  /* The creator line under every page; hidden during an exam (see CSS). */
  function credit() {
    var foot = el('footer', 'credit', 'Built by ');
    var link = el('a', '', 'Shefa Tabassum');
    link.href = 'https://github.com/Shefa21';
    link.target = '_blank';
    link.rel = 'noopener';
    foot.lang = 'en';
    foot.appendChild(link);
    return foot;
  }

  /* ---------- boot ------------------------------------------------------- */
  function boot() {
    var app = document.getElementById('app');

    /* header */
    var header = el('header', 'header');
    var brand = el('div', 'brand');
    var flag = el('span', 'logo');
    flag.setAttribute('role', 'img');
    flag.setAttribute('aria-label', 'German flag');
    brand.appendChild(flag);
    var names = el('span', 'brandtext');
    names.appendChild(el('span', 'brandname', 'DeutschPass'));
    names.appendChild(el('span', 'tagline', 'Goethe & ÖSD Exam Prep · A1–B2'));
    brand.appendChild(names);
    brand.setAttribute('role', 'button');
    brand.setAttribute('tabindex', '0');
    brand.title = 'Home';
    brand.addEventListener('click', function () { go('exam'); window.scrollTo(0, 0); });
    brand.addEventListener('keydown', function (e) { if (e.key === 'Enter') go('exam'); });
    header.appendChild(brand);

    var stats = el('div', 'stats');

    var streakWrap = el('div', 'stat');
    streakWrap.appendChild(el('span', 'stat-icon', '🔥'));
    streakNode = el('span', 'stat-val', '0');
    streakWrap.appendChild(streakNode);
    streakWrap.title = 'Tage in Folge';
    stats.appendChild(streakWrap);

    var xpWrap = el('div', 'stat');
    xpWrap.appendChild(el('span', 'stat-icon', '★'));
    xpNode = el('span', 'stat-val', '0');
    xpWrap.appendChild(xpNode);
    xpWrap.title = 'XP';
    stats.appendChild(xpWrap);

    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'ring'); svg.setAttribute('viewBox', '0 0 40 40');
    var bg = document.createElementNS(svgNS, 'circle');
    bg.setAttribute('cx', 20); bg.setAttribute('cy', 20); bg.setAttribute('r', 16);
    bg.setAttribute('class', 'ring-bg');
    ring = document.createElementNS(svgNS, 'circle');
    ring.setAttribute('cx', 20); ring.setAttribute('cy', 20); ring.setAttribute('r', 16);
    ring.setAttribute('class', 'ring-fg');
    svg.appendChild(bg); svg.appendChild(ring);
    var ringWrap = el('div', 'ringwrap');
    ringWrap.title = 'Tagesziel';
    ringWrap.appendChild(svg);
    ringText = el('span', 'ringtext', '0');
    ringWrap.appendChild(ringText);
    stats.appendChild(ringWrap);

    var themeBtn = el('button', 'gear theme-toggle');
    function paintTheme() {
      var dark = window.GGTheme.theme() === 'dark';
      themeBtn.textContent = dark ? '☀' : '☾';
      themeBtn.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      themeBtn.setAttribute('aria-label', themeBtn.title);
    }
    themeBtn.addEventListener('click', function () { window.GGTheme.toggle(); paintTheme(); });
    paintTheme();
    stats.appendChild(themeBtn);

    var gear = el('button', 'gear', '⚙');
    gear.title = 'Einstellungen';
    gear.addEventListener('click', toggleSettings);
    stats.appendChild(gear);

    header.appendChild(stats);
    app.appendChild(header);

    var panel = el('div', 'settings');
    panel.id = 'settings';
    app.appendChild(panel);

    app.insertBefore(drillBar(toggleSettings), panel);

    stage = el('main', 'stage');
    app.appendChild(stage);

    hintNode = el('div', 'hint');
    app.appendChild(hintNode);
    app.appendChild(credit());

    /* global keys */
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
      if (!typing && (e.key === 'Escape')) {
        var p = document.getElementById('settings');
        if (p.classList.contains('open')) { p.classList.remove('open'); return; }
      }
      /* Shift + 1-5 switches mode. Use e.code: with Shift held, e.key is "!" not "1". */
      if (!typing && e.shiftKey && /^Digit[1-8]$/.test(e.code || '')) {
        e.preventDefault();
        go(GG.modes[parseInt(e.code.slice(5), 10) - 1].id);
        return;
      }
      /* A focused button handles Enter and Space itself. */
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
      if (current && current.onKey) {
        if (typing && e.key !== 'Enter' && e.key !== 'Tab') return;
        current.onKey(e);
      }
    });

    window.addEventListener('hashchange', function () {
      var id = route();
      if (id && (!current || id !== current.id)) go(id);
    });

    GG.refreshHeader = refreshHeader;
    GG.go = go;
    GG.dueCount = dueCount;

    /* Keep the settings panel honest while a sync runs in the background. */
    GG.onSyncChange = function () {
      var p = document.getElementById('settings');
      if (p && p.classList.contains('open')) renderSettings(p);
    };
    if (GG.Sync) GG.Sync.init();

    /* Earlier versions could leave the two apart: the home page's choice wins. */
    var level = GG.ExamStore.config().level;
    if (GG.activeLevels().indexOf(level) === -1) Store.setSetting('levels', [level]);

    GG.Words.load().catch(function () {
      var note = el('div', 'notice', 'The word lists did not load. Check your connection and reload the page.');
      note.setAttribute('role', 'alert');
      document.body.appendChild(note);
    }).then(function () { go(route() || 'exam'); });
  }

  GG.refreshHeader = function () {};   /* replaced on boot */
  document.addEventListener('DOMContentLoaded', boot);
})(window.GG);
