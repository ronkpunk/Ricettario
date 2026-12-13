#!/usr/bin/env node
// Costruisce schede e catalogo servizi dalla cache del crawler (npm run crawl) e li salva:
//   data/farmacie.json, data/servizi.json   (sempre)
//   Firestore: farmacie/{pid}, servizi/{slug}, e il campo `services` nei turni già presenti   (senza --dry)
// Uso: node scripts/sync-farmacie.mjs [--dry] [--project=<id>]
import { readFileSync, writeFileSync } from 'node:fs';
import { normalizeService, fixMojibake } from './services.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const cache = JSON.parse(readFileSync(new URL('../data/crawl-cache.json', import.meta.url), 'utf8'));
const BASE = 'https://www.farmaciediturno.org';

const farmacie = [];
const servizi = {};
const unmapped = new Map();
for (const [idf, e] of Object.entries(cache)) {
  const c = e.card;
  const slugs = new Set();
  for (const s of e.services || []) {
    const n = normalizeService(s);
    if (!n.slug) continue;
    slugs.add(n.slug);
    const x = (servizi[n.slug] ??= { slug: n.slug, label: n.label, category: n.group, pids: [] });
    x.pids.push(`f${idf}`);
    if (!n.mapped) unmapped.set(n.slug, `${fixMojibake(s.category)} | ${fixMojibake(s.name)}`);
  }
  farmacie.push({
    pid: `f${idf}`, idf, name: c.name, address: c.address, zone: c.zone, cap: c.cap, city: c.city, phone: c.phone,
    lat: e.coords?.lat ?? null, lng: e.coords?.lng ?? null, services: [...slugs].sort(), hasOffers: !!c.hasOffers,
    url: `${BASE}/farmacia.asp?idf=${idf}`, source: 'farmaciediturno', updatedAt: e.at,
  });
}
for (const x of Object.values(servizi)) x.count = x.pids.length;
farmacie.sort((a, b) => a.name.localeCompare(b.name, 'it'));
writeFileSync(new URL('../data/farmacie.json', import.meta.url), JSON.stringify(farmacie));
writeFileSync(new URL('../data/servizi.json', import.meta.url), JSON.stringify(servizi, null, 1));

const withSvc = farmacie.filter((f) => f.services.length).length;
console.log(`${farmacie.length} farmacie (${withSvc} con servizi, ${farmacie.filter((f) => f.lat == null).length} senza coordinate), ${Object.keys(servizi).length} servizi normalizzati`);
const byGroup = {};
Object.values(servizi).forEach((s) => (byGroup[s.category] ??= []).push(s));
for (const [g, l] of Object.entries(byGroup).sort()) console.log(`\n${g}\n` + l.sort((a, b) => b.count - a.count).map((s) => `  ${String(s.count).padStart(4)}  ${s.label}`).join('\n'));
if (unmapped.size) console.log(`\nNon mappate (aggiungi una regola in scripts/services.mjs):\n` + [...unmapped].map(([k, v]) => `  ${k}  ←  ${v}`).join('\n'));

if (args.dry) process.exit(0);

const { initializeApp, applicationDefault } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
const projectId = args.project || process.env.FIREBASE_PROJECT || process.env.GCLOUD_PROJECT;
if (!projectId) { console.error('Manca il project id: --project=<id> oppure FIREBASE_PROJECT'); process.exit(1); }
initializeApp({ projectId, credential: applicationDefault() });
const db = getFirestore();

async function commit(ops) { for (let i = 0; i < ops.length; i += 400) { const b = db.batch(); ops.slice(i, i + 400).forEach((f) => f(b)); await b.commit(); } }
async function replaceCollection(name, docs) {
  const col = db.collection(name);
  const keep = new Set(docs.map(([id]) => id));
  const old = await col.select().get();
  await commit([...docs.map(([id, d]) => (b) => b.set(col.doc(id), d)), ...old.docs.filter((d) => !keep.has(d.id)).map((d) => (b) => b.delete(d.ref))]);
  console.log(`Firestore ${name}: ${docs.length} scritti, ${old.docs.filter((d) => !keep.has(d.id)).length} rimossi`);
}
const now = new Date().toISOString();
await replaceCollection('farmacie', farmacie.map((f) => [f.pid, f]));
await replaceCollection('servizi', Object.values(servizi).map((s) => [s.slug, { ...s, updatedAt: now }]));

// arricchisce i turni già presenti
const bySvc = new Map(farmacie.map((f) => [f.pid, f.services]));
const turni = await db.collection('turni').select('pid').get();
await commit(turni.docs.map((d) => (b) => b.update(d.ref, { services: bySvc.get(d.get('pid')) || [] })));
console.log(`Firestore turni: servizi aggiunti a ${turni.size} documenti`);
