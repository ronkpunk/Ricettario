# Moduli

Costruttore di form in stile Google Forms, più curato e personalizzabile. Web app statica (HTML/CSS/JS, nessun build step)
su **Firebase Hosting**, dati su **Cloud Firestore**, accesso con **Google**. Vive in questa cartella ed è indipendente dal Ricettario.

## Cosa fa
- **Scegli quanti campi** (stepper) e componi il modulo: risposta breve, paragrafo, numero (min/max), email, data,
  scelta singola, scelta multipla, tendina, stelle, scala numerica, titolo di sezione. Obbligatorietà, descrizioni, riordino, duplica.
- **Partenze rapide**: modulo vuoto con N campi, Contatto, Feedback, Iscrizione evento.
- **Stile**: colore (palette o personalizzato), 5 caratteri, forma delle schede, sfondo, modalità scura, emoji di copertina,
  testo del pulsante e messaggio finale. Anteprima dal vivo.
- **Condivisione**: «Pubblica» attiva il link `…/#/f/<id>`; chi compila non deve registrarsi. «Accetta nuove risposte» per chiuderlo.
- **Risposte**: riepilogo con barre/medie, tabella, eliminazione, esportazione CSV.
- Senza Firebase configurato parte in **modalità demo** (localStorage), utile per provarlo subito: `cd public && python3 -m http.server`.

## Dati (Firestore)
- `forms/{id}`: `ownerUid, title, description, fields[], theme{}, published, acceptResponses, thanks, submitLabel, createdAt, updatedAt`
- `forms/{id}/responses/{id}`: `answers{fieldId: valore}, createdAt`
- Regole (`firestore.rules`): modulo pubblicato leggibile da tutti; solo il proprietario lo crea/modifica/elimina e legge le risposte;
  chiunque può *inviare* una risposta a un modulo pubblicato e aperto (formato rigido). Test: `npm run test:rules`.

## Pubblicazione
```bash
cd moduli
npm install
npx firebase login
npm run setup -- <project-id>     # Firestore (eur3), app web, public/firebase-config.js, regole + Hosting
```
Poi, in Console Firebase → Authentication → Metodo di accesso, abilita **Google**. Aggiornamenti successivi: `npm run deploy`.
Prova locale con emulatori: `npm run serve`.
