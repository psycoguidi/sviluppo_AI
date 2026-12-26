# Le mie task

Sito to-do list in HTML, CSS e JavaScript, senza framework.

## Come si usa

Apri `index.html` con un doppio clic nel browser. I dati restano salvati nel
browser stesso (localStorage): restano anche dopo la chiusura della pagina.

## Sezioni

- **Task**: le attività attive, ordinate per priorità (Alta, Media, Bassa) e
  poi per scadenza più vicina.
- **Aggiungi**: crea una task. La casella "Ha una scadenza" mostra la data e la
  domanda "È una scadenza vincolante?" (indicativa è il valore predefinito).
  Lo stesso form serve anche per modificare.
- **Calendario**: viste mese, settimana e giorno, con le task colorate per
  priorità. Le completate appaiono barrate.
- **Completate**: le task completate; si possono riaprire.
- **Cestino**: le task eliminate manualmente e quelle scadute, raggruppate
  per priorità. Nulla viene cancellato per sempre: si può sempre ripristinare.

## Regole delle scadenze

- Una scadenza **indicativa** è solo un promemoria: se passa, non succede nulla.
- Una scadenza **vincolante** scade a fine giornata: se la task non è stata
  completata, finisce nel cestino con motivo "Scaduta" (il controllo avviene
  all'apertura della pagina e poi ogni minuto).
- Ripristinare una task con la scadenza passata chiede se impostare una nuova
  scadenza (resta vincolante) o ripristinarla senza data.

## Backup

- **Esporta**: scarica tutte le task in un file JSON.
- **Importa**: carica un file JSON esportato in precedenza (sostituisce le
  task attuali).

## Test

Con Node.js installato:

```
npm test
```
