// Adapter "file": legge data/turni.json (o --file=percorso) con un elenco di turni.
// Formato: [{ "date":"2026-12-13", "name":"Farmacia X", "address":"Via Y 1", "phone":"06…", "hours":["08:30-20:30"], "note":"" }, …]
// Utile per inserire turni a mano, per CSV convertiti, o come piano B quando il sito sorgente cambia.
import { readFileSync } from 'node:fs';
import { normHours, isNight, is24h } from '../lib.mjs';

export async function fetchShifts({ city, date, file = new URL('../../data/turni.json', import.meta.url) }) {
  const rows = JSON.parse(readFileSync(file, 'utf8'));
  return rows.filter((r) => r.date === date).map((r) => {
    const hours = (r.hours || []).flatMap((h) => normHours(h));
    return { city, ...r, hours, h24: r.h24 ?? is24h(hours), night: r.night ?? isNight(hours) };
  });
}
