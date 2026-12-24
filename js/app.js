/* app.js - shell: navigation, header stats, settings, keyboard routing. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, Store = GG.Store, SRS = GG.SRS;
  var current = null, stage, ring, ringText, streakNode, xpNode, hintNode;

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
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.classList.toggle('on', b.dataset.mode === m.id);
    });
    hintNode.textContent = m.hint || '';
    clear(stage);
    m.mount(stage);
    refreshHeader();
  }

  function dueCount() {
    var ids = GG.byLevel(GG.data.vokabeln).map(function (v) { return 'v:' + v.w; });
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
    streakNode.textContent = Store.streak();
    xpNode.textContent = Store.xp();
    var badge = document.querySelector('.nav-btn[data-mode="vokabeln"] .badge');
    if (badge) {
      var d = dueCount();
      badge.textContent = d ? String(d) : '';
      badge.style.display = d ? '' : 'none';
    }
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
        renderSettings(panel);
        if (current) go(current.id);
      });
      lv.appendChild(b);
    });
    box.appendChild(lv);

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

    box.appendChild(el('div', 'sep'));
    var stats = el('div', 'muted sm');
    var acc = Store.todayAccuracy();
    stats.textContent = 'Heute: ' + Store.todayCount() + ' Antworten' +
      (acc !== null ? ' · ' + acc + '% richtig' : '') +
      ' · ' + dueCount() + ' Karten fällig';
    box.appendChild(stats);

    if (GG.AiUI) GG.AiUI.settings(box);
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

  /* ---------- boot ------------------------------------------------------- */
  function boot() {
    var app = document.getElementById('app');

    /* header */
    var header = el('header', 'header');
    var brand = el('div', 'brand');
    brand.appendChild(el('span', 'logo', 'GG'));
    brand.appendChild(el('span', 'brandname', 'Goethe Gym'));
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

    /* nav */
    /* Two labelled rows: the daily drills, and the four exam sections. */
    GG.groups.forEach(function (g) {
      var wrap = el('div', 'navgroup');
      wrap.appendChild(el('div', 'navgroup-label', g.label));
      var nav = el('nav', 'nav' + (g.ids.length === 1 ? ' single' : ''));
      g.ids.forEach(function (id) {
        var m = modeById(id);
        var b = el('button', 'nav-btn');
        b.dataset.mode = m.id;
        b.appendChild(el('span', 'nav-label', m.title));
        b.appendChild(el('span', 'badge', ''));
        b.addEventListener('click', function () { go(m.id); });
        nav.appendChild(b);
      });
      wrap.appendChild(nav);
      app.appendChild(wrap);
    });

    stage = el('main', 'stage');
    app.appendChild(stage);

    hintNode = el('div', 'hint');
    app.appendChild(hintNode);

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
      if (current && current.onKey) {
        if (typing && e.key !== 'Enter' && e.key !== 'Tab') return;
        current.onKey(e);
      }
    });

    window.addEventListener('hashchange', function () {
      var id = location.hash.replace('#', '');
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

    go(location.hash.replace('#', '') || 'exam');
  }

  GG.refreshHeader = function () {};   /* replaced on boot */
  document.addEventListener('DOMContentLoaded', boot);
})(window.GG);
