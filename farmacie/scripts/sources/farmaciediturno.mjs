// Adapter per https://www.farmaciediturno.org/comune.asp?cod=<ISTAT>
// ATTENZIONE: scritto senza poter vedere l'HTML reale (host non raggiungibile da dove è stato sviluppato).
// Il parser è euristico: lavora sul testo della pagina e raggruppa le righe per farmacia.
// Se il sito cambia o l'estrazione è incompleta, ritocca solo `parse()` (vedi tests/parser.test.mjs).
import * as cheerio from 'cheerio';
import { normHours, isNight, is24h } from '../lib.mjs';

const ADDR = /\b(via|viale|v\.le|piazza|p\.zza|piazzale|largo|corso|vicolo|lungotevere|lungomare|circonvallazione|strada|borgo|salita|rione|località|loc\.)\b/i;
const PHONE = /(?:\+?39[\s.]*)?(?:0\d{1,3}[\s./-]?\d{4,8}|3\d{2}[\s./-]?\d{6,7})/;
const START = /^(?:farmacia|parafarmacia|dott\.?(?:ssa)?\s|dr\.?(?:ssa)?\s|f\.cia)/i;

export function parse(html, { city, date }) {
  const $ = cheerio.load(html);
  $('script,style,noscript,nav,footer,header').remove();
  $('br').replaceWith('\n');
  $('p,div,li,tr,h1,h2,h3,h4,h5,td,article,section').each((_, e) => { $(e).append('\n'); });
  const lines = $('body').text().split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const phonesFromLinks = $('a[href^="tel:"]').length;
  void phonesFromLinks;

  const blocks = [];
  for (const l of lines) {
    if (START.test(l) && l.length < 90 && !ADDR.test(l.split(/[-–,]/)[0] ?? '')) blocks.push([l]);
    else if (blocks.length) blocks.at(-1).push(l);
  }
  const out = [];
  for (const b of blocks) {
    const text = b.join(' | ');
    const addrLine = b.slice(1).find((l) => ADDR.test(l));
    if (!addrLine) continue; // senza indirizzo non è una scheda
    const phone = (text.match(PHONE) || [''])[0].trim();
    const hoursLine = b.filter((l) => /\d{1,2}[:.]\d{2}/.test(l)).join(' ');
    const hours = normHours(hoursLine);
    const note = b.slice(1).filter((l) => l !== addrLine && !PHONE.test(l) && !/\d{1,2}[:.]\d{2}/.test(l) && l.length < 140 && /turno|notturn|festiv|diurn|24|continuat/i.test(l)).join(' · ');
    out.push({
      name: b[0].replace(/\s*[-–]\s*$/, ''),
      address: addrLine.replace(/^(indirizzo|dove)\s*:?\s*/i, '').replace(new RegExp(`,?\\s*${city}\\s*$`, 'i'), ''),
      city, phone, hours, h24: is24h(hours, text), night: isNight(hours) || /notturn/i.test(text), note, date,
    });
  }
  return out;
}

export async function fetchShifts({ cod, city, date }) {
  const url = `https://www.farmaciediturno.org/comune.asp?cod=${cod}`;
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; farmacie-di-turno-updater/1.0)' } });
  if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
  // La pagina mostra i turni del giorno corrente: li associamo alla data richiesta (lo script gira ogni giorno).
  return parse(await r.text(), { city, date });
}
