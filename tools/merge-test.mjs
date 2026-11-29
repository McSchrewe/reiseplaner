// Prüft das Zusammenführen beim Abgleich: läuft in GitHub Actions vor jedem Build (npm test).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const core = html.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const CORE = new Function(core + '\nreturn CORE;')();
const clone = (o) => JSON.parse(JSON.stringify(o));
const values = (recs) => Object.fromEntries(Object.entries(recs).map(([k, r]) => { const { fu, u, by, ...v } = r; return [k, v]; }));

// Zwei Handys simulieren
function phone(by) {
  let clock = 1000;
  const recs = {};
  return {
    recs, by,
    tick(t) { clock = t; },
    put(rec) { const r = CORE.stamp(recs[rec.id], rec, clock, by); recs[r.id] = r; return r; },
    patch(id, obj) { return this.put({ ...recs[id], ...obj }); },
  };
}
function sync(a, b) {
  const sa = clone(Object.values(a.recs)), sb = clone(Object.values(b.recs));
  const ra = CORE.mergeInto(a.recs, sb), rb = CORE.mergeInto(b.recs, sa);
  return [ra, rb];
}
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('beide legen Neues an: alles kommt zusammen', () => {
  const a = phone('A'), b = phone('B');
  a.put({ id: 'x1', t: 'exp', amount: 50000, cur: 'IDR' });
  b.put({ id: 'x2', t: 'exp', amount: 12, cur: 'EUR' });
  const [ra, rb] = sync(a, b);
  assert.equal(ra.added, 1); assert.equal(rb.added, 1);
  assert.deepEqual(values(a.recs), values(b.recs));
});

test('verschiedene Felder desselben Eintrags: beide Änderungen bleiben', () => {
  const a = phone('A'), b = phone('B');
  a.put({ id: 'h', t: 'book', title: 'Hotel', status: 'booked' });
  sync(a, b);
  a.tick(2000); a.patch('h', { code: 'ABC123' });
  b.tick(3000); b.patch('h', { status: 'paid' });
  sync(a, b);
  assert.equal(a.recs.h.code, 'ABC123'); assert.equal(a.recs.h.status, 'paid');
  assert.deepEqual(values(a.recs), values(b.recs));
});

test('dasselbe Feld: die neuere Änderung gewinnt', () => {
  const a = phone('A'), b = phone('B');
  a.put({ id: 'i', t: 'item', text: 'Pass', done: 0 });
  sync(a, b);
  a.tick(5000); a.patch('i', { done: 1 });
  b.tick(4000); b.patch('i', { done: 0, text: 'Reisepass' });
  sync(a, b);
  assert.equal(b.recs.i.done, 1); assert.equal(b.recs.i.text, 'Reisepass');
  assert.deepEqual(values(a.recs), values(b.recs));
});

test('Löschen kommt auf dem anderen Handy an und bleibt gelöscht', () => {
  const a = phone('A'), b = phone('B');
  a.put({ id: 'd', t: 'idea', name: 'Tempel' });
  sync(a, b);
  b.tick(3000); b.patch('d', { del: 1 });
  a.tick(2000); a.patch('d', { name: 'Tempel Besakih' });
  const [ra] = sync(a, b);
  assert.equal(ra.removed, 1);
  assert.equal(a.recs.d.del, 1); assert.equal(b.recs.d.del, 1);
  sync(a, b);
  assert.equal(a.recs.d.del, 1);
});

test('Reisedaten werden nicht von leeren Feldern des anderen Handys überschrieben', () => {
  const a = phone('A'), b = phone('B');
  a.tick(1000); a.put({ id: 'trip', t: 'trip', start: '2027-09-04', end: '2027-09-25' });
  b.tick(9000); b.put({ id: 'trip', t: 'trip', p1: 'Susi' }); // später, aber nur der Name
  sync(a, b);
  for (const p of [a, b]) { assert.equal(p.recs.trip.start, '2027-09-04'); assert.equal(p.recs.trip.p1, 'Susi'); }
});

test('gleicher Zeitstempel: beide Handys kommen zum selben Ergebnis', () => {
  const a = phone('A'), b = phone('B');
  a.put({ id: 'z', t: 'note', title: 'Strand' });
  sync(a, b);
  a.tick(7000); a.patch('z', { title: 'Strand A' });
  b.tick(7000); b.patch('z', { title: 'Strand B' });
  sync(a, b);
  assert.deepEqual(values(a.recs), values(b.recs));
});

test('dreimal abgleichen ändert nichts mehr', () => {
  const a = phone('A'), b = phone('B');
  for (let i = 0; i < 30; i++) { (i % 2 ? a : b).tick(1000 + i * 10); (i % 2 ? a : b).put({ id: 'r' + (i % 7), t: 'item', text: 'v' + i, done: i % 3 }); }
  sync(a, b);
  const [ra, rb] = sync(a, b);
  assert.equal(ra.added + ra.changed + ra.removed + rb.added + rb.changed + rb.removed, 0);
  assert.deepEqual(clone(a.recs), clone(b.recs));
});

test('Feld leeren wird übertragen', () => {
  const a = phone('A'), b = phone('B');
  a.put({ id: 'k', t: 'book', title: 'Fähre', code: 'X1' });
  sync(a, b);
  a.tick(2000); const { code, ...rest } = a.recs.k; a.put(rest);
  sync(a, b);
  assert.equal(b.recs.k.code, undefined);
});

console.log(`${n} Tests bestanden`);
