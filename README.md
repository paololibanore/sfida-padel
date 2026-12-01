# Cucciolones Cup

Classifica e storico delle partite settimanali tra due squadre fisse. Sito statico senza build: la pagina legge due file JSON e calcola la classifica nel browser.

## File

- `index.html`: la pagina pubblica.
- `punteggi.js`: regole dei punteggi e calcolo della classifica (usato dalla pagina e dai test).
- `data/partite.json`, `data/squadre.json`: i dati. Si modificano dalla scheda Gestisci.
- `netlify.toml`: pubblicazione su Netlify.

## Comandi

- `npm run dev`: sito in locale su http://localhost:4322
- `npm test`: verifica le regole dei punteggi

## Regole

Vittoria 10 punti, pareggio 5. Un set è finito a 6 con due giochi di vantaggio, oppure 7-5 o 7-6. Se il secondo set non è finito vale il primo; se il primo set non è finito vince chi ha più giochi. Un set per parte è pareggio.

## Schede

La pagina ha tre schede, raggiungibili dalla barra in basso (e dagli indirizzi `#classifica`, `#partite`, `#gestisci`):

- **Classifica**: segnapunti e tabella.
- **Partite**: storico delle partite giocate e regole.
- **Gestisci**: area riservata per aggiungere, correggere ed eliminare le partite e cambiare squadre e giocatori.

## Aggiornare

Sul sito, scheda **Gestisci** → "Accedi con GitHub" (login tramite Netlify). Il modulo mostra subito chi vince; ogni salvataggio è un commit su `main` di `data/partite.json` e Netlify ripubblica in circa un minuto. Può aggiornare solo un account GitHub con accesso in scrittura al repository.

In locale l'accesso a GitHub non funziona: la scheda offre "Prova senza salvare", che modifica i dati solo nella pagina aperta.

Se la scheda Gestisci non fosse disponibile, i due file JSON si possono modificare anche direttamente su github.com (icona della matita sul file): il sito si aggiorna allo stesso modo.

## Messa online (una volta sola)

1. Repository **pubblico** `paololibanore/sfida-padel` su GitHub, con push di `main`. Deve restare pubblico: con un repository privato il piano gratuito di Netlify pubblica solo i commit del titolare, e i salvataggi degli altri collaboratori non andrebbero online.
2. Netlify → Add new site → Import from GitHub → `sfida-padel`. Nessun comando di build, cartella di pubblicazione `.`.
3. Netlify → Site configuration → Access & security → OAuth → Install provider → GitHub, con Client ID e Secret di una OAuth App GitHub che ha come callback `https://api.netlify.com/auth/done`. Serve all'accesso della scheda Gestisci.
