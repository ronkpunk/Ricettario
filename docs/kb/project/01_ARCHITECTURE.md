<!-- Copia generata da obsidian/10_Projects/ricettario/01_ARCHITECTURE.md con tools/kb-sync/Sync-KnowledgeBase.ps1: modifica la nota nel vault, non questo file. -->

# Architettura - Ricettando

## Layer e responsabilità
```
index.html ── app.js (un file ES module, 470 righe) + sw.js (cache offline)
                 │
     ┌───────────┴────────────┐
  Firestore (recipes, meta,   fallback: public/data/recipes.json + modifiche nel browser
  users, suggestions)         (se Firebase non è configurato o non risponde)
```
Nessuna separazione a layer: interfaccia, stato e accesso ai dati in `public/app.js`.

## Struttura
- `public/` — app statica (HTML/CSS/JS) → Firebase Hosting; `public/data/recipes.json` come ripiego offline e per l'importazione iniziale.
- `scripts/` — `recipes.src.mjs` (trascrizione dal PDF), `build-data.mjs`, `setup-firebase.mjs`, `build-demo.py` (genera la demo).
- `demo/ricettario-demo.html` — demo in un solo file per gli Artifact di Claude; **va rigenerata** dopo ogni modifica a `public/app.js` o `public/style.css` con `python3 scripts/build-demo.py`.
- `firestore.rules`, `tests/rules.test.mjs`, `docs/gestione-utenti.md`.

## Pattern chiave
- **Dati locali come ripiego:** senza Firebase l'app usa `recipes.json` e salva le modifiche nel browser («Ripristina il ricettario originale»).
- **Formato ingrediente:** `"250 g farina|nota"`: la parte dopo `|` è una nota non scalata; le righe senza numero («q.b.») restano fisse.
- **Ruoli in documenti Firestore, non in custom claims:** evita le Cloud Functions e quindi il piano Blaze.

## Vincoli di sicurezza / architetturali specifici
- Lettura delle ricette pubblica; scrittura solo per editor e admin attivi. Un utente non si può promuovere da solo (alla registrazione crea solo `role: 'user'`, `status: 'active'`).
- Un admin di emergenza (email verificata) è scritto nelle regole: non committare altre email o dati personali nei file di un repository pubblico.
- Non committare `serviceAccount*.json`; `public/firebase-config.js` è configurazione pubblica.
