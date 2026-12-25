/* sw.js - lets the app open without internet. With internet every file still comes from the site, so an
   update is there at once; the copies kept here are only used when the network does not answer. */
'use strict';
var CACHE = 'deutschpass-v1', HOME = '/', MARK = '/offline-copy', DAY = 864e5, WAIT = 5000;
/* Files the pages fetch later on. Scripts and styles are read from index.html, the exams from their list. */
var LATER = ['a1', 'a2', 'b1', 'b2', 'bn-a1', 'bn-a2', 'bn-b1', 'bn-b2'].map(function (n) { return '/src/data/words/' + n + '.json'; })
  .concat(['specs', 'notes-bn', 'menu-bn', 'hints-bn'].map(function (n) { return '/src/data/' + n + '.json'; }));
var EXAMS = '/src/data/exams/';

/* The site's own files that index.html names. */
function named(html) {
  var out = [], re = /<(?:script|link)\b[^>]*?\b(?:src|href)="(?!data:|https?:|\/\/)\/?([^"]+)"/g, m;
  while ((m = re.exec(html))) out.push('/' + m[1]);
  return out;
}

/* Fetches everything and only then stores it, so the copies always belong together. */
function fill() {
  function get(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ': HTTP ' + r.status);
      /* Read it to the end: a waiting file would block one of the browser's few connections. */
      return r.blob().then(function (b) { return new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || b.type } }); });
    });
  }
  return Promise.all([get(HOME), get(EXAMS + 'index.json')]).then(function (first) {
    return Promise.all([first[0].clone().text(), first[1].clone().json()]).then(function (told) {
      var paths = named(told[0]).concat(LATER, told[1].tests.map(function (f) { return EXAMS + f; }), '/assets/demo.webp');
      return Promise.all(paths.map(get)).then(function (files) {
        return caches.open(CACHE).then(function (c) {
          return Promise.all([c.put(HOME, first[0]), c.put(EXAMS + 'index.json', first[1])].concat(files.map(function (r, i) { return c.put(paths[i], r); })))
            .then(function () { return c.put(MARK, new Response(String(Date.now()))); });
        });
      });
    });
  });
}

/* Once a day is enough: every file that is loaded in between is kept as well. */
function refill() {
  return caches.open(CACHE).then(function (c) { return c.match(MARK); }).then(function (r) { return r ? r.text() : 0; })
    .then(function (at) { if (Date.now() - at > DAY) return fill(); });
}

function kept(path) { return caches.open(CACHE).then(function (c) { return c.match(path, { ignoreVary: true }); }); }
function keep(path, r) {
  if (r.ok && r.type === 'basic') { var copy = r.clone(); caches.open(CACHE).then(function (c) { return c.put(path, copy); }).catch(function () {}); }
  return r;
}

/* Pages that were opened from the copy get the rest from there too: old and new files are not mixed. */
var fromCopy = {};

function page(e, path) {
  var late = new Promise(function (r) { setTimeout(r, WAIT); });
  var live = fetch(e.request).then(function (r) { return { r: r }; }, function () { return null; });
  return Promise.race([live, late]).then(function (first) {
    if (first && first.r.status < 500) return path === HOME ? keep(HOME, first.r) : first.r;
    return kept(HOME).then(function (copy) {
      if (copy) { fromCopy[e.resultingClientId] = true; return copy; }
      return live.then(function (l) { return l ? l.r : Response.error(); });
    });
  });
}

function file(e, path) {
  if (fromCopy[e.clientId]) return kept(path).then(function (copy) { return copy || fetch(e.request); });
  return fetch(e.request).then(function (r) { return keep(path, r); }, function (err) {
    return kept(path).then(function (copy) { if (copy) return copy; throw err; });
  });
}

self.addEventListener('install', function (e) { e.waitUntil(fill().then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf('deutschpass-') === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data === 'refill') e.waitUntil(refill().catch(function () {})); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  /* Other sites, the AI and the film are none of our business. */
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.indexOf('/api/') === 0 || /\.mp4$/.test(u.pathname) ||
    e.request.headers.has('range')) return;
  var path = u.pathname === '/index.html' ? HOME : u.pathname;
  e.respondWith(e.request.mode === 'navigate' ? page(e, path) : file(e, path));
});
