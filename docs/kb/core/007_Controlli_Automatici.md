<!-- Copia generata da obsidian/00_Core_Knowledge/007_Controlli_Automatici.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# 007 — Controlli automatici

Una regola scritta che nessuno controlla è un desiderio. Questa nota elenca, per ogni regola importante del Core, **chi la fa rispettare**. Serve soprattutto allo sviluppo autonomo (nota 006): senza nessuno davanti, il controllo deve essere una macchina, non una promessa dell'agente.

Stato: **esiste** = presente oggi nei repository (verificato dalle note); **da creare** = non c'è, o non l'ho verificato. Da riempire e correggere repository per repository nel pilota.

## 1. Controlli sul codice (in `ci.yml`, a ogni pull request)
| Regola (nota) | Controllo | Stato |
|---|---|---|
| Lint a zero errori e zero avvisi (002) | job `lint` | esiste nei tre repository Track C (005 §5) |
| Qualità del codice (002, 000) | job `sonarqube` su runner `[self-hosted, lan, sonarqube]`, con `continue-on-error: true` | esiste nei tre repository; non blocca, quindi non fa rispettare nulla da solo |
| Funzione ≤ 25 righe, file ≤ 200, annidamento ≤ 2, ≤ 3 parametri, complessità ≤ 10 (000, 002) | regole ESLint `max-lines-per-function`, `max-lines`, `max-depth`, `max-params`, `complexity` | da creare |
| Niente `any` (003 §2.1) | regola `@typescript-eslint/no-explicit-any` | da creare |
| Coverage ≥ 80% sul codice nuovo (002) | soglia nella configurazione dei test; la CI fallisce sotto soglia | da creare |
| Test verdi (002) | job `test` | da creare |
| La build funziona | job `build` | da creare per le pull request (oggi la build avviene nel deploy) |
| Nessuna dipendenza senza approvazione (003 §4) | controllo che fallisce se una PR cambia `package.json` o il lock senza l'etichetta `deps-approved` | da creare |
| Commit Conventional (001 §3) | `commitlint` sulla pull request | da creare |
| Pull request troppo grande (001) | avviso (non blocco) sopra le 400 righe | da creare |

## 2. Controlli sul repository (impostazioni GitHub)
| Regola | Controllo | Stato |
|---|---|---|
| Nessun push diretto su `main` e `develop` (001 §1.1) | branch protection: pull request obbligatoria, controlli `lint`, `test`, `build` obbligatori, push forzato vietato | da creare, repository per repository |
| Il merge lo fa il Direttore | nessun auto-merge; la pull request non si approva da sé, quindi si richiede solo il controllo verde, non un'approvazione | da creare |
| Segreti fuori dal codice | scansione dei segreti di GitHub: da verificare se è disponibile nel piano per i repository privati | da verificare |
| Repository pubblici senza workflow attivati da terzi | revisione di `.github/workflows/` su tamtam, Ricettario, truffle-calc | da fare |

## 3. Controlli sullo sviluppo autonomo (nota 006)
| Barriera | Controllo | Stato |
|---|---|---|
| Parte solo con l'etichetta `ai-dev` messa dal Direttore | il workflow si avvia solo sull'evento «etichetta aggiunta» e controlla chi l'ha messa | da creare |
| Una sola run per issue | `concurrency` con il numero della issue | da creare |
| Tempo massimo | `timeout-minutes: 30` | da creare |
| Run al giorno per repository | passo iniziale che conta le run del giorno via API e si ferma oltre la soglia | da creare |
| Ogni lancio si registra prima di partire (006 §5) | primo passo del workflow, prima di qualunque altro lavoro: registra il lancio (commento sulla issue e riga di conteggio); il conteggio giornaliero si basa su questo registro | da creare |
| Turni massimi dell'agente (006 §5) | limite di turni passato a Claude Code nel workflow; valore e opzione da fissare nel pilota, leggendo la documentazione attuale di `claude-code-action` | da creare |
| Nessun tentativo automatico dopo un errore | nessun `retry`; commento sulla issue | da creare |
| Permessi minimi | blocco `permissions:` nel workflow, solo `contents`, `pull-requests`, `issues` | da creare |
| Mai su issue di terzi | repository privati; il workflow rifiuta chi non è il Direttore | da creare |

## 4. Resta alla revisione umana
Rispetto dell'architettura a livelli e di SOLID, nomi parlanti, lingua (inglese per gli identificatori, italiano per commenti e documentazione), qualità dei commenti «perché», correttezza dei flussi di business, esperienza d'uso. Il Direttore li verifica sulla pull request e sull'ambiente dev (nota 002 §3).

## 5. Quando una regola non ha un controllo
Si scrive qui come «da creare» e si apre una issue nel repository interessato. Una regola che non si riesce a controllare automaticamente va riletta: o si semplifica, o si dichiara che la verifica è umana (§4).
