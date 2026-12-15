// Adapter per https://www.farmaciediturno.org/comune.asp?cod=<ISTAT>
// La pagina elenca TUTTE le farmacie del comune con gli orari di oggi (o di domani con &domani=1);
// quelle di turno hanno la riga "Turno: …" (o "Turno*: …" = con reperibilità) e/o lo stato TURNO.
// Le coordinate si leggono dalla scheda della farmacia (punto di scatto della foto, vicino all'ingresso)
// e restano in data/coords-cache.json, così ogni farmacia si scarica una volta sola.
import * as cheerio from 'cheerio';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { normHours, isNight } from '../lib.mjs';

export const BASE = 'https://www.farmaciediturno.org';
const UA = 'Mozilla/5.0 (compatible; farmacie-di-turno-updater/1.0)';
const COORDS = new URL('../../data/coords-cache.json', import.meta.url);
const coords = existsSync(COORDS) ? JSON.parse(readFileSync(COORDS, 'utf8')) : {};

const title = (s) => s.toLowerCase().replace(/(^|[\s'’.(/-])([a-zà-ÿ])/g, (_, a, b) => a + b.toUpperCase());
const clean = (s) => s.replace(/\s+/g, ' ').trim();

/** Data "di oggi" dichiarata dalla pagina (gg/mm/aaaa → aaaa-mm-gg). */
export function pageDate(html) {
  const m = /di oggi (\d{2})\/(\d{2})\/(\d{4})/i.exec(html);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

/** Tutte le schede della pagina, con i flag `onDuty`, `hasServices`, `hasOffers`. */
export function parseCards(html, { city, date }) {
  const $ = cheerio.load(html);
  const out = [];
  $('.farmacia-box').each((_, el) => {
    const b = $(el);
    const idf = /idf=(\d+)/.exec(b.find('a[href*="idf="]').attr('href') || '')?.[1];
    const name = title(clean(b.find('.pharmacyname').text()));
    const street = clean(b.find('[itemprop=streetAddress]').text());
    if (!idf || !name || !street) return;
    const addr = b.find('.address').clone();
    addr.find('[itemprop=streetAddress]').remove();
    const zone = clean(addr.contents().first().text()).replace(/^[-–]\s*/, ''); // es. "- ESQUILINO"
    const cap = /\b(\d{5})\b/.exec(b.find('[itemprop=addressLocality]').text())?.[1] || '';
    const status = clean(b.find('.btorario').text()).toUpperCase(); // APERTA | CHIUSA | TURNO

    const orario = b.find('.orario').clone();
    orario.find('br').replaceWith('\n');
    const lines = orario.text().split('\n').map(clean).filter(Boolean);
    const aperturaTxt = lines.find((l) => /^apertura/i.test(l)) || '';
    const turnoTxt = lines.find((l) => /^turno/i.test(l)) || '';
    const reperibile = /^turno\*/i.test(turnoTxt);
    const onDuty = !!turnoTxt || status === 'TURNO';

    const turno = normHours(turnoTxt);
    const apertura = normHours(aperturaTxt);
    const h24 = /tutto il giorno/i.test(turnoTxt);
    const phone = (b.find('a[href^="tel:"]').attr('href') || '').replace(/^tel:/, '');
    const notes = [];
    if (h24) notes.push('Turno per tutto il giorno, fino a domani');
    if (reperibile) notes.push('Se non risponde, potrebbe essere raggiungibile tramite il numero di reperibilità sul cartello turni fuori dalla farmacia');
    out.push({
      pid: `f${idf}`, idf, name, address: street, zone, cap, city, phone,
      turno, apertura, hours: [...new Set([...turno, ...apertura])],
      h24, night: isNight(turno), onCall: reperibile, note: notes.join('. '),
      url: `${BASE}/farmacia.asp?idf=${idf}`, date, onDuty,
      hasServices: !!b.find('a[href*="servizifarmacia"]').length, hasOffers: !!b.find('a[href*="offertefarmacia"]').length,
    });
  });
  return out;
}

/** Solo le farmacie di turno (quelle con la riga «Turno» o stato TURNO). */
export function parse(html, opts) {
  return parseCards(html, opts).filter((r) => r.onDuty).map(({ onDuty, hasServices, hasOffers, ...r }) => r);
}

/** Pagina servizifarmacia.asp → [{ category, name }]. Le righe `td.sf` sono le categorie, `td.bbo` le voci. */
export function parseServices(html) {
  const $ = cheerio.load(html);
  const out = [];
  let category = '';
  $('td.sf, td.bbo').each((_, td) => {
    const t = clean($(td).text());
    if (!t || /^servizi disponibili presso/i.test(t)) return;
    if ($(td).hasClass('sf')) category = t; else out.push({ category, name: t });
  });
  return out;
}

/** Legge lat/lng dalla scheda (link StreetView `viewpoint=lat,lng`). */
export function parseCoords(html) {
  const m = /viewpoint=(-?\d+\.\d+),(-?\d+\.\d+)/.exec(html);
  return m ? { lat: +m[1], lng: +m[2] } : null;
}

export async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
  return new TextDecoder('windows-1252').decode(await r.arrayBuffer());
}

export async function fetchShifts({ cod, city, date }) {
  const today = pageDate(await get(`${BASE}/comune.asp?cod=${cod}`));
  if (!today) throw new Error('Data non trovata nella pagina: il layout del sito è cambiato?');
  const diff = Math.round((new Date(date + 'T12:00Z') - new Date(today + 'T12:00Z')) / 864e5);
  if (diff !== 0 && diff !== 1) { console.log(`${date}: il sito mostra solo oggi (${today}) e domani, salto`); return []; }
  const html = await get(`${BASE}/comune.asp?cod=${cod}${diff === 1 ? '&domani=1' : ''}`);
  const rows = parse(html, { city, date });
  for (const r of rows) {
    if (!(r.idf in coords)) {
      await new Promise((ok) => setTimeout(ok, 400)); // cortesia verso il sito
      try { coords[r.idf] = parseCoords(await get(`${BASE}/farmacia.asp?idf=${r.idf}`)); } catch { continue; }
    }
    if (coords[r.idf]) Object.assign(r, coords[r.idf]);
  }
  writeFileSync(COORDS, JSON.stringify(coords));
  return rows;
}
