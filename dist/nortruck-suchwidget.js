/*! NORTRUCK Suchwidget v0.1.2 | AVRIO | github.com/avriomarketing/nortruck-suchwidget */
(function () {
"use strict";
var NTS = { version: "0.1.2" };

/* ---- config.js ---- */
/* config.js — feste Struktur des Suchwidgets.
 *
 * Hier steht, welche Kategorie welche Felder und Schieberegler zeigt, und die
 * Fallback-Werte aus dem Design. Sobald Daten kommen (siehe data-provider.js),
 * ersetzen die echten Werte aus dem Bestand die Fallbacks; die Struktur bleibt.
 */
NTS.config = (function () {
  var de = function (v, o) { return Number(v).toLocaleString('de-DE', o); };

  // Filter mit Auswahlliste. field = Schlüssel im Datensatz eines Geräts.
  var SELECTS = {
    bauart:     { label: 'Bauart',     field: 'bauart',    multi: false, all: 'Alle Bauarten' },
    hersteller: { label: 'Hersteller', field: 'hersteller', multi: true, all: 'Alle Hersteller' },
    masttyp:    { label: 'Masttyp',    field: 'masttyp',   multi: true,  all: 'Alle Masttypen' },
    iso:        { label: 'ISO-Klasse', field: 'iso',       multi: true,  all: 'Alle ISO-Klassen' }
  };

  // Antriebsart als Segment-Schalter (Einzelauswahl, "Alle" = kein Filter).
  var ANTRIEB = { label: 'Antriebsart', field: 'antrieb', options: ['Alle', 'Elektro', 'Diesel', 'Treibgas'] };

  // Schieberegler. min/max/step sind Fallbacks; mit Daten kommen min/max aus dem
  // Bestand (auf step gerundet), step bleibt fest.
  var RANGES = {
    baujahr:         { label: 'Baujahr',         field: 'baujahr',         min: 2014, max: new Date().getFullYear(), step: 1,   fmt: function (v) { return String(v); } },
    hubhoehe:        { label: 'Hubhöhe',         field: 'hubhoehe',        min: 2500, max: 8500,  step: 100, fmt: function (v) { return de(v) + ' mm'; } },
    // Briefing: Tragkraft in 0,1-t-Schritten. Gespeichert in kg, Schritt 100 kg.
    tragkraft:       { label: 'Tragkraft',       field: 'tragkraft',       min: 0,    max: 50000, step: 100, fmt: function (v) { return de(v / 1000, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' t'; } },
    betriebsstunden: { label: 'Betriebsstunden', field: 'betriebsstunden', min: 0,    max: 10000, step: 250, fmt: function (v) { return de(v) + ' h'; } },
    gabellaenge:     { label: 'Gabellänge',      field: 'gabellaenge',     min: 800,  max: 2400,  step: 100, fmt: function (v) { return de(v) + ' mm'; } },
    arbeitshoehe:    { label: 'Arbeitshöhe',     field: 'arbeitshoehe',    min: 0,    max: 30,    step: 0.5, fmt: function (v) { return de(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' m'; } }
  };

  // Kategorien = Tabs. selects/ranges in Anzeigereihenfolge.
  var CATEGORIES = [
    { key: 'gabelstapler',   label: 'Gabelstapler',  url: '/gabelstapler',   antrieb: true,  selects: ['bauart', 'hersteller', 'masttyp'], ranges: ['baujahr', 'hubhoehe', 'tragkraft', 'betriebsstunden', 'gabellaenge'] },
    { key: 'arbeitsbuehnen', label: 'Arbeitsbühnen', url: '/arbeitsbuehnen', antrieb: true,  selects: ['bauart', 'hersteller'],            ranges: ['baujahr', 'betriebsstunden', 'arbeitshoehe'] },
    { key: 'anbaugeraete',   label: 'Anbaugeräte',   url: '/anbaugeraete',   antrieb: false, selects: ['bauart', 'hersteller', 'iso'],     ranges: ['baujahr', 'tragkraft', 'gabellaenge'] },
    { key: 'sonstige',       label: 'Sonstige',      url: '/sonstige',       antrieb: true,  selects: ['bauart', 'hersteller', 'masttyp'], ranges: ['baujahr', 'hubhoehe', 'tragkraft', 'betriebsstunden', 'gabellaenge'] }
  ];

  // Fallback-Auswahlwerte aus dem Design (Briefing: dynamisch aus dem Bestand,
  // feste Werte als Fallback).
  var FALLBACK = {
    bauart: {
      gabelstapler: ['Dieselstapler', 'Doppelstockstapler', 'Elektro 3 Rad-Stapler', 'Elektro 4 Rad-Stapler', 'Elektro Plattformwagen', 'Elektro Seitenstapler', 'Fahrerstandstapler', 'Hochhubkommissionierer', 'Hochhubwagen', 'Niederhubkommissionierer', 'Niederhubwagen', 'Quersitzhubwagen', 'Scherenhubwagen', 'Schlepper', 'Schubmaststapler', 'Seitenstapler', 'Teleskopstapler starr', 'Treibgasstapler', 'Vierwege Seitenstapler'],
      arbeitsbuehnen: ['Gelenkteleskopbühne', 'Scherenarbeitsbühne'],
      anbaugeraete: ['Doppelpalettengabel', 'Gabeln', 'Gabelträger', 'Kehrmaschine', 'Klammergabel', 'Ladegeräte', 'Papierrollenklammer', 'Teleskopgabelzinken', 'Zellulose-/Ballenklammer', 'Zubehör'],
      sonstige: ['Kehrsaugmaschine', 'Radlader', 'Scheuersaugmaschine']
    },
    hersteller: ['Still', 'Linde', 'Jungheinrich', 'Clark', 'Toyota', 'Hyster', 'Yale', 'Doosan', 'Crown', 'Komatsu', 'Mitsubishi', 'Nissan', 'Caterpillar', 'Kalmar', 'Manitou', 'Hyundai', 'Baoli', 'Hangcha', 'Heli', 'EP Equipment', 'Bulmor', 'Combilift', 'Merlo', 'Genie'],
    masttyp: ['Standard', 'Mono', 'Duplex', 'Triplex', 'Quattro', 'Ohne'],
    iso: ['ISO 1', 'ISO 2', 'ISO 2B', 'ISO 3', 'ISO 3B', 'ISO 4']
  };

  // Ziel des Such-Buttons. Parameternamen sind ein Vorschlag und müssen mit den
  // Finsweet-Filtern der Kategorieseiten abgeglichen werden (offener Punkt).
  var TARGET = {
    searchUrl: '/search',      // Webflow-Suche, Parameter "query"
    searchParam: 'query',
    params: { bauart: 'bauart', hersteller: 'hersteller', masttyp: 'masttyp', iso: 'iso', antrieb: 'antrieb' }
  };

  return { SELECTS: SELECTS, ANTRIEB: ANTRIEB, RANGES: RANGES, CATEGORIES: CATEGORIES, FALLBACK: FALLBACK, TARGET: TARGET };
})();

/* ---- data-provider.js ---- */
/* data-provider.js — Datenquelle des Suchwidgets (Adapter).
 *
 * Stand v0.x: Es gibt noch keine Datenbasis. load() liefert dann null und das
 * Widget läuft im Mock-Modus (Fallback-Werte aus config.js, keine Trefferzahl).
 *
 * Vorbereitet sind zwei Wege, ohne dass sich das Widget ändern muss:
 *   1. JSON im Seiten-HTML:  <script type="application/json" data-nts-data>{…}</script>
 *   2. JSON-Datei per URL:   <div data-nts-mount data-nts-src="https://…/geraete.json">
 * Zusätzlich kann jedes Skript später NortruckSuche.setData({…}) aufrufen.
 *
 * Erwartetes Format (Vorschlag, siehe README „Datenformat"):
 *   { "items": [ { "id": "24638", "kategorie": "gabelstapler", "bauart": "Dieselstapler", … } ],
 *     "order": { "bauart": ["Dieselstapler", …], "hersteller": ["Linde", …] } }   // optional
 * Ein reines Array wird als items gelesen.
 */
NTS.data = (function () {
  function normalize(raw) {
    if (!raw) return null;
    if (Array.isArray(raw)) raw = { items: raw };
    if (!raw || !Array.isArray(raw.items)) return null;
    return {
      // Verkaufte Geräte sollen schon im Export fehlen; zur Sicherheit hier noch einmal raus.
      items: raw.items.filter(function (it) { return it && !it.verkauft; }),
      order: raw.order || {}
    };
  }

  function fromInline() {
    var el = document.querySelector('script[type="application/json"][data-nts-data]');
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) {
      console.warn('[NortruckSuche] JSON in data-nts-data ist ungültig.', e);
      return null;
    }
  }

  function fromUrl(url) {
    return fetch(url, { credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function (e) { console.warn('[NortruckSuche] Daten nicht geladen:', url, e); return null; });
  }

  // Liefert ein Promise mit { items, order } oder null (Mock-Modus).
  function load(mount) {
    var inline = fromInline();
    if (inline) return Promise.resolve(normalize(inline));
    var src = mount && mount.getAttribute('data-nts-src');
    if (src) return fromUrl(src).then(normalize);
    return Promise.resolve(null);
  }

  return { load: load, normalize: normalize };
})();

/* ---- filter.js ---- */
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

/* ---- template.js ---- */
/* template.js — Markup des Suchwidgets als HTML-Strings.
 * Aufbau und Texte 1:1 aus dem Hero-Prototyp (NORTRUCK · Design, „Startseite · Teil 1").
 */
NTS.template = (function () {
  var C = NTS.config;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  var IC = {
    sliders: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    arrow: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6" stroke="currentColor" stroke-width="1.5"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
  };

  function shell(id) {
    var tabs = C.CATEGORIES.map(function (c, i) {
      return '<button type="button" class="nts-tab" data-nts-cat="' + i + '" aria-pressed="false">' + esc(c.label) + '</button>';
    }).join('');
    return '' +
      '<div class="nts-head">' +
        '<div class="nts-tabs" role="group" aria-label="Gerätekategorie">' + tabs + '</div>' +
        '<button type="button" class="nts-adv-toggle" data-nts-adv aria-expanded="false" aria-controls="' + id + '-adv">' +
          IC.sliders + '<span data-nts-advlabel>Erweiterte Suche</span><span class="nts-chev">' + IC.chev + '</span>' +
        '</button>' +
      '</div>' +
      '<form class="nts-bar" role="search" aria-label="Gerätesuche" data-nts-form novalidate>' +
        '<label class="nts-f nts-f--q">' +
          '<span class="nts-lb">Produktsuche</span>' +
          '<span class="nts-vl">' + IC.search +
            '<input type="search" class="nts-q" name="query" placeholder="Modell, Bauart oder Artikel-Nr." autocomplete="off" enterkeyhint="search">' +
          '</span>' +
        '</label>' +
        '<div class="nts-fields" data-nts-fields></div>' +
        '<button type="submit" class="nts-go">' + IC.arrow + '<span data-nts-golabel>Treffer anzeigen</span></button>' +
      '</form>' +
      '<div class="nts-adv-wrap" id="' + id + '-adv" data-nts-panel aria-hidden="true" inert>' +
        '<div class="nts-adv-clip"><div class="nts-adv" role="region" aria-label="Erweiterte Suche">' +
          '<div class="nts-adv-hd">' +
            '<div class="nts-adv-titles">' +
              '<span class="nts-lb" data-nts-advcat>Erweiterte Suche</span>' +
              '<span class="nts-adv-title">Technische Daten eingrenzen</span>' +
            '</div>' +
            '<button type="button" class="nts-link nts-close" data-nts-close aria-label="Erweiterte Suche schließen"><span class="nts-close-tx">Schließen</span>' + IC.close + '</button>' +
          '</div>' +
          '<div class="nts-rg" data-nts-ranges></div>' +
          '<div class="nts-adv-ft">' +
            '<button type="button" class="nts-link nts-link--muted" data-nts-reset>Filter zurücksetzen</button>' +
            '<span class="nts-count" data-nts-count hidden></span>' +
          '</div>' +
        '</div></div>' +
      '</div>';
  }

  function selectField(id, key, opts, st, idx) {
    var S = C.SELECTS[key], ddId = id + '-dd-' + key;
    var type = S.multi ? 'checkbox' : 'radio', name = id + '-' + key;
    var list = (S.multi ? [] : [{ value: '', count: null, all: true }]).concat(opts);
    var items = list.map(function (o) {
      var label = o.all ? S.all : o.value;
      var on = S.multi ? st.sel[key].indexOf(o.value) >= 0 : (st.sel[key] || '') === o.value;
      var empty = o.count === 0 && !on;
      return '<label class="nts-opt' + (empty ? ' is-empty' : '') + '">' +
        '<input type="' + type + '" name="' + name + '" value="' + esc(o.value) + '"' + (on ? ' checked' : '') + (empty ? ' disabled' : '') + '>' +
        '<span class="nts-box' + (S.multi ? '' : ' nts-box--radio') + '" aria-hidden="true">' + (S.multi ? IC.check : '<i></i>') + '</span>' +
        '<span class="nts-opt-tx">' + esc(label) + '</span>' +
        (o.count != null ? '<span class="nts-opt-n">' + o.count + '</span>' : '') +
      '</label>';
    }).join('');
    return '<div class="nts-f nts-f--sel" data-nts-sel="' + key + '" data-i="' + idx + '">' +
      '<button type="button" class="nts-f-btn" aria-expanded="false" aria-controls="' + ddId + '">' +
        '<span class="nts-lb">' + esc(S.label) + '</span>' +
        '<span class="nts-vl"><span class="nts-sum" data-nts-sum>' + esc(summary(key, st)) + '</span><span class="nts-chev">' + IC.chev + '</span></span>' +
      '</button>' +
      '<div class="nts-dd" id="' + ddId + '" role="group" aria-label="' + esc(S.label) + '" hidden>' + items + '</div>' +
    '</div>';
  }

  function summary(key, st) {
    var S = C.SELECTS[key], v = st.sel[key];
    if (S.multi) return v.length ? v.join(', ') : S.all;
    return v || S.all;
  }

  function antriebField(st) {
    var A = C.ANTRIEB;
    var btns = A.options.map(function (o, i) {
      return '<button type="button" data-nts-an="' + i + '" aria-pressed="' + (st.antrieb === i) + '">' + esc(o) + '</button>';
    }).join('');
    return '<div class="nts-f nts-f--an"><span class="nts-lb" id="' + st.id + '-an">' + esc(A.label) + '</span>' +
      '<div class="nts-seg" role="group" aria-labelledby="' + st.id + '-an">' + btns + '</div></div>';
  }

  // Felder der Suchleiste für die aktive Kategorie.
  function fields(st, optsFor) {
    var cat = C.CATEGORIES[st.cat], out = '';
    cat.selects.forEach(function (key, i) {
      out += selectField(st.id, key, optsFor(key), st, i);
      // Antriebsart steht im Design direkt hinter der Bauart.
      if (i === 0 && cat.antrieb) out += antriebField(st);
    });
    return out;
  }

  function range(key, b, r) {
    var R = C.RANGES[key];
    var attrs = ' min="' + b.min + '" max="' + b.max + '" step="' + b.step + '"';
    return '<div class="nts-r" data-nts-range="' + key + '">' +
      '<div class="nts-r-hd"><span class="nts-lb">' + esc(R.label) + '</span><span class="nts-r-val" data-nts-rval>' + esc(R.fmt(r.lo) + ' – ' + R.fmt(r.hi)) + '</span></div>' +
      '<div class="nts-tr"><div class="nts-ln"><div class="nts-fl"></div></div>' +
        '<input type="range" class="nts-dual" data-nts-lo' + attrs + ' value="' + r.lo + '" aria-label="' + esc(R.label) + ' von" aria-valuetext="' + esc(R.fmt(r.lo)) + '">' +
        '<input type="range" class="nts-dual" data-nts-hi' + attrs + ' value="' + r.hi + '" aria-label="' + esc(R.label) + ' bis" aria-valuetext="' + esc(R.fmt(r.hi)) + '">' +
      '</div>' +
    '</div>';
  }

  function ranges(st, boundsFor) {
    return C.CATEGORIES[st.cat].ranges.map(function (key) { return range(key, boundsFor(key), st.ranges[key]); }).join('');
  }

  return { shell: shell, fields: fields, ranges: ranges, summary: summary, esc: esc };
})();

/* ---- widget.js ---- */
/* widget.js — Steuerung des Suchwidgets.
 *
 * Vertrag mit der Seite (Webflow):
 *   [data-nts-mount]   leeres Element, in das das Widget gerendert wird
 *   [data-nts-scope]   optional, umschließendes Element (z. B. der Hero). Bekommt
 *                      data-nts-state="simple" | "advanced"
 *   [data-nts-intro]   optional, Intro-Block im Scope; klappt per CSS (suchwidget.css)
 *                      zusammen, wenn die erweiterte Suche offen ist
 * Events am Scope (bubbeln):
 *   nts:toggle  detail { open }           erweiterte Suche auf/zu
 *   nts:submit  detail { url, state }     vor dem Absprung; preventDefault() hält ihn an
 */
NTS.widget = (function () {
  var C = NTS.config, T = NTS.template, F = NTS.filter;
  var uid = 0;
  var MOBILE = '(max-width: 767px)';
  var FLOAT = '(min-width: 992px)';
  var reduced = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var cssNum = function (el, name, fb) { var n = parseFloat(getComputedStyle(el).getPropertyValue(name)); return isNaN(n) ? fb : n; };
  var cssSec = function (el, name, fb) { var v = getComputedStyle(el).getPropertyValue(name).trim(), n = parseFloat(v); return isNaN(n) ? fb : (/ms$/.test(v) ? n / 1000 : n); };

  function slug(s) {
    return String(s).toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function Widget(mount, opts) {
    this.mount = mount;
    this.opts = opts || {};
    this.scope = mount.closest('[data-nts-scope]') || mount;
    this.data = null;
    this.st = {
      id: 'nts' + (++uid), cat: 0, adv: false, q: '', antrieb: 0, open: null,
      sel: { bauart: null, hersteller: [], masttyp: [], iso: [] }, ranges: {}
    };
    this.build();
  }

  var P = Widget.prototype;

  P.build = function () {
    var root = document.createElement('div');
    root.className = 'nts';
    root.innerHTML = T.shell(this.st.id);
    this.mount.innerHTML = '';
    this.mount.appendChild(root);
    this.mount.setAttribute('data-nts-ready', '');
    this.root = root;
    this.$ = function (sel) { return root.querySelector(sel); };
    this.scope.setAttribute('data-nts-state', 'simple');
    this.applyMode();
    this.bind();
    this.setCat(0);
  };

  // ---------- Daten ----------
  P.setData = function (data) {
    this.data = data;
    this.root.classList.toggle('has-data', !!data);
    this.resetRanges();
    this.renderFields();
    this.renderRanges();
    this.update();
    this.position(true);
  };

  P.boundsFor = function (key) { return F.bounds(this.data, this.st, key); };
  P.optsFor = function (key) { return F.options(this.data, this.st, key); };

  P.resetRanges = function () {
    var st = this.st, self = this;
    st.ranges = {};
    C.CATEGORIES[st.cat].ranges.forEach(function (k) {
      var b = self.boundsFor(k);
      st.ranges[k] = { lo: b.min, hi: b.max, min: b.min, max: b.max, active: false };
    });
  };

  // ---------- Rendern ----------
  P.setCat = function (i) {
    var st = this.st;
    st.cat = i;
    st.sel.bauart = null;
    st.open = null;
    this.resetRanges();
    [].forEach.call(this.root.querySelectorAll('[data-nts-cat]'), function (b) {
      var on = Number(b.getAttribute('data-nts-cat')) === i;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    this.$('[data-nts-advcat]').textContent = 'Erweiterte Suche · ' + C.CATEGORIES[i].label;
    this.renderFields();
    this.renderRanges();
    this.update();
    this.position(true);
  };

  P.renderFields = function () {
    var self = this;
    this.$('[data-nts-fields]').innerHTML = T.fields(this.st, function (k) { return self.optsFor(k); });
  };

  P.renderRanges = function () {
    var self = this;
    this.$('[data-nts-ranges]').innerHTML = T.ranges(this.st, function (k) { return self.boundsFor(k); });
    Object.keys(this.st.ranges).forEach(function (k) { self.paintRange(k); });
  };

  P.paintRange = function (key) {
    var el = this.root.querySelector('[data-nts-range="' + key + '"]');
    if (!el) return;
    var r = this.st.ranges[key], R = C.RANGES[key], span = (r.max - r.min) || 1;
    var lo = (r.lo - r.min) / span * 100, hi = (r.hi - r.min) / span * 100;
    var fl = el.querySelector('.nts-fl');
    fl.style.left = lo + '%';
    fl.style.width = (hi - lo) + '%';
    var inLo = el.querySelector('[data-nts-lo]'), inHi = el.querySelector('[data-nts-hi]');
    // Liegt der linke Griff ganz rechts, muss er oben liegen, sonst ist er nicht greifbar.
    inLo.style.zIndex = lo > 90 ? 3 : 2;
    inLo.setAttribute('aria-valuetext', R.fmt(r.lo));
    inHi.setAttribute('aria-valuetext', R.fmt(r.hi));
    el.querySelector('[data-nts-rval]').textContent = R.fmt(r.lo) + ' – ' + R.fmt(r.hi);
    el.classList.toggle('is-active', r.active);
  };

  // Zusammenfassungen, Trefferzahl und (mit Daten) Zähler in den Listen.
  P.update = function () {
    var st = this.st, self = this, n = F.count(this.data, st);
    var go = this.$('[data-nts-golabel]'), cnt = this.$('[data-nts-count]');
    if (n == null) {
      go.textContent = 'Treffer anzeigen';
      cnt.hidden = true;
    } else {
      go.textContent = n.toLocaleString('de-DE') + ' Treffer';
      cnt.hidden = false;
      cnt.innerHTML = '<strong>' + n.toLocaleString('de-DE') + ' ' + (n === 1 ? 'Gerät' : 'Geräte') + '</strong> ' + (n === 1 ? 'passt' : 'passen') + ' zu Ihrer Auswahl';
    }
    [].forEach.call(this.root.querySelectorAll('[data-nts-sel]'), function (f) {
      var key = f.getAttribute('data-nts-sel');
      f.querySelector('[data-nts-sum]').textContent = T.summary(key, st);
      if (!self.data) return;
      var counts = {};
      self.optsFor(key).forEach(function (o) { counts[o.value] = o.count; });
      [].forEach.call(f.querySelectorAll('.nts-opt'), function (lab) {
        var input = lab.querySelector('input'), v = input.value, nEl = lab.querySelector('.nts-opt-n');
        if (v === '' || !(v in counts)) return;
        var empty = counts[v] === 0 && !input.checked;
        lab.classList.toggle('is-empty', empty);
        input.disabled = empty;
        if (nEl) nEl.textContent = counts[v];
      });
    });
    [].forEach.call(this.root.querySelectorAll('[data-nts-an]'), function (b) {
      var on = Number(b.getAttribute('data-nts-an')) === st.antrieb;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };

  // ---------- Dropdowns ----------
  P.openDd = function (key) {
    var st = this.st;
    if (st.open === key) key = null;
    st.open = key;
    [].forEach.call(this.root.querySelectorAll('[data-nts-sel]'), function (f) {
      var on = f.getAttribute('data-nts-sel') === key;
      f.classList.toggle('is-open', on);
      f.querySelector('.nts-f-btn').setAttribute('aria-expanded', String(on));
      f.querySelector('.nts-dd').hidden = !on;
    });
  };

  // ---------- Erweiterte Suche ----------
  // Modus: float (Desktop, Widget fährt per translateY in die Mitte) oder flow (Tablet/Mobil,
  // Intro klappt im Fluss zusammen). --nts-adv-align: center | bottom | none.
  P.applyMode = function () {
    var align = getComputedStyle(this.root).getPropertyValue('--nts-adv-align').trim() || 'center';
    var float = align !== 'none' && (!window.matchMedia || window.matchMedia(FLOAT).matches);
    this.align = float ? (align === 'bottom' ? 'bottom' : 'center') : 'flow';
    this.scope.setAttribute('data-nts-mode', float ? 'float' : 'flow');
    this.root.classList.toggle('is-float', float);
  };

  // Verschiebung in px, damit das aufgeklappte Widget mittig steht (nicht über Navi + Abstand).
  // Gemessen wird ohne die aktuelle Verschiebung, also auch mitten in einer Animation korrekt.
  P.measureShift = function () {
    if (!this.st.adv || this.align === 'flow') return 0;
    var root = this.root, cur = 0;
    try { cur = new DOMMatrixReadOnly(getComputedStyle(root).transform).m42 || 0; } catch (e) {}
    var top = root.getBoundingClientRect().top - cur;
    var barBottom = this.$('[data-nts-form]').getBoundingClientRect().bottom - cur;
    var advH = this.$('.nts-adv').offsetHeight;
    var h = barBottom - top + advH;
    var min = cssNum(root, '--nts-top-offset', 138) + cssNum(root, '--nts-top-gap', 24);
    var target = this.align === 'bottom' ? top - advH : (window.innerHeight - h) / 2;
    return Math.round(Math.max(target, min) - top);
  };

  // Verschiebung setzen; animate=false für Resize und Moduswechsel.
  P.position = function (animate) {
    if (!this.root) return;
    var shift = this.measureShift() + 'px';
    if (animate) { this.root.style.setProperty('--nts-shift', shift); return; }
    this.scope.setAttribute('data-nts-instant', '');
    this.root.style.setProperty('--nts-shift', shift);
    void this.root.offsetWidth;
    this.scope.removeAttribute('data-nts-instant');
  };

  P.relayout = function () {
    var before = this.align;
    this.scope.setAttribute('data-nts-instant', '');
    this.applyMode();
    this.root.style.setProperty('--nts-shift', this.measureShift() + 'px');
    if (before !== this.align) this.root.classList.toggle('is-settled', this.st.adv);
    void this.root.offsetWidth;
    this.scope.removeAttribute('data-nts-instant');
  };

  P.toggleAdv = function (open) {
    var st = this.st, self = this, root = this.root;
    st.adv = typeof open === 'boolean' ? open : !st.adv;
    this.openDd(null);
    clearTimeout(this._settleT);
    clearTimeout(this._scrollT);
    root.classList.remove('is-settled');
    this.applyMode();

    var btn = this.$('[data-nts-adv]'), panel = this.$('[data-nts-panel]');
    root.classList.toggle('is-adv', st.adv);
    this.mount.classList.toggle('nts-is-adv', st.adv);
    btn.setAttribute('aria-expanded', String(st.adv));
    this.$('[data-nts-advlabel]').textContent = st.adv ? 'Weniger Optionen' : 'Erweiterte Suche';
    panel.setAttribute('aria-hidden', String(!st.adv));
    if (st.adv) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
    this.scope.setAttribute('data-nts-state', st.adv ? 'advanced' : 'simple');
    root.style.setProperty('--nts-shift', this.measureShift() + 'px');
    this.scope.dispatchEvent(new CustomEvent('nts:toggle', { detail: { open: st.adv }, bubbles: true }));

    if (!st.adv) return;
    // Nach dem Öffnen: Reiterwechsel zentrieren ohne Verzögerung.
    var wait = reduced() ? 0 : (cssSec(root, '--nts-out', .28) + cssSec(root, '--nts-dur', .65)) * 1000 + 50;
    this._settleT = setTimeout(function () { root.classList.add('is-settled'); }, wait);

    // Mobil: nach dem Aufklappen zum Widget scrollen, falls es nicht im Blick ist.
    if (this.align === 'flow' && window.matchMedia && window.matchMedia(MOBILE).matches) {
      this._scrollT = setTimeout(function () {
        var off = Number(self.mount.getAttribute('data-nts-scroll-offset')) || 96;
        var top = root.getBoundingClientRect().top;
        if (top < off || top > window.innerHeight * 0.45) {
          window.scrollTo({ top: window.pageYOffset + top - off, behavior: reduced() ? 'auto' : 'smooth' });
        }
      }, wait);
    }
  };

  P.reset = function () {
    var st = this.st;
    st.antrieb = 0; st.q = '';
    st.sel = { bauart: null, hersteller: [], masttyp: [], iso: [] };
    this.$('.nts-q').value = '';
    this.resetRanges();
    this.renderFields();
    this.renderRanges();
    this.update();
  };

  // ---------- Absprung ----------
  P.targetUrl = function () {
    var st = this.st, cat = C.CATEGORIES[st.cat], T2 = C.TARGET;
    if (st.q.trim()) return T2.searchUrl + '?' + T2.searchParam + '=' + encodeURIComponent(st.q.trim());
    var p = [];
    var add = function (k, v) { if (v) p.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); };
    cat.selects.forEach(function (key) {
      var v = st.sel[key];
      add(T2.params[key] || key, Array.isArray(v) ? v.map(slug).join(',') : v && slug(v));
    });
    if (cat.antrieb && st.antrieb > 0) add(T2.params.antrieb, slug(C.ANTRIEB.options[st.antrieb]));
    cat.ranges.forEach(function (k) { var r = st.ranges[k]; if (r && r.active) add(k, r.lo + '-' + r.hi); });
    return cat.url + (p.length ? '?' + p.join('&') : '');
  };

  P.submit = function () {
    var url = this.targetUrl();
    var ev = new CustomEvent('nts:submit', { detail: { url: url, state: JSON.parse(JSON.stringify(this.st)) }, bubbles: true, cancelable: true });
    if (this.scope.dispatchEvent(ev)) window.location.href = url;
  };

  // ---------- Events ----------
  P.bind = function () {
    var self = this, root = this.root, st = this.st;

    root.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t || !root.contains(t)) return;
      if (t.hasAttribute('data-nts-cat')) self.setCat(Number(t.getAttribute('data-nts-cat')));
      else if (t.hasAttribute('data-nts-adv') || t.hasAttribute('data-nts-close')) {
        self.toggleAdv();
        if (t.hasAttribute('data-nts-close')) self.$('[data-nts-adv]').focus({ preventScroll: true });
      }
      else if (t.classList.contains('nts-f-btn')) self.openDd(t.closest('[data-nts-sel]').getAttribute('data-nts-sel'));
      else if (t.hasAttribute('data-nts-an')) { st.antrieb = Number(t.getAttribute('data-nts-an')); self.update(); }
      else if (t.hasAttribute('data-nts-reset')) self.reset();
    });

    root.addEventListener('change', function (e) {
      var input = e.target, f = input.closest('[data-nts-sel]');
      if (!f) return;
      var key = f.getAttribute('data-nts-sel');
      if (C.SELECTS[key].multi) {
        st.sel[key] = [].filter.call(f.querySelectorAll('input:checked'), function () { return true; })
          .map(function (i) { return i.value; });
      } else {
        st.sel[key] = input.value || null;
        self.openDd(null);
        f.querySelector('.nts-f-btn').focus({ preventScroll: true });
      }
      self.update();
    });

    root.addEventListener('input', function (e) {
      var t = e.target;
      if (t.classList.contains('nts-q')) { st.q = t.value; self.update(); return; }
      if (!t.classList.contains('nts-dual')) return;
      var key = t.closest('[data-nts-range]').getAttribute('data-nts-range'), r = st.ranges[key], v = Number(t.value);
      if (t.hasAttribute('data-nts-lo')) { r.lo = Math.min(v, r.hi); t.value = r.lo; }
      else { r.hi = Math.max(v, r.lo); t.value = r.hi; }
      r.active = r.lo > r.min || r.hi < r.max;
      self.paintRange(key);
      self.update();
    });

    this.$('[data-nts-form]').addEventListener('submit', function (e) { e.preventDefault(); self.submit(); });

    document.addEventListener('click', function (e) {
      if (st.open && !e.target.closest('[data-nts-sel="' + st.open + '"]')) self.openDd(null);
    });
    var raf = 0, onResize = function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { self.relayout(); });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !st.open) return;
      var btn = root.querySelector('[data-nts-sel="' + st.open + '"] .nts-f-btn');
      self.openDd(null);
      if (btn) btn.focus();
    });
  };

  return { Widget: Widget, slug: slug };
})();

/* ---- main.js ---- */
/* main.js — Start und öffentliche Schnittstelle window.NortruckSuche. */
(function () {
  var instances = [];
  var external = null; // per setData() gesetzte Daten, gelten auch für später gestartete Widgets

  function init(root) {
    var scope = root || document;
    [].forEach.call(scope.querySelectorAll('[data-nts-mount]:not([data-nts-ready])'), function (el) {
      var w = new NTS.widget.Widget(el);
      instances.push(w);
      if (external) { w.setData(external); return; }
      NTS.data.load(el).then(function (data) { if (data && !external) w.setData(data); });
    });
    return instances;
  }

  window.NortruckSuche = {
    version: NTS.version,
    instances: instances,
    init: init,
    // Daten von außen setzen, z. B. aus einem eigenen Lader. null schaltet zurück in den Mock-Modus.
    setData: function (raw) {
      external = NTS.data.normalize(raw);
      instances.forEach(function (w) { w.setData(external); });
    }
  };

  // Sofort starten (Skript steht meist am Ende von body) und nach dem DOM-Aufbau nachziehen.
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
})();
})();
