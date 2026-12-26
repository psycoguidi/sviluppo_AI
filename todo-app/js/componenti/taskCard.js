'use strict';

/*
 * Card di una task: titolo, badge di priorità, informazioni sulla scadenza,
 * descrizione e pulsanti passati dal chiamante.
 */

(function () {
  const { creaBadge } = window.todoApp.badgePriorita;
  const { formatoIt, eScaduta } = window.todoApp.date;

  function formatoDataOra(oraISO) {
    const d = new Date(oraISO);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('it-IT');
  }

  function creaTaskCard(task, azioni = [], nota) {
    const card = document.createElement('article');
    card.className = 'task-card';
    if (task.completata) card.classList.add('completata');
    if (eScaduta(task)) card.classList.add('scaduta');

    const intestazione = document.createElement('div');
    intestazione.className = 'task-intestazione';

    const titolo = document.createElement('h3');
    titolo.textContent = task.titolo;
    intestazione.append(titolo, creaBadge(task.priorita));

    const meta = document.createElement('p');
    meta.className = 'task-meta';
    if (task.completata) {
      meta.textContent = 'Completata';
      if (task.dataCompletamento) meta.textContent += ' il ' + formatoDataOra(task.dataCompletamento);
    } else if (task.scadenza) {
      meta.textContent = 'Scadenza: ' + formatoIt(task.scadenza) +
        (task.scadenzaVincolante ? ' · vincolante' : ' · indicativa');
    } else {
      meta.textContent = 'Senza scadenza';
    }

    card.append(intestazione, meta);

    if (nota) {
      const p = document.createElement('p');
      p.className = 'task-nota';
      p.textContent = nota;
      card.append(p);
    }

    if (task.descrizione) {
      const descrizione = document.createElement('p');
      descrizione.className = 'task-descrizione';
      descrizione.textContent = task.descrizione;
      card.append(descrizione);
    }

    if (azioni.length) {
      const barra = document.createElement('div');
      barra.className = 'task-azioni';
      for (const a of azioni) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn ' + (a.classe || 'btn-secondario');
        btn.textContent = a.testo;
        btn.addEventListener('click', () => a.azione(task));
        barra.append(btn);
      }
      card.append(barra);
    }

    return card;
  }

  window.todoApp.taskCard = { creaTaskCard };
})();
