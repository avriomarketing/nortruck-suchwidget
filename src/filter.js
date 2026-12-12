/* filter.js — reine Filterlogik, ohne DOM.
 *
 * Wird erst aktiv, wenn Daten vorliegen. Ohne Daten liefert options() die
 * Fallback-Werte aus config.js und count() null.
 */
NTS.filter = (function () {
  var C = NTS.config;

  function catItems(data, catKey) {
    return data ? data.items.filter(function (it) { return it.kategorie === catKey; }) : [];
  }

  // Prüft ein Gerät gegen den Zustand. skip = Filtername, der ignoriert wird
  // (für die Zähler in der eigenen Auswahlliste).
  function matches(it, st, cat, skip) {
    if (cat.antrieb && skip !== 'antrieb' && st.antrieb > 0 && it[C.ANTRIEB.field] !== C.ANTRIEB.options[st.antrieb]) return false;
    for (var i = 0; i < cat.selects.length; i++) {
      var key = cat.selects[i];
      if (key === skip) continue;
      var sel = st.sel[key], v = it[C.SELECTS[key].field];
      if (C.SELECTS[key].multi ? sel.length && sel.indexOf(v) < 0 : sel && v !== sel) return false;
    }
    for (var j = 0; j < cat.ranges.length; j++) {
      var rk = cat.ranges[j], r = st.ranges[rk];
      if (!r || !r.active) continue;
      var n = Number(it[C.RANGES[rk].field]);
      if (isNaN(n) || n < r.lo || n > r.hi) return false;
    }
    return true;
  }

  function q(it, text) {
    if (!text) return true;
    var hay = Object.keys(it).map(function (k) { return it[k]; }).join(' ').toLowerCase();
    return text.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }

  // Trefferzahl oder null ohne Daten.
  function count(data, st) {
    if (!data) return null;
    var cat = C.CATEGORIES[st.cat];
    return catItems(data, cat.key).filter(function (it) { return matches(it, st, cat) && q(it, st.q); }).length;
  }

  // Auswahlwerte eines Filters: [{ value, count|null }].
  function options(data, st, key) {
    var cat = C.CATEGORIES[st.cat], fb = C.FALLBACK[key];
    var fallback = (Array.isArray(fb) ? fb : fb[cat.key]) || [];
    if (!data) return fallback.map(function (v) { return { value: v, count: null }; });

    var field = C.SELECTS[key].field, counts = {}, all = catItems(data, cat.key);
    all.forEach(function (it) { var v = it[field]; if (v != null && v !== '') counts[v] = 0; });
    all.forEach(function (it) { if (matches(it, st, cat, key) && it[field] in counts) counts[it[field]]++; });

    // Reihenfolge: gepflegte Reihenfolge aus dem CMS zuerst, Rest nach Trefferzahl, dann A–Z.
    var fixed = (data.order && data.order[key]) || [];
    return Object.keys(counts).sort(function (a, b) {
      var ia = fixed.indexOf(a), ib = fixed.indexOf(b);
      if (ia >= 0 || ib >= 0) return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib);
      return counts[b] - counts[a] || a.localeCompare(b, 'de');
    }).map(function (v) { return { value: v, count: counts[v] }; });
  }

  // Grenzen eines Schiebereglers: aus dem Bestand (auf step gerundet) oder Fallback.
  function bounds(data, st, key) {
    var R = C.RANGES[key], cat = C.CATEGORIES[st.cat];
    var vals = catItems(data, cat.key).map(function (it) { return Number(it[R.field]); })
      .filter(function (n) { return !isNaN(n) && n > 0; });
    if (!vals.length) return { min: R.min, max: R.max, step: R.step };
    var lo = Math.floor(Math.min.apply(null, vals) / R.step) * R.step;
    var hi = Math.ceil(Math.max.apply(null, vals) / R.step) * R.step;
    return { min: lo, max: hi > lo ? hi : lo + R.step, step: R.step };
  }

  return { count: count, options: options, bounds: bounds, matches: matches };
})();
