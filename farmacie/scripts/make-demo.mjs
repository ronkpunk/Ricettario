// Genera public/demo-data.json: farmacie FITTIZIE sparse su Roma, solo per provare l'interfaccia senza Firebase.
import { writeFileSync } from 'node:fs';
const spots = [
  ['Termini', 'Via Giolitti', 41.9010, 12.5018], ['Trastevere', 'Viale di Trastevere', 41.8826, 12.4707],
  ['Prati', 'Via Cola di Rienzo', 41.9068, 12.4624], ['Testaccio', 'Via Marmorata', 41.8800, 12.4770],
  ['San Giovanni', 'Via Appia Nuova', 41.8855, 12.5079], ['Nomentano', 'Via Nomentana', 41.9189, 12.5144],
  ['Eur', 'Viale Europa', 41.8352, 12.4690], ['Monteverde', 'Via Carini', 41.8864, 12.4573],
  ['Tiburtino', 'Via Tiburtina', 41.9100, 12.5320], ['Garbatella', 'Via Ostiense', 41.8590, 12.4800],
  ['Flaminio', 'Viale Tiziano', 41.9260, 12.4690], ['Tuscolano', 'Via Tuscolana', 41.8780, 12.5280],
  ['Balduina', 'Via Trionfale', 41.9330, 12.4400], ['Pigneto', 'Via del Pigneto', 41.8886, 12.5290],
  ['Ostia', 'Lungomare Toscanelli', 41.7300, 12.2840], ['Cinecittà', 'Via Tuscolana', 41.8510, 12.5700],
  ['Parioli', 'Viale Parioli', 41.9290, 12.4900], ['Portuense', 'Via Portuense', 41.8630, 12.4560],
  ['Casilina', 'Via Casilina', 41.8870, 12.5350], ['Salario', 'Via Salaria', 41.9330, 12.5100],
];
const hours = [['08:30-20:30'], ['08:30-13:00', '16:00-20:30'], ['20:30-08:30'], ['00:00-23:59']];
const out = spots.map(([zone, street, lat, lng], i) => ({
  pid: `demo-${i + 1}`, name: `Farmacia DEMO ${zone}`, address: `${street} ${10 + i * 7}`, city: 'Roma', zone,
  phone: `06 ${String(5550000 + i * 137).slice(0, 7)}`, hours: hours[i % 4], h24: i % 4 === 3, night: i % 4 === 2,
  note: i % 5 === 0 ? 'Dato di prova' : '', lat, lng,
}));
writeFileSync(new URL('../public/demo-data.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(out.length, 'farmacie demo');
