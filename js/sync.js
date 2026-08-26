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
  var PUSH_DELAY = 4000;

  var session = null, timer = null, busy = false;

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
    return fetch(cfg().supabaseUrl.replace(/\/+$/, '') + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) {
          var msg = (data && (data.msg || data.message || data.error_description ||
                              data.error || data.hint)) || ('HTTP ' + res.status);
          var err = new Error(msg);
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* Access tokens expire after an hour; swap the refresh token for a new pair. */
  function refresh() {
    if (!session || !session.refresh_token) return Promise.reject(new Error('keine Sitzung'));
    return api('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', body: { refresh_token: session.refresh_token }
    }).then(function (s) { saveSession(s); return s; });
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
      drafts: localDrafts()
    };
  }

  function applyMerged(m) {
    Store.progress = m.cards;
    Store.stats.days = m.days;
    Store.stats.best = m.best;
    save(KEY.prog, Store.progress);
    save(KEY.stats, Store.stats);
    try { localStorage.setItem('gg.drafts', JSON.stringify(m.drafts)); } catch (e) {}
  }

  function mergeInto(remote) {
    var local = snapshot();
    if (!remote || typeof remote !== 'object') return local;
    return {
      v: 2,
      cards: mergeCards(local.cards, remote.cards || {}),
      days: mergeDays(local.days, remote.days || {}),
      best: mergeBest(local.best, remote.best || {}),
      drafts: mergeDrafts(local.drafts, remote.drafts || {})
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
      session = loadSession();
      if (this.signedIn()) {
        var self = this;
        this.sync().catch(function () {});
        window.addEventListener('beforeunload', function () { self.flush(); });
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'hidden') self.flush();
        });
      }
    },

    signUp: function (email, password) {
      var self = this;
      return api('/auth/v1/signup', { method: 'POST', body: { email: email, password: password } })
        .then(function (res) {
          /* With email confirmation on, there is no session yet - that is fine. */
          if (res && res.access_token) { saveSession(res); return self.sync().then(function () { return res; }); }
          return res;
        });
    },

    signIn: function (email, password) {
      var self = this;
      return api('/auth/v1/token?grant_type=password', {
        method: 'POST', body: { email: email, password: password }
      }).then(function (res) {
        saveSession(res);
        return self.sync().then(function () { return res; });
      });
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
      if (!configured() || !this.signedIn() || busy) return Promise.resolve();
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
        })
        .catch(function (e) {
          busy = false;
          self.lastError = e.message || String(e);
          if (GG.onSyncChange) GG.onSyncChange();
          throw e;
        });
    },

    /* Called on every answer. Debounced so a fast drill isn't a request storm. */
    markDirty: function () {
      if (!configured() || !this.signedIn()) return;
      clearTimeout(timer);
      var self = this;
      timer = setTimeout(function () { self.sync().catch(function () {}); }, PUSH_DELAY);
    },
    flush: function () { clearTimeout(timer); timer = null; },
    flushNow: function () { this.flush(); return this.sync(); },

    /* Reset needs to actually delete, not merge - otherwise the next pull
       would restore everything the user just asked to throw away. */
    overwriteRemote: function () {
      if (!configured() || !this.signedIn()) return Promise.resolve();
      this.flush();
      return putRemote(snapshot());
    },

    /* exposed for testing */
    _merge: { cards: mergeCards, days: mergeDays, best: mergeBest, drafts: mergeDrafts },
    _snapshot: snapshot
  };

  GG.Sync = Sync;
})(window.GG);
