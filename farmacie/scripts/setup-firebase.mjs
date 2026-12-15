#!/usr/bin/env node
// npm run setup -- <project-id>
// Crea Firestore (eur3) se manca, registra l'app web, scrive public/firebase-config.js, pubblica regole e Hosting.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const id = process.argv[2];
if (!id) { console.error('Uso: npm run setup -- <project-id>'); process.exit(1); }
const fb = (...a) => execFileSync('npx', ['-y', 'firebase-tools', ...a, '--project', id], { encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'] });

writeFileSync('.firebaserc', JSON.stringify({ projects: { default: id } }, null, 2) + '\n');
try { fb('firestore:databases:create', '(default)', '--location', 'eur3'); } catch { console.log('Firestore già presente (ok).'); }
try { fb('apps:create', 'WEB', 'Farmacie di turno'); } catch { /* app già registrata */ }

const cfgPath = new URL('../public/firebase-config.js', import.meta.url);
const src = readFileSync(cfgPath, 'utf8').replace(/projectId:\s*"[^"]*"/, `projectId: "${id}"`);
writeFileSync(cfgPath, src);
console.log(fb('deploy', '--only', 'firestore,hosting'));
console.log(`\nFatto. Sito: https://${id}.web.app\nPoi: scarica una chiave di servizio (o usa GOOGLE_APPLICATION_CREDENTIALS) e lancia  FIREBASE_PROJECT=${id} npm run update`);
