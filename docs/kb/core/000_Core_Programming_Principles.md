<!-- Copia generata da obsidian/00_Core_Knowledge/000_Core_Programming_Principles.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

Questo documento costituisce la **Costituzione Architetturale** e la base documentale fondamentale di tutta la mente alveare. Qualsiasi agente IA operante su questa codebase deve considerare le regole, i pattern e i vincoli qui descritti come **leggi ingegneristiche assolute e primarie**. 

Nessuna riga di codice deve essere scritta, modificata o approvata se viola anche uno solo dei principi sanciti in questo documento. L'aderenza a questi standard è prioritaria rispetto alla velocità di consegna.

---

## 1. Principi di Sviluppo del Codice (Clean Code)

### 1.1 DRY (Don't Repeat Yourself)
*La duplicazione della conoscenza o della logica è il singolo fattore di degradazione del software più distruttivo.*

#### Definizione Rigorosa
Il principio DRY non si limita alla mera ripetizione di righe di testo o di codice sintatticamente identico. DRY vieta la **duplicazione della logica di business e della conoscenza strutturale** all'interno del sistema. Ogni concetto, regola di validazione, algoritmo o flusso decisionale deve avere una rappresentazione singola, univoca, non ambigua e autorevole all'interno della codebase.

#### Protocollo di Intervento per l'Agente IA
Se durante l'analisi dei requisiti o la scrittura del codice l'agente rileva una logica duplicata (o strutturalmente analoga) in due o più punti, ha l'obbligo di:
1. **Arrestare l'implementazione** della feature corrente.
2. **Eseguire un refactoring preventivo** per estrarre la logica comune in una singola astrazione (servizio, utility, hook, classe helper o funzione pura).
3. **Isolare la dipendenza** e fare in modo che tutti i client utilizzino la nuova astrazione centralizzata.
4. Procedere con lo sviluppo solo dopo aver ripristinato l'integrità del principio DRY.

#### Esempio Applicativo
*   **ANTI-PATTERN (Violazione DRY):** Due servizi diversi (`BillingService` e `SubscriptionService`) che validano autonomamente il formato di una partita IVA estera applicando le stesse espressioni regolari e chiamate API di verifica esterne.
*   **TARGET PATTERN (Aderenza DRY):** Creazione di un Value Object `VatNumber` o di un servizio di dominio isolato `VatValidator` iniettato come dipendenza in entrambi i servizi.

---

### 1.2 KISS (Keep It Simple, Stupid) & YAGNI (You Aren't Gonna Need It)
*La complessità è il debito tecnico più difficile da estinguere. Scrivi codice per gli umani, non per le macchine.*

#### Definizione Rigorosa
*   **KISS:** Una soluzione deve essere la più lineare, leggibile e trasparente possibile. La "brillantezza" algoritmica non deve mai andare a scapito della manutenibilità. Se una logica non può essere compresa in 10 secondi da un ingegnere esterno, è troppo complessa.
*   **YAGNI:** È vietato implementare codice, classi, metodi, parametri, astrazioni o infrastrutture basandosi su speculazioni di futuri requisiti non esplicitamente descritti nelle specifiche correnti.

#### Vincoli Ingegneristici per l'IA
*   **No Speculative Programming:** Non aggiungere punti di estensione, interfacce generiche, o configurazioni dinamiche "perché potrebbero servire nel prossimo sprint". Implementa esclusivamente ciò che serve *ora*.
*   **Riduzione della Complessità Ciclotomatica:** Evitare nidificazioni profonde (massimo 2 livelli di `if`/`loop`). Utilizzare clausole di salvaguardia (*guard clauses*) ed *early returns* per mantenere il flusso lineare.
*   **Dimensioni dei File e delle Funzioni:** Una funzione non deve superare le 25 righe di codice. Un file/modulo non deve superare le 200 righe. Se si superano questi limiti, il modulo va spezzato.

```typescript
// ❌ ANTI-PATTERN: Complessità inutile, mancanza di guard clauses, nidificazione profonda
function processPayment(user: User, amount: number): boolean {
    if (user !== null) {
        if (user.isActive()) {
            if (amount > 0) {
                // Logica di pagamento...
                return true;
            } else {
                throw new Error("Amount must be positive");
            }
        } else {
            return false;
        }
    }
    return false;
}

// ✅ TARGET PATTERN: Semplice, lineare, leggibile, uso di guard clauses
function processPayment(user: User | null, amount: number): boolean {
    if (!user || !user.isActive()) return false;
    if (amount <= 0) throw new Error("Amount must be positive");

    // Logica di pagamento...
    return true;
}
```

---

### 1.3 SOLID Principles
*La fondazione della programmazione orientata agli oggetti e della modularità moderna.*

Ogni modulo, classe o componente deve conformarsi rigorosamente ai cinque principi SOLID:

#### S - Single Responsibility Principle (SRP)
*Un modulo o una classe deve avere una, e una sola, ragione per cambiare.*
*   **Applicazione:** Un componente UI deve occuparsi solo del rendering e dell'interazione utente; non deve conoscere i dettagli delle chiamate HTTP o della formattazione dei dati grezzi. Tutta la logica di business deve essere delegata a servizi esterni o hook dedicati.

#### O - Open/Closed Principle (OCP)
*Le entità software devono essere aperte all'estensione, ma chiuse alla modifica.*
*   **Applicazione:** Se occorre aggiungere un nuovo comportamento (es. un nuovo metodo di pagamento), non si deve modificare il codice del motore di pagamento esistente. Si deve invece definire un'interfaccia comune e implementare una nuova classe che la rispetti (es. Strategy Pattern).

#### L - Liskov Substitution Principle (LSP)
*I sottotipi devono poter essere sostituiti senza alterare la correttezza del programma.*
*   **Applicazione:** Le classi derivate o le implementazioni di un'interfaccia non devono mai lanciare eccezioni impreviste per i metodi ereditati, né alterare il comportamento semantico stabilito dal tipo base.

#### I - Interface Segregation Principle (ISP)
*I client non devono essere costretti a dipendere da interfacce che non usano.*
*   **Applicazione:** Preferire interfacce piccole, atomiche e altamente specializzate rispetto a interfacce monolitiche e generiche. Questo riduce l'accoppiamento e facilita il mocking nei test.

#### D - Dependency Inversion Principle (DIP)
*I moduli di alto livello di un'applicazione non devono dipendere da moduli di basso livello. Entrambi devono dipendere da astrazioni.*
*   **Applicazione:** I servizi di business non devono istanziare direttamente client database, logger o client HTTP (es. `const db = new PostgresClient()`). Devono invece ricevere queste dipendenze tramite inversione del controllo (Dependency Injection), tipizzate tramite interfacce astratte.

---

## 2. Architettura del Software e Modularità

```
   ┌─────────────────────────────────────────────────────────┐
   │                  User Interface (UI)                    │
   │        (Componenti, View, Controller, Presenter)        │
   └────────────────────────────┬────────────────────────────┘
                                │
                                ▼
   ┌─────────────────────────────────────────────────────────┐
   │                Application Logic / Use Cases            │
   │               (Servizi applicativi, Command)            │
   └────────────────────────────┬────────────────────────────┘
                                │
                                ▼
   ┌─────────────────────────────────────────────────────────┐
   │                     Core Domain                         │
   │           (Entità, Value Objects, Domain Services)      │
   └────────────────────────────▲────────────────────────────┘
                                │ (Inversione di Dipendenza)
                                │
   ┌────────────────────────────┴────────────────────────────┐
   │                    Infrastructure                       │
   │         (Database, API Client, Cache, File System)      │
   └─────────────────────────────────────────────────────────┘
```

### 2.1 Clean Architecture & SoC (Separation of Concerns)
L'architettura di ogni progetto deve garantire una separazione netta tra i diversi livelli di astrazione, strutturata secondo i seguenti layer concentrici o isolati:

1.  **Core Domain Layer (Puro):** Contiene le entità di business, le regole di dominio e i tipi fondamentali. Questo livello è **completamente privo di dipendenze esterne**. Non può importare framework, librerie di database, utility di rete o librerie UI. È puro codice computazionale.
2.  **Application Logic / Use Cases Layer:** Coordina il flusso dei dati da e verso il dominio. Implementa i casi d'uso dell'applicazione. Dipende esclusivamente dal Domain Layer.
3.  **Infrastructure Layer:** Contiene le implementazioni concrete delle interfacce definite nei livelli superiori (connessioni ai database, client di terze parti, integrazioni hardware, servizi di messaggistica).
4.  **User Interface (UI) Layer:** La visualizzazione dei dati e la cattura degli input utente. È un mero guscio esterno, intercambiabile senza impatto sui livelli sottostanti.

---

### 2.2 Accoppiamento Debole (Loose Coupling)
Tutti i moduli devono essere altamente coesi internamente e debolmente accoppiati esternamente.

*   **Boundary Interfaces:** Il passaggio di dati tra il livello di infrastruttura/applicazione e il livello di dominio deve avvenire tramite strutture dati immutabili (DTO - Data Transfer Objects) o interfacce contrattuali ben definite.
*   **Divieto di Accoppiamento Diretto:** È severamente vietato importare moduli concreti di infrastruttura all'interno della logica applicativa. La comunicazione deve avvenire esclusivamente tramite contratti astratti (interfacce/classi astratte).
*   **Testabilità Isolata:** Ogni componente deve essere progettato per essere testato in isolamento totale. Se per testare un servizio è necessario istanziare un database reale o un server di rete, l'architettura è fallimentare. Ogni dipendenza deve poter essere sostituita da un mock o da uno stub durante la fase di test.

---

## 3. Gestione del Debito Tecnico e Manutenibilità

### 3.1 Regola del Boy Scout
*Lascia il parco giochi più pulito di come lo hai trovato.*

Ogni volta che un agente IA apre un file di codice esistente per implementare una feature, correggere un bug o eseguire manutenzione, ha l'obbligo di analizzare il codice circostante ed effettuare micro-refactoring migliorativi che non alterino il comportamento esterno (regressioni escluse tramite test esistenti).

#### Interventi Obbligatori (se rilevati nel file in modifica)
*   Eliminazione di variabili, import o costanti inutilizzate.
*   Semplificazione di costrutti condizionali complessi.
*   Ridenominazione di variabili o funzioni con nomi non conformi agli standard semantici.
*   Scomposizione di funzioni che violano il principio SRP o i limiti di righe di codice.
*   Rimozione di commenti obsoleti o ridondanti.

---

### 3.2 Codice Auto-Esplicativo e Standard di Naming
Il codice deve essere scritto in modo da non richiedere commenti esplicativi per comprenderne il funzionamento sintattico. Il codice stesso è la documentazione.

#### Regole di Naming
*   **Nomi Parlanti e Descrittivi:** Evitare abbreviazioni criptiche (es. `usr`, `temp`, `fn`, `err`). Usare nomi completi che indichino chiaramente lo scopo (es. `activeUserSession`, `temporaryFileDirectory`, `databaseConnectionError`).
*   **Verbi per le Funzioni:** Le funzioni e i metodi devono iniziare con un verbo d'azione (es. `calculateTotalAmount()`, `fetchUserPreferences()`, `isEmailValid()`).
*   **Sostantivi per le Classi:** Le classi e gli oggetti devono essere sostantivi (es. `PaymentProcessor`, `UserSessionManager`).
*   **Booleani Semantici:** Le variabili booleane devono rispondere a domande sì/no e utilizzare prefissi come `is`, `has`, `should`, `can` (es. `isEnabled`, `hasWritePermission`, `shouldRenderButton`).

#### Politica dei Commenti
*   **Commenti "COSA" (VIETATI):** È vietato scrivere commenti che spiegano cosa fa una riga di codice (es. `// Incrementa i di 1`).
*   **Commenti "PERCHÉ" (AMMESSI):** I commenti sono consentiti esclusivamente per spiegare le motivazioni di business o vincoli tecnici non evidenti dietro una specifica scelta algoritmica o workaround (es. `// Utilizziamo questo algoritmo specifico per aggirare una limitazione nota dell'API v2 di Stripe`).

---

## 4. Matrice di Conformità per l'Agente IA

Prima di sottoporre qualsiasi Pull Request, l'agente IA deve auto-compilare mentalmente questa checklist di conformità. Se anche una sola risposta è "No", il codice deve essere rifattorizzato prima della sottomissione.

| Principio | Domanda di Verifica |
| :--- | :--- |
| **DRY** | Ho duplicato logica di business o strutture dati in questo file o in altri file del progetto? |
| **KISS** | Esiste un modo più semplice, con meno righe o meno ramificazioni condizionali, per scrivere questo codice? |
| **YAGNI** | Ho aggiunto codice, metodi o flussi che non sono richiesti dai requisiti attuali? |
| **SRP** | Questa classe/funzione fa una sola cosa ed ha un solo motivo per essere modificata in futuro? |
| **DIP** | Ho importato implementazioni concrete di basso livello all'interno della logica di alto livello? |
| **SoC** | La logica di business è isolata dai dettagli del framework, del database e della UI? |
| **Boy Scout** | Ho migliorato la pulizia del file su cui ho lavorato rispetto al suo stato iniziale? |
| **Naming** | Tutte le variabili, funzioni e classi hanno nomi auto-esplicativi che non richiedono commenti? |