/* weather.js - live local weather for the hero, from Open-Meteo (free, no key).
   Position is only asked for after a click, rounded to about 1 km, and cached
   weather is reused for 30 minutes. */
(function (GG) {
  'use strict';
  var CACHE = 'gg.weather.v1', CHOICE = 'gg.weather.choice.v1', MAX_AGE = 30 * 60000;
  var KINDS = ['clear', 'cloudy', 'rain', 'snow'];

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* WMO weather codes, as Open-Meteo reports them. */
  function kindOf(code) {
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
    return code <= 1 ? 'clear' : 'cloudy';
  }

  function cached() {
    var c = read(CACHE);
    return c && Date.now() - c.at < MAX_AGE ? c : null;
  }
  /* 'auto' (season only), 'live', or a preview: clear, cloudy, rain, snow. */
  function choice() {
    var c = read(CHOICE);
    return c === 'live' || KINDS.indexOf(c) !== -1 ? c : 'auto';
  }

  /* What the hero should show; kind null means "just the season". */
  function current() {
    var c = choice(), w = c === 'live' ? cached() : null;
    if (c === 'live') return { kind: w ? w.kind : null, temp: w ? w.temp : null };
    return { kind: c === 'auto' ? null : c, temp: null };
  }

  /* done(error) after fetching; error is null on success. */
  function refresh(done) {
    if (cached()) return done(null);
    if (!navigator.geolocation) return done('This browser cannot share a location.');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var url = 'https://api.open-meteo.com/v1/forecast?current=temperature_2m,weather_code' +
        '&latitude=' + pos.coords.latitude.toFixed(2) + '&longitude=' + pos.coords.longitude.toFixed(2);
      fetch(url).then(function (r) {
        if (!r.ok) throw new Error();
        return r.json();
      }).then(function (d) {
        write(CACHE, { at: Date.now(), kind: kindOf(d.current.weather_code), temp: Math.round(d.current.temperature_2m) });
        done(null);
      }).catch(function () { done('Weather is not reachable. Showing the season.'); });
    }, function () {
      done('No location access. Showing the season.');
    }, { timeout: 10000, maximumAge: MAX_AGE });
  }

  GG.Weather = {
    KINDS: KINDS, kindOf: kindOf, choice: choice, current: current, refresh: refresh,
    fresh: function () { return !!cached(); },
    choose: function (c) { write(CHOICE, c); }
  };
})(window.GG);
