/* weather.js - the hero's live weather, from Open-Meteo (free, no key). It never
   asks for anything: the position is read only if location access is already
   granted, rounded to about 1 km, and the result is reused for 30 minutes. */
(function (GG) {
  'use strict';
  var CACHE = 'gg.weather.v1', MAX_AGE = 30 * 60000;

  function read() { try { return JSON.parse(localStorage.getItem(CACHE)); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(CACHE, JSON.stringify(v)); } catch (e) {} }
  try { localStorage.removeItem('gg.weather.choice.v1'); } catch (e) {}

  /* WMO weather codes, as Open-Meteo reports them. */
  function kindOf(code) {
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
    return code <= 1 ? 'clear' : 'cloudy';
  }

  /* 'clear' | 'cloudy' | 'rain' | 'snow', or null when only the season is known. */
  function current() {
    var c = read();
    return c && Date.now() - c.at < MAX_AGE ? c.kind : null;
  }

  /* Fetches quietly if allowed to; done() is called only when there is new weather.
     Every failure is silent: the season stays. */
  function refresh(done) {
    if (current() || !navigator.permissions || !navigator.geolocation) return;
    navigator.permissions.query({ name: 'geolocation' }).then(function (status) {
      if (status.state !== 'granted') return;
      navigator.geolocation.getCurrentPosition(function (pos) {
        fetch('https://api.open-meteo.com/v1/forecast?current=weather_code' +
          '&latitude=' + pos.coords.latitude.toFixed(2) + '&longitude=' + pos.coords.longitude.toFixed(2))
          .then(function (r) {
            if (!r.ok) throw new Error();
            return r.json();
          }).then(function (d) {
            write({ at: Date.now(), kind: kindOf(d.current.weather_code) });
            done();
          }).catch(function () {});
      }, function () {}, { timeout: 10000, maximumAge: MAX_AGE });
    }).catch(function () {});
  }

  GG.Weather = { kindOf: kindOf, current: current, refresh: refresh };
})(window.GG);
