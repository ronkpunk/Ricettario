<!-- Copia generata da obsidian/00_Core_Knowledge/006_Autonomous_Development.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# 006 — Sviluppo autonomo (agente senza nessuno davanti)

Vale quando un agente lavora da solo, per esempio avviato da un'etichetta su una issue. Integra la nota 004, che resta valida. I valori numerici sono iniziali e vanno tarati dopo le prime settimane.

## 1. Chi può far partire un lavoro
- Solo il Direttore dei Lavori, mettendo a mano l'etichetta `ai-dev` su una issue. Mai automaticamente su ogni issue, mai su issue aperte da altri.
- Solo su repository privati. Su un repository pubblico nessun workflow si attiva da commenti o issue di terzi.

## 2. Cosa deve esserci nella issue
Compilata dal template `Template_Issue.md`: obiettivo, criteri di accettazione verificabili, aree del codice toccabili, cosa non toccare. Se manca qualcosa di essenziale, l'agente non indovina: commenta con le domande, mette `needs-director` e si ferma.

## 3. Cosa fa l'agente
1. Legge `00_START_HERE.md`, `CORE_DIGEST.md` e `docs/kb/project/00_INDEX.md`.
2. Crea `ai/<tipo>-<progetto>-<descrizione>` da `develop` (da `main` se il progetto ha un solo ambiente).
3. Implementa con test, esegue lint, test e build, commit atomici (Conventional Commits).
4. Apre la pull request verso `develop` (verso `main` se il progetto ha un solo ambiente) con il template compilato e commenta la issue con l'esito.

## 4. Cosa non fa mai
Merge · push su `develop` o su `main` · nuove dipendenze · modifiche a workflow, `.github`, regole Firestore, segreti e configurazioni globali, salvo richiesta esplicita nella issue · lavoro fuori dalle aree indicate nella issue.

## 5. Barriere
| Barriera | Valore iniziale |
|---|---|
| Run contemporanee sulla stessa issue | 1 |
| Run al giorno per repository | 3 |
| Tempo massimo di una run | 30 minuti |
| Turni massimi dell'agente | da fissare nel workflow |
| Dopo un fallimento | commento sulla issue e stop; nessun nuovo tentativo automatico |
| Ogni lancio si registra prima di partire | sì (lezione dei 21.500 run in loop, vedi `hive-worker`) |

## 6. Esito
Il commento finale sulla issue riporta: cosa è stato fatto · output di lint, test e build · cosa non è stato fatto e perché · rischi · prossimo passo suggerito. Se qualcosa non è stato verificato, lo dice.

## 7. Credenziali e costi
- Il lavoro usa il token dell'abbonamento finché si sviluppa, poi la chiave API: cambia il secret, non il workflow.
- Token GitHub con i soli permessi necessari, sui soli repository coinvolti.
- Un tetto di spesa mensile quando si passa alle API.
