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
  P.toggleAdv = function (open) {
    var st = this.st, self = this;
    st.adv = typeof open === 'boolean' ? open : !st.adv;
    this.openDd(null);
    var btn = this.$('[data-nts-adv]'), panel = this.$('[data-nts-panel]');
    this.root.classList.toggle('is-adv', st.adv);
    this.mount.classList.toggle('nts-is-adv', st.adv);
    btn.setAttribute('aria-expanded', String(st.adv));
    this.$('[data-nts-advlabel]').textContent = st.adv ? 'Weniger Optionen' : 'Erweiterte Suche';
    panel.setAttribute('aria-hidden', String(!st.adv));
    if (st.adv) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
    this.scope.setAttribute('data-nts-state', st.adv ? 'advanced' : 'simple');
    this.scope.dispatchEvent(new CustomEvent('nts:toggle', { detail: { open: st.adv }, bubbles: true }));

    // Mobil: nach dem Aufklappen zum Widget scrollen, falls es nicht im Blick ist.
    clearTimeout(this._scrollT);
    if (st.adv && window.matchMedia && window.matchMedia(MOBILE).matches) {
      this._scrollT = setTimeout(function () {
        var off = Number(self.mount.getAttribute('data-nts-scroll-offset')) || 96;
        var top = self.root.getBoundingClientRect().top;
        if (top < off || top > window.innerHeight * 0.45) {
          window.scrollTo({ top: window.pageYOffset + top - off, behavior: 'smooth' });
        }
      }, 700);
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
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !st.open) return;
      var btn = root.querySelector('[data-nts-sel="' + st.open + '"] .nts-f-btn');
      self.openDd(null);
      if (btn) btn.focus();
    });
  };

  return { Widget: Widget, slug: slug };
})();
