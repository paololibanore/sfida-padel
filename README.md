# Sfida del Padel

Classifica e storico delle partite settimanali tra due squadre fisse. Sito statico senza build: la pagina legge due file JSON e calcola la classifica nel browser.

## File

- `index.html`: la pagina pubblica.
- `punteggi.js`: regole dei punteggi e calcolo della classifica (usato dalla pagina e dai test).
- `data/partite.json`, `data/squadre.json`: i dati. Si modificano dal pannello.
- `admin/`: pannello di aggiornamento (Sveltia CMS, configurazione in `config.yml`).
- `netlify.toml`: pubblicazione su Netlify.

## Comandi

- `npm run dev`: sito in locale su http://localhost:4322
- `npm test`: verifica le regole dei punteggi

## Regole

Vittoria 10 punti, pareggio 5. Un set è finito a 6 con due giochi di vantaggio, oppure 7-5 o 7-6. Se il secondo set non è finito vale il primo; se il primo set non è finito vince chi ha più giochi. Un set per parte è pareggio.

## Aggiornare

Sul sito, `/admin/` → "Accedi con GitHub" → Partite → aggiungi una partita in cima alla lista → Salva. Ogni salvataggio è un commit su `main` e Netlify ripubblica in circa un minuto. Può aggiornare solo chi ha accesso in scrittura al repository GitHub.

## Messa online (una volta sola)

1. Repository privato `paololibanore/sfida-padel` su GitHub, con push di `main`.
2. Netlify → Add new site → Import from GitHub → `sfida-padel`. Nessun comando di build, cartella di pubblicazione `.`.
3. Netlify → Site configuration → Access & security → OAuth → Install provider → GitHub, con Client ID e Secret di una OAuth App GitHub che ha come callback `https://api.netlify.com/auth/done` (la stessa procedura di eg-website).
