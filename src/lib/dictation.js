/* dictation.js - German speech to text with the browser's own SpeechRecognition.
   Free and without a key; Chrome and Edge have it, Firefox does not. */
(function (GG) {
  'use strict';
  var active = null;

  function Rec() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
  function phone() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
  function join(a, b) { return (a + ' ' + b).replace(/\s+/g, ' ').trim(); }

  /* hear(text): everything said so far, again and again while speaking.
     ended(error): it stopped by itself; error is the browser's code, or ''. */
  function start(hear, ended) {
    stop();
    if (!Rec()) return false;
    var me = { rec: null, before: '', now: '', quick: 0 };

    function finish(error) {
      if (active !== me) return;
      active = null;
      if (ended) ended(error);
    }
    function listen() {
      var rec = me.rec = new (Rec())(), at = Date.now();
      rec.lang = 'de-DE';
      rec.interimResults = true;
      /* Android repeats earlier words in one long run, so it gets short ones. */
      rec.continuous = !/Android/i.test(navigator.userAgent);
      rec.onresult = function (e) {
        me.now = Array.prototype.map.call(e.results, function (r) { return r[0].transcript; }).join(' ');
        hear(join(me.before, me.now));
      };
      rec.onerror = function (e) { if (e.error !== 'no-speech' && e.error !== 'aborted') finish(e.error); };
      /* The browser stops after a pause; go on until stop() is called. */
      rec.onend = function () {
        me.before = join(me.before, me.now);
        me.now = '';
        if (active !== me) return;
        me.quick = Date.now() - at < 500 ? me.quick + 1 : 0;
        if (me.quick > 3) return finish('');
        listen();
      };
      try { rec.start(); } catch (e) { finish('failed'); }
    }
    active = me;
    listen();
    return active === me;
  }

  /* The last words may still arrive after this. */
  function stop() {
    var me = active;
    active = null;
    if (me) { try { me.rec.stop(); } catch (e) {} }
  }

  GG.Dictation = {
    supported: function () { return !!Rec(); },
    /* Phones cannot record and recognise at the same time: one would go silent. */
    withRecording: function () { return !!Rec() && !phone(); },
    start: start, stop: stop
  };
})(window.GG);
