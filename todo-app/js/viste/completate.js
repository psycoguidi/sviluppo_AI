'use strict';

/*
 * Sezione "Completate": task completate, con la data di completamento.
 * Si possono riaprire (tornano tra le attive) o eliminare (vanno nel cestino).
 */

(function () {
  const { creaTaskCard } = window.todoApp.taskCard;

  function mostraCompletate(contenitore, props) {
    const tasks = props.tasks;
    contenitore.innerHTML = '';

    const intestazione = document.createElement('div');
    intestazione.className = 'intestazione-sezione';
    const h2 = document.createElement('h2');
    h2.textContent = 'Task completate';
    const conteggio = document.createElement('span');
    conteggio.className = 'conteggio';
    conteggio.textContent = tasks.length === 1 ? '1 task' : tasks.length + ' task';
    intestazione.append(h2, conteggio);
    contenitore.append(intestazione);

    if (tasks.length === 0) {
      const vuoto = document.createElement('div');
      vuoto.className = 'vuoto';
      const p = document.createElement('p');
      p.textContent = 'Non hai ancora completato nessuna task. Quando ne completi una la trovi qui.';
      vuoto.append(p);
      contenitore.append(vuoto);
      return;
    }

    const lista = document.createElement('div');
    lista.className = 'lista-task';
    for (const task of tasks) {
      lista.append(creaTaskCard(task, [
        { testo: 'Riapri', classe: 'btn-secondario', azione: (t) => props.onRiapri(t.id) },
        { testo: 'Elimina', classe: 'btn-pericolo', azione: (t) => props.onElimina(t.id) }
      ]));
    }
    contenitore.append(lista);
  }

  window.todoApp.vistaCompletate = { mostraCompletate };
})();
