#!/usr/bin/env node
// Scandaglia TUTTE le farmacie del comune: elenco → per ciascuna scheda (coordinate) e pagina servizi.
// Risultato grezzo in data/crawl-cache.json (idf → { card, coords, services, at }). Incrementale: salta ciò che ha già.
// Uso: node scripts/crawl-farmacie.mjs [--cod=58091] [--city=Roma] [--limit=N] [--refresh] [--max-age=30]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parseCards, parseServices, parseCoords, get, BASE } from './sources/farmaciediturno.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const cod = args.cod || '58091', city = args.city || 'Roma';
const maxAge = (+args['max-age'] || 30) * 864e5;
const CACHE = new URL('../data/crawl-cache.json', import.meta.url);
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const save = () => writeFileSync(CACHE, JSON.stringify(cache));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const html = await get(`${BASE}/comune.asp?cod=${cod}`);
let cards = parseCards(html, { city, date: '' });
console.log(`${cards.length} farmacie nell'elenco di ${city}`);
if (args.limit) cards = cards.slice(0, +args.limit);

const stale = (e) => !e || args.refresh || Date.now() - Date.parse(e.at) > maxAge;
let done = 0, fail = 0;
const queue = cards.filter((c) => stale(cache[c.idf]) || (cache[c.idf].services == null && c.hasServices));
console.log(`${queue.length} da scaricare (le altre sono in cache)`);

async function work(c) {
  const e = { card: { idf: c.idf, name: c.name, address: c.address, zone: c.zone, cap: c.cap, city: c.city, phone: c.phone, hasOffers: c.hasOffers }, coords: null, services: null, at: new Date().toISOString() };
  try {
    e.coords = parseCoords(await get(`${BASE}/farmacia.asp?idf=${c.idf}`));
    await sleep(250);
    if (c.hasServices) e.services = parseServices(await get(`${BASE}/servizifarmacia.asp?idf=${c.idf}`));
    else e.services = [];
    cache[c.idf] = e;
  } catch (err) { fail++; console.log(`idf ${c.idf}: ${err.message}`); }
  if (++done % 25 === 0) { save(); console.log(`${done}/${queue.length}`); }
}
// 3 lavoratori in parallelo, con pausa fra le richieste: ~4 richieste/s in tutto
let i = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (i < queue.length) { const c = queue[i++]; await work(c); await sleep(500); } }));
// rimuove dalla cache le farmacie sparite dall'elenco (solo a crawl completo)
if (!args.limit) for (const k of Object.keys(cache)) if (!cards.some((c) => c.idf === k)) delete cache[k];
save();
console.log(`Fatto: ${done - fail} ok, ${fail} errori. In cache: ${Object.keys(cache).length}`);
