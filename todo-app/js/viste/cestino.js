'use strict';

/*
 * Sezione "Cestino": task eliminate manualmente e task scadute,
 * raggruppate per priorità, con filtro per motivo e ripristino.
 */

(function () {
  const { creaTaskCard } = window.todoApp.taskCard;
  const { raggruppaPerPriorita } = window.todoApp.ordinamento;
  const { formatoIt } = window.todoApp.date;
  const { ETICHETTE } = window.todoApp.badgePriorita;

  let filtro = 'tutti';

  const FILTRI = [
    { valore: 'tutti', testo: 'Tutti' },
    { valore: 'manuale', testo: 'Eliminate manualmente' },
    { valore: 'scaduta', testo: 'Scadute' }
  ];

  function notaPer(task) {
    const motivo = task.motivoEliminazione === 'scaduta' ? 'Scaduta' : 'Eliminata manualmente';
    const giorno = task.dataEliminazione ? formatoIt(task.dataEliminazione.slice(0, 10)) : '';
    const origine = task.completata ? 'era completata' : 'era attiva';
    return motivo + (giorno ? ' il ' + giorno : '') + ' · ' + origine;
  }

  function mostraCestino(contenitore, props) {
    const tasks = props.tasks;
    contenitore.innerHTML = '';

    const intestazione = document.createElement('div');
    intestazione.className = 'intestazione-sezione';
    const h2 = document.createElement('h2');
    h2.textContent = 'Cestino';
    const conteggio = document.createElement('span');
    conteggio.className = 'conteggio';
    conteggio.textContent = tasks.length === 1 ? '1 task' : tasks.length + ' task';
    intestazione.append(h2, conteggio);
    contenitore.append(intestazione);

    const barraFiltri = document.createElement('div');
    barraFiltri.className = 'barra-filtri';
    for (const f of FILTRI) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-btn' + (filtro === f.valore ? ' attivo' : '');
      btn.textContent = f.testo;
      btn.addEventListener('click', () => {
        filtro = f.valore;
        mostraCestino(contenitore, props);
      });
      barraFiltri.append(btn);
    }
    contenitore.append(barraFiltri);

    const visibili = tasks.filter(t => filtro === 'tutti' || t.motivoEliminazione === filtro);

    if (visibili.length === 0) {
      const vuoto = document.createElement('div');
      vuoto.className = 'vuoto';
      const p = document.createElement('p');
      p.textContent = filtro === 'tutti'
        ? 'Il cestino è vuoto. Le task eliminate restano qui e possono essere ripristinate.'
        : 'Non c\'è niente con questo filtro.';
      vuoto.append(p);
      contenitore.append(vuoto);
      return;
    }

    for (const gruppo of raggruppaPerPriorita(visibili)) {
      if (gruppo.tasks.length === 0) continue;

      const sezione = document.createElement('div');
      sezione.className = 'gruppo-cestino';
      const h3 = document.createElement('h3');
      h3.textContent = ETICHETTE[gruppo.priorita] + ' (' + gruppo.tasks.length + ')';
      sezione.append(h3);

      const lista = document.createElement('div');
      lista.className = 'lista-task';
      for (const task of gruppo.tasks) {
        lista.append(creaTaskCard(
          task,
          [{ testo: 'Ripristina', classe: 'btn-primario', azione: (t) => props.onRipristina(t.id) }],
          notaPer(task)
        ));
      }
      sezione.append(lista);
      contenitore.append(sezione);
    }
  }

  window.todoApp.vistaCestino = { mostraCestino };
})();
