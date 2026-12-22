# Il Ricettario — istruzioni per Claude Code

Web app statica mobile-first (stile Material, PWA) con le ricette di famiglia, nome dell'app «Ricettando».
JavaScript senza build in `public/` (Firebase Hosting), dati in Firestore, accesso con Google. Struttura in `README.md`.

## Prima di lavorare
- Dichiara in una riga dove sei: cartella, repository, ramo, ambiente.
- Parla italiano semplice. Se la richiesta è dubbia, fai una sola domanda breve.

## Comandi
- `npm run build:data` — rigenera `public/data/recipes.json` da `scripts/recipes.src.mjs`.
- `npm run test:rules` — test delle regole sull'emulatore Firestore (progetto `demo-ricettario`).
- `python3 scripts/build-demo.py` — rigenera `demo/ricettario-demo.html`: obbligatorio dopo modifiche a `public/app.js` o `public/style.css`.
- `npm run setup -- <project-id>` — crea Firestore (eur3), registra l'app web, scrive `.firebaserc` e `public/firebase-config.js`, pubblica regole, indici e Hosting. **Scrive in produzione: lo lancia solo l'utente, mai l'agente.**
- `npm run deploy` — pubblica regole Firestore e Hosting. **Produzione: mai l'agente.**

## Dove finiscono i dati in locale
- `public/app.js` non si collega agli emulatori. Con `projectId` segnaposto in `public/firebase-config.js` usa i dati locali e salva nel browser; con una configurazione vera, anche in locale legge e scrive sulla **produzione**.
- La demo non usa Firebase (dati incorporati). Gli emulatori servono solo ai test delle regole.

## Pubblicazione su Firebase
1. Controlla il login con `firebase login:list`; se manca, l'utente esegue `firebase login --no-localhost`.
2. Progetto Firebase: quello indicato dall'utente, oppure uno nuovo (nome suggerito `ricettario-famiglia`, id univoco) tramite il server MCP `firebase` (`.mcp.json`), dopo il suo sì.
3. L'utente lancia `npm run setup -- <project-id>`.
4. Ricordagli i passi manuali: abilitare **Google** in Authentication e toccare «Importa le ricette su Firestore» nell'app.

## Regole del progetto
- **Repository pubblico:** nessun segreto e nessun dato personale in file, commit, PR o log. Nei commit usa l'indirizzo noreply di GitHub.
- Ruoli in `users/{uid}` (`user` / `editor` / `admin`, stato `active` / `disabled`): lettura delle ricette pubblica; scrivono ricette editor e admin; suggeriscono solo i registrati attivi; solo l'admin gestisce gli utenti. Fa fede `firestore.rules`.
- `.firebaserc` parte vuoto: lo scrive `setup`. Se il CLI lamenta un project id non valido, controlla quel file.
- Non committare `serviceAccount*.json` né chiavi. `public/firebase-config.js` si può committare (configurazione pubblica).
- Nessun framework, nessun build, nessun workflow GitHub.

## Qualità
- Modifiche piccole e solo su ciò che è chiesto; il resto si segnala, non si fa.
- Chiedi prima di cancellare file o rami, aggiungere dipendenze, toccare `firestore.rules` o spendere denaro.
- Se cambiano le regole, `npm run test:rules` deve essere verde.
- Riporta gli esiti veri: un test fallito si mostra con l'output, ciò che non è verificato si dice.

## Git
- Un solo ambiente: `main` (produzione). Lavoro su `ai/<tipo>-ricettario-<descrizione>`.
- Mai push diretti su `main`, mai merge: si apre una pull request e decide l'utente.
- Commit atomici e PR in italiano, identificatori nel codice in inglese.
