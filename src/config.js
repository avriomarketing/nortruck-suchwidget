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
