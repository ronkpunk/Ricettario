<!-- Copia generata da obsidian/00_Core_Knowledge/001_Git_and_Commit_Standards.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

Questo documento definisce i protocolli operativi di Version Control e la strategia di branching a cui ogni agente IA deve attenersi rigorosamente. Git rappresenta il principale meccanismo di sicurezza e controllo (gatekeeping) attraverso il quale l'utente umano supervisiona, valida e approva il codice prodotto dall'IA prima che questo entri in produzione.

---

## 1. Branching Strategy (GitHub Flow Rigido)

La gestione dei rami di codice segue una variante rigorosa del GitHub Flow. L'obiettivo è isolare ogni singola modifica, prevenire conflitti distruttivi e garantire che i rami stabili contengano esclusivamente codice validato.

```
                  [main] (Produzione)
                     ▲
                     │ (Solo tramite Release PR validata da umano)
                     │
                 [develop] (Integrazione / Staging)
                     ▲
                     ├─────────────────────────┐
                     │ (PR e Revisione Umana)  │ (PR e Revisione Umana)
                     │                         │
        [ai/feature-imparacarte-...]   [ai/fix-daylog-...]
```

### 1.1 Branch Stabili Custoditi
*   **`main`**: Rappresenta lo stato corrente del codice in produzione. Nessuna modifica può essere apportata direttamente a questo branch.
*   **`develop`**: Il ramo principale di integrazione e sviluppo. Tutti i nuovi sviluppi confluiscono in questo branch dopo la validazione umana.
*   **DIVIETO ASSOLUTO:** Gli agenti IA hanno il divieto assoluto e inviolabile di effettuare push diretti (sia standard che forzati) su `main` e `develop`. Qualsiasi tentativo di bypassare questo blocco tramite script o configurazioni locali è considerato una violazione critica del protocollo di sicurezza. Il divieto è reso effettivo dalla branch protection su `main` e `develop` (nota `007`).

### 1.2 Feature Branches degli Agenti (Isolamento Atomico)
Ogni singolo task, sotto-task, componente o bugfix assegnato all'IA deve essere sviluppato in un branch dedicato, creato partendo dallo stato più aggiornato di `develop`.

La nomenclatura dei branch deve seguire tassonomicamente e senza eccezioni la seguente struttura:

| Tipo di Task | Prefisso e Pattern | Esempio Reale |
| :--- | :--- | :--- |
| **Nuova Feature** | `ai/feature-[nome-progetto]-[breve-descrizione]` | `ai/feature-imparacarte-card-generator` |
| **Risoluzione Bug** | `ai/fix-[nome-progetto]-[breve-descrizione]` | `ai/fix-daylog-firebase-auth` |
| **Refactoring** | `ai/refactor-[nome-progetto]-[breve-descrizione]` | `ai/refactor-core-api-error-handler` |
| **Documentazione** (anche il vault) | `ai/docs-[nome-progetto]-[breve-descrizione]` | `ai/docs-obsidian-regole-git` |

*Una issue = un branch = una pull request.* Una pull request oltre le 400 righe di diff circa (valore iniziale) va spezzata in più issue. Il merge è uno *squash merge* fatto dal Direttore; il branch si cancella dopo il merge.

*Regole di formattazione del branch:*
*   Solo caratteri minuscoli.
*   Sostituire gli spazi con trattini (`-`).
*   Evitare caratteri speciali o punteggiatura.
*   La `breve-descrizione` deve essere auto-esplicativa e contenere al massimo 3-4 parole chiave.

---

## 2. Politica delle Pull Request (PR) e Validazione Umana

La Pull Request (PR) è l'unico punto di ingresso ammesso per il codice modificato dall'IA verso il branch `develop`. La PR agisce come un checkpoint di sicurezza in cui l'utente umano esercita il controllo totale.

### 2.1 Protocollo di Apertura PR
Completato lo sviluppo sul proprio branch locale e verificato il superamento dei test, l'agente IA deve:
1.  Eseguire il push del proprio branch sul repository remoto.
2.  Inizializzare una Pull Request impostando come target branch exclusively **`develop`**.
3.  Compilare la descrizione della PR utilizzando rigorosamente il template Markdown standardizzato riportato di seguito.

### 2.2 Template Obbligatorio della PR

```markdown
## 📝 1. Cambiamenti Apportati
### 🆕 Nuovi File Creati
- `percorso/del/nuovo_file.ext`: [Breve descrizione dello scopo del file]

### ✏️ File Modificati
- `percorso/del/file_modificato.ext`: [Descrizione dettagliata delle modifiche e della logica tecnica applicata]

---

## 🏗️ 2. Impatto Architetturale e Conformità
- [ ] **Principio DRY (000):** Ho verificato che non sia stata introdotta alcuna duplicazione di logica di business.
- [ ] **Principi SOLID (000):** Le classi/moduli modificati hanno una sola responsabilità e dipendono da astrazioni.
- [ ] **Separation of Concerns (SoC):** La logica di business è mantenuta separata dai dettagli infrastrutturali (UI, DB, API).
- [ ] **Regola del Boy Scout:** Ho ripulito il codice circostante nel file in cui ho operato (rimossi import inutilizzati, migliorato il naming).

*Nota tecnica sulle scelte di design effettuate:*
> [Spiegazione opzionale ma consigliata se sono state prese decisioni architetturali non convenzionali]

---

## ✅ 3. Stato del Testing e Qualità del Codice
- [ ] Tutti gli unit test preesistenti sono verdi.
- [ ] Sono stati scritti nuovi unit test per coprire i flussi introdotti (Happy Path ed Edge Cases).
- [ ] Il code coverage del nuovo modulo è superiore all'80%.
- [ ] L'analisi statica (Linter/SonarLint) è stata eseguita localmente e non presenta errori o code smell.

### Output Sintetico del Test Runner:
```text
[Incollare qui l'output del terminale relativo all'esecuzione dei test]
```

---

## 4. Handoff e Note per il Direttore dei Lavori
- **Aree critiche da revisionare:** [Indicare i punti del codice che richiedono particolare attenzione da parte dell'utente umano]
- **Istruzioni per il test manuale:** [Fornire i passi esatti per testare manualmente la funzionalità]
```

---

## 3. Standard dei Commit (Conventional Commits)

Gli agenti IA devono utilizzare messaggi di commit atomici, descrittivi e conformi allo standard internazionale *Conventional Commits*. Questo garantisce la tracciabilità storica e permette la generazione automatica di changelog.

### 3.1 Formato Standard del Commit
Il messaggio deve essere strutturato come segue:

```text
<tipo>(<ambito>): <descrizione al presente>

[Corpo del commit - Spiegazione dettagliata del PERCHÉ]

[Eventuale Footer - Riferimenti a issue o breaking changes]
```

### 3.2 Tipi di Commit Ammessi
L'agente deve classificare ogni commit usando uno dei seguenti tipi:

*   **`feat`**: Introduzione di una nuova funzionalità (corrisponde a una minor nei sistemi di versionamento semantico).
*   **`fix`**: Risoluzione di un bug (corrisponde a una patch).
*   **`refactor`**: Modifiche al codice che non correggono bug né aggiungono funzionalità (ottimizzazione, DRY, SOLID).
*   **`test`**: Aggiunta, modifica o correzione di test (unitari, integrazione, end-to-end).
*   **`docs`**: Modifiche alla sola documentazione (file markdown, commenti JSDoc/Docstring).
*   **`style`**: Modifiche di formattazione che non influenzano il significato del codice (spaziature, punti e virgola, linter).
*   **`chore`**: Aggiornamenti di configurazioni, build script, dipendenze o package manager (es. npm, pip).

### 3.3 L'Ambito (`scope`)
L'ambito deve essere specificato tra parentesi e deve indicare la parte di codice o il modulo impattato dal commit (es. `auth`, `api`, `database`, `ui-components`, `card-generator`).

### 3.4 Regole per la Redazione del Messaggio
1.  **Tempo Presente:** La descrizione nell'intestazione deve essere scritta al presente indicativo (es. `add card entity` e NON `added card entity` o `adds card entity`).
2.  **Lettera Minuscola:** La descrizione dopo i due punti inizia con la lettera minuscola.
3.  **Niente Punto Finale:** L'intestazione non deve terminare con il punto.
4.  **Spiegare il "Perché" nel Corpo:** Il corpo del commit è obbligatorio per modifiche complesse e deve descrivere il contesto tecnico, le motivazioni della scelta implementativa e le eventuali alternative scartate.

### 3.5 Esempi di Commit Corretti

*   *Esempio 1 (Feature):*
    ```text
    feat(api): add card definition entity and validation

    - Creata l'entità di dominio CardDefinition con validazione dei campi obbligatori.
    - Implementato il value object per il controllo del codice univoco.
    - Perché: Impedisce la persistenza di carte malformate nel database fin dal livello di dominio.
    ```

*   *Esempio 2 (Bug Fix):*
    ```text
    fix(auth): resolve memory leak in token refresh listener

    - Rimosso il listener orfano sull'evento di scadenza della sessione.
    - Implementato il metodo di dispose all'interno del ciclo di smontaggio del componente.
    - Perché: Previene l'accumulo di istanze attive in memoria durante sessioni utente prolungate.
    ```

---

## 4. Flusso di Lavoro Esecutivo per l'Agente IA

Ogni volta che l'agente IA riceve un input operativo, deve eseguire questo ciclo senza deviazioni:

```
[Inizio Task]
   │
   ▼
1. Sincronizza localmente 'develop'
   │
   ▼
2. Crea branch 'ai/...' da 'develop'
   │
   ▼
3. Implementa codice + Scrive Test (TDD)
   │
   ▼
4. Esegue Linter + Unit Test locali (Verifica >80% coverage)
   │
   ▼
5. Esegue commit atomici (Conventional Commits)
   │
   ▼
6. Push su remote + Apre PR verso 'develop' con Template compilato
   │
   ▼
[Attesa Approvazione Umana]
```