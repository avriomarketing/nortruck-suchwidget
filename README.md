# NORTRUCK Suchwidget

Hero-Suchwidget der NORTRUCK-Startseite (Webflow-Site „NORTRUCK new“) mit Animation „Erweiterte Suche“.
Optik und Verhalten nach dem Prototyp im Artefakt „NORTRUCK · Design“, Filterregeln nach dem technischen Briefing.

**Stand v0.x = Mock:** komplette Optik, Animation und Responsive, aber noch ohne Bestandsdaten.
Ohne Daten zeigt das Widget keine Trefferzahlen, die Auswahllisten nutzen feste Fallback-Werte.
Der Datenweg ist vorbereitet (siehe „Daten anbinden“).

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/config.js` | Kategorien (Tabs), Felder je Kategorie, Schieberegler (Grenzen, Schritte, Format), Fallback-Werte, Ziel-URLs |
| `src/data-provider.js` | Datenquelle (Adapter): JSON im HTML, JSON per URL oder `NortruckSuche.setData()` |
| `src/filter.js` | Filterlogik ohne DOM: Trefferzahl, Zähler je Auswahlwert, Reglergrenzen aus dem Bestand |
| `src/template.js` | Markup des Widgets |
| `src/widget.js` | Zustand, Events, Animation „Erweiterte Suche“, Absprung |
| `src/main.js` | Autostart und öffentliche Schnittstelle `window.NortruckSuche` |
| `src/suchwidget.css` | Optik, Animation, Responsive (Breakpoints 1199 / 991 / 767 px) |
| `build.js` | bündelt alles nach `dist/` und schreibt die Version aus `package.json` hinein |
| `test/index.html` | Testseite (Nachbau des Webflow-Heros), Mock-Modus |
| `test/daten.html` | Testseite mit erfundenen Beispieldaten, nur zum Prüfen des Datenwegs |

Lokal testen: `python3 -m http.server 4610` im Repo, dann `http://localhost:4610/test/`.

## Einbindung in Webflow

Seiten-Custom-Code der Startseite (Home), Version immer fest angeben, nie `@latest`:

```html
<!-- Head -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/avriomarketing/nortruck-suchwidget@v0.1.1/dist/nortruck-suchwidget.css">

<!-- Before </body> -->
<script src="https://cdn.jsdelivr.net/gh/avriomarketing/nortruck-suchwidget@v0.1.1/dist/nortruck-suchwidget.js" defer></script>
```

Markup im Designer (nur Attribute, keine eigenen Klassen nötig):

| Element | Attribut | Zweck |
|---|---|---|
| Hero-Section | `data-nts-scope` | bekommt `data-nts-state="simple"` bzw. `"advanced"` |
| Wrapper um Tagline, H1, Text, Buttons | `data-nts-intro` | klappt beim Öffnen der erweiterten Suche zusammen. **Genau ein Kind-Element** (innerer Wrapper) |
| leerer Block `hm-search` | `data-nts-mount` | hier rendert das Widget |
| optional am Mount | `data-nts-scroll-offset="96"` | Abstand nach oben beim automatischen Scrollen auf Mobil (Navbar-Höhe) |
| optional am Mount | `data-nts-src="https://…/geraete.json"` | Datenquelle per URL |

Die Animation von Intro und Leiste steckt im Plugin-CSS (`[data-nts-scope]`, `[data-nts-intro]`, `[data-nts-mount]`).
Stellschrauben als CSS-Variablen, z. B. am Scope: `--nts-offset` (Abstand Intro → Leiste, Standard 108 px, Tablet 64, Mobil 40),
`--nts-intro-gap` (Gap des Hero-Flex-Containers, Standard 2rem), `--nts-bar-bg`, `--nts-adv-bg`, `--nts-bar-blur`, `--nts-adv-blur`.

### Events (am Scope, bubbeln)

| Event | `detail` | |
|---|---|---|
| `nts:toggle` | `{ open }` | erweiterte Suche auf/zu |
| `nts:submit` | `{ url, state }` | vor dem Absprung; `preventDefault()` hält ihn an |

### Absprung

- Produktsuche ausgefüllt → `/search?query=…` (Webflow-Suche)
- sonst Kategorieseite (`/gabelstapler`, `/arbeitsbuehnen`, `/anbaugeraete`, `/sonstige`) mit Parametern,
  z. B. `/gabelstapler?bauart=dieselstapler&hersteller=linde,still&antrieb=diesel&tragkraft=1500-3000`.
  Werte als Slug, mehrere mit Komma, Bereiche als `von-bis` in der Grundeinheit (kg, mm, h, m, Jahr).
  Parameternamen stehen in `config.js` → `TARGET.params` und müssen noch mit den Finsweet-Filtern der Kategorieseiten abgeglichen werden.

## Daten anbinden

Drei Wege, das Widget muss dafür nicht geändert werden:

1. JSON im Seiten-HTML: `<script type="application/json" data-nts-data>{ "items": [...] }</script>`
2. JSON-Datei per URL: `data-nts-src` am Mount
3. Per Skript: `NortruckSuche.setData({ items: [...], order: {...} })`

Format (Vorschlag, ein Eintrag je Gerät; verkaufte Geräte am besten schon im Export weglassen):

```json
{
  "items": [
    { "id": "24638", "kategorie": "gabelstapler", "bauart": "Dieselstapler", "hersteller": "Linde",
      "antrieb": "Diesel", "masttyp": "Triplex", "iso": null, "baujahr": 2019, "tragkraft": 2500,
      "hubhoehe": 4700, "betriebsstunden": 5120, "gabellaenge": 1200, "arbeitshoehe": null, "verkauft": false }
  ],
  "order": { "bauart": ["Dieselstapler", "Elektrostapler"], "hersteller": ["Linde", "Jungheinrich"] }
}
```

- `kategorie`: `gabelstapler` | `arbeitsbuehnen` | `anbaugeraete` | `sonstige`
- `antrieb`: `Elektro` | `Diesel` | `Treibgas`
- Einheiten: Tragkraft kg, Hub-/Gabellänge mm, Arbeitshöhe m, Betriebsstunden h
- `order` (optional): gepflegte Reihenfolge aus dem CMS-Sortierfeld; alles andere sortiert nach Trefferzahl, dann A–Z

Mit Daten zeigt das Widget Trefferzahl im Button und im Panel-Fuß, Zähler in den Auswahllisten,
graut Werte ohne Treffer aus und setzt die Reglergrenzen aus dem Bestand.

## Änderungen ausrollen

1. In `src/` ändern
2. Version in `package.json` hochzählen (Patch für Fixes, Minor für neue Funktionen)
3. `node build.js`
4. Lokal prüfen (`test/index.html`, `test/daten.html`)
5. `git commit -am "…"`, `git tag vX.Y.Z`, `git push && git push --tags`
6. In Webflow die Version in beiden URLs (Head + Body) auf `@vX.Y.Z` ändern, Staging publishen
7. Versionstabelle unten ergänzen

Getaggte Stände sind bei jsDelivr fest. Rollback = alte Version in Webflow eintragen.

## Versionen

| Version | Datum | Änderung |
|---|---|---|
| v0.1.0 | 12.12.2026 | Mock: Optik, Animation „Erweiterte Suche“, Responsive, Datenweg vorbereitet |
| v0.1.1 | 12.12.2026 | Intro blendet über das Kind-Element aus (verträgt Einblend-Animationen der Seite) |

## Offen

- Datenquelle und Speicherort des JSON (Make-Sync → JSON, Webflow-CMS-Liste, …)
- Parameternamen und Wert-Schreibweise mit Finsweet auf den Kategorieseiten abgleichen
- Volltextsuche: Absprung auf `/search` oder Treffer direkt im Widget
- Korblast (Arbeitsbühnen) ist im Hero-Design nicht vorgesehen, im Datenformat aber vorhanden
