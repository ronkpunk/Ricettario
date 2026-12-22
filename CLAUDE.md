# Il Ricettario — istruzioni per Claude Code

Web app statica mobile-first (stile Material, PWA) con le ricette di famiglia, nome dell'app «Ricettando».
JavaScript senza build in `public/` (Firebase Hosting), dati in Firestore, accesso con Google. Repository **pubblico**.

@docs/kb/core/00_START_HERE.md
@docs/kb/core/CORE_DIGEST.md
@docs/kb/project/00_INDEX.md

## Comandi
- `npm run build:data` — rigenera `public/data/recipes.json` da `scripts/recipes.src.mjs`.
- `npm run test:rules` — test delle regole sull'emulatore Firestore (progetto `demo-ricettario`).
- `python3 scripts/build-demo.py` — rigenera `demo/ricettario-demo.html`: obbligatorio dopo modifiche a `public/app.js` o `public/style.css`.
- `npm run setup -- <project-id>` — crea Firestore (eur3), registra l'app web, scrive `.firebaserc` e `public/firebase-config.js`, pubblica regole, indici e Hosting. **Scrive in produzione: lo lancia solo il Direttore, mai l'agente.**
- `npm run deploy` — pubblica regole Firestore e Hosting. **Produzione: mai l'agente.**

## App in locale
- `public/app.js` non si collega agli emulatori. Con `projectId` segnaposto in `public/firebase-config.js` (stato attuale) usa i dati locali e salva nel browser; con una configurazione vera, anche in locale legge e scrive sulla **produzione**.
- La demo non usa Firebase (dati incorporati). Gli emulatori servono solo ai test delle regole.

## Pubblicazione (obiettivo in corso: Firebase + Firestore)
1. Verifica il login: `firebase login:list` (altrimenti il Direttore esegue `firebase login --no-localhost`).
2. Progetto Firebase: quello indicato dal Direttore, oppure uno nuovo (nome suggerito `ricettario-famiglia`, id univoco) tramite il server MCP `firebase` (`.mcp.json`), dopo il suo sì.
3. Il Direttore lancia `npm run setup -- <project-id>`.
4. Ricordagli i passi manuali: abilitare **Google** in Authentication e toccare «Importa le ricette su Firestore» nell'app.

## Regole del progetto
- Ruoli in `users/{uid}` (`user` / `editor` / `admin`, stato `active` / `disabled`): lettura delle ricette pubblica; scrivono ricette editor e admin; suggeriscono solo i registrati attivi; solo l'admin gestisce gli utenti.
- Esiste un admin di emergenza, sempre admin: è definito in `firestore.rules`, funzione `bootAdmin()`. Non copiarne l'indirizzo altrove.
- Nessuna email, nome o dato personale in file, commit, PR o log. Nei commit usa l'indirizzo noreply di GitHub.
- Chiedi prima di toccare `firestore.rules`; dopo la modifica `npm run test:rules` deve essere verde. Progetto completo in `docs/gestione-utenti.md`.
- `.firebaserc` parte vuoto: lo scrive `setup`. Se il CLI lamenta un project id non valido, controlla quel file.
- Non committare `serviceAccount*.json` né chiavi. `public/firebase-config.js` si può committare (configurazione pubblica).
- Nessun framework e nessun build; nessun workflow GitHub.

## Git
- Un solo ambiente: `main` (produzione), nessun `develop`. Lavoro su `ai/<tipo>-ricettario-<descrizione>`; mai push diretti su `main`; il merge lo decide il Direttore.
- Commit e PR in italiano, identificatori in inglese.

## Dove trovare il resto
| File | Contenuto |
|---|---|
| `docs/kb/project/01_ARCHITECTURE.md` | Struttura di `public/`, dati locali e Firestore, demo |
| `docs/kb/project/02_DATA_MODEL.md` | `recipes`, `meta`, `users`, `suggestions`, ruoli |
| `docs/kb/project/03_FEATURES.md` | Ricerca, scalatura, modalità focus, editor, suggerimenti |
| `docs/kb/project/04_DEV_GUIDE.md` | Setup, comandi, rami, problemi noti |
| `README.md` | Struttura, pubblicazione, formato degli ingredienti |

I file in `docs/kb/` sono copie del vault: si modificano nel vault e si risincronizza.
