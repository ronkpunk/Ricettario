<!-- Copia generata da obsidian/10_Projects/ricettario/03_FEATURES.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# Features - Ricettando

## Consultazione (senza login)
- Indice, ricerca per titolo, ingrediente e testo.
- Ingredienti scalabili per numero di persone; le righe senza numero restano fisse.
- Procedimento a passi spuntabili.
- **Cucina passo passo:** prima gli ingredienti con le dosi scelte, poi un passo alla volta, etichetta «Procedimento 3/9», barra di avanzamento, carattere A− / A+, schermo sempre acceso, scorrimento a destra e sinistra.
- Selettore del tema (automatico, chiaro, scuro); funziona offline (PWA).

## Modifica
- Matita su una ricetta, «Nuova ricetta», eliminazione: con Firestore configurato chiede l'accesso con Google e salva su Firestore.
- Importazione delle 37 ricette originali in Firestore dal fondo della home («Importa le ricette su Firestore»).

## Ruoli e suggerimenti
Utente, editor, admin come in `02_DATA_MODEL.md`; i registrati attivi propongono modifiche, gli editor le approvano o rifiutano.

## Note sulla trascrizione
Pasta frolla senza procedimento nel PDF; pasta con speck con ingredienti ricavati dal procedimento; torta di rose e Danubio con ingredienti senza dose. Le foto del PDF non sono incluse.

## Criteri di accettazione per ogni modifica
- `npm run test:rules` verde se si toccano le regole.
- Dopo modifiche a `public/app.js` o `public/style.css`: rigenerare la demo.
- Nessuna email o dato personale nei file del repository.
