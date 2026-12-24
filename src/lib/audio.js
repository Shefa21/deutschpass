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

  /* One voice per speaker. A second woman or man gets the next voice of that kind,
     or the same voice at another pitch. */
  function cast(lines, list, chosen) {
    var parts = [];
    return lines.map(function (l) {
      var known = parts.filter(function (p) { return p.kind === l.voice && p.name === l.speaker; })[0];
      if (known) return known.v;
      var n = parts.filter(function (p) { return p.kind === l.voice && p.name; }).length, v = pickVoice(l.voice, list, chosen);
      if (n && l.speaker) {
        var other = list.filter(function (x) { return x.gender === l.voice && x.voice !== v.voice; })[n - 1];
        v = other ? { voice: other.voice, pitch: 1 } : { voice: v.voice, pitch: v.pitch + (l.voice === 'm' ? -0.2 : 0.2) * n };
      }
      parts.push({ kind: l.voice, name: l.speaker, v: v });
      return v;
    });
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
    var voicesFor = cast(lines, list, chosen);
    lines.forEach(function (l, i) {
      var v = voicesFor[i];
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
    pickVoice: pickVoice, cast: cast,
    play: play,
    stop: stop
  };
})(window.GG);
