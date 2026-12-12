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
