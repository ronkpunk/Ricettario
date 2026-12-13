import { FIREBASE, COMUNE } from './firebase-config.js';

const PAGE = 10;
const $ = (s) => document.querySelector(s);
const state = { date: today(), pos: null, items: [], page: 1, hl: null };
const DEMO = !FIREBASE.projectId;

/* ---------- utilità ---------- */
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function shiftDate(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}
function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtDist = (d) => (d < 1 ? `${Math.round(d * 10) * 100} m` : `${d.toFixed(1).replace('.', ',')} km`);
const hasCoords = (p) => Number.isFinite(p.lat) && Number.isFinite(p.lng);

/* ---------- dati ---------- */
function decode(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('doubleValue' in v) return v.doubleValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, decode(x)]));
  return null;
}
async function loadShifts(date) {
  if (DEMO) return demoShifts(date);
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents:runQuery`;
  const body = {
    structuredQuery: {
      from: [{ collectionId: 'turni' }],
      where: { fieldFilter: { field: { fieldPath: 'date' }, op: 'EQUAL', value: { stringValue: date } } },
    },
  };
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  const rows = await r.json();
  return rows.filter((x) => x.document).map((x) => decode({ mapValue: { fields: x.document.fields } }));
}
let demoCache;
async function demoShifts(date) {
  demoCache ??= await (await fetch('demo-data.json')).json();
  const n = Math.floor(new Date(date + 'T12:00:00Z') / 864e5);
  return demoCache.filter((_, i) => (i + n) % 3 !== 0).map((p) => ({ ...p, date }));
}

/* ---------- orari ---------- */
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
function openState(p) {
  if (p.date !== today()) return null;
  if (p.h24) return true;
  const now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
  let known = false;
  for (const h of p.hours || []) {
    const m = /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(h);
    if (!m) continue;
    known = true;
    const a = toMin(m[1]), b = toMin(m[2]);
    if (b > a ? cur >= a && cur < b : cur >= a || cur < b) return true;
  }
  return known ? false : null;
}

/* ---------- ordinamento / render ---------- */
function ranked() {
  const list = state.items.map((p) => ({ ...p, dist: state.pos && hasCoords(p) ? km(state.pos, p) : null }));
  list.sort((a, b) => {
    if (a.dist != null && b.dist != null) return a.dist - b.dist;
    if (a.dist != null) return -1;
    if (b.dist != null) return 1;
    return (a.name || '').localeCompare(b.name || '', 'it');
  });
  return list;
}
const navUrl = (p) => hasCoords(p)
  ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=driving`
  : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.address}, ${p.city || COMUNE.nome}`)}`;
const mapUrl = (p) => hasCoords(p)
  ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name}, ${p.address}, ${p.city || COMUNE.nome}`)}`;

function distRow(p) {
  if (p.dist != null || !hasCoords(p)) return '';
  return '<div class="sub info distance"><i class="fa-solid fa-route"></i> <button class="link" data-locate>Mostra la distanza dalla tua posizione</button></div>';
}
function distBadge(p) {
  if (p.dist == null) return '';
  const from = state.pos.label === 'La tua posizione' ? 'dalla tua posizione' : `da ${state.pos.label}`;
  return `<div class="dist" title="${esc(fmtDist(p.dist))} ${esc(from)}, in linea d'aria"><i class="fa-solid fa-route"></i><b>${fmtDist(p.dist)}</b><small>in linea d'aria</small></div>`;
}
const fmtH = (h) => h.replace('-', '–');
function card(p) {
  const open = openState(p);
  const turno = p.turno ?? p.hours ?? [];
  const apertura = p.apertura ?? [];
  const chips = [
    open === true ? '<span class="c open"><i class="fa-solid fa-circle-check"></i>Aperta ora</span>' : open === false ? '<span class="c closed"><i class="fa-solid fa-circle-xmark"></i>Chiusa ora</span>' : '',
    p.h24 ? '<span class="c duty"><i class="fa-solid fa-clock"></i>Turno tutto il giorno</span>' : '',
    ...turno.filter(() => !p.h24).map((h) => `<span class="c duty"><i class="fa-solid fa-clock"></i>Turno ${fmtH(h)}</span>`),
    ...apertura.map((h) => `<span class="c"><i class="fa-solid fa-door-open"></i>Apertura ${fmtH(h)}</span>`),
    p.night ? '<span class="c night"><i class="fa-solid fa-moon"></i>Notturno</span>' : '',
  ].join('');
  const tel = (p.phone || '').trim();
  const telHref = esc(tel.replace(/[^\d+]/g, ''));
  return `<article class="card${state.hl === p.pid ? ' hl' : ''}" data-pid="${esc(p.pid)}">
    <div class="head">
      <div class="avatar"><i class="fa-solid fa-prescription-bottle-medical"></i></div>
      <div class="t">
        <h3>${esc(p.name)}</h3>
        <div class="sub">${esc(p.address)}${p.cap ? `, ${esc(p.cap)}` : ''} ${esc(p.city || '')}${p.zone ? ` · ${esc(p.zone)}` : ''}</div>
        ${distRow(p)}
        ${tel ? `<div class="sub info"><i class="fa-solid fa-phone"></i> <a href="tel:${telHref}">${esc(tel)}</a></div>` : ''}
      </div>
      ${distBadge(p)}
    </div>
    <div class="chips">${chips}</div>
    ${p.note ? `<div class="note"><i class="fa-solid fa-circle-info"></i><span>${esc(p.note)}</span></div>` : ''}
    <div class="actions">
      <a class="btn filled" href="${navUrl(p)}" target="_blank" rel="noopener"><i class="fa-solid fa-diamond-turn-right"></i>Naviga</a>
      ${tel ? `<a class="btn tonal" href="tel:${telHref}"><i class="fa-solid fa-phone"></i>Chiama</a>` : ''}
      <a class="btn tonal" href="${mapUrl(p)}" target="_blank" rel="noopener"><i class="fa-solid fa-map-location-dot"></i>Mappa</a>
      ${hasCoords(p) ? `<button class="btn text" data-focus="${esc(p.pid)}"><i class="fa-solid fa-crosshairs"></i>Sulla mappa</button>` : ''}
    </div>
    ${p.url ? `<a class="src" href="${esc(p.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i>Scheda su FarmacieDiTurno.org</a>` : ''}
  </article>`;
}

function render() {
  const all = ranked();
  const pages = Math.max(1, Math.ceil(all.length / PAGE));
  state.page = Math.min(state.page, pages);
  const from = (state.page - 1) * PAGE;
  const slice = all.slice(from, from + PAGE);
  const when = state.date === today() ? 'oggi' : new Date(state.date + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#summary').textContent = all.length
    ? `${all.length} farmacie di turno ${when === 'oggi' ? 'oggi' : 'il ' + when}${state.pos ? ` · ordinate per distanza da ${state.pos.label}` : ' · cerca una zona o tocca «La mia posizione» per ordinarle per distanza'}`
    : '';
  $('#list').innerHTML = slice.length ? slice.map(card).join('') : '<div class="empty"><i class="fa-solid fa-circle-xmark"></i>Nessuna farmacia di turno per questa data.<br>I turni vengono pubblicati solo per oggi e domani.</div>';
  $('#pager').innerHTML = all.length > PAGE
    ? `<button class="btn" id="pp" ${state.page <= 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i>Prec.</button><span>${from + 1}–${from + slice.length} di ${all.length}</span><button class="btn" id="pn" ${state.page >= pages ? 'disabled' : ''}>Succ.<i class="fa-solid fa-chevron-right"></i></button>`
    : '';
  $('#pp')?.addEventListener('click', () => go(state.page - 1));
  $('#pn')?.addEventListener('click', () => go(state.page + 1));
  drawMap(all, slice);
}
function go(n) { state.page = n; render(); $('#listView').scrollTo({ top: 0 }); }

/* ---------- mappa ---------- */
let map, layer, meMarker;
const markers = new Map();
function initMap() {
  map = L.map('map', { zoomControl: true }).setView(COMUNE.center, 12);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  layer = L.layerGroup().addTo(map);
}
function drawMap(all, slice) {
  if (!map) return;
  layer.clearLayers();
  markers.clear();
  const onPage = new Set(slice.map((p) => p.pid));
  const pts = [];
  for (const p of all.filter(hasCoords)) {
    const on = onPage.has(p.pid);
    const icon = L.divIcon({ className: '', html: `<div class="pin${state.hl === p.pid ? ' on' : ''}"><i class="fa-solid fa-plus"></i></div>`, iconSize: [34, 34], iconAnchor: [4, 34], popupAnchor: [13, -34] });
    const m = L.marker([p.lat, p.lng], { icon, opacity: on ? 1 : 0.65 }).addTo(layer);
    m.bindPopup(`<div class="pop"><h4>${esc(p.name)}</h4>${esc(p.address)}<br>${[...(p.turno ?? p.hours ?? []).map((h) => 'Turno ' + h), ...(p.apertura ?? []).map((h) => 'Apertura ' + h)].map(esc).join('<br>')}<br><a href="${navUrl(p)}" target="_blank" rel="noopener">Naviga</a>${p.phone ? ` · <a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">Chiama</a>` : ''}</div>`);
    m.on('click', () => { state.hl = p.pid; highlightCard(p.pid, all); });
    markers.set(p.pid, m);
    pts.push([p.lat, p.lng]);
  }
  if (state.pos) pts.push([state.pos.lat, state.pos.lng]);
  if (pts.length && !state.fitted) { map.fitBounds(pts.slice(0, 40), { padding: [30, 30], maxZoom: 15 }); }
  setTimeout(() => map.invalidateSize(), 0);
}
function drawMe() {
  if (!map) return;
  meMarker?.remove();
  if (!state.pos) return;
  meMarker = L.marker([state.pos.lat, state.pos.lng], { icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [16, 16] }), zIndexOffset: 1000 }).addTo(map).bindTooltip('Sei qui');
}
function highlightCard(pid, all) {
  const idx = all.findIndex((p) => p.pid === pid);
  if (idx >= 0) { state.page = Math.floor(idx / PAGE) + 1; render(); }
  document.querySelector(`[data-pid="${CSS.escape(pid)}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

/* ---------- posizione e ricerca ---------- */
function setPos(pos, label, fit = true) {
  state.pos = { ...pos, label };
  state.page = 1;
  state.fitted = false;
  render();
  drawMe();
  if (fit && map) {
    const near = ranked().filter((p) => p.dist != null).slice(0, 5).map((p) => [p.lat, p.lng]);
    map.fitBounds([[pos.lat, pos.lng], ...near], { padding: [40, 40], maxZoom: 15 });
    state.fitted = true;
  }
}
function locate({ silent = false } = {}) {
  if (!navigator.geolocation) return silent || alert('Geolocalizzazione non disponibile su questo dispositivo.');
  $('#locate').classList.add('busy');
  navigator.geolocation.getCurrentPosition(
    (g) => { $('#locate').classList.remove('busy'); $('#q').value = ''; $('#clear').hidden = true; setPos({ lat: g.coords.latitude, lng: g.coords.longitude }, 'La tua posizione'); },
    (err) => {
      $('#locate').classList.remove('busy');
      if (silent) return; // all'avvio non disturbiamo: resta il pulsante «Mostra la distanza…»
      alert(err.code === 1
        ? 'Permesso di posizione negato. In Chrome tocca l\'icona accanto all\'indirizzo → Autorizzazioni (o Impostazioni sito) → Posizione → Consenti, poi riprova. Oppure cerca una zona.'
        : 'Non riesco a ottenere la posizione: controlla che la localizzazione del dispositivo sia attiva, oppure cerca una zona.');
    },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
  );
}
async function geocode(q) {
  const u = new URL('https://nominatim.openstreetmap.org/search');
  u.search = new URLSearchParams({ format: 'jsonv2', countrycodes: 'it', limit: '5', 'accept-language': 'it', q: /roma|,/i.test(q) ? q : `${q}, ${COMUNE.nome}` });
  const r = await fetch(u);
  return r.ok ? r.json() : [];
}
async function search(q) {
  const box = $('#suggest');
  box.hidden = true;
  if (!q.trim()) return;
  let res = [];
  try { res = await geocode(q); } catch { /* offline */ }
  if (!res.length) { box.innerHTML = '<li><i class="fa-solid fa-circle-xmark"></i>Nessun risultato</li>'; box.hidden = false; return; }
  if (res.length === 1) return pick(res[0]);
  box.innerHTML = res.map((r, i) => `<li data-i="${i}"><i class="fa-solid fa-location-dot"></i>${esc(r.display_name.split(',').slice(0, 3).join(','))}</li>`).join('');
  box.hidden = false;
  box.onclick = (e) => { const li = e.target.closest('li[data-i]'); if (li) pick(res[li.dataset.i]); };
}
function pick(r) {
  $('#suggest').hidden = true;
  const label = r.display_name.split(',')[0];
  $('#q').value = label;
  $('#clear').hidden = false;
  setPos({ lat: +r.lat, lng: +r.lon }, label);
  switchView('list');
}

/* ---------- caricamento / UI ---------- */
async function reload() {
  $('#list').innerHTML = '<div class="empty">Caricamento…</div>';
  $('#date').value = state.date;
  try {
    state.items = await loadShifts(state.date);
    state.hl = null; state.page = 1; state.fitted = false;
    render();
    drawMe();
  } catch (e) {
    $('#list').innerHTML = `<div class="empty">Impossibile caricare i dati (${esc(e.message)}). Riprova.</div>`;
  }
}
function switchView(v) {
  $('#main').dataset.view = v;
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
  if (v === 'map') setTimeout(() => map.invalidateSize(), 50);
}
function setDate(d) { state.date = d || today(); reload(); }

$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); search($('#q').value); });
$('#locate').addEventListener('click', locate);
$('#q').addEventListener('input', () => { $('#clear').hidden = !$('#q').value; });
$('#clear').addEventListener('click', () => { $('#q').value = ''; $('#clear').hidden = true; $('#suggest').hidden = true; state.pos = null; render(); drawMe(); $('#q').focus(); });
$('#date').addEventListener('change', (e) => setDate(e.target.value));
$('#prev').addEventListener('click', () => setDate(shiftDate(state.date, -1)));
$('#next').addEventListener('click', () => setDate(shiftDate(state.date, 1)));
$('#today').addEventListener('click', () => setDate(today()));
document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
$('#list').addEventListener('click', (e) => {
  if (e.target.closest('[data-locate]')) return locate();
  const pid = e.target.closest('[data-focus]')?.dataset.focus;
  if (!pid) return;
  state.hl = pid;
  switchView('map');
  const m = markers.get(pid);
  setTimeout(() => { map.setView(m.getLatLng(), 16); m.openPopup(); }, 80);
});
document.addEventListener('click', (e) => { if (!e.target.closest('.search')) $('#suggest').hidden = true; });

if (DEMO) {
  const b = $('#banner');
  b.hidden = false;
  b.querySelector('span').textContent = 'Modalità DEMO: farmacie e turni sono dati di prova, non reali. Collega Firebase per i dati veri.';
}
initMap();
reload().then(() => {
  // All'apertura chiediamo la posizione (Chrome mostra il suo avviso), a meno che sia già stata negata.
  const ask = () => locate({ silent: true });
  if (!navigator.permissions) return ask();
  navigator.permissions.query({ name: 'geolocation' }).then((s) => { if (s.state !== 'denied') ask(); }, ask);
});
