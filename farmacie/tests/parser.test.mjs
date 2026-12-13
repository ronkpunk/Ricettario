import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../scripts/sources/farmaciediturno.mjs';
import { normHours, isNight, pidOf } from '../scripts/lib.mjs';

// Fixture SINTETICA (non è l'HTML reale del sito): verifica la logica del parser, non la compatibilità col sito.
const html = `<html><body><nav>Menu</nav><h1>Farmacie di turno a Roma</h1>
<div class="f"><h3>Farmacia Rossi</h3><p>Via Nazionale 12, Roma</p><p>Tel. 06 4814567</p><p>Orario: 08:30 - 20:30</p></div>
<div class="f"><h3>Farmacia Centrale S.r.l.</h3><p>Piazza Venezia 3</p><p>Telefono 06/6789012</p><p>Turno notturno 20.30 - 08.30</p></div>
<div class="f"><h3>Farmacia Aperta 24 ore</h3><p>Viale Europa 1</p><p>Aperta 24 ore su 24</p></div>
</body></html>`;

test('parser estrae schede, telefoni e orari', () => {
  const r = parse(html, { city: 'Roma', date: '2026-12-13' });
  assert.equal(r.length, 3);
  assert.equal(r[0].name, 'Farmacia Rossi');
  assert.equal(r[0].address, 'Via Nazionale 12');
  assert.match(r[0].phone, /06 ?4814567/);
  assert.deepEqual(r[0].hours, ['08:30-20:30']);
  assert.equal(r[1].night, true);
  assert.deepEqual(r[1].hours, ['20:30-08:30']);
  assert.equal(r[2].h24, true);
});
test('helpers', () => {
  assert.deepEqual(normHours('8.30 - 13:00 e 16:00/20:00'), ['08:30-13:00', '16:00-20:00']);
  assert.equal(isNight(['20:30-08:30']), true);
  assert.equal(pidOf('Farmacia  Rossi', 'Via Nazionale, 12'), pidOf('farmacia rossi', 'via nazionale 12'));
});
