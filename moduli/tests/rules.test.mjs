// Test delle regole Firestore sull'emulatore.  Uso (da moduli/):  npm run test:rules
import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, setLogLevel, serverTimestamp, collection, getDocs, query, where, addDoc } from 'firebase/firestore';

setLogLevel('error');
let env;
const anon = () => env.unauthenticatedContext().firestore();
const as = (uid) => env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true }).firestore();
const form = (owner, extra = {}) => ({ ownerUid: owner, title: 'Test', fields: [], published: false, acceptResponses: true, ...extra });

before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-moduli', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'forms/pub'), form('alice', { published: true }));
    await setDoc(doc(db, 'forms/draft'), form('alice'));
    await setDoc(doc(db, 'forms/closed'), form('alice', { published: true, acceptResponses: false }));
    await setDoc(doc(db, 'forms/pub/responses/r1'), { answers: { q1: 'x' }, createdAt: new Date() });
  });
});

test('un modulo pubblicato è leggibile da tutti, la bozza solo dal proprietario', async () => {
  await assertSucceeds(getDoc(doc(anon(), 'forms/pub')));
  await assertFails(getDoc(doc(anon(), 'forms/draft')));
  await assertFails(getDoc(doc(as('bob'), 'forms/draft')));
  await assertSucceeds(getDoc(doc(as('alice'), 'forms/draft')));
});

test('l’elenco è consentito solo filtrando per i propri moduli', async () => {
  await assertSucceeds(getDocs(query(collection(as('alice'), 'forms'), where('ownerUid', '==', 'alice'))));
  await assertFails(getDocs(query(collection(as('bob'), 'forms'), where('ownerUid', '==', 'alice'))));
  await assertFails(getDocs(query(collection(anon(), 'forms'), where('published', '==', true))));
});

test('creazione: solo da loggati e a proprio nome', async () => {
  await assertSucceeds(setDoc(doc(as('bob'), 'forms/n1'), form('bob')));
  await assertFails(setDoc(doc(as('bob'), 'forms/n2'), form('alice')));
  await assertFails(setDoc(doc(anon(), 'forms/n3'), form('bob')));
});

test('modifica ed eliminazione solo del proprietario, senza cambiare proprietario', async () => {
  await assertSucceeds(updateDoc(doc(as('alice'), 'forms/draft'), { title: 'Nuovo', published: true }));
  await assertFails(updateDoc(doc(as('bob'), 'forms/draft'), { title: 'Hack' }));
  await assertFails(updateDoc(doc(as('alice'), 'forms/draft'), { ownerUid: 'bob' }));
  await assertFails(deleteDoc(doc(as('bob'), 'forms/pub')));
  await assertSucceeds(deleteDoc(doc(as('alice'), 'forms/pub')));
});

test('risposte: chiunque scrive su un modulo pubblicato e aperto, non su bozza o chiuso', async () => {
  const ok = { answers: { q1: 'ciao' }, createdAt: serverTimestamp() };
  await assertSucceeds(addDoc(collection(anon(), 'forms/pub/responses'), ok));
  await assertFails(addDoc(collection(anon(), 'forms/draft/responses'), ok));
  await assertFails(addDoc(collection(anon(), 'forms/closed/responses'), ok));
});

test('risposte: formato rigido (solo answers+createdAt, data del server)', async () => {
  const c = collection(anon(), 'forms/pub/responses');
  await assertFails(addDoc(c, { answers: { q1: 'x' }, createdAt: new Date(2000, 1, 1) }));
  await assertFails(addDoc(c, { answers: { q1: 'x' }, createdAt: serverTimestamp(), extra: 1 }));
  await assertFails(addDoc(c, { answers: 'testo', createdAt: serverTimestamp() }));
});

test('risposte: lettura ed eliminazione solo del proprietario, nessuna modifica', async () => {
  await assertFails(getDoc(doc(anon(), 'forms/pub/responses/r1')));
  await assertFails(getDocs(collection(as('bob'), 'forms/pub/responses')));
  await assertSucceeds(getDocs(collection(as('alice'), 'forms/pub/responses')));
  await assertFails(updateDoc(doc(as('alice'), 'forms/pub/responses/r1'), { answers: {} }));
  await assertFails(deleteDoc(doc(as('bob'), 'forms/pub/responses/r1')));
  await assertSucceeds(deleteDoc(doc(as('alice'), 'forms/pub/responses/r1')));
});
