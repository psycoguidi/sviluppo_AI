'use strict';

/*
 * Sezione "Task": elenco delle task attive, ordinate per priorità.
 */

(function () {
  const { creaTaskCard } = window.todoApp.taskCard;

  function mostraLista(contenitore, props) {
    const tasks = props.tasks;
    contenitore.innerHTML = '';

    const intestazione = document.createElement('div');
    intestazione.className = 'intestazione-sezione';
    const h2 = document.createElement('h2');
    h2.textContent = 'Task attive';
    const conteggio = document.createElement('span');
    conteggio.className = 'conteggio';
    conteggio.textContent = tasks.length === 1 ? '1 task' : tasks.length + ' task';
    intestazione.append(h2, conteggio);
    contenitore.append(intestazione);

    if (tasks.length === 0) {
      const vuoto = document.createElement('div');
      vuoto.className = 'vuoto';
      const p = document.createElement('p');
      p.textContent = 'Non c\'è nessuna task attiva. Aggiungi la prima.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primario';
      btn.textContent = 'Aggiungi una task';
      btn.addEventListener('click', props.onNuova);
      vuoto.append(p, btn);
      contenitore.append(vuoto);
      return;
    }

    const lista = document.createElement('div');
    lista.className = 'lista-task';
    for (const task of tasks) {
      lista.append(creaTaskCard(task, [
        { testo: 'Completa', classe: 'btn-completa', azione: (t) => props.onCompleta(t.id) },
        { testo: 'Modifica', classe: 'btn-secondario', azione: props.onModifica },
        { testo: 'Elimina', classe: 'btn-pericolo', azione: (t) => props.onElimina(t.id) }
      ]));
    }
    contenitore.append(lista);
  }

  window.todoApp.vistaLista = { mostraLista };
})();
