<!-- Copia generata da obsidian/10_Projects/ricettario/02_DATA_MODEL.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# Data Model - Ricettando

Firestore. Dal codice delle regole e dalle note del repository.

## recipes/{id}
Una ricetta, con i campi: `id`, `num`, `title`, `subtitle`, `cat` (categoria), `emoji`, `servings`, `servingsLabel`, `servingsGuess` (dose base stimata, segnalata dall'app), `intro`, `note`, `link`, `tips`, `ingredients` (formato `"250 g farina|nota"`) e `steps`. Lettura pubblica; scrittura solo editor e admin. Le 37 ricette originali sono in `public/data/recipes.json`, insieme all'elenco delle categorie.

## meta/categories
Elenco delle categorie. Lettura pubblica; scrittura editor e admin.

## users/{uid}
- `email`, `displayName`, `photoURL`, `role` (`user` | `editor` | `admin`), `status` (`active` | `disabled`), `createdAt`, `lastLoginAt`
- Creazione: solo il proprio documento, sempre `role: 'user'`, `status: 'active'`, `createdAt == request.time`.
- Aggiornamento: l'utente cambia solo i dati anagrafici e `lastLoginAt`; ruolo e stato solo l'admin.
- Lettura: il proprietario e l'admin. Eliminazione: admin.

## suggestions/{id}
`recipeId`, `proposed` (la ricetta proposta), `comment` (≤ 500 caratteri), `authorUid`, `authorName`, `status` (`pending`), `createdAt`; gli editor aggiungono `reviewedBy`, `reviewedAt`, `reviewNote`. Creazione: utenti registrati e attivi. Lettura: editor e autore.

## Note
- «Disabilitare» un utente toglie i privilegi ma non blocca l'accesso a Firebase Auth (servirebbe Blaze).
- `docs/gestione-utenti.md` descrive anche i suggerimenti degli anonimi; le regole attuali richiedono un utente registrato.
