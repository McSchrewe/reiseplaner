// Baut den Web-Teil der App nach www/: die App-Seite aus src/, dazu Capacitor und die Plugins
// als fertige Skripte (kein Bundler nötig). Die App lädt nichts aus dem Internet.
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';

const out = 'www';
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/vendor`, { recursive: true });

const vendor = {
  'capacitor.js': 'node_modules/@capacitor/core/dist/capacitor.js',
  'synapse.js': 'node_modules/@capacitor/synapse/dist/synapse.js',
  'notifications.js': 'node_modules/@capacitor/local-notifications/dist/plugin.js',
  'share.js': 'node_modules/@capacitor/share/dist/plugin.js',
  'filesystem.js': 'node_modules/@capacitor/filesystem/dist/plugin.js',
  'app.js': 'node_modules/@capacitor/app/dist/plugin.js',
};
for (const [name, src] of Object.entries(vendor)) {
  let code = readFileSync(src, 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, '');
  // Das Filesystem-Plugin erwartet Synapse unter dem Namen "synapse".
  if (name === 'synapse.js') code += '\nwindow.synapse = window.outsystemsSynapse;\n';
  writeFileSync(`${out}/vendor/${name}`, code);
}

let html = readFileSync('src/index.html', 'utf8');
const marker = '<script>\n"use strict";';
if (html.split(marker).length !== 2) throw new Error('App-Skript nicht eindeutig gefunden');
const tags = Object.keys(vendor).map((n) => `<script src="vendor/${n}"></script>`).join('\n');
// Startdaten aus dem Excel-Planer
for (const f of ['seed.js', 'mapdata.js']) writeFileSync(`${out}/${f}`, readFileSync(`src/${f}`, 'utf8'));
const seedTag = '<script src="seed.js"></script>\n<script src="mapdata.js"></script>';
html = html.replace(marker, `${tags}\n${seedTag}\n${marker}`);
writeFileSync(`${out}/index.html`, html);
console.log('www/ gebaut');
