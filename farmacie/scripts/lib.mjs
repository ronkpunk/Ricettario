import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const pidOf = (name, address) => createHash('sha1').update(norm(name) + '|' + norm(address)).digest('hex').slice(0, 12);

/** Normalizza gli orari in stringhe "HH:MM-HH:MM". */
export function normHours(text) {
  const out = [];
  for (const m of String(text).matchAll(/(\d{1,2})[:.](\d{2})\s*(?:-|–|—|\/|alle|a)\s*(\d{1,2})[:.](\d{2})/gi))
    out.push(`${m[1].padStart(2, '0')}:${m[2]}-${m[3].padStart(2, '0')}:${m[4]}`);
  return out;
}
export const isNight = (hours) => hours.some((h) => { const [a, b] = h.split('-'); return b <= a && b !== '00:00'; });
export const is24h = (hours, text = '') => /24\s*ore|h\s*24|continuato/i.test(text) || hours.includes('00:00-23:59') || hours.includes('00:00-24:00');

/* ---- geocoding con cache su file (Nominatim: max 1 richiesta/s, serve un User-Agent) ---- */
const CACHE = new URL('../data/geocode-cache.json', import.meta.url);
let cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
let last = 0;
export async function geocode(address, city) {
  const key = norm(`${address} ${city}`);
  if (key in cache) return cache[key];
  const wait = 1100 - (Date.now() - last);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
  const u = new URL('https://nominatim.openstreetmap.org/search');
  u.search = new URLSearchParams({ format: 'jsonv2', limit: '1', countrycodes: 'it', q: `${address}, ${city}, Italia` });
  try {
    const r = await fetch(u, { headers: { 'user-agent': 'farmacie-di-turno-updater/1.0' } });
    if (!r.ok) return null; // errore temporaneo: non memorizzare
    const j = await r.json();
    cache[key] = j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
    return cache[key];
  } catch { return null; }
}
export const saveGeocodeCache = () => writeFileSync(CACHE, JSON.stringify(cache, null, 1));
