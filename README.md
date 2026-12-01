# Cucciolones Cup

Classifica e storico delle partite settimanali tra due squadre fisse. Sito statico senza build: la pagina legge due file JSON e calcola la classifica nel browser.

## File

- `index.html`: la pagina pubblica.
- `punteggi.js`: regole dei punteggi e calcolo della classifica (usato dalla pagina e dai test).
- `data/partite.json`, `data/squadre.json`: i dati. Si modificano dalla scheda Gestisci.
- `_headers`: intestazioni per Cloudflare Pages (dati sempre aggiornati, sito escluso dai motori di ricerca).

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

Sul sito, scheda **Gestisci** → "Accedi con GitHub". Il modulo mostra subito chi vince; ogni salvataggio è un commit su `main` e Cloudflare Pages ripubblica in circa un minuto. Può aggiornare solo un account GitHub con accesso in scrittura al repository.

In locale (`npm run dev`) la scheda offre anche "Prova senza salvare", che modifica i dati solo nella pagina aperta. Se `localhost` è tra gli `ALLOWED_DOMAINS` del Worker, anche l'accesso con GitHub funziona in locale e salva davvero.

Se la scheda Gestisci non fosse disponibile, i due file JSON si possono modificare anche direttamente su github.com (icona della matita sul file): il sito si aggiorna allo stesso modo.

## Messa online (una volta sola)

Hosting su **Cloudflare Pages**, accesso con GitHub tramite un **Cloudflare Worker** ([sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth)). Tutto nel piano gratuito di Cloudflare.

### 1. Sito su Cloudflare Pages

1. dash.cloudflare.com → **Workers & Pages** → **Create** → scheda **Pages** → **Connect to Git**.
2. Autorizza GitHub e scegli il repository `paololibanore/sfida-padel`.
3. Impostazioni di build:
   - **Production branch**: `main`
   - **Framework preset**: None
   - **Build command**: vuoto
   - **Build output directory**: `/`
4. **Save and Deploy**. Il sito sarà su `https://<nome-progetto>.pages.dev`.

### 2. Worker per l'accesso

1. Apri https://github.com/sveltia/sveltia-cms-auth e clicca **Deploy to Cloudflare Workers**.
2. A deploy finito, in **Workers & Pages** apri `sveltia-cms-auth` e copia l'indirizzo, del tipo `https://sveltia-cms-auth.<sottodominio>.workers.dev`.

### 3. OAuth App su GitHub

1. github.com/settings/developers → **OAuth Apps** → **New OAuth App**.
   - **Application name**: `Cucciolones Cup`
   - **Homepage URL**: l'indirizzo `.pages.dev` del passo 1
   - **Authorization callback URL**: `<indirizzo del Worker>/callback`
2. **Register application**, copia il **Client ID**, poi **Generate a new client secret** e copia il secret (si vede una volta sola).

### 4. Impostazioni del Worker

In **Workers & Pages** → `sveltia-cms-auth` → **Settings** → **Variables and Secrets**, aggiungi:

- `GITHUB_CLIENT_ID`: il Client ID
- `GITHUB_CLIENT_SECRET`: il secret, come tipo **Secret**
- `ALLOWED_DOMAINS`: `<nome-progetto>.pages.dev, localhost` (aggiungi il dominio personalizzato, se ne usi uno)

Salva e ridistribuisci il Worker.

### 5. Collegare la pagina al Worker

In `index.html` metti l'indirizzo del Worker nella costante `ACCESSO`, senza barra finale, e fai commit su `main`.

### Note

- Ogni commit su `main` è un deploy: il piano gratuito di Pages ne include 500 al mese.
- I collaboratori del repository GitHub possono salvare dalla scheda Gestisci. Per togliere a qualcuno la possibilità di modificare, lo si rimuove dai collaboratori.
