/* sync.js - optional account + cross-device sync, on plain fetch.
 *
 * Talks to Supabase's REST endpoints directly, so the app still ships with
 * zero dependencies. If GG.config is empty, every function here short-circuits
 * and the app stays exactly as local as it was.
 *
 * The merge is the interesting part. All synced state is monotonic - counts
 * only rise, card schedules only move forward - so merging is just "take the
 * further-along value" field by field. That makes it commutative and
 * idempotent: sync in any order, as often as you like, nothing is ever lost
 * and nothing is ever counted twice.
 */
(function (GG) {
  'use strict';
  var Store = GG.Store, KEY = GG.storageKeys, save = GG.saveRaw;
  var SESSION = 'gg.session';
  var PUSH_DELAY = 4000, TIMEOUT = 15000;

  var session = null, timer = null, busy = false, again = false, refreshing = null, wiped = false;

  function cfg() { return GG.config || {}; }
  function configured() { return !!(cfg().supabaseUrl && cfg().supabaseKey); }

  function loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION) || 'null'); }
    catch (e) { return null; }
  }
  function saveSession(s) {
    session = s;
    try {
      if (s) localStorage.setItem(SESSION, JSON.stringify(s));
      else localStorage.removeItem(SESSION);
    } catch (e) {}
  }

  function api(path, opts, useAuth) {
    opts = opts || {};
    var headers = opts.headers || {};
    headers['apikey'] = cfg().supabaseKey;
    headers['Content-Type'] = 'application/json';
    if (useAuth && session && session.access_token) {
      headers['Authorization'] = 'Bearer ' + session.access_token;
    }
    var stop = window.AbortController ? new AbortController() : null;
    var clock = setTimeout(function () { if (stop) stop.abort(); }, opts.timeout || TIMEOUT);
    return fetch(cfg().supabaseUrl.replace(/\/+$/, '') + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: stop ? stop.signal : undefined
    }).catch(function () {
      /* No answer at all: the browser only says "Failed to fetch". */
      clearTimeout(clock);
      var err = new Error('no answer');
      err.kind = isOffline() ? 'offline' : 'down';
      throw err;
    }).then(function (res) {
      clearTimeout(clock);
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) {
          var msg = (data && (data.msg || data.message || data.error_description ||
                              data.error || data.hint)) || ('HTTP ' + res.status);
          var err = new Error(msg);
          err.status = res.status;
          err.code = (data && (data.error_code || data.code)) || '';
          throw err;
        }
        return data;
      });
    });
  }

  /* ---------- errors in plain words ------------------------------------- */
  function isOffline() { return typeof navigator !== 'undefined' && navigator.onLine === false; }

  var SAFE = 'Your progress is still saved on this device.';
  var CODES = {
    invalid_credentials: 'Email or password is not right. No account yet? Choose “Create account”.',
    email_not_confirmed: 'Please open the link in the email we sent you first, then sign in.',
    user_already_exists: 'There is already an account with this email. Choose “Sign in” instead.',
    email_exists: 'There is already an account with this email. Choose “Sign in” instead.',
    weak_password: 'This password is too easy to guess. Please choose a longer one.',
    email_address_invalid: 'This email address does not work. Please check it.',
    validation_failed: 'This email address does not work. Please check it.',
    email_address_not_authorized: 'The confirmation email could not be sent to this address. ' + SAFE,
    over_email_send_rate_limit: 'Too many accounts were created in the last hour. Please try again later. ' + SAFE,
    over_request_rate_limit: 'Too many tries. Please wait a few minutes and try again.',
    signup_disabled: 'New accounts are switched off right now. ' + SAFE,
    email_provider_disabled: 'New accounts are switched off right now. ' + SAFE,
    refresh_token_not_found: 'You were signed out. Please sign out here and sign in again. ' + SAFE,
    refresh_token_already_used: 'You were signed out. Please sign out here and sign in again. ' + SAFE,
    session_not_found: 'You were signed out. Please sign out here and sign in again. ' + SAFE,
    PGRST205: 'You are signed in, but the server has no place for your progress yet. ' + SAFE,
    '42P01': 'You are signed in, but the server has no place for your progress yet. ' + SAFE
  };

  /* What to tell the learner. The raw text of an error never reaches the page. */
  function explain(e) {
    e = e || {};
    if (e.kind === 'offline') return 'You are offline. ' + SAFE + ' Connect to the internet and try again.';
    if (e.kind === 'down' || e.status >= 500) {
      return 'The sync server cannot be reached right now. It is not your email or password. ' + SAFE +
        ' Try again later, or export a backup in Settings.';
    }
    if (CODES[e.code]) return CODES[e.code];
    if (e.status === 429) return CODES.over_request_rate_limit;
    if (/invalid login/i.test(e.message || '')) return CODES.invalid_credentials;
    return 'That did not work' + (e.code || e.status ? ' (' + (e.code || 'HTTP ' + e.status) + ')' : '') + '. ' + SAFE + ' Please try again.';
  }

  /* Access tokens expire after an hour; swap the refresh token for a new pair. */
  function refresh() {
    if (!session || !session.refresh_token) return Promise.reject(new Error('keine Sitzung'));
    /* One at a time: a refresh token works only once. */
    if (refreshing) return refreshing;
    refreshing = api('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', body: { refresh_token: session.refresh_token }
    }).then(function (s) { refreshing = null; saveSession(s); return s; },
      function (e) { refreshing = null; throw e; });
    return refreshing;
  }

  /* Run fn; if the token has expired, refresh once and try again. */
  function withAuth(fn) {
    return fn().catch(function (e) {
      if (e.status !== 401) throw e;
      return refresh().then(fn);
    });
  }

  /* ---------- the merge ------------------------------------------------- */

  /* Cards: keep whichever is scheduled further out; ties go to more reps. */
  function mergeCards(a, b) {
    var out = {}, k;
    for (k in a) if (a.hasOwnProperty(k)) out[k] = a[k];
    for (k in b) {
      if (!b.hasOwnProperty(k)) continue;
      var mine = out[k], theirs = b[k];
      if (!mine) { out[k] = theirs; continue; }
      if (theirs.due > mine.due) out[k] = theirs;
      else if (theirs.due === mine.due && (theirs.reps || 0) > (mine.reps || 0)) out[k] = theirs;
    }
    return out;
  }

  /* Days: per date, per device, take the higher counts. Different devices on
     the same date are separate buckets, so they add up rather than collide. */
  function mergeDays(a, b) {
    var out = {}, date, dev;
    for (date in a) if (a.hasOwnProperty(date)) {
      out[date] = {};
      for (dev in a[date]) if (a[date].hasOwnProperty(dev)) {
        out[date][dev] = { n: a[date][dev].n || 0, ok: a[date][dev].ok || 0 };
      }
    }
    for (date in b) {
      if (!b.hasOwnProperty(date)) continue;
      if (!out[date]) out[date] = {};
      for (dev in b[date]) {
        if (!b[date].hasOwnProperty(dev)) continue;
        var mine = out[date][dev] || { n: 0, ok: 0 }, theirs = b[date][dev];
        out[date][dev] = {
          n: Math.max(mine.n || 0, theirs.n || 0),
          ok: Math.max(mine.ok || 0, theirs.ok || 0)
        };
      }
    }
    return out;
  }

  function mergeBest(a, b) {
    var out = {}, k;
    for (k in a) if (a.hasOwnProperty(k)) out[k] = a[k];
    for (k in b) if (b.hasOwnProperty(k)) out[k] = Math.max(out[k] || 0, b[k] || 0);
    return out;
  }

  /* Drafts carry a timestamp, so the later edit wins. */
  function mergeDrafts(a, b) {
    var out = {}, k;
    for (k in a) if (a.hasOwnProperty(k)) out[k] = a[k];
    for (k in b) {
      if (!b.hasOwnProperty(k)) continue;
      if (!out[k] || (b[k].at || 0) > (out[k].at || 0)) out[k] = b[k];
    }
    return out;
  }

  /* Practice per level and skill: the device with more answers knows more. */
  function mergeSkill(a, b) {
    var out = { n: {}, log: {} };
    [a, b].forEach(function (s) {
      var n = (s && s.n) || {}, log = (s && s.log) || {};
      Object.keys(n).forEach(function (level) {
        Object.keys(n[level]).forEach(function (skill) {
          var mine = out.n[level] || (out.n[level] = {}), logs = out.log[level] || (out.log[level] = {});
          var theirs = (log[level] || {})[skill] || [];
          if (n[level][skill] < (mine[skill] || 0)) return;
          if (n[level][skill] === mine[skill] && theirs.join('') <= logs[skill].join('')) return;
          mine[skill] = n[level][skill];
          logs[skill] = theirs;
        });
      });
    });
    return out;
  }

  function points(h) {
    return Object.keys(h.modules || {}).reduce(function (n, m) { return n + (h.modules[m].right || 0) + (h.modules[m].points || 0); }, 0);
  }

  /* Exam results: every sitting once, the newest 20. After a later self-assessment the
     same sitting has more in it, so the longer entry wins. */
  function mergeHistory(a, b) {
    var by = {};
    (a || []).concat(b || []).forEach(function (h) {
      if (!h || !h.at) return;
      var old = by[h.at], x = JSON.stringify(h), y = old ? JSON.stringify(old) : '';
      if (!old || x.length > y.length || (x.length === y.length && x > y)) by[h.at] = h;
    });
    /* The same sitting handed in on two devices: only the better one counts. */
    var sat = {};
    Object.keys(by).forEach(function (k) {
      var h = by[k], id = h.sid || 'at' + h.at, old = sat[id], more = old ? points(h) - points(old) : 1;
      if (more > 0 || (more === 0 && h.at > old.at)) sat[id] = h;
    });
    return Object.keys(sat).map(function (k) { return sat[k]; }).sort(function (x, y) { return y.at - x.at; }).slice(0, 20);
  }

  /* "Delete progress" in one place has to win over the copies elsewhere, which a merge would
     bring back. Each deletion has a time; a device that has synced with this account before
     and has not heard of the newest one empties itself first. A guest signing in keeps theirs. */
  var SEEN = 'gg.synced.v1';   /* { user, reset } */
  function seen() {
    var m = null;
    try { m = JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch (e) {}
    return m && session && session.user && m.user === session.user.id ? m : null;
  }
  function saw(reset) { save(SEEN, { user: session.user.id, reset: reset }); }
  function wipe() {
    Store.reset();
    if (GG.Backup) GG.Backup.forget(localStorage);
  }

  function localDrafts() {
    try { return JSON.parse(localStorage.getItem('gg.drafts') || '{}'); }
    catch (e) { return {}; }
  }

  function snapshot() {
    return {
      v: 2,
      cards: Store.progress || {},
      days: (Store.stats && Store.stats.days) || {},
      best: (Store.stats && Store.stats.best) || {},
      drafts: localDrafts(),
      skill: Store.skill(),
      history: GG.ExamStore ? GG.ExamStore.history() : [],
      exam: GG.ExamStore ? GG.ExamStore.current() : null,
      reset: (seen() || {}).reset || 0
    };
  }

  function applyMerged(m) {
    Store.progress = m.cards;
    Store.stats.days = m.days;
    Store.stats.best = m.best;
    save(KEY.prog, Store.progress);
    save(KEY.stats, Store.stats);
    try { localStorage.setItem('gg.drafts', JSON.stringify(m.drafts)); } catch (e) {}
    save(KEY.skill, m.skill);
    save('gg.exam.history.v1', m.history);
    if (GG.ExamStore) GG.ExamStore.adopt(m.exam);
    saw(m.reset || 0);
  }

  function mergeInto(remote) {
    var known = seen(), there = (remote && remote.reset) || 0;
    if (!remote || typeof remote !== 'object') return snapshot();
    /* Deleted here, but the account has not been told yet. */
    if (known && known.reset > there) return snapshot();
    if (known && known.reset < there) {
      wipe();
      wiped = true;
    }
    var local = snapshot();
    return {
      v: 2,
      cards: mergeCards(local.cards, remote.cards || {}),
      days: mergeDays(local.days, remote.days || {}),
      best: mergeBest(local.best, remote.best || {}),
      drafts: mergeDrafts(local.drafts, remote.drafts || {}),
      skill: mergeSkill(local.skill, remote.skill),
      history: mergeHistory(local.history, remote.history),
      exam: GG.ExamStore ? GG.ExamStore.newer(local.exam, remote.exam) : remote.exam,
      reset: there
    };
  }

  /* ---------- remote row ------------------------------------------------ */
  function fetchRemote() {
    return withAuth(function () {
      return api('/rest/v1/progress?select=data&user_id=eq.' + session.user.id, {}, true);
    }).then(function (rows) {
      return (rows && rows[0] && rows[0].data) || null;
    });
  }

  function putRemote(blob) {
    return withAuth(function () {
      return api('/rest/v1/progress', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: {
          user_id: session.user.id,
          data: blob,
          updated_at: new Date().toISOString()
        }
      }, true);
    });
  }

  /* ---------- public API ------------------------------------------------ */
  var Sync = {
    lastError: null,
    lastSync: null,

    configured: configured,
    signedIn: function () { return !!(session && session.user); },
    email: function () { return session && session.user ? session.user.email : null; },

    init: function () {
      if (!configured()) return;
      var self = this;
      session = loadSession();
      if (this.signedIn()) this.sync().catch(function () {});
      /* Practised without internet: send it as soon as there is some again. */
      window.addEventListener('online', function () { self.sync().catch(function () {}); });
      /* Leaving the page: send what is still waiting. */
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') { if (timer) self.flushNow().catch(function () {}); }
        /* Coming back: an installed app stays open for days, so look for what other devices did. */
        else if (!self.lastSync || Date.now() - self.lastSync > 15000) self.sync().catch(function () {});
      });
    },

    /* What went wrong, in words for the learner. */
    explain: explain,

    /* 'ok', 'offline' or 'down'. Sends nothing about the learner. */
    check: function () {
      if (isOffline()) return Promise.resolve('offline');
      return api('/auth/v1/health', { timeout: 6000 }).then(function () { return 'ok'; }, function (e) {
        return e.kind || (e.status >= 500 ? 'down' : 'ok');
      });
    },

    signUp: function (email, password) {
      var self = this;
      return api('/auth/v1/signup', { method: 'POST', body: { email: email, password: password } })
        .then(function (res) {
          if (res && res.access_token) return self.enter(res);
          /* With email confirmation on, there is no session yet - that is fine. An address that
             already has an account looks the same, but has no identities. */
          var user = (res && res.user) || res;
          if (user && user.identities && !user.identities.length) {
            var err = new Error('exists');
            err.code = 'user_already_exists';
            throw err;
          }
          return res;
        });
    },

    signIn: function (email, password) {
      var self = this;
      return api('/auth/v1/token?grant_type=password', {
        method: 'POST', body: { email: email, password: password }
      }).then(function (res) { return self.enter(res); });
    },

    /* Signed in: what is on this device and what is in the account are merged. If that fails now,
       the learner is still signed in; the settings say so, and the next sync tries again. */
    enter: function (res) {
      saveSession(res);
      return this.sync().catch(function () {}).then(function () { return res; });
    },

    signOut: function () {
      var self = this;
      var done = function () { saveSession(null); self.lastSync = null; };
      if (!this.signedIn()) { done(); return Promise.resolve(); }
      return this.flushNow()
        .catch(function () {})
        .then(function () {
          return api('/auth/v1/logout', { method: 'POST' }, true).catch(function () {});
        })
        .then(done);
    },

    /* Pull, merge, apply, push back - the whole round trip. */
    sync: function () {
      if (!configured() || !this.signedIn()) return Promise.resolve();
      if (busy) { again = true; return Promise.resolve(); }   /* once more after this one */
      busy = true;
      var self = this;
      return fetchRemote()
        .then(function (remote) {
          var merged = mergeInto(remote);
          applyMerged(merged);
          return putRemote(merged);
        })
        .then(function () {
          self.lastError = null;
          self.lastSync = new Date();
          busy = false;
          if (GG.refreshHeader) GG.refreshHeader();
          if (GG.onSyncChange) GG.onSyncChange();
          if (wiped) { wiped = false; if (GG.onExamMoved) GG.onExamMoved(null); }
          if (again) { again = false; return self.sync(); }
        })
        .catch(function (e) {
          busy = again = false;
          self.lastError = explain(e);
          if (GG.onSyncChange) GG.onSyncChange();
          throw e;
        });
    },

    /* Only the exam in progress: has another device gone on with it? Never fails. */
    peek: function (ms) {
      if (!configured() || !this.signedIn() || isOffline()) return Promise.resolve();
      return withAuth(function () {
        return api('/rest/v1/progress?select=exam:data-%3Eexam&user_id=eq.' + session.user.id, { timeout: ms }, true);
      }).then(function (rows) {
        if (rows && rows[0]) GG.ExamStore.adopt(rows[0].exam);
      }).catch(function () {});
    },

    /* Called on every answer. Debounced so a fast drill isn't a request storm. */
    markDirty: function () {
      if (!configured() || !this.signedIn()) return;
      clearTimeout(timer);
      var self = this;
      timer = setTimeout(function () { timer = null; self.sync().catch(function () {}); }, PUSH_DELAY);
    },
    flush: function () { clearTimeout(timer); timer = null; },
    flushNow: function () { this.flush(); return this.sync(); },

    /* Reset needs to actually delete, not merge - otherwise the next pull
       would restore everything the user just asked to throw away. */
    overwriteRemote: function () {
      if (!configured() || !this.signedIn()) return Promise.resolve();
      this.flush();
      saw(Math.max(Date.now(), ((seen() || {}).reset || 0) + 1));
      return putRemote(snapshot());
    },

    /* exposed for testing */
    _merge: { cards: mergeCards, days: mergeDays, best: mergeBest, drafts: mergeDrafts, skill: mergeSkill, history: mergeHistory },
    _snapshot: snapshot
  };

  GG.Sync = Sync;
})(window.GG);
