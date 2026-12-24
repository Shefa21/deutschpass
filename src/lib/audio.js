/* audio.js - reads a Hören transcript aloud with the browser's own voices.
   Two German voices are used when the system has them; otherwise the pitch
   tells the speakers apart. */
(function (GG) {
  'use strict';
  var synth = window.speechSynthesis || null;
  var run = 0, keep = [];   /* utterances are kept so Chrome does not drop them */

  function voices() {
    return synth ? synth.getVoices().filter(function (v) { return /^de/i.test(v.lang); }) : [];
  }

  var FEMALE = /katja|hedda|anna|petra|vicki|marlene|amala|seraphina|ingrid|leni|female|frau/i;
  var MALE = /conrad|stefan|markus|yannick|hans|killian|florian|jonas|male|mann/i;

  function pickVoice(kind, list) {
    var want = kind === 'm' ? MALE : FEMALE;
    var named = list.filter(function (v) { return want.test(v.name) && !(kind === 'm' && /female/i.test(v.name)); });
    if (named.length) return { voice: named[0], pitch: 1 };
    if (list.length > 1) return { voice: list[kind === 'm' ? 1 : 0], pitch: kind === 'm' ? 0.85 : 1.1 };
    return { voice: list[0] || null, pitch: kind === 'm' ? 0.75 : 1.2 };
  }

  /* Short sentences: some browsers cut off long utterances. */
  function sentences(text) { return text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]; }

  function stop() {
    run++;
    keep = [];
    if (synth) synth.cancel();
  }

  /* lines: [{voice: 'f'|'m', text}]. done(ok) fires once, unless stop() came first. */
  function play(lines, done) {
    if (!synth || !window.SpeechSynthesisUtterance) { done(false); return; }
    stop();
    var mine = ++run, list = voices(), queue = [], started = false, finished = false;
    lines.forEach(function (l) {
      var v = pickVoice(l.voice, list);
      sentences(l.text).forEach(function (s) { queue.push({ text: s.trim(), v: v }); });
    });
    function end(ok) {
      if (finished || mine !== run) return;
      finished = true;
      done(ok);
    }
    queue.forEach(function (q, i) {
      var u = new SpeechSynthesisUtterance(q.text);
      u.lang = 'de-DE';
      u.rate = 0.9;
      u.pitch = q.v.pitch;
      if (q.v.voice) u.voice = q.v.voice;
      u.onstart = function () { started = true; };
      u.onerror = function () { end(started); };
      /* An engine with no voice can "finish" without ever starting: not a play. */
      if (i === queue.length - 1) u.onend = function () { end(started); };
      keep.push(u);
      synth.speak(u);
    });
    /* No voice engine at all: nothing ever starts. Give the play back. */
    setTimeout(function () { if (!started && mine === run && !synth.speaking) { stop(); done(false); } }, 4000);
  }

  GG.Audio = {
    supported: function () { return !!synth; },
    hasGerman: function () { return voices().length > 0; },
    play: play,
    stop: stop
  };
})(window.GG);
