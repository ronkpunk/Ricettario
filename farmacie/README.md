# Farmacie di turno

Web app mobile-first: farmacie di turno aperte in un giorno, ordinate per distanza (10 per pagina), con scheda (indirizzo, telefono, orari, note), link a mappa e navigazione, e vista a mappa con la tua posizione. Hosting + Firestore, nessun backend da gestire.

- **Ricerca** per zona/via/CAP (geocoding OpenStreetMap/Nominatim) o pulsante «La mia posizione»; **date picker** con oggi preselezionato (e ‹ › per cambiare giorno).
- `public/` — app statica (JS senza build, stile Material 3; Leaflet, Font Awesome e Roboto in `vendor/`; Firestore letto via REST, nessun SDK).
- Dati: collezione `turni`, un documento per farmacia/giorno `YYYY-MM-DD_<pid>` con nome, indirizzo, tel., orari, note, lat/lng. Lettura pubblica, scrittura solo dallo script (`firestore.rules`).
- **Senza Firebase configurato** (`projectId` vuoto in `public/firebase-config.js`) l'app gira in modalità DEMO con 20 farmacie *fittizie*: `npm run serve`.

## Come funzionano i turni (e l'aggiornamento)
I turni li decidono gli ordini dei farmacisti/ASL e li pubblicano siti come farmaciediturno.org; non c'è un'API ufficiale. Lo script `scripts/update-shifts.mjs` fa: **scarica → normalizza → geocodifica (cache in `data/geocode-cache.json`) → scrive su Firestore**, rimuove i turni spariti e cancella i giorni passati da oltre 7 giorni. Non scrive nulla se la sorgente restituisce 0 farmacie.

Sorgenti (`scripts/sources/`):
- `farmaciediturno` (default, `--cod=58091` = Roma): legge `comune.asp?cod=…` (che elenca *tutte* le farmacie con gli orari di oggi) e tiene solo quelle con la riga «Turno». Il sito pubblica **oggi e domani** (`&domani=1`), quindi lo script prende entrambi i giorni e gira ogni giorno. Le coordinate vengono dalla scheda di ciascuna farmacia e restano in `data/coords-cache.json` (una richiesta per farmacia, la prima volta).
- `file`: legge un JSON (`data/turni.example.json` mostra il formato) — per inserimenti manuali o piano B.

```
npm install
npm run update:dry                                   # prova senza scrivere (data/out/turni.json)
npm run update -- --project=<id>                     # scrive su Firestore (credenziali: GOOGLE_APPLICATION_CREDENTIALS)
npm run update -- --source=file --file=miei.json --days=7
```
**Automatico:** `.github/workflows/farmacie-update-turni.yml` aggiorna i turni ogni giorno e, ogni lunedì, anche servizi e schede (si può lanciare a mano da Actions → «Run workflow»). Servono nel repo il secret `FIREBASE_SERVICE_ACCOUNT` (JSON della chiave di servizio) e la variabile `FIREBASE_PROJECT=farmacie-di-turno-app`. I workflow pianificati partono solo dal **branch predefinito**: va fatto il merge su `main`.

> I dati appartengono a FarmacieDiTurno.org (l'app li cita e linka la scheda di ogni farmacia). Verifica i loro termini d'uso prima di un uso continuativo o pubblico. Se il layout del sito cambia, `npm test` e `update:dry` mostrano subito cosa non torna: ritocca `parse()`.

## Servizi e schede (collezioni `farmacie` e `servizi`)
`npm run crawl` scandaglia **tutte** le farmacie del comune (824 a Roma): per ognuna scarica la scheda (coordinate) e la pagina dei servizi, in modo gentile (~4 richieste/s) e incrementale (`data/crawl-cache.json`, rinfrescata dopo 30 giorni; `--refresh` forza). `npm run sync:farmacie` normalizza le voci libere del sito (es. «Ricerca dello Streptococco» → *Tampone faringeo*; «Prodotti cosmetici» + «Dermocosmesi» → *Dermocosmesi e cosmetici*) tramite `scripts/services.mjs`, raggruppa per servizio e salva:
- `farmacie/{pid}` — scheda della singola farmacia (indirizzo, telefono, coordinate, servizi, link alla fonte);
- `servizi/{slug}` — catalogo: etichetta, gruppo, numero di farmacie e loro `pids`;
- il campo `services` (slug) nei documenti `turni`, per i filtri dell'app.
Le voci nuove non ancora mappate vengono comunque salvate (gruppo dalla categoria del sito) ed elencate come «non mappate»: aggiungi una regola in `services.mjs` e rilancia `sync:farmacie`.

## Pubblicare
```
firebase login            # una volta
npm run setup -- <project-id>   # Firestore eur3, regole, Hosting, scrive public/firebase-config.js
```
Poi crea la chiave di servizio (Console → Impostazioni progetto → Account di servizio) e lancia il primo `npm run update`.
