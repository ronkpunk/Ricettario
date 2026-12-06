// Moduli · costruttore di form con Firebase (Auth Google + Firestore). Nessun build step.
import { firebaseConfig } from './firebase-config.js';

/* ====================================================================
   Utilità
   ==================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeId = (s) => String(s).replace(/[^\w-]/g, '');
const rid = (n = 10) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const clone = (o) => JSON.parse(JSON.stringify(o));
const icon = (n) => `<span class="ms" aria-hidden="true">${n}</span>`;
const fmtDate = (ms) => (ms ? new Date(ms).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) : '');
const app = $('#app');
const layer = $('#layer');
let snackT;
function snack(msg) { const s = $('#snack'); s.textContent = msg; s.classList.add('on'); clearTimeout(snackT); snackT = setTimeout(() => s.classList.remove('on'), 2600); }

/* ====================================================================
   Modello dati
   ==================================================================== */
const TYPES = {
  text:     { label: 'Risposta breve',        icon: 'short_text' },
  textarea: { label: 'Paragrafo',             icon: 'notes' },
  number:   { label: 'Numero',                icon: 'pin' },
  email:    { label: 'Email',                 icon: 'alternate_email' },
  date:     { label: 'Data',                  icon: 'event' },
  radio:    { label: 'Scelta singola',        icon: 'radio_button_checked', choices: true },
  checkbox: { label: 'Scelta multipla',       icon: 'check_box', choices: true },
  select:   { label: 'Tendina',               icon: 'arrow_drop_down_circle', choices: true },
  rating:   { label: 'Valutazione a stelle',  icon: 'star' },
  scale:    { label: 'Scala numerica',        icon: 'linear_scale' },
  section:  { label: 'Titolo di sezione',     icon: 'title' },
};
const FONTS = {
  moderno:  { label: 'Moderno',  css: "'Poppins', system-ui, sans-serif" },
  elegante: { label: 'Elegante', css: "'Playfair Display', Georgia, serif" },
  morbido:  { label: 'Morbido',  css: "'Nunito', system-ui, sans-serif" },
  classico: { label: 'Classico', css: "'Roboto', system-ui, sans-serif" },
  tecnico:  { label: 'Tecnico',  css: "'Space Mono', ui-monospace, monospace" },
};
const COLORS = ['#5b4ccf', '#d6336c', '#e8590c', '#2f9e44', '#1971c2', '#0c8599', '#7048e8', '#343a40'];
const SHAPES = { sharp: 'Squadrato', soft: 'Morbido', round: 'Tondo' };
const BGS = { tint: 'Tinta', grad: 'Sfumato', plain: 'Neutro' };
const EMOJIS = ['', '📝', '🎉', '💬', '🛒', '🎓', '🏃', '🍕', '💼', '❤️', '🌿', '⭐'];

const defaultTheme = () => ({ color: COLORS[0], font: 'moderno', shape: 'round', bg: 'tint', mode: 'light', emoji: '📝' });

function newField(type = 'text', over = {}) {
  const t = TYPES[type];
  return {
    id: 'q' + rid(6), type, label: '', help: '', required: false,
    options: t.choices ? ['Opzione 1', 'Opzione 2', 'Opzione 3'] : [],
    placeholder: '', min: '', max: type === 'rating' ? 5 : type === 'scale' ? 5 : '',
    lowLabel: '', highLabel: '', ...over,
  };
}
function newForm(uid, title = 'Modulo senza titolo', fields = []) {
  return {
    id: rid(10), ownerUid: uid, title, description: '', fields, theme: defaultTheme(),
    published: false, acceptResponses: true, thanks: 'Grazie! La tua risposta è stata registrata.', submitLabel: 'Invia',
    createdAt: Date.now(), updatedAt: Date.now(),
  };
}
const TEMPLATES = {
  vuoto: { name: 'Vuoto', icon: 'note_add', title: 'Modulo senza titolo', fields: [] },
  contatto: { name: 'Contatto', icon: 'contact_mail', title: 'Contattaci', fields: [
    { type: 'text', label: 'Nome e cognome', required: true }, { type: 'email', label: 'Email', required: true },
    { type: 'select', label: 'Motivo del contatto', options: ['Informazioni', 'Assistenza', 'Collaborazione', 'Altro'] },
    { type: 'textarea', label: 'Messaggio', required: true }] },
  feedback: { name: 'Feedback', icon: 'reviews', title: 'Com’è andata?', fields: [
    { type: 'rating', label: 'Valutazione complessiva', required: true },
    { type: 'scale', label: 'Consiglieresti il servizio?', max: 10, lowLabel: 'Per niente', highLabel: 'Assolutamente' },
    { type: 'checkbox', label: 'Cosa ti è piaciuto?', options: ['Qualità', 'Prezzo', 'Rapidità', 'Cortesia'] },
    { type: 'textarea', label: 'Suggerimenti' }] },
  evento: { name: 'Iscrizione evento', icon: 'celebration', title: 'Iscrizione all’evento', fields: [
    { type: 'text', label: 'Nome e cognome', required: true }, { type: 'email', label: 'Email', required: true },
    { type: 'number', label: 'Numero di partecipanti', required: true, min: 1, max: 10 },
    { type: 'radio', label: 'Menù', options: ['Carne', 'Pesce', 'Vegetariano'] },
    { type: 'textarea', label: 'Allergie o intolleranze' }] },
};

/* ====================================================================
   Archivio dati: Firebase (se configurato) oppure localStorage (demo)
   ==================================================================== */
const configured = !!(firebaseConfig && firebaseConfig.projectId && !/^YOUR_/i.test(firebaseConfig.projectId));

function makeLocalStore() {
  const LS = localStorage;
  const read = (k, d) => { try { return JSON.parse(LS.getItem(k)) ?? d; } catch { return d; } };
  const user = { uid: 'local', name: 'Demo locale', email: '', photo: '' };
  return {
    mode: 'local',
    onUser: (cb) => cb(user), signIn: async () => {}, signOut: async () => {},
    async myForms() { return Object.values(read('moduli.forms', {})); },
    async getForm(id) { return read('moduli.forms', {})[id] || null; },
    async saveForm(f) { const all = read('moduli.forms', {}); all[f.id] = clone(f); LS.setItem('moduli.forms', JSON.stringify(all)); },
    async deleteForm(id) { const all = read('moduli.forms', {}); delete all[id]; LS.setItem('moduli.forms', JSON.stringify(all)); LS.removeItem('moduli.resp.' + id); },
    async submit(id, answers) { const r = read('moduli.resp.' + id, []); r.push({ id: rid(12), answers, createdAt: Date.now() }); LS.setItem('moduli.resp.' + id, JSON.stringify(r)); },
    async responses(id) { return read('moduli.resp.' + id, []).sort((a, b) => b.createdAt - a.createdAt); },
    async countResponses(id) { return read('moduli.resp.' + id, []).length; },
    async deleteResponse(fid, rid_) { LS.setItem('moduli.resp.' + fid, JSON.stringify(read('moduli.resp.' + fid, []).filter((r) => r.id !== rid_))); },
  };
}

async function makeFirebaseStore() {
  const V = '10.14.1', B = `https://www.gstatic.com/firebasejs/${V}`;
  const [{ initializeApp }, fs, au] = await Promise.all([import(`${B}/firebase-app.js`), import(`${B}/firebase-firestore.js`), import(`${B}/firebase-auth.js`)]);
  const fbApp = initializeApp(firebaseConfig);
  const db = fs.getFirestore(fbApp);
  const auth = au.getAuth(fbApp);
  const respCol = (id) => fs.collection(db, 'forms', id, 'responses');
  const ms = (t) => t?.toMillis?.() ?? t ?? 0;
  return {
    mode: 'firebase',
    onUser: (cb) => au.onAuthStateChanged(auth, (u) => cb(u && { uid: u.uid, name: u.displayName || u.email || 'Utente', email: u.email, photo: u.photoURL })),
    signIn: () => au.signInWithPopup(auth, new au.GoogleAuthProvider()),
    signOut: () => au.signOut(auth),
    async myForms(uid) {
      const s = await fs.getDocs(fs.query(fs.collection(db, 'forms'), fs.where('ownerUid', '==', uid)));
      return s.docs.map((d) => ({ ...d.data(), id: d.id }));
    },
    async getForm(id) {
      try { const d = await fs.getDoc(fs.doc(db, 'forms', id)); return d.exists() ? { ...d.data(), id: d.id } : null; }
      catch (e) { if (e.code === 'permission-denied') return null; throw e; }
    },
    async saveForm(f) { const { id, ...data } = clone(f); await fs.setDoc(fs.doc(db, 'forms', id), data); },
    async deleteForm(id) {
      const s = await fs.getDocs(respCol(id));
      await Promise.all(s.docs.map((d) => fs.deleteDoc(d.ref)));
      await fs.deleteDoc(fs.doc(db, 'forms', id));
    },
    async submit(id, answers) { await fs.addDoc(respCol(id), { answers, createdAt: fs.serverTimestamp() }); },
    async responses(id) {
      const s = await fs.getDocs(fs.query(respCol(id), fs.orderBy('createdAt', 'desc')));
      return s.docs.map((d) => ({ id: d.id, answers: d.data().answers || {}, createdAt: ms(d.data().createdAt) }));
    },
    async countResponses(id) { return (await fs.getCountFromServer(respCol(id))).data().count; },
    async deleteResponse(fid, rid_) { await fs.deleteDoc(fs.doc(db, 'forms', fid, 'responses', rid_)); },
  };
}

/* ====================================================================
   Stato, finestre di dialogo
   ==================================================================== */
const S = { store: null, user: null, authReady: false, form: null, tab: 'q', dirty: false, saveT: null, token: 0 };
let askResolve = null;
function openSheet(html, { center = false } = {}) {
  layer.innerHTML = `<div class="scrim" data-close></div><div class="sheet ${center ? 'center' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  layer.classList.add('on');
  layer.querySelector('[data-focus]')?.focus();
}
function closeSheet() { layer.onclick = null; layer.classList.remove('on'); layer.innerHTML = ''; if (askResolve) { const r = askResolve; askResolve = null; r(false); } }
layer.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) return closeSheet();
  const b = e.target.closest('[data-type]');
  if (b && S.onType) { const t = b.dataset.type; closeSheet(); S.onType(t); }
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && layer.classList.contains('on')) closeSheet(); });
function ask(msg, okLabel = 'Elimina') {
  return new Promise((res) => {
    openSheet(`<p style="font-size:1.05rem">${esc(msg)}</p><div class="dlg-actions"><button class="btn text" data-close>Annulla</button><button class="btn danger" id="yes" data-focus>${esc(okLabel)}</button></div>`, { center: true });
    askResolve = res;
    $('#yes', layer).onclick = () => { askResolve = null; closeSheet(); res(true); };
  });
}
const formUrl = (id) => `${location.origin}${location.pathname}#/f/${id}`;
async function copy(text) {
  try { await navigator.clipboard.writeText(text); snack('Link copiato'); }
  catch { prompt('Copia il link:', text); }
}

/* ====================================================================
   Tema del modulo
   ==================================================================== */
function onColor(hex) {
  const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b > .5 ? '#1d1b20' : '#ffffff';
}
const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : COLORS[0]);
function themeStyle(t) {
  const c = safeColor(t.color);
  return `--acc:${c};--on-acc:${onColor(c)};--ff:${(FONTS[t.font] || FONTS.moderno).css}`;
}
const themeClass = (t) => `fm bg-${BGS[t.bg] ? t.bg : 'tint'} shape-${SHAPES[t.shape] ? t.shape : 'round'}${t.mode === 'dark' ? ' dark' : ''}`;

/* ====================================================================
   Rendering del modulo (anteprima + compilazione)
   ==================================================================== */
function fieldBody(q) {
  const n = safeId(q.id), ph = esc(q.placeholder);
  const opts = (q.options || []).filter((o) => String(o).trim());
  switch (q.type) {
    case 'text': return `<input type="text" name="${n}" placeholder="${ph}" autocomplete="off">`;
    case 'textarea': return `<textarea name="${n}" placeholder="${ph}"></textarea>`;
    case 'number': return `<input type="number" inputmode="decimal" name="${n}" placeholder="${ph}" ${q.min !== '' ? `min="${esc(q.min)}"` : ''} ${q.max !== '' ? `max="${esc(q.max)}"` : ''} step="any">`;
    case 'email': return `<input type="email" name="${n}" placeholder="${ph || 'nome@esempio.it'}" autocomplete="email">`;
    case 'date': return `<input type="date" name="${n}">`;
    case 'radio': case 'checkbox':
      return `<div class="fm-opts">${opts.map((o) => `<label class="fm-opt"><input type="${q.type}" name="${n}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div>`;
    case 'select': return `<select name="${n}"><option value="">Scegli…</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`;
    case 'rating': {
      const m = Math.min(10, Math.max(3, +q.max || 5));
      return `<div class="fm-rating" role="radiogroup">${Array.from({ length: m }, (_, k) => m - k).map((v) => `<input type="radio" name="${n}" id="${n}-${v}" value="${v}"><label for="${n}-${v}" title="${v}">★</label>`).join('')}</div>`;
    }
    case 'scale': {
      const m = Math.min(10, Math.max(3, +q.max || 5));
      return `<div class="fm-scale" role="radiogroup">${Array.from({ length: m }, (_, k) => k + 1).map((v) => `<label><input type="radio" name="${n}" value="${v}"><span>${v}</span></label>`).join('')}</div>
        ${q.lowLabel || q.highLabel ? `<div class="fm-scale-l"><span>${esc(q.lowLabel)}</span><span>${esc(q.highLabel)}</span></div>` : ''}`;
    }
  }
  return '';
}
function formHTML(f, { preview = false, full = false, banner = '' } = {}) {
  const t = f.theme || defaultTheme();
  const hasReq = f.fields.some((q) => q.required);
  const qs = f.fields.map((q) => {
    if (q.type === 'section') return `<div class="fm-card fm-section"><h2>${esc(q.label || 'Sezione')}</h2>${q.help ? `<p class="fm-help">${esc(q.help)}</p>` : ''}</div>`;
    const sid = safeId(q.id);
    return `<div class="fm-card fm-q" data-q="${sid}">
      <label class="fm-label" ${['text', 'email', 'number', 'date', 'textarea', 'select'].includes(q.type) ? `for="in-${sid}"` : ''}>${esc(q.label || 'Domanda senza titolo')}${q.required ? '<span class="star" aria-label="obbligatoria">*</span>' : ''}</label>
      ${q.help ? `<div class="fm-help">${esc(q.help)}</div>` : ''}
      <div class="fm-body">${fieldBody(q).replace(/name="/, `id="in-${sid}" name="`)}</div>
      <div class="fm-err" role="alert"></div></div>`;
  }).join('');
  return `<div class="${themeClass(t)}${full ? ' full' : ''}" style="${themeStyle(t)}"><div class="fm-in">
    ${banner}
    <div class="fm-card fm-head">${t.emoji ? `<div class="fm-emoji">${esc(t.emoji)}</div>` : ''}
      <h1 class="fm-title">${esc(f.title || 'Modulo senza titolo')}</h1>
      ${f.description ? `<p class="fm-desc">${esc(f.description)}</p>` : ''}
      ${hasReq ? '<p class="fm-req-note"><span style="color:#d93025">*</span> Campo obbligatorio</p>' : ''}</div>
    <form id="fm-form" novalidate>
      <div class="fm-in" style="max-width:none">${qs}
      ${f.fields.length === 0 ? '<div class="fm-card" style="text-align:center;color:var(--mut)">Nessuna domanda: aggiungine una dalla scheda «Domande».</div>' : ''}
      <div class="fm-send"><button class="fm-btn" type="submit" ${preview ? 'data-preview="1"' : ''}>${esc(f.submitLabel || 'Invia')}</button></div></div>
    </form>
    ${preview ? '' : '<p class="fm-foot">Creato con Moduli</p>'}
  </div></div>`;
}
function thanksHTML(f) {
  const t = f.theme || defaultTheme();
  return `<div class="${themeClass(t)} full" style="${themeStyle(t)}"><div class="fm-in"><div class="fm-card fm-head fm-thanks">
    <div class="fm-emoji">${esc(t.emoji || '✅')}</div><h1 class="fm-title">${esc(f.title)}</h1><p>${esc(f.thanks || 'Grazie!')}</p>
    <button class="fm-btn ghost" id="again" type="button">Invia un’altra risposta</button></div></div></div>`;
}

/** Legge e valida le risposte; restituisce { answers, errors }. */
function collect(formEl, fields) {
  const answers = {}, errors = {};
  for (const q of fields) {
    if (q.type === 'section') continue;
    const sid = safeId(q.id);
    let v, empty;
    const one = (sel) => formEl.querySelector(sel);
    if (q.type === 'checkbox') { v = $$(`input[name="${sid}"]:checked`, formEl).map((i) => i.value); empty = !v.length; }
    else if (['radio', 'rating', 'scale'].includes(q.type)) { const c = one(`input[name="${sid}"]:checked`); v = c ? (q.type === 'radio' ? c.value : +c.value) : ''; empty = v === ''; }
    else {
      v = (one(`[name="${sid}"]`)?.value ?? '').trim(); empty = v === '';
      if (!empty && q.type === 'number') v = Number(v);
    }
    if (empty) { if (q.required) errors[q.id] = 'Questa domanda è obbligatoria.'; continue; }
    if (q.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { errors[q.id] = 'Inserisci un indirizzo email valido.'; continue; }
    if (q.type === 'number') {
      if (!Number.isFinite(v)) { errors[q.id] = 'Inserisci un numero valido.'; continue; }
      if (q.min !== '' && v < +q.min) { errors[q.id] = `Il valore minimo è ${q.min}.`; continue; }
      if (q.max !== '' && v > +q.max) { errors[q.id] = `Il valore massimo è ${q.max}.`; continue; }
    }
    answers[q.id] = v;
  }
  return { answers, errors };
}
function showErrors(root, errors) {
  $$('.fm-q', root).forEach((el) => { const m = errors[el.dataset.q]; el.classList.toggle('err', !!m); $('.fm-err', el).textContent = m || ''; });
  const first = $('.fm-q.err', root);
  first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ====================================================================
   Router
   ==================================================================== */
const parse = () => { const [view = 'home', id = ''] = location.hash.replace(/^#\/?/, '').split('/'); return { view: view || 'home', id }; };
async function route() {
  await flushSave();
  app.onclick = null; S.onType = null;
  const tk = ++S.token;
  const { view, id } = parse();
  document.title = 'Moduli';
  window.scrollTo(0, 0);
  try {
    if (view === 'f' && id) return await viewFill(id, tk);
    if (!S.authReady) return;
    if (!S.user) return viewLanding();
    if (view === 'edit' && id) return await viewEdit(id, tk);
    if (view === 'r' && id) return await viewResults(id, tk);
    return await viewHome(tk);
  } catch (e) {
    console.error(e);
    if (tk === S.token) app.innerHTML = `<div class="status-page">${icon('error')}<h1>Qualcosa è andato storto</h1><p class="muted">${esc(e.message || e)}</p><p style="margin-top:20px"><a class="btn tonal" href="#/">Torna all’inizio</a></p></div>`;
  }
}
addEventListener('hashchange', route);

/* ---------- Barra superiore ---------- */
function appbar() {
  const u = S.user;
  return `<header class="appbar"><a class="brand" href="#/"><img src="icon.svg" alt="">Moduli</a>
    ${u && S.store.mode === 'firebase' ? `<div class="avatar" title="${esc(u.name)}">${u.photo ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : esc((u.name || '?')[0].toUpperCase())}</div>
    <button class="icon-btn" id="logout" title="Esci" aria-label="Esci">${icon('logout')}</button>` : ''}</header>`;
}
async function doLogin() {
  try { await S.store.signIn(); } catch (e) { if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') snack('Accesso non riuscito: ' + (e.code || e.message)); }
}

/* ====================================================================
   Vista: landing (non autenticato)
   ==================================================================== */
function viewLanding() {
  app.innerHTML = `<div class="wrap">${appbar()}
    <section class="hero"><h1>Crea moduli <em>belli</em>.<br>Raccogli risposte.</h1>
      <p>Scegli quanti campi ti servono, componi il modulo con testi, numeri, scelte e tendine, personalizza colori e carattere e condividi un link.</p>
      <button class="btn big" id="login">${icon('login')} Accedi con Google</button></section>
    <div class="feat">
      <div>${icon('tune')}<b>Tu decidi i campi</b>Da 1 a 100 domande, di 10 tipi diversi.</div>
      <div>${icon('palette')}<b>Stile personale</b>Colori, caratteri, forme, copertina e modalità scura.</div>
      <div>${icon('link')}<b>Un link da condividere</b>Chi compila non deve registrarsi.</div>
      <div>${icon('monitoring')}<b>Risposte in tempo reale</b>Riepilogo con grafici ed esportazione CSV.</div>
    </div></div>`;
  $('#login').onclick = doLogin;
}

/* ====================================================================
   Vista: elenco moduli
   ==================================================================== */
async function viewHome(tk) {
  app.innerHTML = `<div class="wrap">${appbar()}<p class="muted">Caricamento…</p></div>`;
  const forms = (await S.store.myForms(S.user.uid)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  if (tk !== S.token) return;
  app.innerHTML = `<div class="wrap">${appbar()}
    ${S.store.mode === 'local' ? `<div class="banner">${icon('info')}<div><b>Modalità demo.</b> Firebase non è ancora configurato: i moduli e le risposte restano solo in questo browser. Lancia <code>npm run setup -- &lt;project-id&gt;</code> per usare Firestore.</div></div>` : ''}
    <h1 class="page-title">I miei moduli</h1>
    ${forms.length ? `<div class="grid">${forms.map((f) => `<article class="card" style="--c:${safeColor(f.theme?.color)}">
      <div class="emoji">${esc(f.theme?.emoji || '📝')}</div>
      <h3>${esc(f.title || 'Modulo senza titolo')}</h3>
      <div class="meta"><span class="chip ${f.published ? 'ok' : ''}">${f.published ? 'Pubblicato' : 'Bozza'}</span><span class="chip">${f.fields.filter((q) => q.type !== 'section').length} campi</span><span class="chip" data-count="${f.id}">… risposte</span></div>
      <div class="actions">
        <a class="icon-btn" href="#/edit/${f.id}" title="Modifica" aria-label="Modifica">${icon('edit')}</a>
        <a class="icon-btn" href="#/r/${f.id}" title="Risposte" aria-label="Risposte">${icon('monitoring')}</a>
        <button class="icon-btn" data-act="link" data-id="${f.id}" title="Copia link" aria-label="Copia link">${icon('link')}</button>
        <button class="icon-btn" data-act="dup" data-id="${f.id}" title="Duplica" aria-label="Duplica">${icon('content_copy')}</button>
        <button class="icon-btn danger" data-act="del" data-id="${f.id}" title="Elimina" aria-label="Elimina">${icon('delete')}</button>
      </div></article>`).join('')}</div>`
    : `<div class="empty">${icon('dynamic_form')}<h2>Nessun modulo, per ora</h2><p>Crea il primo: ci vogliono pochi secondi.</p></div>`}
    <button class="fab" id="new">${icon('add')} Nuovo modulo</button></div>`;
  $('#new').onclick = () => newFormDialog();
  forms.forEach((f) => S.store.countResponses(f.id).then((n) => { const el = $(`[data-count="${f.id}"]`); if (el) el.textContent = `${n} ${n === 1 ? 'risposta' : 'risposte'}`; }).catch(() => { const el = $(`[data-count="${f.id}"]`); if (el) el.textContent = '— risposte'; }));
  app.onclick = async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const f = forms.find((x) => x.id === b.dataset.id);
    if (b.dataset.act === 'link') { if (!f.published) snack('Il modulo è una bozza: pubblicalo per condividerlo'); copy(formUrl(f.id)); }
    if (b.dataset.act === 'dup') { const c = clone(f); c.id = rid(10); c.title += ' (copia)'; c.published = false; c.createdAt = c.updatedAt = Date.now(); await S.store.saveForm(c); snack('Modulo duplicato'); route(); }
    if (b.dataset.act === 'del' && await ask(`Eliminare «${f.title}» e tutte le sue risposte? L’operazione non si può annullare.`)) { await S.store.deleteForm(f.id); snack('Modulo eliminato'); route(); }
  };
}

function newFormDialog() {
  let tpl = 'vuoto', count = 3;
  const paint = () => {
    openSheet(`<h2>Nuovo modulo</h2>
      <label class="field"><span>Titolo</span><input id="nf-title" data-focus maxlength="200" value="${esc(TEMPLATES[tpl].title)}"></label>
      <p class="muted" style="margin-bottom:8px">Punto di partenza</p>
      <div class="type-grid" style="margin-bottom:16px">${Object.entries(TEMPLATES).map(([k, t]) => `<button type="button" data-tpl="${k}" style="${k === tpl ? 'background:var(--pc)' : ''}">${icon(t.icon)}${t.name}</button>`).join('')}</div>
      ${tpl === 'vuoto' ? `<div class="count-bar"><div class="lbl"><b>Quanti campi vuoi?</b><span class="muted" style="font-size:.85rem">Poi scegli il tipo di ciascuno</span></div>
        <div class="stepper"><button class="icon-btn" id="dec" aria-label="Meno">${icon('remove')}</button><b id="cnt">${count}</b><button class="icon-btn" id="inc" aria-label="Più">${icon('add')}</button></div></div>` : ''}
      <div class="dlg-actions"><button class="btn text" data-close>Annulla</button><button class="btn" id="create">Crea</button></div>`);
    const title = $('#nf-title', layer);
    layer.onclick = (e) => {
      if (e.target.closest('[data-close]')) return closeSheet();
      const b = e.target.closest('[data-tpl]');
      if (b) { const keep = title.value; const wasDefault = keep === TEMPLATES[tpl].title; tpl = b.dataset.tpl; paint(); if (!wasDefault) $('#nf-title', layer).value = keep; }
    };
    $('#dec', layer)?.addEventListener('click', () => { count = Math.max(1, count - 1); $('#cnt', layer).textContent = count; });
    $('#inc', layer)?.addEventListener('click', () => { count = Math.min(100, count + 1); $('#cnt', layer).textContent = count; });
    $('#create', layer).onclick = async () => {
      const t = TEMPLATES[tpl];
      const fields = tpl === 'vuoto' ? Array.from({ length: count }, () => newField('text')) : t.fields.map((x) => newField(x.type, x));
      const f = newForm(S.user.uid, title.value.trim() || t.title, fields);
      await S.store.saveForm(f); layer.onclick = null; closeSheet(); location.hash = `#/edit/${f.id}`;
    };
  };
  paint();
}

/* ====================================================================
   Vista: editor
   ==================================================================== */
function markDirty() {
  S.dirty = true; $('#savestate') && ($('#savestate').textContent = 'Modifiche non salvate…');
  clearTimeout(S.saveT); S.saveT = setTimeout(flushSave, 700);
}
async function flushSave() {
  clearTimeout(S.saveT);
  if (!S.dirty || !S.form) return;
  S.dirty = false;
  S.form.updatedAt = Date.now();
  try { await S.store.saveForm(S.form); const el = $('#savestate'); if (el) el.textContent = 'Salvato'; }
  catch (e) { S.dirty = true; const el = $('#savestate'); if (el) el.textContent = 'Errore di salvataggio'; snack('Salvataggio non riuscito: ' + (e.code || e.message)); }
}
addEventListener('beforeunload', (e) => { if (S.dirty) { flushSave(); e.preventDefault(); } });

async function viewEdit(id, tk) {
  const f = await S.store.getForm(id);
  if (tk !== S.token) return;
  if (!f || f.ownerUid !== S.user.uid) { app.innerHTML = `<div class="status-page">${icon('search_off')}<h1>Modulo non trovato</h1><p class="muted">Non esiste o non è tuo.</p><p style="margin-top:20px"><a class="btn tonal" href="#/">I miei moduli</a></p></div>`; return; }
  f.fields.forEach((q) => { q.options ||= []; });
  S.form = f; S.dirty = false;
  document.title = `${f.title} · Moduli`;
  app.innerHTML = `<div class="wrap ed">
    <div class="ed-top">
      <a class="icon-btn" href="#/" title="Indietro" aria-label="Indietro">${icon('arrow_back')}</a>
      <input class="title-input" id="ftitle" maxlength="200" value="${esc(f.title)}" aria-label="Titolo del modulo" placeholder="Titolo del modulo">
      <span class="save-state" id="savestate">Salvato</span>
      <button class="icon-btn" id="share" title="Condividi" aria-label="Condividi">${icon('share')}</button>
      <button class="btn ${f.published ? 'tonal' : ''}" id="pub">${icon(f.published ? 'public' : 'publish')}<span>${f.published ? 'Pubblicato' : 'Pubblica'}</span></button>
    </div>
    <nav class="tabs" role="tablist">
      <button role="tab" data-tab="q">${icon('list')} Domande</button>
      <button role="tab" data-tab="s">${icon('palette')} Stile</button>
      <button role="tab" data-tab="p" class="tab-p">${icon('visibility')} Anteprima</button>
      <a href="#/r/${f.id}">${icon('monitoring')} Risposte</a>
    </nav>
    <div class="split" id="split" data-tab="${S.tab}">
      <section class="pane" id="pane-q"></section>
      <section class="pane" id="pane-s"></section>
      <aside class="pane" id="pane-p"></aside>
    </div></div>`;
  setTab(S.tab);
  renderQuestions(); renderStyle(); renderPreview();
  $('#ftitle').oninput = (e) => { f.title = e.target.value; markDirty(); renderPreview(); };
  $('.tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); };
  $('#pub').onclick = async () => {
    f.published = !f.published; S.dirty = true; await flushSave();
    $('#pub').className = `btn ${f.published ? 'tonal' : ''}`; $('#pub').innerHTML = `${icon(f.published ? 'public' : 'publish')}<span>${f.published ? 'Pubblicato' : 'Pubblica'}</span>`;
    renderStyle(); if (f.published) shareDialog(); else snack('Modulo tornato in bozza: il link non è più attivo');
  };
  $('#share').onclick = shareDialog;
  bindQuestions(); bindStyle();
}
function setTab(t) {
  S.tab = t; $('#split').dataset.tab = t;
  $$('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
}
function shareDialog() {
  const f = S.form, url = formUrl(f.id);
  openSheet(`<h2>Condividi il modulo</h2>
    ${f.published ? '' : `<div class="banner">${icon('warning')}<div>Il modulo è una <b>bozza</b>: il link funziona solo per te. Premi «Pubblica» per attivarlo.</div></div>`}
    ${S.store.mode === 'local' ? `<div class="banner">${icon('info')}<div>In modalità demo il link funziona solo in questo browser.</div></div>` : ''}
    <label class="field"><span>Link per compilare</span><input id="sh-url" readonly value="${esc(url)}"></label>
    <div class="dlg-actions"><button class="btn text" data-close>Chiudi</button><a class="btn outline" href="${esc(url)}" target="_blank" rel="noopener">${icon('open_in_new')} Apri</a><button class="btn" id="sh-copy" data-focus>${icon('content_copy')} Copia link</button></div>`);
  $('#sh-copy', layer).onclick = () => copy(url);
  $('#sh-url', layer).onfocus = (e) => e.target.select();
}

/* ---------- Pannello Domande ---------- */
function renderPreview() {
  const f = S.form, el = $('#pane-p');
  if (!el) return;
  el.innerHTML = `<div class="preview-frame"><div class="preview-note">Anteprima · così lo vedrà chi compila</div>${formHTML(f, { preview: true })}</div>`;
}
function qHTML(q, i, n) {
  const t = TYPES[q.type];
  const sel = `<select data-k="type" aria-label="Tipo di campo">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${k === q.type ? 'selected' : ''}>${v.label}</option>`).join('')}</select>`;
  let extra = '';
  if (t.choices) extra += `<textarea class="txt" data-k="options" rows="${Math.min(8, Math.max(3, q.options.length + 1))}" placeholder="Una opzione per riga">${esc(q.options.join('\n'))}</textarea><p class="hint">Una opzione per riga.</p>`;
  if (['text', 'textarea', 'email', 'number'].includes(q.type)) extra += `<input class="txt" data-k="placeholder" placeholder="Testo di suggerimento nel campo (facoltativo)" value="${esc(q.placeholder)}">`;
  if (q.type === 'number') extra += `<div class="row"><input class="txt" type="number" data-k="min" placeholder="Minimo" value="${esc(q.min)}"><input class="txt" type="number" data-k="max" placeholder="Massimo" value="${esc(q.max)}"></div>`;
  if (q.type === 'rating' || q.type === 'scale') extra += `<div class="row"><span class="muted">${q.type === 'rating' ? 'Numero di stelle' : 'Scala da 1 a'}</span><div class="stepper"><button class="icon-btn" data-act="mx-" aria-label="Meno">${icon('remove')}</button><b>${+q.max || 5}</b><button class="icon-btn" data-act="mx+" aria-label="Più">${icon('add')}</button></div></div>`;
  if (q.type === 'scale') extra += `<div class="row"><input class="txt" data-k="lowLabel" placeholder="Etichetta per 1 (es. Per niente)" value="${esc(q.lowLabel)}"><input class="txt" data-k="highLabel" placeholder="Etichetta per il massimo" value="${esc(q.highLabel)}"></div>`;
  return `<article class="q" data-i="${i}"><div class="q-top"><span class="q-n">${i + 1}</span>${sel}</div>
    <input class="txt lab" data-k="label" maxlength="300" placeholder="${q.type === 'section' ? 'Titolo della sezione' : 'Scrivi la domanda'}" value="${esc(q.label)}">
    <input class="txt" data-k="help" maxlength="500" placeholder="Descrizione o istruzioni (facoltativa)" value="${esc(q.help)}">
    ${extra}
    <div class="q-foot">${q.type === 'section' ? '<span></span><span class="switch" style="margin-right:auto"></span>' : `<label class="switch"><input type="checkbox" data-k="required" ${q.required ? 'checked' : ''}>Obbligatoria</label>`}
      <button class="icon-btn" data-act="up" title="Sposta su" aria-label="Sposta su" ${i === 0 ? 'disabled' : ''}>${icon('arrow_upward')}</button>
      <button class="icon-btn" data-act="down" title="Sposta giù" aria-label="Sposta giù" ${i === n - 1 ? 'disabled' : ''}>${icon('arrow_downward')}</button>
      <button class="icon-btn" data-act="dup" title="Duplica" aria-label="Duplica">${icon('content_copy')}</button>
      <button class="icon-btn danger" data-act="del" title="Elimina" aria-label="Elimina">${icon('delete')}</button></div></article>`;
}
function renderQuestions(focusIdx) {
  const f = S.form, n = f.fields.length;
  $('#pane-q').innerHTML = `<div class="count-bar"><div class="lbl"><b>Numero di campi</b><span class="muted" style="font-size:.85rem">Regola quante domande vuoi: aggiungi o togli dal fondo</span></div>
      <div class="stepper"><button class="icon-btn" data-act="count-" aria-label="Togli un campo">${icon('remove')}</button><b id="qcount">${n}</b><button class="icon-btn" data-act="count+" aria-label="Aggiungi un campo">${icon('add')}</button></div></div>
    <label class="field" style="margin-top:20px"><span>Descrizione del modulo</span><textarea id="fdesc" maxlength="1000" rows="2" placeholder="Spiega a cosa serve (facoltativa)">${esc(f.description)}</textarea></label>
    ${f.fields.map((q, i) => qHTML(q, i, n)).join('')}
    <button class="btn tonal big" id="addq" style="width:100%">${icon('add')} Aggiungi domanda</button>`;
  $('#fdesc').oninput = (e) => { f.description = e.target.value; markDirty(); renderPreview(); };
  if (focusIdx != null) { const el = $(`.q[data-i="${focusIdx}"] [data-k="label"]`); el?.focus(); el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}
function typeSheet() {
  openSheet(`<h2>Che tipo di domanda?</h2><div class="type-grid">${Object.entries(TYPES).map(([k, t]) => `<button data-type="${k}">${icon(t.icon)}${t.label}</button>`).join('')}</div>`);
}
function bindQuestions() {
  const pane = $('#pane-q'), f = S.form;
  const idx = (el) => +el.closest('.q').dataset.i;
  const refresh = (focus) => { renderQuestions(focus); renderPreview(); markDirty(); };
  pane.addEventListener('input', (e) => {
    const k = e.target.dataset.k, qEl = e.target.closest('.q'); if (!k || !qEl || k === 'type') return;
    const q = f.fields[idx(e.target)];
    if (k === 'options') q.options = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
    else if (k === 'required') q.required = e.target.checked;
    else q[k] = e.target.value;
    markDirty(); renderPreview();
  });
  pane.addEventListener('change', (e) => {
    if (e.target.dataset.k !== 'type') return;
    const i = idx(e.target), q = f.fields[i], type = e.target.value;
    q.type = type;
    if (TYPES[type].choices && !q.options.length) q.options = ['Opzione 1', 'Opzione 2', 'Opzione 3'];
    if (type === 'rating' || type === 'scale') q.max = Math.min(10, Math.max(3, +q.max || 5));
    if (type === 'section') q.required = false;
    refresh();
  });
  pane.addEventListener('click', async (e) => {
    if (e.target.closest('#addq')) return typeSheet();
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'count+') { f.fields.push(newField('text')); return refresh(f.fields.length - 1); }
    if (a === 'count-') {
      if (!f.fields.length) return;
      const last = f.fields[f.fields.length - 1];
      if ((last.label || last.help) && !(await ask(`Rimuovere l’ultimo campo «${last.label || last.help}»?`, 'Rimuovi'))) return;
      f.fields.pop(); return refresh();
    }
    const i = idx(b), q = f.fields[i];
    if (a === 'up' && i > 0) { [f.fields[i - 1], f.fields[i]] = [f.fields[i], f.fields[i - 1]]; refresh(); }
    if (a === 'down' && i < f.fields.length - 1) { [f.fields[i + 1], f.fields[i]] = [f.fields[i], f.fields[i + 1]]; refresh(); }
    if (a === 'dup') { f.fields.splice(i + 1, 0, { ...clone(q), id: 'q' + rid(6) }); refresh(i + 1); }
    if (a === 'del') { if ((q.label || q.help) && !(await ask(`Eliminare la domanda «${q.label || q.help}»?`))) return; f.fields.splice(i, 1); refresh(); }
    if (a === 'mx-' || a === 'mx+') { q.max = Math.min(10, Math.max(3, (+q.max || 5) + (a === 'mx+' ? 1 : -1))); refresh(); }
  });
  S.onType = (type) => { f.fields.push(newField(type)); refresh(f.fields.length - 1); };
}

/* ---------- Pannello Stile ---------- */
function renderStyle() {
  const f = S.form, t = f.theme;
  const pressed = (v) => `aria-pressed="${v}"`;
  $('#pane-s').innerHTML = `
    <div class="sec"><h3>Colore principale</h3><div class="swatches">
      ${COLORS.map((c) => `<button class="sw" style="--c:${c}" data-color="${c}" ${pressed(t.color.toLowerCase() === c)} aria-label="Colore ${c}">${t.color.toLowerCase() === c ? icon('check') : ''}</button>`).join('')}
      <label class="sw custom" title="Colore personalizzato"><input type="color" id="custom-color" value="${safeColor(t.color)}" aria-label="Colore personalizzato"></label></div></div>
    <div class="sec"><h3>Carattere</h3><div class="chips">${Object.entries(FONTS).map(([k, v]) => `<button class="opt-chip font-opt" style="font-family:${v.css}" data-font="${k}" ${pressed(t.font === k)}>${v.label}</button>`).join('')}</div></div>
    <div class="sec"><h3>Forma delle schede</h3><div class="chips">${Object.entries(SHAPES).map(([k, v]) => `<button class="opt-chip" data-shape="${k}" ${pressed(t.shape === k)}>${v}</button>`).join('')}</div></div>
    <div class="sec"><h3>Sfondo</h3><div class="chips">${Object.entries(BGS).map(([k, v]) => `<button class="opt-chip" data-bg="${k}" ${pressed(t.bg === k)}>${v}</button>`).join('')}
      <label class="switch" style="margin-left:8px"><input type="checkbox" id="dark" ${t.mode === 'dark' ? 'checked' : ''}>Modalità scura</label></div></div>
    <div class="sec"><h3>Copertina</h3><div class="emojis">${EMOJIS.map((e) => `<button data-emoji="${e}" ${pressed(t.emoji === e)} aria-label="${e || 'Nessuna'}">${e || '∅'}</button>`).join('')}</div></div>
    <div class="sec"><h3>Impostazioni</h3>
      <label class="field"><span>Testo del pulsante</span><input id="submitLabel" maxlength="40" value="${esc(f.submitLabel)}"></label>
      <label class="field"><span>Messaggio dopo l’invio</span><textarea id="thanks" maxlength="500" rows="2">${esc(f.thanks)}</textarea></label>
      <label class="switch"><input type="checkbox" id="accept" ${f.acceptResponses !== false ? 'checked' : ''}>Accetta nuove risposte</label>
      <p class="hint" style="margin-top:10px">Pubblicato: ${f.published ? 'sì, chiunque abbia il link può compilarlo.' : 'no, è una bozza visibile solo a te.'}</p></div>`;
}
function bindStyle() {
  const pane = $('#pane-s'), f = S.form, t = f.theme;
  const set = (k, v) => { t[k] = v; renderStyle(); renderPreview(); markDirty(); };
  pane.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.color) set('color', d.color); else if (d.font) set('font', d.font); else if (d.shape) set('shape', d.shape);
    else if (d.bg) set('bg', d.bg); else if (d.emoji !== undefined) set('emoji', d.emoji);
  });
  pane.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'custom-color') { t.color = e.target.value; renderPreview(); markDirty(); }
    if (id === 'submitLabel') { f.submitLabel = e.target.value; renderPreview(); markDirty(); }
    if (id === 'thanks') { f.thanks = e.target.value; markDirty(); }
  });
  pane.addEventListener('change', (e) => {
    const id = e.target.id;
    if (id === 'custom-color') renderStyle();
    if (id === 'dark') set('mode', e.target.checked ? 'dark' : 'light');
    if (id === 'accept') { f.acceptResponses = e.target.checked; markDirty(); }
  });
}

/* ====================================================================
   Vista: compilazione pubblica
   ==================================================================== */
async function viewFill(id, tk) {
  app.innerHTML = '<div class="status-page"><p class="muted">Caricamento…</p></div>';
  const f = await S.store.getForm(id);
  if (tk !== S.token) return;
  const msg = (ic, h, p) => { app.innerHTML = `<div class="status-page">${icon(ic)}<h1>${h}</h1><p class="muted">${p}</p></div>`; };
  if (!f) return msg('search_off', 'Modulo non trovato', 'Il link potrebbe essere sbagliato, oppure il modulo non è più pubblicato.');
  document.title = f.title;
  const isOwner = S.user && f.ownerUid === S.user.uid;
  const closed = f.acceptResponses === false;
  if (closed && !isOwner) return msg('lock', esc(f.title), 'Questo modulo non accetta più risposte.');
  const banner = !f.published ? `<div class="fm-draft">Bozza: questo modulo è visibile solo a te e non può ricevere risposte finché non lo pubblichi.</div>`
    : closed ? `<div class="fm-draft">Le risposte sono chiuse: lo vedi solo tu, in quanto proprietario.</div>` : '';
  const show = () => {
    app.innerHTML = formHTML(f, { full: true, banner });
    const form = $('#fm-form');
    form.addEventListener('input', (e) => { const q = e.target.closest('.fm-q'); if (q?.classList.contains('err')) { q.classList.remove('err'); } });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const { answers, errors } = collect(form, f.fields);
      showErrors(app, errors);
      if (Object.keys(errors).length) return;
      if (!f.published || closed) return snack('Il modulo non è attivo: non posso inviare.');
      if (!Object.keys(answers).length) return snack('Compila almeno un campo.');
      const btn = $('.fm-btn', form); btn.disabled = true;
      try { await S.store.submit(f.id, answers); }
      catch (err) { btn.disabled = false; return snack('Invio non riuscito: ' + (err.code || err.message)); }
      app.innerHTML = thanksHTML(f); window.scrollTo(0, 0);
      $('#again').onclick = show;
    };
  };
  show();
}

/* ====================================================================
   Vista: risposte
   ==================================================================== */
const answerText = (v) => (Array.isArray(v) ? v.join(', ') : v ?? '');
function csvEscape(v) { const s = String(answerText(v)); return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function exportCsv(f, rows) {
  const qs = f.fields.filter((q) => q.type !== 'section');
  const head = ['Data', ...qs.map((q) => q.label || 'Domanda')].map(csvEscape).join(';');
  const body = rows.map((r) => [fmtDate(r.createdAt), ...qs.map((q) => r.answers[q.id])].map(csvEscape).join(';'));
  const blob = new Blob(['﻿' + [head, ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = (f.title || 'risposte').replace(/[^\w\-]+/g, '_') + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function summaryHTML(f, rows) {
  const qs = f.fields.filter((q) => q.type !== 'section');
  if (!qs.length) return '<div class="empty"><p>Il modulo non ha domande.</p></div>';
  return qs.map((q, i) => {
    const vals = rows.map((r) => r.answers[q.id]).filter((v) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length));
    const head = `<h3>${i + 1}. ${esc(q.label || 'Domanda senza titolo')}</h3><p class="sub">${vals.length} ${vals.length === 1 ? 'risposta' : 'risposte'}</p>`;
    let body = '';
    if (['radio', 'select', 'checkbox'].includes(q.type)) {
      const c = new Map((q.options || []).map((o) => [o, 0]));
      vals.flat().forEach((v) => c.set(v, (c.get(v) || 0) + 1));
      const max = Math.max(1, ...c.values());
      body = [...c].map(([o, n]) => `<div class="bar"><span class="lab">${esc(o)}</span><span class="track"><i style="width:${(n / max) * 100}%"></i></span><span class="n">${n} · ${vals.length ? Math.round((n / vals.length) * 100) : 0}%</span></div>`).join('');
    } else if (q.type === 'rating' || q.type === 'scale') {
      const m = Math.min(10, Math.max(3, +q.max || 5)), c = Array(m).fill(0); vals.forEach((v) => { if (c[v - 1] !== undefined) c[v - 1]++; });
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0, max = Math.max(1, ...c);
      body = `<p><span class="big-num">${avg ? avg.toFixed(1).replace('.', ',') : '–'}</span><span class="muted">media su ${m}</span></p>` + c.map((n, k) => `<div class="bar"><span class="lab">${q.type === 'rating' ? '★ ' : ''}${k + 1}</span><span class="track"><i style="width:${(n / max) * 100}%"></i></span><span class="n">${n}</span></div>`).join('');
    } else if (q.type === 'number') {
      const nums = vals.filter((v) => typeof v === 'number');
      body = nums.length ? `<p><span class="big-num">${(nums.reduce((a, b) => a + b, 0) / nums.length).toLocaleString('it-IT', { maximumFractionDigits: 2 })}</span><span class="muted">media · min ${Math.min(...nums)} · max ${Math.max(...nums)} · totale ${nums.reduce((a, b) => a + b, 0).toLocaleString('it-IT')}</span></p>` : '';
    } else {
      body = vals.slice(0, 20).map((v) => `<div class="quote">${esc(answerText(v))}</div>`).join('') + (vals.length > 20 ? `<p class="muted">… e altre ${vals.length - 20} (scheda «Risposte»)</p>` : '');
    }
    return `<div class="stat">${head}${body || '<p class="muted">Nessuna risposta.</p>'}</div>`;
  }).join('');
}
function tableHTML(f, rows) {
  const qs = f.fields.filter((q) => q.type !== 'section');
  if (!rows.length) return '<div class="empty">' + icon('inbox') + '<p>Ancora nessuna risposta.</p></div>';
  return `<div class="tbl-wrap"><table><thead><tr><th>Data</th>${qs.map((q) => `<th>${esc(q.label || 'Domanda')}</th>`).join('')}<th></th></tr></thead><tbody>
    ${rows.map((r) => `<tr><td class="when">${fmtDate(r.createdAt)}</td>${qs.map((q) => `<td>${esc(answerText(r.answers[q.id]))}</td>`).join('')}<td><button class="icon-btn danger" data-del="${r.id}" aria-label="Elimina risposta">${icon('delete')}</button></td></tr>`).join('')}</tbody></table></div>`;
}
async function viewResults(id, tk) {
  const f = await S.store.getForm(id);
  if (tk !== S.token) return;
  if (!f || f.ownerUid !== S.user.uid) { app.innerHTML = `<div class="status-page">${icon('search_off')}<h1>Modulo non trovato</h1><p style="margin-top:20px"><a class="btn tonal" href="#/">I miei moduli</a></p></div>`; return; }
  document.title = `Risposte · ${f.title}`;
  let rows = await S.store.responses(id), tab = 'sum';
  if (tk !== S.token) return;
  const paint = () => {
    const today = new Date().toDateString();
    app.innerHTML = `<div class="wrap">
      <div class="ed-top"><a class="icon-btn" href="#/" aria-label="Indietro">${icon('arrow_back')}</a><h1 class="title-input" style="border:0;cursor:default">${esc(f.title)}</h1></div>
      <nav class="tabs"><a href="#/edit/${f.id}">${icon('edit')} Modifica</a><button aria-selected="${tab === 'sum'}" data-tab="sum">${icon('bar_chart')} Riepilogo</button><button aria-selected="${tab === 'tbl'}" data-tab="tbl">${icon('table')} Risposte</button></nav>
      <div class="kpis"><div class="stat"><span class="big-num">${rows.length}</span><span class="muted">risposte totali</span></div>
        <div class="stat"><span class="big-num">${rows.filter((r) => new Date(r.createdAt).toDateString() === today).length}</span><span class="muted">oggi</span></div>
        <div class="stat"><span class="chip ${f.published ? 'ok' : 'warn'}">${f.published ? (f.acceptResponses === false ? 'Chiuso' : 'Aperto') : 'Bozza'}</span></div></div>
      <div class="toolbar"><button class="btn tonal" id="refresh">${icon('refresh')} Aggiorna</button><button class="btn tonal" id="csv" ${rows.length ? '' : 'disabled'}>${icon('download')} Esporta CSV</button><button class="btn outline" id="link">${icon('link')} Copia link</button></div>
      ${tab === 'sum' ? summaryHTML(f, rows) : tableHTML(f, rows)}</div>`;
    $$('.tabs [data-tab]').forEach((b) => b.onclick = () => { tab = b.dataset.tab; paint(); });
    $('#refresh').onclick = async () => { rows = await S.store.responses(id); paint(); snack('Aggiornato'); };
    $('#csv').onclick = () => exportCsv(f, rows);
    $('#link').onclick = () => copy(formUrl(f.id));
    $$('[data-del]').forEach((b) => b.onclick = async () => { if (await ask('Eliminare questa risposta?')) { await S.store.deleteResponse(id, b.dataset.del); rows = rows.filter((r) => r.id !== b.dataset.del); paint(); } });
  };
  paint();
}

/* ====================================================================
   Avvio
   ==================================================================== */
app.addEventListener('click', (e) => {
  if (e.target.closest('#logout')) S.store.signOut();
});
(async function init() {
  if (configured) {
    try { S.store = await makeFirebaseStore(); }
    catch (e) { console.warn('Firebase non raggiungibile, uso la modalità demo:', e); S.store = makeLocalStore(); }
  } else S.store = makeLocalStore();
  S.store.onUser((u) => { const was = S.user?.uid; S.user = u || null; S.authReady = true; if (was !== S.user?.uid || !was) route(); });
})();
