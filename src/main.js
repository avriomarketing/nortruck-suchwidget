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
