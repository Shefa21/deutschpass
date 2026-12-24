/* audio.js - reads a Hören transcript aloud with the browser's own voices.
   Two German voices are used when the system has them; otherwise the pitch
   tells the speakers apart. GG.Speech sorts the voices, best first. */
(function (GG) {
  'use strict';
  var synth = window.speechSynthesis || null;
  var run = 0, keep = [];   /* utterances are kept so Chrome does not drop them */

  function voices() { return GG.Speech.german(); }

  /* The voice from Settings speaks its own part; the best other voice answers. */
  function pickVoice(kind, list, chosen) {
    var named = list.filter(function (v) { return v.gender === kind; });
    if (chosen && chosen.gender === kind) return { voice: chosen.voice, pitch: 1 };
    if (named.length) return { voice: named[0].voice, pitch: 1 };
    var main = chosen || list[0], other = list.filter(function (v) { return v !== main && v.id !== main.id; })[0];
    /* No voice of that kind: a different voice if there is one, else another pitch. */
    if (kind === 'm') return { voice: other ? other.voice : main ? main.voice : null, pitch: other ? 0.85 : 0.75 };
    return { voice: main ? main.voice : null, pitch: other ? 1.1 : 1.2 };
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
    var mine = ++run, list = voices(), chosen = GG.Speech.chosen(), queue = [], started = false, finished = false;
    lines.forEach(function (l) {
      var v = pickVoice(l.voice, list, chosen);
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
      if (q.v.voice) { u.voice = q.v.voice; u.lang = q.v.voice.lang.replace('_', '-'); }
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
    pickVoice: pickVoice,
    play: play,
    stop: stop
  };
})(window.GG);
