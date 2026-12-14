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
