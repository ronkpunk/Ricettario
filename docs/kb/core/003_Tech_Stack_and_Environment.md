<!-- Copia generata da obsidian/00_Core_Knowledge/003_Tech_Stack_and_Environment.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

Questo documento definisce in modo vincolante lo stack tecnologico approvato, le architetture di riferimento e i protocolli di gestione delle dipendenze per tutti i progetti dell'ecosistema. Gli agenti IA devono conformarsi rigorosamente a questi binari tecnologici; è severamente vietato introdurre framework, librerie, runtime o pattern architetturali non esplicitamente autorizzati in questa nota.

---

## 1. Stack Backend ed Ecosistema .NET (C# Moderno)

L'architettura di riferimento per eventuali servizi backend enterprise si basa sulla piattaforma **.NET (v8.0 o superiore)** con linguaggio **C#**. Nessun progetto attivo lo usa oggi (tutti i progetti correnti sono serverless su Firebase o local-first) — questa sezione resta come binario di riferimento per un futuro backend custom.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          API / Presentation Layer                      │
│                (Controllers, Minimal APIs, DTOs, Filters)              │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Application Logic Layer                         │
│             (Interfaces, Application Services, Handlers, CQRS)         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                             Domain Layer                               │
│               (Entities, Value Objects, Domain Exceptions)             │
└───────────────────────────────────▲────────────────────────────────────┘
                                    │ (Inversione di Dipendenza)
                                    │
┌───────────────────────────────────┴────────────────────────────────────┐
│                         Infrastructure Layer                           │
│             (EF Core, Firebase Repository, External Clients)           │
└────────────────────────────────────────────────────────────────────────┘
```

### 1.1 Linee Guida di Sviluppo .NET
*   **Clean Architecture & SoC:** La logica deve essere strutturata in quattro layer separati (Domain, Application, Infrastructure, WebAPI). Il Domain Layer deve essere puro e privo di dipendenze verso librerie esterne o database.
*   **Dependency Injection (DI):** Utilizzare esclusivamente il motore di Dependency Injection nativo di .NET (`Microsoft.Extensions.DependencyInjection`). Tutte le classi di servizio devono essere registrate con il corretto ciclo di vita (`Transient`, `Scoped`, o `Singleton`).
*   **Pattern CQRS / Handlers:** Per la logica applicativa complessa, strutturare le operazioni tramite il pattern CQRS (Command Query Responsibility Segregation). Isolare la logica di business in singoli *Handler* atomici e testabili.
*   **Repository Pattern:** L'accesso ai dati (sia database relazionali che NoSQL) deve essere mediato da interfacce di Repository definite nel livello Application ed implementate nel livello Infrastructure.
*   **Asincronia Mandataria:** Tutte le operazioni di I/O (chiamate a database, richieste di rete, operazioni su file system) devono utilizzare la programmazione asincrona tramite le keyword `async` e `await` e propagare correttamente il `CancellationToken`.

---

## 2. Ecosistema Frontend: Web, Mobile e Desktop

La scelta del framework è vincolata alla natura del progetto, secondo quattro track approvati. Ogni progetto dichiara il proprio track (e gli eventuali override) in `10_Projects/<progetto>/00_INDEX.md`.

### 2.1 Track A: Angular (Enterprise & Structured Apps)
Angular è lo standard per applicazioni a elevata complessità, pannelli amministrativi strutturati e sistemi enterprise.

*   **Versione di Riferimento:** Angular 17+ (preferito l'uso dei componenti *Standalone*).
*   **Programmazione Reattiva:** Utilizzo rigoroso di **RxJS** per la gestione dei flussi di dati asincroni. I componenti devono prediligere l'uso della pipe `async` nei template per evitare memory leak derivanti da sottoscrizioni manuali non rimosse.
*   **Signals:** Utilizzare l'API Angular Signals per la gestione dello stato reattivo locale e per ottimizzare il ciclo di Change Detection.
*   **Tipizzazione Forte:** Divieto assoluto di utilizzo del tipo `any`. Ogni risposta HTTP, form model e stato interno deve essere rigorosamente tipizzato tramite interfacce o tipi TypeScript.

### 2.2 Track B: React + Vite (Fast & Lightweight Apps)
React, accoppiato a Vite, è lo standard per applicazioni web ad alte prestazioni, landing page dinamiche e micro-frontend.

*   **Build Tool:** **Vite** come bundler e development server predefinito. È vietato l'uso di Create React App (CRA).
*   **Functional Components:** Sviluppo basato esclusivamente su componenti funzionali e Hook di React. È vietato l'uso di Class Components.
*   **State Management:**
    *   *Stato Locale:* Utilizzo di `useState` e `useReducer`.
    *   *Stato Globale:* Utilizzo di React Context API per stati leggeri o librerie atomiche pre-approvate (es. Zustand) solo se autorizzate.
    *   *Server State:* Utilizzo di React Query (TanStack Query) per la sincronizzazione dello stato asincrono con le API backend.
*   **Custom Hooks:** Tutta la logica di business, il fetching dei dati e la manipolazione dello stato devono essere estratti dai componenti grafici e isolati in Custom Hook dedicati (es. `useAuth`, `useCardGenerator`).

### 2.3 Track C: Ionic + Capacitor (Mobile & Cross-Platform Apps)
Track dominante nel portfolio attuale (di-scena, kids-advisor, tartufabile). Si applica ad app che richiedono accesso nativo al device (GPS, fotocamera, notifiche) e/o distribuzione su App Store/Play Store mantenendo un'unica codebase web.

*   **Base:** Angular standalone components (stesse regole del Track A) + componenti UI Ionic + Capacitor come bridge nativo.
*   **Plugin nativi:** usare solo plugin ufficiali Capacitor o Capacitor Community. Ogni permesso nativo dichiarato (`AndroidManifest.xml` / `Info.plist`) deve avere un commento che ne spiega la necessità.
*   **Graceful degradation:** ogni chiamata a un plugin nativo deve avere un fallback per l'esecuzione in browser/PWA — usare `Capacitor.isNativePlatform()` per il branching, mai assumere che il plugin nativo sia sempre disponibile.
*   **Testabilità:** i plugin nativi (GPS, fotocamera, haptics) non sono testabili in unit test — isolarli dietro un servizio/interfaccia iniettabile e mockarla nei test. Il comportamento nativo reale si valida solo manualmente su device/emulatore.
*   **Sync obbligatorio:** dopo ogni modifica a plugin o configurazione nativa, `npx cap sync` prima di qualsiasi build nativo.

### 2.4 Track D: Electron (Cross-Platform Desktop Apps)
Per applicazioni desktop offline/local-first che necessitano di filesystem, DB locale o hardware, senza dipendere da un backend cloud (es. educards-factory).

*   **Main vs Renderer:** solo il Main process (Node.js) può accedere a filesystem, DB e API di sistema. Il Renderer (Angular/React su Chromium) non deve **mai** importare moduli Node.js direttamente.
*   **IPC sicuro:** ogni comunicazione Main↔Renderer passa da `contextBridge` + `ipcRenderer.invoke`, con `contextIsolation: true` e `nodeIntegration: false` sempre attivi. Vietato disabilitare `contextIsolation` per comodità.
*   **Persistenza locale:** preferire SQLite (`better-sqlite3` + TypeORM) per dati strutturati locali; nessuna chiamata di rete non dichiarata esplicitamente nel `04_DEV_GUIDE.md` del progetto.
*   **Packaging:** usare esclusivamente lo strumento di build dichiarato nel `04_DEV_GUIDE.md` del progetto (es. `electron-builder`); non introdurre un nuovo tool senza approvazione.
*   **Testing:** il Main process si testa con unit test Node standard (Vitest/Jest); il Renderer segue le regole del Track A o B a seconda del framework usato.

---

## 3. Servizi Cloud, Persistenza e Autenticazione (Firebase)

Firebase costituisce la suite di servizi cloud serverless di riferimento per la persistenza in tempo reale, la gestione degli utenti e l'esecuzione di logiche isolate. È il backend di fatto di tutti i progetti web/mobile attuali (Track B e C).

```
┌────────────────────────────────────────────────────────────────────────┐
│                           Client Application                           │
│                  (Angular / React / Ionic Frontend)                    │
└───────┬────────────────────────────────┬────────────────────────┬──────┘
        │                                │                        │
        ▼ (Auth State)                   ▼ (CRUD / Realtime)      ▼ (Serverless)
┌───────────────────────┐        ┌───────────────────────┐        ┌──────────────┐
│ Firebase Auth Service │        │ Firestore Repository  │        │  Cloud       │
│  (JWT, Session, MFA)  │        │ (Offline Persistence) │        │  Functions   │
└───────────────────────┘        └───────────────────────┘        └──────────────┘
```

### 3.1 Firebase Authentication
*   L'autenticazione degli utenti deve essere gestita tramite Firebase Auth.
*   Gli agenti devono implementare Route Guard (in Angular) o componenti di protezione delle rotte (in React) basati sullo stato di autenticazione reattivo fornito dall'SDK di Firebase.

### 3.2 Cloud Firestore & Realtime Database
*   **Isolamento delle Chiamate:** È vietato effettuare query dirette a Firestore all'interno dei componenti UI. Tutte le interazioni con il database NoSQL devono essere incapsulate in servizi di persistenza dedicati (es. `FirestoreUserRepository`).
*   **Ottimizzazione dei Costi (Read/Write):** Scrivere query mirate. Evitare il recupero di intere collezioni quando è possibile utilizzare filtri e paginazione. Implementare strategie di proiezione dei dati per scaricare solo i campi necessari.
*   **Resilienza e Stato Offline:** Configurare esplicitamente la persistenza offline di Firestore per garantire il funzionamento dell'applicazione in condizioni di connettività assente o degradata. Gestire in modo proattivo le eccezioni di rete e i timeout.
*   **Security Rules come codice di produzione:** `firestore.rules` non è un dettaglio infrastrutturale opzionale — ogni regola permissiva (es. `allow read: if true`) deve essere giustificata esplicitamente nel `04_DEV_GUIDE.md` del progetto. Il filtraggio lato client (UI) non sostituisce mai una regola server-side.

### 3.3 Cloud Functions
*   Le logiche sensibili, le integrazioni con API di terze parti (es. Stripe, servizi di invio SMS) e le operazioni pesanti che non possono essere eseguite sul client devono essere isolate in Cloud Functions (Node.js/TypeScript).

### 3.4 Ambienti: un progetto Firebase per ambiente (VINCOLANTE per i nuovi progetti)

> Un progetto Firebase è il confine di isolamento di Firestore (dati + regole + indici),
> Auth (utenti, provider, custom claim), Storage, Cloud Functions, secret/IAM, App Check,
> Analytics, quote e billing. Più **siti hosting** nello stesso progetto isolano **solo** il
> frontend statico — non i dati, non le regole, non le function.

Ogni nuovo progetto nasce con **progetti Firebase separati per ambiente**: almeno `dev` e
`prod` (aggiungere `staging` se il flusso di rilascio lo richiede). È **vietato** usare un
solo progetto con più siti hosting come surrogato dell'ambiente di sviluppo.

- `.firebaserc` con alias: `{ "projects": { "default": "<prod>", "prod": "<prod>", "dev": "<dev>" } }`.
- `src/environments/environment.ts` → config del progetto **dev**;
  `environment.prod.ts` → config del progetto **prod**. Build `development` usa
  `environment.ts`, build `production` usa `environment.prod.ts` (script `build:dev`).
- `firestore.rules` / `firestore.indexes.json` / `storage.rules` / `functions/` sono **file
  unici** nel repo, deployati su **ogni** progetto dalla CI (`--project dev` / `--project prod`).
  Nessuna duplicazione → nessun drift.
- CI: push su `develop` → deploy (hosting + `firestore:rules,indexes` + `storage` [+ `functions`])
  sul progetto **dev**; push su `main` → deploy sul progetto **prod**. Service account
  separati: `FIREBASE_SERVICE_ACCOUNT` (prod) e `FIREBASE_SERVICE_ACCOUNT_DEV` (dev), come
  secret GitHub.
- **Prod è uno stato a cui si promuove** (fast-forward `main ← develop`), mai modificato a
  mano. Rollback = ridistribuire l'ultimo tag git valido sul progetto prod.
- Setup una tantum per progetto: abilitare i provider Auth, aggiungere gli authorized
  domains (`localhost` + `<sito>.web.app`), impostare un budget alert. Entrambi i progetti
  possono restare sul piano gratuito finché non serve Blaze.
- Compromesso NON approvato per i nuovi progetti (solo per casi legacy giustificati):
  progetto unico + Firestore multi-database (`(default)` + `dev`) — isola solo Firestore,
  **non** Auth né Cloud Functions, e richiede Blaze.
- I progetti Track C esistenti (di-scena, kids-advisor, tartufabile) sono in migrazione
  verso questo schema — vedi nota `005` §5. Finché non è fatta la rinomina `master` → `main`,
  questi tre repository usano `master` come ramo di produzione.

---

## 4. Controllo delle Dipendenze e dei Pacchetti (No-Install Directive)

Al fine di garantire la stabilità della codebase, prevenire vulnerabilità di sicurezza (supply chain attacks) e mantenere controllata la dimensione dei bundle applicativi, viene istituito un protocollo rigido per la gestione dei pacchetti di terze parti.

### 4.1 La Regola d'Oro
> **È severamente vietato agli agenti IA installare autonomamente pacchetti NuGet, pacchetti NPM o librerie esterne.**

L'agente IA non deve eseguire comandi come `npm install`, `yarn add`, `dotnet add package` o modificare direttamente i file `package.json` e `.csproj` senza una esplicita approvazione umana.

### 4.2 Protocollo di Richiesta Dipendenze
Se l'agente IA identifica la necessità di utilizzare una libreria esterna per risolvere un problema tecnico, deve seguire questa procedura:

1.  **Analisi delle Alternative Interne:** Verificare se il problema può essere risolto in modo efficiente scrivendo codice custom nel rispetto dei principi DRY e SOLID.
2.  **Formulazione della Richiesta:** L'agente deve presentare una richiesta formale all'utente umano nella chat, strutturata come segue:

```markdown
### 📦 Richiesta di Nuova Dipendenza
- **Nome del Pacchetto:** [es. lodash-es]
- **Registry:** [NPM / NuGet]
- **Versione Richiesta:** [es. 4.17.21]
- **Impatto sul Progetto:** [es. Riduzione del bundle size rispetto a lodash standard, utilità per clonazione profonda di oggetti nel Domain State]
- **Alternativa Custom:** [Spiegazione del perché scrivere una funzione custom non è conveniente in termini di tempo di sviluppo e manutenzione]
- **Verifica di Sicurezza:** [Conferma che il pacchetto è attivamente mantenuto e privo di vulnerabilità note ad alto impatto]
```

3.  **Attesa Autorizzazione:** L'agente deve attendere l'esplicita conferma scritta dell'utente umano prima di procedere all'installazione o all'utilizzo della libreria.
