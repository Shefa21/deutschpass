/* recorder.js - one microphone recording per speaking part. Recordings stay in
   this tab's memory: never uploaded, gone after a reload. */
(function (GG) {
  'use strict';

  var clips = {};           // key -> object URL
  var active = null;        // { key, rec }
  var wanted = 0;           // bumped by stop(), so a late permission is dropped
  var listeners = {};

  function supported() {
    return !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  function stop() {
    wanted++;
    if (!active) return;
    var rec = active.rec;
    active = null;
    if (rec.state !== 'inactive') rec.stop();
  }

  /* done(true) once recording, done(false) if the microphone was refused. */
  function start(key, done) {
    stop();
    var ticket = wanted;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      function release() { stream.getTracks().forEach(function (t) { t.stop(); }); }
      if (ticket !== wanted) return release();
      var chunks = [], rec = new MediaRecorder(stream);
      rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        release();
        if (clips[key]) URL.revokeObjectURL(clips[key]);
        clips[key] = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        if (listeners[key]) listeners[key](clips[key]);
      };
      rec.start();
      active = { key: key, rec: rec };
      done(true);
    }).catch(function () { if (ticket === wanted) done(false); });
  }

  /* Calls fn now if there is a clip, and again when a new one is ready. */
  function watch(key, fn) {
    listeners[key] = fn;
    if (clips[key]) fn(clips[key]);
  }

  function reset() {
    stop();
    Object.keys(clips).forEach(function (k) { URL.revokeObjectURL(clips[k]); });
    clips = {};
    listeners = {};
  }

  GG.Recorder = {
    supported: supported, start: start, stop: stop, watch: watch, reset: reset,
    recording: function (key) { return !!active && active.key === key; }
  };
})(window.GG);
