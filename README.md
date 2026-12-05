# Campetto League

## Aggiornare i dati
Modifica solo `data.json`.
- Squadre: aggiorna `pg`, `v`, `p`, `s`, `gf`, `gs`. Punti, differenza reti e ordine sono automatici.
- Marcatori: cambia `gol` o aggiungi righe (il campo `squadra` deve essere identico al nome della squadra). Ordine automatico.
- Cambia `giornata` per aggiornare hero e footer.
- Nuova squadra: aggiungi il logo in `img/` e il percorso nel campo `logo`.

## Test in locale
`python3 -m http.server` nella cartella, poi http://localhost:8000

## Pubblicare gratis
**Netlify:** app.netlify.com/drop e trascina l'intera cartella (con `img/`).
**Vercel + GitHub:** carica la cartella su GitHub, poi su vercel.com "Add New > Project", importa il repo, Deploy.

## Calendario
In `data.json`, sezione `calendario` (e `playoff`). Per inserire un risultato compila `gc` (gol di chi gioca in casa, il primo nome) e `go` (gol dell'ospite) al posto di `null`. La partita passa da "VS" al punteggio e la "Prossima partita" in alto si aggiorna da sola. I nomi delle squadre devono essere uguali a quelli in `squadre`.
Nei playoff, quando si conoscono le squadre, sostituisci "2ª classificata" ecc. con il nome della squadra.

## Rosa delle squadre
In `data.json`, dentro ogni squadra, il campo `rosa` è l'elenco dei giocatori. Ogni riga ha `nome` e `num` (numero di maglia). Aggiungi `"capitano": true` o `"portiere": true` dove serve. Se manca il numero, scrivi `"num": null`. Toccando una squadra in classifica si vede la rosa con numeri, capitano (C) e portieri (POR).

## Funzioni aggiunte
- **Spareggi in classifica:** a parità di punti decidono scontri diretti (punti e differenza reti nelle partite tra le squadre pari), poi differenza reti totale, poi gol fatti. Gli scontri diretti si leggono dai risultati inseriti in `calendario`, quindi vanno compilati `gc` e `go`.
- **Statistiche di lega:** calcolate da `gf`, `gs` e `pg` delle squadre.
- **Squadra del cuore, cerca giocatore:** si basano su `rosa` e restano salvate sul telefono di chi usa il sito.
- **Promemoria calendario:** genera un file .ics (evento di giornata intera, orario da confermare).
- **App installabile:** `manifest.webmanifest`, `sw.js` e le icone in `img/`. Serve l'indirizzo https (Netlify/Vercel lo danno). Dopo aver cambiato file, se non vedi le novità ricarica la pagina due volte.
- **Social:** i link sono in fondo a `index.html`, nel blocco `soc`.

## Tema natalizio
File `xmas.css` e `xmas.js`. Si attiva da solo dal 15 novembre al 10 gennaio e poi il sito torna viola, senza fare nulla. Non c'è un interruttore: finché dura il periodo il tema resta acceso per tutti. Per toglierlo del tutto cancella le righe `xmas` in `index.html`. Il conto alla rovescia e la "Pausa natalizia" nel calendario si calcolano da soli dalle date in `data.json`.

### Novità natalizie (musica, slitta, avvento)
- **Musica:** `xmusic.js` genera da sola un jazz natalizio (swing sul brano di pubblico dominio "Jingle Bells"), senza file audio e senza diritti da pagare. Parte solo se l'utente tocca il bottone 🎷 in basso a sinistra (i browser vietano l'audio automatico). Su iPhone non si sente se l'interruttore del silenzioso è attivo.
- **Calendario dell'Avvento:** scheda "🎁 Avvento" con 24 caselle che si aprono il giorno giusto. Le curiosità sono calcolate da `data.json`, quindi si aggiornano da sole. Per provarlo apri il sito con `?day=24` in fondo all'indirizzo (esempio: `.../index.html?day=24`).
- **Scena:** cielo stellato, colline, slitta di Babbo Natale che passa ogni tanto, palline che dondolano.

### Musica da YouTube
`xmusic.js` incorpora il lettore YouTube (versione youtube-nocookie) senza mostrarlo. Per cambiare brano modifica `YT_ID` nella sezione "Musica vera da YouTube" di `xmusic.js`, incollando l'ID del video (la parte dopo `v=` o dopo `youtu.be/`). Il video deve consentire l'incorporamento. All'apertura il sito prova a far partire la musica con l'audio. Se il browser lo vieta (succede quasi sempre) il brano parte muto e l'audio si attiva al primo tocco, clic o tasto sulla pagina. Il bottone 🎷 in basso a sinistra mette in pausa o riavvia. Se il video non parte, il sito usa da solo il jazz generato dal browser.

## Scelta della squadra e gag dei Merli FN
- **Prima apertura:** il sito chiede "Per chi tifi?". La scelta diventa la squadra del cuore (stella in classifica e calendario) ed è ricordata sul telefono. Si può saltare o cambiare dopo dalla scheda squadra. Testi e impostazioni sono in cima a `squadra.js`.
- **Merli FN:** chi sceglie i Merli FN deve inserire una parola d'ordine (3 tentativi, nessun messaggio d'errore, maiuscole e minuscole sono uguali). Se non la indovina resta un tifoso normale. Chi la indovina vede la versione gag dell'Avvento finché ha i Merli FN come squadra del cuore.
- **Immagini dell'Avvento:** apri `avvento-immagini.js`: una riga per giorno (da 1 a 24) con il nome dell'immagine e una didascalia facoltativa. Metti le foto in `img/avvento/`. Ora ci sono segnaposto numerati.
- **Cambiare la password:** apri il sito, premi F12, scheda Console, scrivi `CL.hash('nuovaparola')` e premi Invio. Copia il numero che compare e incollalo al posto del numero di `PASSWORD_HASH` in `squadra.js`.
- **Prova:** tocca un dispositivo "pulito" (o cancella i dati del sito) e usa `?day=24` in fondo all'indirizzo per avere tutte le caselle aperte.

## Ordine dei marcatori
Più gol sta sopra. A parità di gol sta sopra il giocatore della squadra messa meglio in classifica (con gli spareggi della classifica). A parità anche di squadra resta l'ordine in cui li scrivi in `data.json`.
