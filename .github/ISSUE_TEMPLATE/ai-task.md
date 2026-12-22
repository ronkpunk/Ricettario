---
name: Lavoro per l'agente
about: "Un solo lavoro, abbastanza piccolo da stare in una pull request (circa 400 righe di diff)"
title: ""
labels: []
---

<!--
Una issue descrive un solo lavoro. L'agente parte solo se il Direttore mette l'etichetta `ai-dev` (nota 006).
Se un campo è vuoto o vago l'agente non indovina: commenta con le domande, mette `needs-director` e si ferma.
Titolo: verbo all'infinito + cosa, es. «Aggiungere il filtro per categoria alla ricerca».
Repository pubblico: niente email, nomi o dati personali.
-->

## Obiettivo
<!-- 1-3 righe: cosa deve poter fare l'utente dopo questo lavoro, e perché. -->

## Criteri di accettazione
<!-- Ognuno verificabile con un test o con una prova che l'agente può descrivere. -->
- [ ]
- [ ]
- [ ] Se cambiano `public/app.js` o `public/style.css`: demo rigenerata
- [ ] Se cambiano le regole: `npm run test:rules` verde

## Aree toccabili
<!-- Es. `public/`, `scripts/recipes.src.mjs`. -->

## Da non toccare
<!-- Es. `firestore.rules`, `firebase.json`, dipendenze. Se vuoto: «nulla oltre alle regole di 006 §4». Mai `setup` né `deploy`. -->

## Contesto
<!-- Note in `docs/kb/project/`, issue collegate, schermate. Solo ciò che serve. -->

## Come lo verifica il Direttore
<!-- Passi per provarlo a mano, con l'esito atteso. Non esiste un ambiente dev: in locale con i dati locali, o con la demo. -->

## Dimensione e rischio
- Dimensione attesa: piccola / media (oltre «media» la issue va spezzata)
- Tocca dati o regole di sicurezza: sì / no
- Serve una nuova dipendenza: no / sì (e allora prima approvazione, nota 003 §4)
