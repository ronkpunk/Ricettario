# Farmacie di turno

Web app mobile-first: farmacie di turno aperte in un giorno, ordinate per distanza (10 per pagina), con scheda (indirizzo, telefono, orari, note), link a mappa e navigazione, e vista a mappa con la tua posizione. Hosting + Firestore, nessun backend da gestire.

- **Ricerca** per zona/via/CAP (geocoding OpenStreetMap/Nominatim) o 📍 posizione del dispositivo; **date picker** con oggi preselezionato (e ‹ › per cambiare giorno).
- `public/` — app statica (JS senza build; Leaflet in `vendor/`; Firestore letto via REST, nessun SDK).
- Dati: collezione `turni`, un documento per farmacia/giorno `YYYY-MM-DD_<pid>` con nome, indirizzo, tel., orari, note, lat/lng. Lettura pubblica, scrittura solo dallo script (`firestore.rules`).
- **Senza Firebase configurato** (`projectId` vuoto in `public/firebase-config.js`) l'app gira in modalità DEMO con 20 farmacie *fittizie*: `npm run serve`.

## Come funzionano i turni (e l'aggiornamento)
I turni li decidono gli ordini dei farmacisti/ASL e li pubblicano siti come farmaciediturno.org; non c'è un'API ufficiale. Lo script `scripts/update-shifts.mjs` fa: **scarica → normalizza → geocodifica (cache in `data/geocode-cache.json`) → scrive su Firestore**, rimuove i turni spariti e cancella i giorni passati da oltre 7 giorni. Non scrive nulla se la sorgente restituisce 0 farmacie.

Sorgenti (`scripts/sources/`):
- `farmaciediturno` (default, `--cod=58091` = Roma): parser euristico, **da verificare sul sito reale** (vedi sotto).
- `file`: legge un JSON (`data/turni.example.json` mostra il formato) — per inserimenti manuali o piano B.

```
npm install
npm run update:dry                                   # prova senza scrivere (data/out/turni.json)
npm run update -- --project=<id>                     # scrive su Firestore (credenziali: GOOGLE_APPLICATION_CREDENTIALS)
npm run update -- --source=file --file=miei.json --days=7
```
**Automatico:** `.github/workflows/farmacie-update-turni.yml` gira ogni giorno. Servono nel repo il secret `FIREBASE_SERVICE_ACCOUNT` (JSON della chiave di servizio) e la variabile `FIREBASE_PROJECT`.

> Nota sul parser: il sito sorgente era irraggiungibile quando è stato scritto, quindi `parse()` in `scripts/sources/farmaciediturno.mjs` è testato solo su un HTML sintetico (`npm test`). Al primo run reale controlla l'output di `update:dry` e, se serve, ritocca `parse()`. Il sito mostra i turni del giorno corrente: per questo lo script gira ogni giorno. Verifica anche i termini d'uso del sito prima di un uso continuativo.

## Pubblicare
```
firebase login            # una volta
npm run setup -- <project-id>   # Firestore eur3, regole, Hosting, scrive public/firebase-config.js
```
Poi crea la chiave di servizio (Console → Impostazioni progetto → Account di servizio) e lancia il primo `npm run update`.
