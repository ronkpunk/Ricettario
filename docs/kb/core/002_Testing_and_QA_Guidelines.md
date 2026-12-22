<!-- Copia generata da obsidian/00_Core_Knowledge/002_Testing_and_QA_Guidelines.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

Questo documento definisce i protocolli di garanzia della qualità (QA) e le metriche di accettazione tecnica a cui ogni agente IA deve attenersi. In questo ecosistema, l'agente IA ha la responsabilità totale della correttezza sintattica, algoritmica e strutturale del codice, mentre l'essere umano agisce esclusivamente come **Direttore dei Lavori e Collaudatore Funzionale ad alto livello**.

---

## 1. Il Flusso di Lavoro TDD (Test-Driven Development) per Agenti

Gli agenti IA hanno il **divieto assoluto e inderogabile** di scrivere codice applicativo, componenti dell'interfaccia utente o logica di business senza aver prima predisposto una rete di salvataggio automatizzata. Lo sviluppo deve seguire un ciclo TDD rigido suddiviso in tre fasi sequenziali.

```
┌────────────────────────────────────────────────────────┐
│  FASE 1: Acquisizione Specifiche (Umano in Obsidian)   │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  FASE 2: Scrittura della Suite di Test (IA - Stato RED)│
│  (Happy Path + Edge Cases + Network/Exceptions)        │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  FASE 3: Scrittura Codice di Business (IA - Stato GREEN)│
│  (Refactoring continuo fino al 100% di superamento)    │
└────────────────────────────────────────────────────────┘
```

### Fase 1: Specifiche Funzionali (Input Umano)
L'utente umano definisce i requisiti, i flussi di business e i criteri di accettazione all'interno delle note di Obsidian. L'agente IA deve analizzare queste specifiche e mappare mentalmente ogni requisito su uno o più scenari di test prima di procedere.

### Fase 2: Generazione della Suite di Test (Stato: RED)
Prima di creare o modificare i file di produzione, l'agente IA deve generare la suite di test unitari e di integrazione. I test devono essere scritti in file isolati rispetto alla logica applicativa. La suite di test deve coprire obbligatoriamente tre categorie di scenari:

1.  **Happy Path (Flusso Standard):** Verifica che il sistema si comporti esattamente come previsto in condizioni nominali (es. inserimento dati corretti, risposte API standard).
2.  **Edge Cases (Casi Limite Strutturali):**
    *   *Assenza di Dati:* Comportamento del sistema con parametri `null`, `undefined`, stringhe vuote o array vuoti.
    *   *Limiti di Input:* Stringhe eccessivamente lunghe, numeri fuori range, formati di data non validi.
    *   *Stato di Connettività:* Gestione dell'offline, timeout di rete, risposte lente del server.
3.  **Gestione delle Eccezioni:** Verifica che i blocchi di errore siano catturati correttamente e che l'applicazione non vada in crash (es. errori 500 dal server, database bloccato).

*In questa fase, l'esecuzione dei test deve fallire (Stato RED) poiché la logica applicativa non è ancora stata implementata.*

### Fase 3: Sviluppo ed Esecuzione (Stato: GREEN)
L'agente IA implementa la logica di business nel codice di produzione con l'unico obiettivo di far passare i test generati nella Fase 2.
*   Il codice deve essere scritto in modo incrementale.
*   L'agente deve far girare la suite di test dopo ogni micro-modifica.
*   Il task è considerato completato a livello logico solo quando il **100% dei test della suite risulta superato con successo (Stato GREEN)**.

---

## 2. Soglie di Code Coverage e Automazione dell'Analisi Statica

La qualità del codice non è un fattore soggettivo, ma viene misurata tramite metriche quantitative rigorose che l'agente IA deve verificare prima di ogni sottomissione.

### 2.1 Target di Code Coverage
*   **Soglia Minima del 80%:** Qualsiasi nuova funzionalità, classe, entità di dominio, servizio o componente generato dall'IA deve presentare una copertura dei test (Code Coverage) pari o superiore all'80%.
*   **Branch Coverage Prioritario:** La copertura non deve limitarsi alle righe di codice eseguite, ma deve garantire che almeno l'80% dei rami decisionali (`if/else`, `switch`, cicli) sia stato attraversato dai test.
*   **Esclusioni Ammesse:** Possono essere esclusi dal calcolo della coverage solo i file di configurazione pura (es. file di configurazione Webpack, Babel) e i file di definizione dei tipi (es. `.d.ts` in TypeScript).

### 2.2 Linter e Controllo di Qualità Automatizzato
Prima di dichiarare un task concluso e aprire una Pull Request, l'agente IA ha l'obbligo di eseguire localmente gli strumenti di analisi statica del codice (linter e analizzatori di qualità) configurati nel progetto (es. ESLint, SonarLint, Pylint, regole Roslyn C#).

L'agente deve garantire il rispetto dei seguenti vincoli:
*   **Zero Warning/Errori di Stile:** Il linter non deve restituire alcun avviso. Lo stile di formattazione deve essere perfettamente allineato alle regole di progetto.
*   **Complessità Ciclotomatica Sotto Controllo:** Nessun metodo o funzione deve superare un punteggio di complessità ciclotomatica pari a **10**. Se uno strumento rileva una complessità superiore, l'agente deve rifattorizzare immediatamente la funzione spezzandola in sotto-funzioni atomiche.
*   **Rilevamento Code Smell:** L'agente deve eliminare attivamente duplicazioni di codice, variabili inutilizzate, parametri di funzione eccessivi (massimo 3 per funzione, altrimenti utilizzare un oggetto di configurazione) e costrutti deprecati.

---

## 3. Il Ruolo dell'Orchestratore Umano (Test Funzionale ed Esplorativo)

La separazione dei ruoli è netta: l'IA si occupa della micro-qualità (sintassi, algoritmi, test unitari), mentre l'essere umano si occupa della macro-qualità (esperienza utente, logica di business ad alto livello, flussi di lavoro reali).

```
┌────────────────────────────────────────────────────────┐
│           Rilevamento Bug da parte dell'Umano          │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│      Rifiuto PR + Report Descrittivo del Bug (Umano)   │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│   Scrittura Nuovo Unit Test per Riprodurre il Bug (IA)  │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│     Correzione Logica + Nuova PR con Test Verdi (IA)   │
└────────────────────────────────────────────────────────┘
```

### 3.1 Validazione ad Alto Livello
L'essere umano non deve mai intervenire per correggere errori di compilazione, bug di runtime, o per scrivere righe di codice correttive. Il suo compito è testare l'applicazione nel suo ambiente di staging/sviluppo locale per verificare:
*   **User Experience (UX):** La fluidità delle transizioni, la coerenza del layout grafico e l'usabilità dell'interfaccia.
*   **Flussi di Business Complessivi:** La corretta integrazione tra i diversi moduli dell'applicazione (es. acquisto di un prodotto, generazione della fattura e invio della notifica email).
*   **Test Esplorativo:** Utilizzare l'applicazione in modo creativo per identificare incongruenze logiche o comportamenti inattesi che non erano stati previsti nelle specifiche iniziali.

### 3.2 Ciclo di Feedback sui Bug (Il Loop di Correzione)
Se l'essere umano individua un bug, un crash o un comportamento non conforme durante il test manuale, deve attivare il seguente protocollo di feedback:

1.  **Rifiuto della PR:** L'utente umano rifiuta la Pull Request aperta dall'agente IA (o richiede modifiche).
2.  **Inserimento del Bug Report:** L'essere umano fornisce all'agente una descrizione chiara del bug, specificando:
    *   I passi esatti per riprodurre l'anomalia.
    *   Il comportamento riscontrato (errato).
    *   Il comportamento atteso (corretto).
    *   Eventuali log di errore visibili in console o a schermo.
3.  **Risoluzione a carico dell'IA:** Ricevuto il report, l'agente IA ha il compito di:
    *   **Creare un nuovo test case** all'interno della suite di test che riproduca esattamente lo scenario fallimentare descritto dall'utente (il test deve risultare inizialmente RED).
    *   Modificare la logica applicativa per risolvere il bug, assicurandosi che il nuovo test e tutti quelli preesistenti diventino verdi (GREEN).
    *   Eseguire nuovamente l'analisi statica e verificare le soglie di coverage.
    *   Effettuare il push e proporre una nuova versione della Pull Request.

---

## 4. Matrice dei Criteri di Accettazione QA

| Categoria | Requisito Minimo | Strumento di Verifica | Responsabilità |
| :--- | :--- | :--- | :--- |
| **Unit Test** | 100% dei test superati (Verdi) | Test Runner di Progetto (Jest, Vitest, JUnit, ecc.) | Agente IA |
| **Code Coverage** | Minimo 80% (Nuovo Codice) | Coverage Report Tool | Agente IA |
| **Analisi Statica** | Zero Errori / Zero Warning | Linter (ESLint, Pylint, ecc.) | Agente IA |
| **Architettura** | Zero violazioni dei principi 000 | Code Review manuale / SonarQube | Agente IA / Umano |
| **Validazione** | Flusso funzionale corretto | Test Manuale ed Esplorativo | Umano |