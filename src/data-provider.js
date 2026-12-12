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
