/* app.js - shell: navigation, header stats, keyboard routing. */
(function (GG) {
  'use strict';
  var el = GG.el, clear = GG.clear, Store = GG.Store, SRS = GG.SRS;
  var current = null, stage, ring, ringText, streakNode, xpNode, barStreak, barXp, hintNode, paintMute, acct;

  function modeById(id) {
    for (var i = 0; i < GG.modes.length; i++) if (GG.modes[i].id === id) return GG.modes[i];
    return GG.modes[0];
  }

  function go(id) {
    var m = modeById(id);
    if (m.id !== 'exam') { try { localStorage.setItem('gg.lastDrill', m.id); } catch (e) {} }
    /* Also when the same drill starts over, so that its old timers do not run on. */
    if (current && current.unmount) current.unmount();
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

  /* Words you have met that are due again; new words do not count. */
  function dueCount() {
    var ids = GG.levelWords().map(function (v) { return 'v:' + GG.Words.key(v); })
      .filter(function (id) { return Store.progress[id]; });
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
    acct.paint();
    if (GG.Juice) GG.Juice.goal(n, goal);
  }

  /* The drill pages' own top bar: way home, session progress, streak and XP. */
  function drillBar(openSettings) {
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
    paintMute = function () {
      mute.textContent = Store.settings.sound ? '🔊' : '🔇';
      mute.setAttribute('aria-pressed', String(!!Store.settings.sound));
    };
    paintMute();
    button('gear', '⚙', 'Settings', openSettings);
    return bar;
  }

  /* The home page's level is always one of the drill levels, so the skill path
     and the predicted score show what you are actually practising. */
  function followLevels() {
    var cfg = GG.ExamStore.config(), levels = GG.activeLevels();
    if (levels.indexOf(GG.drillLevel(cfg.level)) === -1) { cfg.level = levels[0]; GG.ExamStore.saveConfig(cfg); }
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
    names.appendChild(el('span', 'tagline', 'Goethe & ÖSD · A1–C2'));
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
    xpWrap.classList.add('stat-xp');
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

    acct = GG.Account.topButton({ signedIn: remount, settings: function () { GG.Settings.open('account'); } });
    stats.appendChild(acct);

    var gear = el('button', 'gear', '⚙');
    gear.title = 'Settings';
    gear.setAttribute('aria-label', 'Settings');
    gear.addEventListener('click', GG.Settings.open);
    stats.appendChild(gear);

    header.appendChild(stats);
    app.appendChild(header);

    function remount() { if (current) go(current.id); else refreshHeader(); }
    app.appendChild(drillBar(GG.Settings.open));
    app.appendChild(GG.Settings.build({
      levels: function () { followLevels(); remount(); },
      sound: paintMute,
      remount: remount
    }));

    stage = el('main', 'stage');
    app.appendChild(stage);

    hintNode = el('div', 'hint');
    app.appendChild(hintNode);
    app.appendChild(credit());

    /* global keys */
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      var typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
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
    GG.voicesChanged = GG.Settings.refresh;
    GG.onSyncChange = function () { acct.paint(); GG.Settings.refresh(); };
    if (GG.Sync) GG.Sync.init();
    acct.paint();

    /* Earlier versions could leave the two apart: the home page's choice wins. */
    var level = GG.drillLevel(GG.ExamStore.config().level);
    if (GG.activeLevels().indexOf(level) === -1) Store.setSetting('levels', [level]);

    GG.Words.load().catch(function () {
      var note = el('div', 'notice', 'The word lists did not load. Check your connection and reload the page.');
      note.setAttribute('role', 'alert');
      document.body.appendChild(note);
    }).then(function () {
      var id = route() || 'exam';
      go(id);
      /* New here: an account or a guest? Not in the middle of something else. */
      if (current.id === 'exam') GG.Account.welcome({ signedIn: remount });
    });
  }

  GG.refreshHeader = function () {};   /* replaced on boot */
  document.addEventListener('DOMContentLoaded', boot);
})(window.GG);
