<!-- Copia generata da obsidian/10_Projects/ricettario/00_INDEX.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# Ricettando (repository: Ricettario)

**Stato:** In Sviluppo | **Tipo:** Web App statica (PWA) | **Stack:** JavaScript (nessun build) + Firebase Hosting/Firestore/Auth Google

## Obiettivo
Il ricettario di famiglia: 37 ricette trascritte da un PDF, con ricerca per titolo, ingrediente e testo, ingredienti scalabili per numero di persone, procedimento a passi spuntabili, modalità «Cucina passo passo» e funzionamento offline. Chi ha il ruolo giusto modifica le ricette; i registrati propongono suggerimenti. Il nome dell'app è «Ricettando» (rinominata dopo la creazione del repository).

## Dove vive
| Cosa | Dove |
|---|---|
| Repository | `ronkpunk/Ricettario` (**pubblico**) · produzione `main` · nessun `develop` (un solo ambiente) |
| Ramo predefinito | `main` |
| Cartella locale · dev container | `C:\dev\Ricettario` · `.devcontainer` presente |
| Ambiente cloud (Claude Code) | `ricettario` (da creare) |
| Progetto Claude (le chat) | `ricettario` |
| Ambienti Firebase | **non configurato nel repository**: `.firebaserc` vuoto e `projectId` segnaposto. Dove sia pubblicato il sito: da verificare |
| Attività | GitHub Issues del repository; qui solo quelle in corso |

## Stack Specifico
- Track: nessuno dei quattro: JavaScript puro in `public/`, senza build; PWA con `sw.js` e `manifest.webmanifest`.
- Dati delle ricette in `scripts/recipes.src.mjs`, generati in `public/data/recipes.json` con `npm run build:data`.
- Ha un `CLAUDE.md`, una configurazione MCP Firebase (`.mcp.json`) e un devcontainer.
- **Repository pubblico:** niente dati personali nei file. L'email dell'amministratore compare in `CLAUDE.md`, nelle regole e nella documentazione (vedi task).

## Mappa File (carica solo ciò che serve)
| File | Quando caricarlo |
|------|-----------------|
| `01_ARCHITECTURE.md` | Struttura di `public/`, dati locali e Firestore, demo per Artifact |
| `02_DATA_MODEL.md` | `recipes`, `meta`, `users`, `suggestions`, ruoli |
| `03_FEATURES.md` | Ricerca, scalatura, modalità focus, editor, suggerimenti, ruoli |
| `04_DEV_GUIDE.md` | Comandi, pubblicazione, test delle regole, rami e lacune |

## Task Attuali
> Proposte dalla ricognizione del 21/12/2026: ancora da aprire come issue.
- [ ] Togliere l'email dell'amministratore dai file pubblici (le regole oggi la usano per l'admin di emergenza: serve una alternativa)
- [ ] Verificare dove è pubblicato il sito e registrarlo in `.firebaserc` e nella scheda
- [ ] Aggiornare `docs/gestione-utenti.md` (dice «bozza», ma le regole con i ruoli sono già nel codice)
