/* install.js - DeutschPass as an app: the install button (home page and settings), the two steps for
   iPhones, and the start of sw.js, which keeps a copy of the app for when there is no internet. */
(function (GG) {
  'use strict';
  var el = GG.el, CLOSED = 'gg.install.v1';
  var ask = null, done = false, strip = null;

  function button(cls, text, click) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', click);
    return b;
  }

  /* 'app': this is the installed app. 'done': just installed. 'ask': the browser can install it now.
     'ios': only by hand, in the Share menu. 'menu': somewhere in the browser's own menu. */
  function kind(at) {
    if (at.app) return 'app';
    if (at.done) return 'done';
    if (at.ask) return 'ask';
    /* iPads call themselves Macs, but Macs have no touch screen. */
    if (/iPhone|iPad|iPod/.test(at.agent) || (/Macintosh/.test(at.agent) && at.touch > 1)) return 'ios';
    return 'menu';
  }
  function now() {
    var n = window.navigator;
    return kind({ app: window.matchMedia('(display-mode: standalone)').matches || n.standalone === true,
      done: done, ask: !!ask, agent: n.userAgent, touch: n.maxTouchPoints || 0 });
  }
  function offered() { var k = now(); return k === 'ask' || k === 'ios'; }

  function changed() {
    if (strip) strip.hidden = !offered();
    if (GG.Settings) GG.Settings.refresh();
  }

  function install() {
    if (!ask) return steps();
    var question = ask;
    ask = null;   /* the browser lets us use it only once, and sends a new one after a "no" */
    question.prompt();
    question.userChoice.then(function (c) { if (c.outcome === 'accepted') done = true; changed(); }, changed);
  }

  /* iPhones have no install button for websites. What a guest has practised stays in Safari there. */
  function steps() {
    var dialog = el('dialog', 'settings welcome'), body = el('div', 'welcome-body'), band = el('div', 'dach-band');
    dialog.lang = 'en';
    dialog.setAttribute('aria-labelledby', 'install-title');
    band.setAttribute('aria-hidden', 'true');
    dialog.appendChild(band);
    var h = el('h2', '', 'Two steps to the app');
    h.id = 'install-title';
    body.appendChild(h);
    var list = el('ol', 'install-steps');
    [['Open the Share menu in Safari', 'The square with an arrow pointing up. On newer iPhones, tap ••• first.'],
      ['Choose “Add to Home Screen”, then “Add”', 'Scroll down in the menu if you do not see it.']].forEach(function (s) {
      var li = el('li');
      li.appendChild(el('b', '', s[0]));
      li.appendChild(el('span', 'set-text', s[1]));
      list.appendChild(li);
    });
    body.appendChild(list);
    var guest = GG.Account.guest(), row = el('div', 'set-actions');
    if (guest || (GG.Sync && GG.Sync.signedIn())) {
      body.appendChild(el('p', 'install-note', guest ? 'On an iPhone the app starts without what you have practised in Safari. Create an account first, then sign in inside the app, and your words, streak and results are there.'
        : 'Sign in again inside the app, and your progress is there.'));
    }
    if (guest) row.appendChild(button('btn sm primary', 'Create account', function () {
      dialog.close();
      GG.Account.open({ signedIn: function () { GG.go('exam'); } }, 'up');
    }));
    row.appendChild(button('btn sm' + (guest ? '' : ' primary'), 'Got it', function () { dialog.close(); }));
    body.appendChild(row);
    dialog.appendChild(body);
    dialog.addEventListener('close', function () { dialog.remove(); });
    document.body.appendChild(dialog);
    dialog.showModal();
  }

  /* The strip on the home page, or null after "Not now". It shows itself when the browser is ready. */
  function offer() {
    strip = null;
    try { if (localStorage.getItem(CLOSED)) return null; } catch (e) { return null; }
    strip = el('section', 'remind');
    strip.lang = 'en';
    strip.setAttribute('aria-labelledby', 'offer-title');
    var text = el('div', 'remind-text'), h = el('h2', '', 'Get the DeutschPass app');
    h.id = 'offer-title';
    text.appendChild(h);
    text.appendChild(el('p', 'muted sm', 'With its own icon, so you never have to look for the link. Free, no app store.'));
    strip.appendChild(text);
    var row = el('div', 'remind-actions'), box = strip;
    row.appendChild(button('btn sm primary', 'Install app', install));
    row.appendChild(button('btn sm ghost', 'Not now', function () {
      try { localStorage.setItem(CLOSED, 'closed'); } catch (e) {}
      box.remove();
    }));
    strip.appendChild(row);
    strip.hidden = !offered();
    return strip;
  }

  /* For the settings: what to say, and whether there is a button. */
  function about() {
    var k = now();
    return { button: k === 'ask' || k === 'ios', text: {
      app: 'You are using the app. It updates by itself.',
      done: 'Installed. Open it from your home screen or your list of apps.',
      menu: 'To install it, choose “Install” or “Add to Home screen” in the menu of your browser.'
    }[k] || 'With its own icon, in full screen, and with word practice without internet' };
  }

  /* Called when the first page is drawn: the copy must not hold up what the learner is waiting for. */
  function keepCopy() {
    var n = window.navigator;
    /* The copy is about 1 MB: not for people who asked their browser to save data. */
    if (!n.serviceWorker || (n.connection && n.connection.saveData)) return;
    setTimeout(function () {
      n.serviceWorker.register('/sw.js').then(function () { return n.serviceWorker.ready; }).then(function (r) {
        setTimeout(function () { if (r.active) r.active.postMessage('refill'); }, 5000);
      }).catch(function () {});
    }, 3000);
  }

  GG.Install = { kind: kind, offer: offer, about: about, install: install, keepCopy: keepCopy };

  if (!window.addEventListener) return;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; changed(); });
  window.addEventListener('appinstalled', function () { ask = null; done = true; changed(); });
})(window.GG);
