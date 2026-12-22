<!-- Copia generata da obsidian/10_Projects/ricettario/04_DEV_GUIDE.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# Dev Guide - Ricettando

## Setup
```bash
npm install
npx firebase login --no-localhost
npm run setup -- <project-id>   # Firestore eur3, app web, public/firebase-config.js, regole, Hosting
```
Poi, a mano: abilitare **Google** in Authentication e, nell'app, toccare «Importa le ricette su Firestore».

## Comandi principali
```bash
npm run build:data     # rigenera public/data/recipes.json da scripts/recipes.src.mjs
npm run test:rules     # test delle regole sugli emulatori (progetto demo-ricettario)
npm run deploy         # firebase deploy --only firestore:rules,hosting
python3 scripts/build-demo.py   # rigenera demo/ricettario-demo.html
```

## Branch / CI / Ambienti
- Un solo ambiente: **solo `main`** + rami `ai/<tipo>-ricettario-<descrizione>`.
- Nessuna CI. Repository pubblico: nessun workflow attivato da commenti o issue di terzi.

## Sessioni e ambienti
- Cartella locale: `C:\dev\Ricettario` · dev container: `.devcontainer` presente · ambiente cloud: `ricettario`.
- Sessioni in parallelo: un ramo `ai/...` ciascuna.

## Problemi noti
| Problema | Soluzione |
|---|---|
| `.firebaserc` vuoto: il CLI si lamenta del project id | lo scrive `npm run setup -- <project-id>` |
| Sito online non documentato nel repository | verificare in Console Firebase e annotarlo in `.firebaserc` |
| `docs/gestione-utenti.md` è indietro rispetto alle regole | aggiornarlo (issue dedicata) |

## Override convenzioni
- Nessun framework e nessun build: JavaScript puro in `public/` (override del Core 003 §2).
- Repository pubblico: nessuna email, nome o dato personale in codice, regole e documenti.

## Checklist PR
- ✅ `npm run test:rules` verde se si toccano le regole
- ✅ Demo rigenerata se cambiano `app.js` o `style.css`
- ✅ Nessun segreto, nessuna email nel commit
