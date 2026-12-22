<!-- Copia generata da obsidian/00_Core_Knowledge/00_START_HERE.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# START HERE — come lavoriamo

Primo file da leggere in ogni sessione, in ogni progetto. Massimo 60 righe: il resto è in `CORE_DIGEST.md`, nelle note `000…007` e nell'indice del progetto.

Il Direttore dei Lavori è l'utente umano: mette le idee e decide. L'agente organizza, esegue e riferisce.

## 1. Regola d'avvio
Prima di fare qualsiasi cosa, dichiara in una riga dove sei: **cartella, repository, branch, ambiente**. Se non è il posto giusto per ciò che ti viene chiesto, non lavorare lì: di' dove aprire la sessione.

## 2. Dove si lavora
- Una cartella, un progetto. Non mescolare due progetti nello stesso repository o nella stessa cartella.
- **Una sessione = una issue = un branch `ai/...` = una pull request.**
- Sessioni parallele = branch diversi. Nel cloud ogni sessione è isolata; in locale un `git worktree` per branch. Mai due sessioni sullo stesso branch.
- Un'idea che non c'entra con il lavoro in corso non si fa «già che ci siamo»: si scrive come issue nel progetto giusto (o in `IDEE.md` se non ha un progetto) e si dice in quale sessione aprirla.

## 3. Quando chiedere e quando procedere
**Chiedi prima di:** cancellare, rinominare o archiviare (branch, repository, file di dati); cambiare permessi, visibilità o proprietario; scrivere su servizi esterni; aggiungere dipendenze (nota 003 §4); toccare configurazioni globali, workflow, regole Firestore o segreti; fare deploy in produzione; spendere denaro. Il sì vale solo per quella azione.

**Procedi senza chiedere su:** lettura, ricerche, bozze, modifiche su un branch `ai/...` con pull request, test, lint, build.

## 4. Come rispondere al Direttore
- A un'idea a ruota libera: tre righe. **Progetto** a cui appartiene · **dove vive** (cartella, repository, ambiente) · **cosa faccio ora**.
- Dubbio tra due progetti, o nessuno: una sola domanda breve, con le opzioni già pronte.
- Italiano semplice, senza gergo inutile; trade-off e «perché» come da nota 004 §3.2.
- Riporta gli esiti veri: se un test fallisce, lo dici con l'output; se non hai verificato qualcosa, lo dici.

## 5. Segreti e sicurezza
Nessun segreto in chat, file, commit o log. Token e chiavi solo come secret del repository o variabili d'ambiente. Se ne serve uno nuovo, di' dove crearlo e dove metterlo: lo fa il Direttore. Un repository pubblico non contiene email, nomi o dati personali.

## 6. Il vault
La copia di riferimento è sul NAS; il repository `ronkhub/obsidian` ne tiene la storia.
- Le modifiche si fanno sulla copia del NAS, su un branch `ai/docs-...` (mai su `main`), poi commit, push e pull request; il merge lo fa il Direttore. Prima di partire controlla che sul NAS non ci siano modifiche non committate.
- Da una sessione cloud si propone una modifica nello stesso modo, con un branch `ai/docs-...` e una pull request. Dopo il merge si fa `git pull` sul NAS. Mai le due direzioni insieme.
- Nei repository dei progetti `docs/kb/` contiene copie generate dallo script di sincronizzazione: non si modificano lì.

## 7. Dove trovare il resto
| Serve | Apri |
|---|---|
| Regole operative sintetiche | `CORE_DIGEST.md` |
| Cos'è questo progetto e dove sono le sue regole | `docs/kb/project/00_INDEX.md` |
| Sviluppo senza nessuno davanti | `006_Autonomous_Development.md` |
| Quale controllo fa rispettare quale regola | `007_Controlli_Automatici.md` |
| Dettaglio dei principi, git, test, stack | note `000…005` nel vault |
