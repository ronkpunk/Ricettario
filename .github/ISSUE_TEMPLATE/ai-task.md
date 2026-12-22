---
name: Lavoro per l'agente
about: "Un solo lavoro, abbastanza piccolo da stare in una pull request (circa 400 righe di diff)"
title: ""
labels: []
---

<!--
Una issue descrive un solo lavoro. L'agente parte solo se l'utente mette l'etichetta `ai-dev`.
Se un campo è vuoto o vago l'agente non indovina: commenta con le domande e si ferma.
Titolo: verbo all'infinito + cosa, es. «Aggiungere il filtro per categoria alla ricerca».
Repository pubblico: nessun segreto e nessun dato personale.
-->

## Obiettivo
<!-- 1-3 righe: cosa deve poter fare chi usa l'app dopo questo lavoro, e perché. -->

## Criteri di accettazione
<!-- Ognuno verificabile con un test o con una prova che l'agente può descrivere. -->
- [ ]
- [ ]
- [ ] Se cambiano `public/app.js` o `public/style.css`: demo rigenerata
- [ ] Se cambiano le regole: `npm run test:rules` verde

## Aree toccabili
<!-- Es. `public/`, `scripts/recipes.src.mjs`. -->

## Da non toccare
<!-- Es. `firestore.rules`, `firebase.json`, dipendenze. Mai `setup` né `deploy`. -->

## Contesto
<!-- File, issue collegate, schermate. Solo ciò che serve. -->

## Come verificarlo
<!-- Passi per provarlo a mano, con l'esito atteso: in locale con i dati locali, o con la demo. -->

## Dimensione e rischio
- Dimensione attesa: piccola / media (oltre «media» la issue va spezzata)
- Tocca dati o regole di sicurezza: sì / no
- Serve una nuova dipendenza: no / sì (e allora va approvata prima)
