#!/usr/bin/env node
// Aggiorna Firestore con i turni: scarica → normalizza → geocodifica (con cache) → scrive turni/{data}_{pid}.
// Uso: node scripts/update-shifts.mjs [--source=farmaciediturno|file] [--cod=58091] [--city=Roma]
//        [--date=YYYY-MM-DD] [--days=1] [--file=percorso.json] [--dry] [--project=<id>]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { pidOf, geocode, saveGeocodeCache } from './lib.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const source = args.source || 'farmaciediturno';
const cod = args.cod || '58091';
const city = args.city || 'Roma';
const days = +args.days || (source === 'farmaciediturno' ? 2 : 1); // il sito mostra oggi e domani
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const start = args.date ? new Date(args.date + 'T12:00:00') : new Date();
const dates = Array.from({ length: days }, (_, i) => iso(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)));

// servizi normalizzati per farmacia (da `npm run sync:farmacie`)
const FARM = new URL('../data/farmacie.json', import.meta.url);
const servicesOf = new Map(existsSync(FARM) ? JSON.parse(readFileSync(FARM, 'utf8')).map((f) => [f.pid, f.services]) : []);

const { fetchShifts } = await import(`./sources/${source}.mjs`);
const docs = new Map();
const fetched = new Set();
for (const date of dates) {
  const rows = await fetchShifts({ cod, city, date, file: args.file });
  console.log(`${date}: ${rows.length} farmacie di turno dalla sorgente "${source}"`);
  if (rows.length) fetched.add(date);
  for (const r of rows) {
    const pid = r.pid || pidOf(r.name, r.address);
    if (r.lat == null) { const g = await geocode(`${r.address} ${r.cap || ''}`, r.city || city); if (g) Object.assign(r, g); }
    docs.set(`${date}_${pid}`, { ...r, pid, date, services: servicesOf.get(pid) || [], source, updatedAt: new Date().toISOString() });
  }
}
saveGeocodeCache();
const missing = [...docs.values()].filter((d) => d.lat == null).length;
console.log(`Totale ${docs.size} turni${missing ? `, ${missing} senza coordinate (compaiono in lista ma non in mappa)` : ''}`);

if (!docs.size) { console.error('Nessun turno trovato: non tocco Firestore (controlla la sorgente o il parser).'); process.exit(2); }

if (args.dry) {
  mkdirSync(new URL('../data/out/', import.meta.url), { recursive: true });
  const f = new URL('../data/out/turni.json', import.meta.url);
  writeFileSync(f, JSON.stringify([...docs.values()], null, 1));
  console.log('Dry-run: scritto', f.pathname);
  process.exit(0);
}

const { initializeApp, applicationDefault } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
const projectId = args.project || process.env.FIREBASE_PROJECT || process.env.GCLOUD_PROJECT;
if (!projectId) { console.error('Manca il project id: --project=<id> oppure FIREBASE_PROJECT'); process.exit(1); }
// Credenziali: chiave di servizio o ADC via GOOGLE_APPLICATION_CREDENTIALS (anche un file "authorized_user").
initializeApp({ projectId, credential: applicationDefault() });
const db = getFirestore();
const col = db.collection('turni');

// 1) rimuove, per le date aggiornate, i turni non più presenti nella sorgente
for (const date of fetched) { // solo le date con dati: se la sorgente non risponde non si cancella nulla
  const old = await col.where('date', '==', date).select().get();
  const stale = old.docs.filter((d) => !docs.has(d.id));
  for (let i = 0; i < stale.length; i += 400) { const b = db.batch(); stale.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit(); }
  if (stale.length) console.log(`${date}: rimossi ${stale.length} turni obsoleti`);
}
// 2) scrive/aggiorna
const all = [...docs.entries()];
for (let i = 0; i < all.length; i += 400) {
  const b = db.batch();
  all.slice(i, i + 400).forEach(([id, d]) => b.set(col.doc(id), d));
  await b.commit();
}
// 3) pulizia: elimina i giorni passati da più di 7 giorni
const cutoff = iso(new Date(Date.now() - 7 * 864e5));
const past = await col.where('date', '<', cutoff).select().get();
for (let i = 0; i < past.docs.length; i += 400) { const b = db.batch(); past.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit(); }
console.log(`Firestore aggiornato (${projectId}): ${all.length} scritti, ${past.size} vecchi eliminati.`);
