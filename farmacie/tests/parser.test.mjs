import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse, pageDate, parseCoords } from '../scripts/sources/farmaciediturno.mjs';
import { normHours, isNight, pidOf } from '../scripts/lib.mjs';

// Fixture: 4 schede copiate dalla pagina reale di Roma (2 di turno "aperte", 1 con stato TURNO, 1 normale)
const html = readFileSync(new URL('./fixtures/comune-sample.html', import.meta.url), 'utf8');

test('data della pagina', () => assert.equal(pageDate(html), '2026-12-13'));

test('parse: solo le farmacie di turno, con tutti i campi', () => {
  const r = parse(html, { city: 'Roma', date: '2026-12-13' });
  assert.ok(r.length >= 2 && r.length <= 3, `trovate ${r.length}`);
  const dr = r.find((x) => x.idf === '9276');
  assert.equal(dr.name, 'Dr Max');
  assert.match(dr.address, /^Via dello Statuto, 33/);
  assert.equal(dr.cap, '00185');
  assert.equal(dr.phone, '064465788');
  assert.deepEqual(dr.apertura, ['08:00-21:00']);
  assert.equal(dr.h24, true);
  assert.ok(!r.some((x) => x.idf === '9240'), 'una farmacia senza turno va esclusa');
  const rep = r.find((x) => x.onCall);
  if (rep) assert.match(rep.note, /reperibilità/);
});
test('coordinate dalla scheda', () => {
  assert.deepEqual(parseCoords('x viewpoint=41.8949575268,12.5010435885" y'), { lat: 41.8949575268, lng: 12.5010435885 });
});
test('helpers', () => {
  assert.deepEqual(normHours('Turno*: 8:30-20:00'), ['08:30-20:00']);
  assert.equal(isNight(['20:30-08:30']), true);
  assert.equal(pidOf('Farmacia  Rossi', 'Via Nazionale, 12'), pidOf('farmacia rossi', 'via nazionale 12'));
});
