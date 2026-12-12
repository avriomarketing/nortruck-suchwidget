#!/usr/bin/env node
/* Build: bündelt src/*.js in eine Datei und kopiert das CSS nach dist/.
 * Aufruf: node build.js   (keine Abhängigkeiten)
 * Die Version kommt aus package.json und landet in Banner + NortruckSuche.version.
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const v = pkg.version;
const src = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8');

// Reihenfolge ist wichtig: jede Datei hängt sich an NTS an und nutzt die davor.
const ORDER = ['config.js', 'data-provider.js', 'filter.js', 'template.js', 'widget.js', 'main.js'];

const banner = `/*! NORTRUCK Suchwidget v${v} | AVRIO | github.com/avriomarketing/nortruck-suchwidget */\n`;

const js = banner +
  '(function () {\n"use strict";\nvar NTS = { version: ' + JSON.stringify(v) + ' };\n\n' +
  ORDER.map((f) => '/* ---- ' + f + ' ---- */\n' + src(f).trim() + '\n').join('\n') +
  '})();\n';

const css = banner + src('suchwidget.css');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'nortruck-suchwidget.js'), js);
fs.writeFileSync(path.join(root, 'dist', 'nortruck-suchwidget.css'), css);

console.log(`Gebaut: v${v}`);
console.log(`  dist/nortruck-suchwidget.js   ${(js.length / 1024).toFixed(1)} KB`);
console.log(`  dist/nortruck-suchwidget.css  ${(css.length / 1024).toFixed(1)} KB`);
