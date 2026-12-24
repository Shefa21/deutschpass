/* theme.js - light/dark and the seasonal accent. Loaded in <head> so the page
   never flashes the wrong colours. Both follow the system until you choose. */
(function () {
  'use strict';
  var THEME = 'gg.theme.v1', SEASON = 'gg.season.v1';
  var SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  var light = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) {
    try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {}
  }

  /* Northern-hemisphere meteorological seasons, as in Germany and Austria. */
  function seasonOf(date) {
    var m = date.getMonth();
    return m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  }

  function theme() { return get(THEME) || (light && light.matches ? 'light' : 'dark'); }
  function season() {
    var s = get(SEASON);
    return SEASONS.indexOf(s) !== -1 ? s : seasonOf(new Date());
  }

  function apply() {
    var root = document.documentElement;
    root.setAttribute('data-theme', theme());
    root.setAttribute('data-season', season());
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme() === 'light' ? '#f8f5ef' : '#10111a');
  }

  if (light && light.addEventListener) light.addEventListener('change', apply);
  apply();

  window.GGTheme = {
    SEASONS: SEASONS,
    seasonOf: seasonOf,
    theme: theme,
    season: season,
    chosenSeason: function () { return SEASONS.indexOf(get(SEASON)) !== -1 ? get(SEASON) : 'auto'; },
    toggle: function () { set(THEME, theme() === 'light' ? 'dark' : 'light'); apply(); },
    setSeason: function (s) { set(SEASON, s === 'auto' ? null : s); apply(); }
  };
})();
