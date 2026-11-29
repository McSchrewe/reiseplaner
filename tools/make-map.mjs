// Erzeugt src/mapdata.js: Küstenlinien (Natural Earth, gemeinfrei) als SVG-Pfade für drei Kartenausschnitte.
// Aufruf: npm i --no-save world-atlas@2 topojson-client@3 && node tools/make-map.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { feature } = require('topojson-client');
const atlas = (n) => JSON.parse(readFileSync(require.resolve('world-atlas/' + n), 'utf8'));

// Ausschnitte: Längen- und Breitengrade, Breite des Koordinatensystems in Einheiten
export const VIEWS = {
  welt: { lon: [-15, 135], lat: [-16, 62], w: 1000, src: 'land-110m.json', min: 1.6 },
  route: { lon: [114.15, 120.45], lat: [-9.9, -7.55], w: 1000, src: 'land-10m.json', min: 0.9 },
  bali: { lon: [114.38, 116.32], lat: [-9.0, -8.03], w: 1000, src: 'land-10m.json', min: 0.8 },
};
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
function projector(v) {
  const x0 = (v.lon[0] * Math.PI) / 180, x1 = (v.lon[1] * Math.PI) / 180;
  const yTop = merc(v.lat[1]), yBot = merc(v.lat[0]);
  const s = v.w / (x1 - x0);
  const h = (yTop - yBot) * s;
  return { h, p: (lon, lat) => [((lon * Math.PI) / 180 - x0) * s, (yTop - merc(lat)) * s] };
}
// Polygon an einem Rechteck abschneiden (Sutherland-Hodgman)
function clip(ring, x0, y0, x1, y1) {
  const edges = [
    (p) => p[0] >= x0, (p) => p[0] <= x1, (p) => p[1] >= y0, (p) => p[1] <= y1,
  ];
  const cut = [
    (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])],
    (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])],
    (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0],
    (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1],
  ];
  let out = ring;
  for (let e = 0; e < 4; e++) {
    const inp = out; out = [];
    if (!inp.length) break;
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      const ia = edges[e](a), ib = edges[e](b);
      if (ib) { if (!ia) out.push(cut[e](a, b)); out.push(b); } else if (ia) out.push(cut[e](a, b));
    }
  }
  return out;
}
function build(name) {
  const v = VIEWS[name];
  const { h, p } = projector(v);
  const topo = atlas(v.src);
  const land = feature(topo, topo.objects.land);
  const m = 20; // Rand, damit abgeschnittene Kanten nicht sichtbar sind
  const parts = [];
  let pts = 0, islands = 0;
  const polys = land.geometry ? (land.geometry.type === 'Polygon' ? [land.geometry.coordinates] : land.geometry.coordinates) : land.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
  for (const poly of polys) {
    for (const ring of poly) {
      let r = ring.map(([lon, lat]) => p(lon, lat));
      // Grob vorfiltern
      const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]);
      if (Math.max(...xs) < -m || Math.min(...xs) > v.w + m || Math.max(...ys) < -m || Math.min(...ys) > h + m) continue;
      r = clip(r, -m, -m, v.w + m, h + m);
      if (r.length < 3) continue;
      // Punkte ausdünnen
      const keep = [r[0]];
      for (const q of r.slice(1)) { const l = keep[keep.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= v.min) keep.push(q); }
      if (keep.length < 3) { // winzige Insel: als kleines Dreieck behalten, damit sie sichtbar bleibt
        const c = r.reduce((a, q) => [a[0] + q[0] / r.length, a[1] + q[1] / r.length], [0, 0]);
        keep.length = 0; keep.push([c[0] - 1.5, c[1] + 1], [c[0] + 1.5, c[1] + 1], [c[0], c[1] - 1.5]);
      }
      islands++;
      pts += keep.length;
      parts.push('M' + keep.map((q) => q[0].toFixed(1).replace(/\.0$/, '') + ',' + q[1].toFixed(1).replace(/\.0$/, '')).join('L') + 'Z');
    }
  }
  console.log(name, 'Flächen', islands, 'Punkte', pts, 'Zeichen', parts.join('').length);
  return { lon: v.lon, lat: v.lat, w: v.w, h: Math.round(h * 10) / 10, d: parts.join('') };
}
const out = { welt: build('welt'), route: build('route'), bali: build('bali') };
writeFileSync(new URL('../src/mapdata.js', import.meta.url), '// Erzeugt von tools/make-map.mjs aus Natural Earth (gemeinfrei, naturalearthdata.com) über world-atlas.\nwindow.RP_MAP = ' + JSON.stringify(out) + ';\n');
