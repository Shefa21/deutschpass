/* umlaut.js - the ä ö ü ß keys above every field where German is typed, and
   Alt + A, O, U, S (with Shift for capitals) as a shortcut. */
(function (GG) {
  'use strict';
  var KEYS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
  var ALT = { KeyA: 'ä', KeyO: 'ö', KeyU: 'ü', KeyS: 'ß' };

  /* Puts text at the cursor and leaves the cursor after it. */
  function insert(field, text) {
    if (!field || field.disabled || field.readOnly) return;
    field.setRangeText(text, field.selectionStart, field.selectionEnd, 'end');
    if (document.activeElement !== field) field.focus();
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* The layout's own letter first; the physical key where Alt changed it. */
  function forKey(e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return null;
    var letter = /^[aous]$/i.test(e.key || '') ? 'Key' + e.key.toUpperCase() : e.code;
    var ch = ALT[letter];
    return ch ? (e.shiftKey && ch !== 'ß' ? ch.toUpperCase() : ch) : null;
  }

  /* One bar for one or more fields; it types into the one used last. */
  function bar(fields) {
    var last = fields[0], box = GG.el('div', 'umlauts');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Umlaute einfügen');
    fields.forEach(function (f) {
      f.addEventListener('focus', function () { last = f; });
      f.addEventListener('keydown', function (e) {
        var ch = forKey(e);
        if (!ch) return;
        e.preventDefault();
        insert(f, ch);
      });
    });
    KEYS.forEach(function (ch) {
      var b = GG.el('button', 'umlaut', ch);
      b.type = 'button';
      b.tabIndex = -1;           /* the keyboard has the shortcut */
      /* The field keeps the focus and its cursor, also on touch screens. */
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () { insert(last, ch); });
      box.appendChild(b);
    });
    box.appendChild(GG.el('span', 'umlaut-tip', 'Alt + A O U S = ä ö ü ß'));
    return box;
  }

  GG.Umlaut = { bar: bar, insert: insert, forKey: forKey };
})(window.GG);
