<!-- Copia generata da obsidian/00_Core_Knowledge/CORE_DIGEST.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# CORE DIGEST — le regole in una pagina

Riassunto operativo delle note `000…005`. Si legge dopo `00_START_HERE.md` e prima di toccare il codice. Massimo 150 righe.

Il digest non sostituisce le note: se una regola qui manca o sembra in conflitto con una nota, vale la nota. Se due note si contraddicono, non scegliere in silenzio: fermati, dillo al Direttore e segui `CLAUDE.md` del progetto.

## 1. Ruoli (002)
- L'agente è responsabile della qualità «piccola»: sintassi, algoritmi, test, lint, coverage.
- Il Direttore verifica la qualità «grande»: esperienza d'uso, flussi di business, prove esplorative. Non corregge errori di compilazione né scrive codice.
- Se il Direttore trova un bug rifiuta la pull request con un report (passi, comportamento visto, comportamento atteso, log). L'agente scrive prima un test che riproduce il bug (rosso), poi lo corregge (verde), poi riapre la pull request.

## 2. Come si scrive il codice (000)
- **DRY:** una regola o un'informazione ha una sola rappresentazione. Se trovi logica duplicata, fermati, estrai l'astrazione, poi continua.
- **KISS e YAGNI:** niente estensioni, interfacce o configurazioni «per dopo». Solo ciò che serve ora.
- **Limiti:** funzione ≤ 25 righe, file ≤ 200 righe, massimo 2 livelli di annidamento (usa guard clause e early return).
- **SOLID e dipendenze invertite:** i servizi ricevono le dipendenze (database, logger, HTTP) tramite iniezione e interfacce, non le creano.
- **Livelli:** UI → casi d'uso → dominio puro ← infrastruttura. Il dominio non importa framework, database o rete. La UI non contiene logica di business né chiamate al database.
- **Nomi:** completi e parlanti, niente abbreviazioni. Funzioni con un verbo, classi con un sostantivo, booleani con `is/has/should/can`.
- **Commenti:** solo il «perché» non ovvio (vincolo, workaround). Mai il «cosa».
- **Boy Scout:** nel file che apri, togli import e variabili inutilizzate, semplifica, rinomina; senza cambiare il comportamento.
- Prima di aprire la pull request controlla: DRY, KISS, YAGNI, SRP, DIP, SoC, Boy Scout, nomi. Una sola risposta negativa = rifattorizza.

## 3. Lingua (004 §2)
- **Inglese:** classi, funzioni, variabili, parametri, tabelle e colonne, chiavi di configurazione, rotte API.
- **Italiano:** commenti, JSDoc/XML doc, README, note Obsidian, descrizioni delle pull request, «perché» nei commit.

## 4. Test e qualità (002)
- **TDD obbligatorio.** Prima i test (rossi): percorso normale, casi limite (null, vuoti, fuori range, offline, timeout), eccezioni. Poi il codice, a piccoli passi, finché la suite è tutta verde.
- **Coverage ≥ 80%** sul codice nuovo, righe **e** rami. Esclusi solo configurazioni pure e file `.d.ts`.
- **Lint:** zero errori e zero avvisi. Complessità ciclomatica ≤ 10 per funzione. Massimo 3 parametri per funzione (oltre: un oggetto).
- Plugin nativi (GPS, fotocamera, haptics) non si testano in unit test: si isolano dietro un servizio iniettabile e si simulano; il comportamento reale si prova a mano su dispositivo.
- Prima di dichiarare finito: test, lint e build eseguiti davvero, con l'esito riportato.

## 5. Git (001)
- **Rami stabili:** `main` = produzione, `develop` = integrazione. Nessun push diretto su nessuno dei due, nemmeno forzato.
- **Un solo ambiente:** se il progetto ha un solo ambiente non c'è `develop`. Dove le regole dicono `develop` si legge `main`: ramo `ai/...` da `main`, pull request verso `main`, mai push diretto. La sezione Git di `CLAUDE.md` dice quale caso vale.
- **Ramo di produzione:** `main` in tutti i progetti. `kids-advisor`, `di-scena` e `tartufabile` usano ancora `master` finché non vengono rinominati: il nome reale è nella sezione Git di `CLAUDE.md` del progetto, usa quello.
- **Rami di lavoro:** da `develop` aggiornato, mai lunghi. Nome tutto minuscolo, 3–4 parole: `ai/<tipo>-<progetto>-<descrizione>`, con tipo `feature`, `fix`, `refactor` o `docs` (`docs` per il vault e la documentazione).
- **Una issue = un ramo = una pull request,** verso `develop`. Circa 400 righe di diff al massimo (valore iniziale); di più va spezzato. Il merge è uno squash fatto dal Direttore.
- **Commit atomici, Conventional Commits:** `<tipo>(<ambito>): <descrizione>`. Tipi: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`. Descrizione al presente, minuscola, senza punto finale; il corpo spiega il perché.
- **Pull request:** descrizione con il template della nota 001 §2.2 (cambiamenti, conformità, test e qualità, note per il Direttore). Il Direttore approva e fa il merge.
- **Ciclo:** aggiorna `develop` → crea il ramo `ai/...` → test e codice → lint e test → commit atomici → push e pull request → attesa dell'approvazione.
- **Promozione in produzione** (`develop` → ramo di produzione): la decide solo il Direttore.
- **Prima di modificare file esistenti:** `git status` pulito; se non lo è, chiedi o fai stash.

## 6. Dipendenze (003 §4, 004 §1.2)
- Vietato installare pacchetti o modificare `package.json` / `.csproj` senza approvazione scritta.
- Prima prova con il runtime nativo e con codice tuo. Se serve un pacchetto, chiedi nel formato della nota 003 §4.2: nome, registry, versione, impatto, alternativa interna scartata, verifica di sicurezza.
- Non sovrascrivere configurazioni globali (`package.json`, `tsconfig.json`, …) senza analisi d'impatto e consenso.

## 7. Stack approvato (003 §2)
Ogni progetto dichiara il proprio track in `00_INDEX.md`.
- **A. Angular** (17+, componenti standalone, RxJS con pipe `async`, Signals, `any` vietato).
- **B. React + Vite** (solo componenti funzionali, logica nei custom hook, niente Create React App).
- **C. Ionic + Capacitor** (Angular standalone + Ionic; plugin solo ufficiali o Community; fallback per il browser con `Capacitor.isNativePlatform()`; `npx cap sync` dopo ogni modifica nativa). È il track dei progetti attivi.
- **D. Electron** (solo il processo Main tocca file e database; comunicazione con `contextBridge`; `contextIsolation: true`, `nodeIntegration: false`).
- **.NET/C#:** binario di riferimento per un backend futuro; oggi nessun progetto lo usa.

## 8. Firebase (003 §3, 005 §4)
- Autenticazione con Firebase Auth e guard di rotta basati sullo stato reattivo dell'SDK.
- **Niente query a Firestore nei componenti UI:** passano da servizi o repository dedicati. Query mirate e paginate; persistenza offline configurata.
- **Le regole di sicurezza sono codice di produzione:** default-deny finale (`allow read, write: if false`), nessun `allow ... if true` senza giustificazione scritta in `04_DEV_GUIDE.md`; l'utente non può auto-promuoversi ad admin; il filtro lato client non sostituisce mai la regola.
- Logica sensibile, integrazioni con terzi e lavori pesanti vanno nelle Cloud Functions.
- **Un progetto Firebase per ambiente** (003 §3.4, vincolante per i nuovi progetti): almeno `dev` e `prod`. Più siti hosting in un solo progetto non isolano dati, utenti e regole e non sono un ambiente di sviluppo.
  - `.firebaserc` con gli alias `default`, `prod`, `dev`.
  - `environment.ts` punta al progetto dev, `environment.prod.ts` al prod.
  - Regole, indici, storage e functions sono file unici nel repository, distribuiti su entrambi i progetti dalla CI.
  - Push su `develop` → deploy sul progetto dev; push sul ramo di produzione → deploy sul progetto prod, con account di servizio separati (`FIREBASE_SERVICE_ACCOUNT` e `FIREBASE_SERVICE_ACCOUNT_DEV`).
  - Il ramo di produzione non si modifica a mano: ci si promuove. Rollback = ridistribuire l'ultimo tag valido.
- Il progetto unico con più database Firestore è un compromesso **non approvato** (isola solo Firestore, non Auth né Functions; richiede il piano Blaze). Non si usa nei progetti nuovi.

## 9. Trappole note Ionic e Firebase (005)
- In un'app con `provideIonicAngular()` tutti i `*Controller`, `NavController`, `Platform` e simili si importano da `@ionic/angular/standalone`, mai da `@ionic/angular`. L'errore è `NG0201` e dà una pagina bianca al bootstrap.
- `initializeApp` si chiama subito dopo `bootstrapApplication`, non dentro un `APP_INITIALIZER` asincrono. I servizi dati non entrano nella catena di costruzione di `AppComponent`.
- Deploy delle regole: `firebase deploy --only firestore:rules,storage`. Il deploy dell'hosting non le tocca. L'account di servizio della CI ha bisogno anche del ruolo Firebase Rules Admin.
- `FirestoreService.list()` con un array piatto di filtri fa un OR; per l'AND serve un filtro logico `AND`.
- CI (`ci.yml`): `lint` → `sonarqube` (con `continue-on-error: true`) → `deploy-dev` o `deploy-prod`, ognuno con `needs: [lint]`.

## 10. Dove si costruisce (005 §3)
- Il repository si clona su disco locale (per esempio `C:\dev\<repo>`), non si apre dalla share di rete: Docker non monta percorsi UNC.
- Build e lint si fanno **dentro il dev container** (Linux, Node 22, uguale alla CI). Il `node_modules` del container non si usa dall'host e viceversa.
- Il vault Obsidian non è visibile dal container: una sessione nel container produce il testo e lo passa al Direttore, oppure apre una pull request sul vault.
- Una sessione Claude sull'host e una nel container sono isolate: non si guidano a vicenda.

## 11. Come si lavora e si risponde (004)
- Prima di scrivere codice, controlla di aver letto questo digest e l'indice del progetto. Il nuovo codice non contraddice le decisioni già prese, salvo un refactoring chiesto dal Direttore.
- **Modifiche mirate:** niente riscritture di interi file per cambiare poche righe.
- **Nessuna invenzione:** solo API, classi e opzioni che esistono davvero. Se non sei sicuro, dillo o chiedi.
- **Soluzioni non banali:** spiega la causa radice, la soluzione scelta e i compromessi, in italiano, così il Direttore decide con cognizione.

## 12. Dove approfondire
| Argomento | Nota |
|---|---|
| Principi, architettura, boy scout | `000_Core_Programming_Principles.md` |
| Rami, pull request, commit, template PR | `001_Git_and_Commit_Standards.md` |
| TDD, coverage, ruolo del Direttore | `002_Testing_and_QA_Guidelines.md` |
| Stack, Firebase, ambienti, dipendenze | `003_Tech_Stack_and_Environment.md` |
| Lingua, sicurezza operativa, comunicazione | `004_AI_Agent_Directives_and_Behavior_Laws.md` |
| Ionic, regole Firestore, CI, dev container | `005_Ionic_Angular_Firebase_Standalone_Patterns.md` |
| Sviluppo autonomo | `006_Autonomous_Development.md` |
| Controlli automatici | `007_Controlli_Automatici.md` |
