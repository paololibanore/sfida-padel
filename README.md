# Cucciolones Cup

Classifica e storico delle partite settimanali tra due squadre fisse. Sito statico senza build: la pagina legge due file JSON e calcola la classifica nel browser.

## File

Tutto ciò che va online sta in `public/`:

- `public/index.html`: la pagina.
- `public/punteggi.js`: regole dei punteggi e calcolo della classifica (usato dalla pagina e dai test).
- `public/data/partite.json`, `public/data/squadre.json`: i dati. Si modificano dalla scheda Gestisci.
- `public/_headers`: intestazioni (dati sempre aggiornati, sito escluso dai motori di ricerca).

Fuori da `public/`:

- `wrangler.jsonc`: configurazione della pubblicazione su Cloudflare.
- `test/`: test delle regole dei punteggi.

## Comandi

- `npm run dev`: sito in locale su http://localhost:4322
- `npm test`: verifica le regole dei punteggi

## Regole

Vittoria 10 punti, pareggio 5. Un set è finito a 6 con due giochi di vantaggio, oppure 7-5 o 7-6. Se il secondo set non è finito vale il primo; se il primo set non è finito vince chi ha più giochi. Un set per parte è pareggio.

Lo slancio conta le vittorie di fila: una sconfitta o un pareggio lo azzerano.

## Schede

La pagina ha tre schede, raggiungibili dalla barra in basso (e dagli indirizzi `#classifica`, `#partite`, `#gestisci`):

- **Classifica**: segnapunti e tabella. Da 2 vittorie di fila accanto alla coppia compare la fiamma; nella tabella la fiammella accanto al nome indica il record.
- **Partite**: storico delle partite giocate e regole.
- **Gestisci**: area riservata per aggiungere, correggere ed eliminare le partite e cambiare squadre e giocatori.

## Aggiornare

Sul sito, scheda **Gestisci** → "Accedi con GitHub". Il modulo mostra subito chi vince; ogni salvataggio è un commit su `main` e Cloudflare ripubblica in circa un minuto. Può aggiornare solo un account GitHub con accesso in scrittura al repository.

In locale (`npm run dev`) la scheda offre anche "Prova senza salvare", che modifica i dati solo nella pagina aperta. Se `localhost` è tra gli `ALLOWED_DOMAINS` del Worker, anche l'accesso con GitHub funziona in locale e salva davvero.

Se la scheda Gestisci non fosse disponibile, i due file JSON si possono modificare anche direttamente su github.com (icona della matita sul file): il sito si aggiorna allo stesso modo.

## Messa online (una volta sola)

Hosting su **Cloudflare** (Worker con file statici), accesso con GitHub tramite un **Cloudflare Worker** ([sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth)). Tutto nel piano gratuito di Cloudflare.

### 1. Sito su Cloudflare

1. dash.cloudflare.com → **Workers & Pages** → **Create** → **Import a repository** → `paololibanore/sfida-padel`.
2. Lascia le impostazioni proposte (comando di deploy `npx wrangler deploy`): la configurazione è in `wrangler.jsonc`, che pubblica la cartella `public/` e attiva l'indirizzo `workers.dev`.
3. A deploy finito il sito è su `https://sfida-padel.<sottodominio>.workers.dev` (lo trovi in **Settings** → **Domains & Routes**).

### 2. Worker per l'accesso

1. Apri https://github.com/sveltia/sveltia-cms-auth e clicca **Deploy to Cloudflare Workers**.
2. A deploy finito, in **Workers & Pages** apri `sveltia-cms-auth` e copia l'indirizzo, del tipo `https://sveltia-cms-auth.<sottodominio>.workers.dev`.

### 3. OAuth App su GitHub

1. github.com/settings/developers → **OAuth Apps** → **New OAuth App**.
   - **Application name**: `Cucciolones Cup`
   - **Homepage URL**: l'indirizzo del sito del passo 1
   - **Authorization callback URL**: `<indirizzo del Worker>/callback`
2. **Register application**, copia il **Client ID**, poi **Generate a new client secret** e copia il secret (si vede una volta sola).

### 4. Impostazioni del Worker

In **Workers & Pages** → `sveltia-cms-auth` → **Settings** → **Variables and Secrets**, aggiungi:

- `GITHUB_CLIENT_ID`: il Client ID
- `GITHUB_CLIENT_SECRET`: il secret, come tipo **Secret**
- `ALLOWED_DOMAINS`: `sfida-padel.<sottodominio>.workers.dev, localhost` (aggiungi il dominio personalizzato, se ne usi uno)

Salva e ridistribuisci il Worker.

### 5. Collegare la pagina al Worker

In `public/index.html` metti l'indirizzo del Worker nella costante `ACCESSO`, senza barra finale, e fai commit su `main`. Configurazione attuale: sito `https://sfida-padel.libax.workers.dev`, Worker di login `https://sfida-padel-sveltia-cms-auth.libax.workers.dev`.

### Note

- Ogni commit su `main` è un deploy: il piano gratuito di Cloudflare ne include alcune centinaia al mese (verificare i limiti attuali).
- I collaboratori del repository GitHub possono salvare dalla scheda Gestisci. Per togliere a qualcuno la possibilità di modificare, lo si rimuove dai collaboratori.
