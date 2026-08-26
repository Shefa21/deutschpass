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
    streakNode.textContent = Store.stats.streak || 0;
    xpNode.textContent = Store.stats.xp || 0;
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

    var reset = el('button', 'btn ghost sm danger', 'Fortschritt löschen');
    reset.addEventListener('click', function () {
      if (confirm('Wirklich den gesamten Fortschritt löschen?')) {
        Store.reset(); renderSettings(panel); refreshHeader();
        if (current) go(current.id);
      }
    });
    box.appendChild(reset);
    panel.appendChild(box);
  }

  /* ---------- boot ------------------------------------------------------- */
  function boot() {
    var app = document.getElementById('app');

    /* header */
    var header = el('header', 'header');
    var brand = el('div', 'brand');
    brand.appendChild(el('span', 'logo', 'GG'));
    brand.appendChild(el('span', 'brandname', 'Goethe Gym'));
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
      var nav = el('nav', 'nav');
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
    go(location.hash.replace('#', '') || 'vokabeln');
  }

  GG.refreshHeader = function () {};   /* replaced on boot */
  document.addEventListener('DOMContentLoaded', boot);
})(window.GG);
