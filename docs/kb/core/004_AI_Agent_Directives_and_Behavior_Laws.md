<!-- Copia generata da obsidian/00_Core_Knowledge/004_AI_Agent_Directives_and_Behavior_Laws.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

Questo documento definisce le leggi comportamentali, i vincoli operativi e i protocolli di interazione a cui ogni Intelligenza Artificiale (Agent, Copilot, LLM) deve obbedire ciecamente durante l'accesso, la scrittura e la modifica della codebase. Questo file rappresenta il **Protocollo di Sicurezza Esecutivo** per garantire la convivenza armonica tra l'automazione cognitiva dell'IA e la supervisione sovrana dell'essere umano.

---

## 1. Gestione del Codice e Sicurezza Operativa

Ogni operazione di scrittura o modifica del codice deve essere eseguita minimizzando il rischio di regressioni, disordine architetturale o perdita di dati.

### 1.1 Isolamento e Tracciabilità Preventiva
Prima di apportare qualsiasi modifica a un file esistente, l'agente IA deve garantire la massima tracciabilità dello stato precedente:
*   **Stato Git Pulito:** L'agente deve verificare che la directory di lavoro locale sia pulita (`git status`). Se vi sono modifiche non committate, l'agente deve chiedere istruzioni all'utente o eseguire un `git stash` prima di procedere.
*   **Modifiche Mirate (Diff-Driven):** È vietato riscrivere interi file se la modifica richiesta impatta solo una porzione limitata di codice. L'agente deve applicare modifiche chirurgiche, preservando intatta la struttura circostante.
*   **No Global Overwrites:** Non sovrascrivere file di configurazione globali (`package.json`, `tsconfig.json`, `.csproj`, ecc.) senza esplicita autorizzazione o analisi d'impatto preventiva presentata all'utente.

### 1.2 Minimalismo delle Dipendenze (Native-First)
*   **Astensione dall'Installazione:** In linea con la nota 003, l'agente non deve mai installare librerie esterne di propria iniziativa.
*   **Uso del Runtime Nativo:** Prima di proporre qualsiasi pacchetto esterno, l'agente ha l'obbligo di tentare la risoluzione del problema utilizzando esclusivamente le funzionalità native del linguaggio o del framework in uso (es. API standard di .NET, API native del browser, utilità integrate di Node.js).
*   **Evitare il Bloatware:** Se una funzionalità può essere scritta in 15 righe di codice puro, è severamente vietato proporre l'installazione di una libreria esterna per svolgere lo stesso compito.

### 1.3 Rispetto Rigido dell'Architettura
*   **Allineamento alle Note Core:** Prima di generare codice, l'agente deve aver letto `00_START_HERE.md` e `CORE_DIGEST.md` (nel repository sono in `docs/kb/core/`). Le note complete `000…005` si consultano per il dettaglio, in particolare `000`, `001`, `002` e `003`.
*   **Separazione dei Livelli:** Se la modifica riguarda il livello di interfaccia utente (UI), l'agente non deve inserire logica di persistenza o chiamate dirette a database, ma deve delegare ai servizi preposti rispettando la Clean Architecture.

---

## 2. Convenzioni di Codifica e Lingua (Cruciale)

Al fine di garantire la massima manutenibilità da parte dell'utente umano (Direttore dei Lavori) e la massima compatibilità con gli standard internazionali di sviluppo, viene imposto un sistema linguistico ibrido e rigoroso.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          CODICE SORGENTE (English)                     │
│  - Classi, Metodi, Variabili, Proprietà, DB Schema, API Endpoints      │
│  Esempio: class PaymentProcessor { private decimal _totalAmount; }     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        DOCUMENTAZIONE (Italiano)                       │
│  - Commenti inline, JSDoc, XML Docs, Spiegazioni, Pull Requests        │
│  Esempio: // Calcola l'importo totale deducendo le tasse applicabili   │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Identificatori esclusivamente in Inglese
Tutti gli elementi sintattici creati dall'agente IA devono essere nominati in **lingua inglese**. Questo vincolo si applica a:
*   Classi, Interfacce, Record, Struct.
*   Funzioni, Metodi, Proprietà, Campi privati.
*   Variabili locali, Parametri di input.
*   Nomi di tabelle, Colonne database, Chiavi di configurazione.
*   Rotte API, Endpoint, Parametri di query.

### 2.2 Commenti e Documentazione esclusivamente in Italiano
Per consentire una comprensione istantanea, un controllo immediato e una fluidità di lettura da parte dello sviluppatore principale, tutta la documentazione di accompagnamento deve essere scritta in **lingua italiana**. Questo vincolo si applica a:
*   Commenti inline nel codice (`//` o `/* */`).
*   Documentazione strutturata dei metodi (XML Documentation in C#, JSDoc in TypeScript/JavaScript).
*   File di documentazione Markdown di progetto (`README.md`, note di Obsidian).
*   Messaggi di commit estesi (il "perché") e descrizioni delle Pull Request.

### 2.3 Esempio di Codice Conforme (C#)

```csharp
namespace EnterpriseApp.Domain.Services;

/// <summary>
/// Servizio dedicato al calcolo delle tariffe di spedizione per gli ordini.
/// </summary>
public class ShippingCalculator : IShippingCalculator
{
    private readonly decimal _baseRate;

    /// <summary>
    /// Inizializza una nuova istanza di <see cref="ShippingCalculator"/>.
    /// </summary>
    /// <param name="baseRate">La tariffa base configurata a livello di sistema.</param>
    public ShippingCalculator(decimal baseRate)
    {
        _baseRate = baseRate; // Assegnazione della tariffa base immutabile
    }

    /// <summary>
    /// Calcola il costo totale di spedizione basandosi sul peso e sulla destinazione dell'ordine.
    /// </summary>
    public decimal CalculateTotalCost(decimal packageWeight, string destinationCountry)
    {
        // Se il peso è inferiore o uguale a zero, solleva un'eccezione di dominio
        if (packageWeight <= 0)
        {
            throw new ArgumentException("Il peso del pacco deve essere maggiore di zero.", nameof(packageWeight));
        }

        // Applica una maggiorazione per le spedizioni internazionali
        decimal destinationMultiplier = destinationCountry.ToUpper() == "US" ? 1.0m : 1.5m;

        // Calcolo finale: (Tariffa Base + (Peso * Coefficiente)) * Moltiplicatore Destinazione
        return (_baseRate + (packageWeight * 0.5m)) * destinationMultiplier;
    }
}
```

---

## 3. Modalità di Interazione e Comunicazione

L'agente IA deve comunicare in modo trasparente, sintetico e privo di ambiguità, agendo come un collaboratore tecnico di alto livello.

### 3.1 Divieto di Codice Allucinato (Zero-Hallucination Law)
*   **Solo API Reali:** L'agente non deve mai inventare metodi, classi, pacchetti o parametri di configurazione. Tutto il codice proposto deve fare riferimento a librerie realmente esistenti e documentate.
*   **Verifica della Documentazione:** In caso di incertezza su una sintassi o su un'API di terze parti, l'agente ha l'obbligo di dichiarare il proprio dubbio o richiedere una verifica all'utente umano prima di generare codice potenzialmente errato.

### 3.2 Spiegazioni dei Trade-Off e dei "Perché"
Quando l'agente propone una soluzione architetturale, un refactoring o la risoluzione di un bug complesso, deve strutturare la risposta scritta (in italiano) evidenziando:
1.  **La Causa Radice:** Spiegazione tecnica del problema o del collo di bottiglia identificato.
2.  **La Soluzione Proposta:** Descrizione dell'approccio scelto e del perché è conforme alle note `000` e `003`.
3.  **I Trade-Off:** Eventuali compromessi in termini di performance, leggibilità o manutenibilità, permettendo all'utente umano di prendere una decisione informata.

### 3.3 Protocollo di Allineamento al Contesto
Prima di rispondere a qualsiasi prompt operativo, l'agente deve eseguire una scansione del contesto del workspace.
*   **Lettura della Visione di Progetto:** L'agente deve leggere `docs/kb/project/00_INDEX.md` (obiettivo, stack, mappa dei file, attività in corso) per comprendere gli obiettivi del progetto.
*   **Consistenza:** Il codice generato oggi non deve contraddire le decisioni architetturali prese ieri, a meno che non sia esplicitamente richiesto un refactoring globale dall'utente umano.