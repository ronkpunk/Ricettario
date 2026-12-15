// Normalizzazione dei servizi: voci libere del sito → slug/etichetta/gruppo canonici.
// Le regole sono valutate in ordine sul testo senza accenti e in minuscolo; la prima che combacia vince.
// Le voci senza regola finiscono comunque nel catalogo (slug dal testo, gruppo dalla categoria del sito) e
// `npm run sync:farmacie` le elenca come "non mappate", così si può aggiungere una regola qui.

export const G = { tamponi: 'Tamponi', analisi: 'Analisi e test', controlli: 'Controlli e telemedicina', vacc: 'Vaccinazioni', servizi: 'Servizi e consulenze', prodotti: 'Prodotti e preparazioni' };

const RULES = [
  // [regex, slug, etichetta, gruppo]
  [/molecolar/, 'tampone-molecolare', 'Tampone molecolare', G.tamponi],
  [/tampone.*covid|covid.*tampone|antigenic/, 'tampone-covid', 'Tampone Covid-19 (rapido)', G.tamponi],
  // COI = «cut off index»: tampone antigenico per il Covid-19 la cui lettura è strumentale e quantitativa (non a vista come il rapido)
  [/tampone.*\bcoi\b/, 'tampone-coi', 'Tampone Covid-19 quantitativo (COI)', G.tamponi],
  [/nasale|orofaring|salivare/, 'tampone-naso-orofaringeo', 'Test su campione nasale, salivare o orofaringeo', G.tamponi],
  [/streptococc|faring|tonsill/, 'tampone-faringeo', 'Tampone faringeo (streptococco)', G.tamponi],
  [/sierolog/, 'test-sierologico', 'Test sierologico Covid-19', G.analisi],
  [/analisi.*sangue|esami.*sangue|prelievo.*sangue/, 'analisi-sangue', 'Analisi del sangue', G.analisi],
  [/glicemi/, 'glicemia', 'Glicemia', G.analisi],
  [/glicata|emoglobina/, 'emoglobina-glicata', 'Emoglobina glicata', G.analisi],
  [/colesterol/, 'colesterolo', 'Colesterolo', G.analisi],
  [/trigliceridi/, 'trigliceridi', 'Trigliceridi', G.analisi],
  [/infezioni urinarie|test urin|analisi.*urine|urine/, 'analisi-urine', 'Analisi e test delle urine', G.analisi],
  [/helicobacter/, 'helicobacter', 'Test Helicobacter pylori', G.analisi],
  [/intolleranz/, 'intolleranze', 'Test intolleranze alimentari', G.analisi],
  [/intestin|disbiosi|permeabil/, 'salute-intestino', "Test salute dell'intestino", G.analisi],
  [/colon|retto|sangue occulto/, 'screening-colon-retto', 'Screening colon-retto', G.analisi],
  [/pelle|capell/, 'analisi-pelle-capello', 'Analisi di pelle e capello', G.analisi],
  [/udito|audiom/, 'udito', "Controllo dell'udito", G.controlli],
  [/holter.*cardiac|cardiac.*holter/, 'holter-cardiaco', 'Holter cardiaco', G.controlli],
  [/holter.*pressor|pressor.*holter/, 'holter-pressorio', 'Holter pressorio', G.controlli],
  [/elettrocardiogramma|\becg\b/, 'ecg', 'Elettrocardiogramma (ECG)', G.controlli],
  [/pressione/, 'pressione', 'Misurazione della pressione', G.controlli],
  [/peso/, 'controllo-peso', 'Controllo del peso', G.controlli],
  [/spirometri/, 'spirometria', 'Spirometria', G.controlli],
  [/apnee/, 'apnee-notturne', 'Monitoraggio apnee notturne', G.controlli],
  [/\bcup\b/, 'cup', 'Servizio CUP (prenotazioni)', G.controlli],
  [/antinfluenzal/, 'vaccino-antinfluenzale', 'Vaccinazione antinfluenzale', G.vacc],
  [/vaccin.*covid|covid.*vaccin/, 'vaccino-covid', 'Vaccinazione anti Covid-19', G.vacc],
  [/domicilio/, 'consegna-domicilio', 'Consegna a domicilio', G.servizi],
  [/aderenza/, 'aderenza-terapia', 'Monitoraggio aderenza alla terapia', G.servizi],
  [/foratura|lobi/, 'foratura-orecchie', 'Foratura lobi delle orecchie', G.servizi],
  [/nutrizion/, 'consulenza-nutrizionale', 'Consulenza nutrizionale', G.servizi],
  [/cabina|estetic/, 'cabina-estetica', 'Trattamenti in cabina estetica', G.servizi],
  [/noleggio|elettromedical/, 'noleggio-elettromedicali', 'Noleggio apparecchi elettromedicali', G.servizi],
  [/tricolog/, 'visita-tricologica', 'Visita tricologica', G.servizi],
  [/osteopat/, 'visita-osteopata', 'Visita osteopata', G.servizi],
  [/smaltimento/, 'smaltimento-medicinali', 'Smaltimento medicinali scaduti', G.servizi],
  [/fedelta/, 'carta-fedelta', 'Carta fedeltà', G.servizi],
  [/parcheggio/, 'parcheggio', 'Parcheggio', G.servizi],
  [/consulenz.*personaliz|assistenza personaliz/, 'consulenza-personalizzata', 'Consulenza e assistenza personalizzata', G.servizi],
  [/galenic/, 'preparazioni-galeniche', 'Preparazioni galeniche', G.prodotti],
  [/erboristeri|naturopat/, 'erboristeria-naturopatia', 'Erboristeria e naturopatia', G.prodotti],
  [/ortopedi/, 'ortopedia', 'Ortopedia', G.prodotti],
  [/omeopat|fitoterap/, 'omeopatia-fitoterapia', 'Omeopatia e fitoterapia', G.prodotti],
  [/prodotti sanitari|sanitari/, 'prodotti-sanitari', 'Prodotti sanitari', G.prodotti],
  [/veterinar/, 'prodotti-veterinari', 'Prodotti veterinari', G.prodotti],
  [/dermocosm|cosmetic/, 'dermocosmesi', 'Dermocosmesi e cosmetici', G.prodotti],
  [/celiac|senza glutine/, 'prodotti-celiaci', 'Prodotti per celiaci', G.prodotti],
];

// Categoria del sito → gruppo, per le voci non ancora mappate
const BY_SITE_CATEGORY = { esami: G.analisi, telemedicina: G.controlli, vaccinazioni: G.vacc, 'servizi alla persona': G.servizi };

const CP1252 = { 0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a, 0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c, 0x017e: 0x9e, 0x0178: 0x9f };

/** Il sito a volte serve UTF-8 dentro pagine ISO: «permeabilitÃ e» → «permeabilità e». */
export function fixMojibake(s) {
  if (!/[ÃÂ]/.test(s)) return s;
  try {
    const bytes = Uint8Array.from([...s].map((ch) => { const c = ch.codePointAt(0); return CP1252[c] ?? (c < 256 ? c : NaN); }));
    if (bytes.some(Number.isNaN)) return s;
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch { return s; }
}

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const slugify = (s) => plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const sentence = (s) => (s = s.trim().replace(/\s+/g, ' ')).charAt(0).toUpperCase() + s.slice(1);

export function normalizeService({ category = '', name = '' }) {
  const clean = fixMojibake(name).trim();
  const t = plain(clean);
  for (const [re, slug, label, group] of RULES) if (re.test(t)) return { slug, label, group, mapped: true };
  const group = BY_SITE_CATEGORY[plain(fixMojibake(category)).trim()] || sentence(plain(category) || 'Altri servizi');
  return { slug: slugify(clean), label: sentence(clean), group, mapped: false };
}
