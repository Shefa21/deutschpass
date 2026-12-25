/* menus.js - the English menus, tips and messages in Bangla. The rest of the app writes
   English; this file watches the page and changes what is shown: Bangla instead of the
   English, or a Bangla line under it when the learner chose Both. The texts are in
   src/data/menu-bn.json, those under the exam answers and beside the points in hints-bn.json, found by the English. In a text, {n} stands for a number, {} for
   anything that stays as it is, and {t} for a part that is translated too. */
(function (GG) {
  'use strict';
  var texts = {}, dates = {}, rules = [];
  var HOLE = /\{[nt]?\}/;

  function add(file) {
    [file.menu, file.tips, file.hints, file.points].forEach(function (part) {
      for (var en in part) {
        if (HOLE.test(en)) rules.push(rule(en, part[en])); else texts[en] = part[en];
      }
    });
    if (file.dates) dates = file.dates;
    /* A regional word: "Jänner = der Januar · January". */
    for (var word in file.regional) texts['· ' + word] = '· ' + file.regional[word];
    /* The situations of the useful phrases have their Bangla in help-bn.js. */
    GG.guide.phrases.forEach(function (g) { texts[g.title] = GG.help.bn.titles[g.id]; });
    /* The most exact pattern first. */
    rules.sort(function (a, b) { return b.size - a.size; });
  }

  /* The Bangla that came with an English text, such as the remarks of the AI. */
  function teach(en, bn) {
    var key = String(en || '').replace(/\s+/g, ' ').trim();
    if (key && bn && !texts.hasOwnProperty(key)) texts[key] = String(bn);
  }

  function rule(en, bn) {
    var kinds = en.match(/\{[nt]?\}/g), fixed = en.split(/\{[nt]?\}/);
    return { kinds: kinds, bn: bn, size: fixed.join('').length, words: /[a-z]/i.test(fixed.join('')), find: new RegExp('^' + fixed.map(function (s, i) {
      return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (i < kinds.length ? kinds[i] === '{n}' ? '(\\d[\\d.,]*)' : '((?:(?![.!?] [A-Z]).)+?)' : '');
    }).join('') + '$') };
  }

  /* Days and months are translated in dates only: "August" is a German word too. */
  function part(text) { return dates.hasOwnProperty(text) ? dates[text] : bangla(text) || GG.Help.bangla(text); }

  function byRule(text) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i], m = r.find.exec(text);
      if (!m) continue;
      var parts = r.kinds.map(function (k, j) { return k === '{t}' ? part(m[j + 1]) : m[j + 1]; });
      /* A part without a translation is a name such as Hören; without any English around it, this is no menu text. */
      if (!r.words && parts.some(function (p) { return !p; })) continue;
      parts = parts.map(function (p, j) { return p || m[j + 1].replace(/ and /g, ' ও '); });
      return r.bn.replace(/\{(\d)\}/g, function (all, n) { return parts[n - 1]; });
    }
    return '';
  }

  /* The Bangla for an English text, or '' if there is none. */
  function bangla(text) {
    if (!/[A-Za-z]/.test(text)) return '';
    if (texts.hasOwnProperty(text)) return texts[text];
    var pieces, found;
    if (text.indexOf(' · ') !== -1) {
      pieces = text.split(' · ');
      found = pieces.map(bangla);
      return found.some(Boolean) ? found.map(function (b, i) { return b || pieces[i]; }).join(' · ') : '';
    }
    found = byRule(text);
    if (found) return found;
    /* Several sentences: only when all of them are known. */
    pieces = text.replace(/([.!?]) (?=[A-Z“"0-9])/g, '$1\n').split('\n');
    var by = ' ';
    if (pieces.length < 2) { by = ', '; pieces = text.split(by); }   /* or a list: "too slow, 3 unanswered" */
    if (pieces.length < 2) return '';
    found = pieces.map(bangla);
    return found.every(Boolean) ? found.join(by) : '';
  }

  function wants(lang) { return GG.Help.langs().indexOf(lang) !== -1; }

  /* For confirm(): the text in the help languages. */
  function say(text) {
    if (!wants('bn')) return text;
    var bn = text.split('\n\n').map(function (p) { return bangla(p) || p; }).join('\n\n');
    return bn === text ? text : wants('en') ? text + '\n\n' + bn : bn;
  }

  /* ---------- the page ---------------------------------------------------- */
  /* German to learn or to answer, the learner's own text, and notes that bring their own Bangla. */
  var SKIP = '[lang="de"]:not(html),.meaning,.word-item-de,.term,.example,textarea,script,style,svg,[data-raw]';
  var NAMED = ['placeholder', 'title', 'aria-label'];
  var shown = new WeakMap();   /* text node -> { en, now }: what stood there before */

  function english(node) {
    var was = shown.get(node);
    return was && was.now === node.nodeValue ? was.en : node.nodeValue;
  }
  function translated(raw) {
    var bn = bangla(raw.replace(/\s+/g, ' ').trim());
    return bn && bn !== raw.trim() ? /^\s*/.exec(raw)[0] + bn + /\s*$/.exec(raw)[0] : '';
  }

  /* One element: its own texts. */
  function show(node) {
    if (node.closest(SKIP)) return;
    var nodes = Array.prototype.filter.call(node.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); });
    var bn = wants('bn'), both = bn && wants('en'), option = node.tagName === 'OPTION', any = false, line = '';
    nodes.forEach(function (c) {
      var en = english(c), to = bn ? translated(en) : '';
      if (to) any = true;
      line += to || en;
      var now = !to ? en : !both ? to : option ? en + ' · ' + to : en;
      if (now !== c.nodeValue) c.nodeValue = now;
      if (now === en) shown.delete(c); else shown.set(c, { en: en, now: now });
    });
    /* Both: the Bangla is a line of its own, drawn by CSS. */
    set(node, 'data-bn', any && both && !option ? line.replace(/\s+/g, ' ').replace(/^ ?· /, '').trim() : null);
    if (any && !both && !node.children.length) { if (node.lang !== 'bn') { node.dataset.was = node.lang; node.lang = 'bn'; } }
    else if (node.dataset.was !== undefined) {
      if (node.dataset.was) node.lang = node.dataset.was; else node.removeAttribute('lang');
      delete node.dataset.was;
    }
  }
  function set(node, name, value) {
    if (value === null) { if (node.hasAttribute(name)) node.removeAttribute(name); }
    else if (node.getAttribute(name) !== value) node.setAttribute(name, value);
  }

  /* The names of buttons and fields. */
  function label(node, name) {
    var value = node.getAttribute(name), key = 'data-en-' + name, was = node.getAttribute(key + '-now');
    if (value === null || (node.lang === 'de' && name === 'aria-label')) return;
    var en = was === value ? node.getAttribute(key) : value;
    var to = wants('bn') ? translated(en) : '';
    var now = !to ? en : !wants('en') ? to : name === 'aria-label' ? en : en + ' · ' + to;
    set(node, name, now);
    set(node, key, now === en ? null : en);
    set(node, key + '-now', now === en ? null : now);
  }

  function all(root) {
    if (root.nodeType !== 1) return;
    [root].concat(Array.prototype.slice.call(root.querySelectorAll('*'))).forEach(function (n) {
      show(n);
      NAMED.forEach(function (name) { if (n.hasAttribute(name)) label(n, name); });
    });
  }
  /* The help language has changed, or the texts have arrived. */
  function refresh() { if (typeof document !== 'undefined' && document.body) all(document.body); }

  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () {
    refresh();
    new MutationObserver(function (list) {
      if (!wants('bn')) return;
      list.forEach(function (m) {
        if (m.type === 'attributes') label(m.target, m.attributeName);
        else if (m.type === 'characterData') { if (m.target.parentElement) show(m.target.parentElement); }
        else {
          show(m.target);
          Array.prototype.forEach.call(m.addedNodes, all);
        }
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: NAMED });
  });

  GG.Menus = { add: add, teach: teach, bangla: bangla, say: say, refresh: refresh };
})(window.GG);
