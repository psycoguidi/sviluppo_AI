'use strict';

/*
 * Avvio: tiene lo stato delle task, collega le viste ai modelli
 * e gestisce navigazione, salvataggio, esporta/importa e scadenze.
 */

(function () {
  const { salvaStato, caricaStato, esportaJSON, importaJSON } = window.todoApp.storage;
  const store = window.todoApp.store;
  const { mostraLista } = window.todoApp.vistaLista;
  const { mostraForm } = window.todoApp.vistaForm;
  const { mostraCalendario } = window.todoApp.vistaCalendario;
  const { mostraCompletate } = window.todoApp.vistaCompletate;
  const { mostraCestino } = window.todoApp.vistaCestino;
  const { conferma, finestraRipristino } = window.todoApp.finestra;
  const { oggi } = window.todoApp.date;

  let tasks = caricaStato();
  let sezioneAttiva = 'lista';
  let taskInModifica = null;

  const contenitori = {
    lista: document.getElementById('contenuto-lista'),
    aggiungi: document.getElementById('contenuto-aggiungi'),
    calendario: document.getElementById('contenuto-calendario'),
    completate: document.getElementById('contenuto-completate'),
    cestino: document.getElementById('contenuto-cestino')
  };

  function salva() {
    salvaStato(tasks);
  }

  function vaiA(sezione) {
    sezioneAttiva = sezione;
    renderizza();
  }

  function aggiorna() {
    salva();
    renderizza();
  }

  function renderizza() {
    for (const [nome, contenitore] of Object.entries(contenitori)) {
      contenitore.closest('.sezione').classList.toggle('attiva', nome === sezioneAttiva);
    }
    document.querySelectorAll('.nav-btn[data-sezione]').forEach(btn => {
      btn.classList.toggle('attivo', btn.dataset.sezione === sezioneAttiva);
    });

    switch (sezioneAttiva) {
      case 'lista':
        mostraLista(contenitori.lista, {
          tasks: store.taskAttive(tasks),
          onCompleta,
          onModifica,
          onElimina,
          onNuova: () => vaiA('aggiungi')
        });
        break;
      case 'aggiungi':
        mostraForm(contenitori.aggiungi, {
          task: taskInModifica,
          onSalva,
          onAnnulla: () => { taskInModifica = null; vaiA('lista'); }
        });
        break;
      case 'calendario':
        mostraCalendario(contenitori.calendario, { tasks, onModifica });
        break;
      case 'completate':
        mostraCompletate(contenitori.completate, {
          tasks: store.taskCompletate(tasks),
          onRiapri,
          onElimina
        });
        break;
      case 'cestino':
        mostraCestino(contenitori.cestino, {
          tasks: store.taskEliminate(tasks),
          onRipristina
        });
        break;
    }
  }

  // Azioni sulle task

  function onSalva(dati) {
    if (taskInModifica) {
      tasks = store.modificaTask(tasks, taskInModifica.id, dati);
      taskInModifica = null;
      vaiA('lista');
      avvisa('Task «' + dati.titolo + '» aggiornata.');
    } else {
      tasks = store.creaTask(tasks, dati);
      vaiA('lista');
      avvisa('Task «' + dati.titolo + '» aggiunta.');
    }
    salva();
  }

  function onCompleta(id) {
    tasks = store.completaTask(tasks, id);
    aggiorna();
  }

  function onRiapri(id) {
    tasks = store.riapriTask(tasks, id);
    aggiorna();
    avvisa('Task riportata tra le attive.');
  }

  function onModifica(task) {
    taskInModifica = task;
    vaiA('aggiungi');
  }

  async function onElimina(id) {
    const task = store.trovaTask(tasks, id);
    if (!task) return;
    const ok = await conferma(
      'Eliminare la task?',
      '«' + task.titolo + '» finirà nel cestino: potrai ripristinarla quando vuoi.'
    );
    if (!ok) return;
    tasks = store.eliminaTask(tasks, id, 'manuale');
    aggiorna();
    avvisa('Task spostata nel cestino.');
  }

  async function onRipristina(id) {
    const task = store.trovaTask(tasks, id);
    if (!task) return;

    const conDataPassata = task.motivoEliminazione === 'scaduta' ||
      (task.scadenza && task.scadenza < oggi());

    let scelta = { mantieniScadenza: true };
    if (conDataPassata) {
      scelta = await finestraRipristino(task);
      if (!scelta) return; // annullato
    }

    tasks = store.ripristinaTask(tasks, id, scelta);
    aggiorna();
    avvisa('Task «' + task.titolo + '» ripristinata' +
      (task.completata ? ' tra le completate.' : ' tra le attive.'));
  }

  // Scadenze automatiche: controllo all'avvio e poi ogni minuto

  function spazzaScadute() {
    const risultato = store.segnaScadute(tasks, oggi());
    if (risultato.quante > 0) {
      tasks = risultato.stato;
      aggiorna();
      avvisa(risultato.quante === 1
        ? 'Una task vincolante è scaduta ed è finita nel cestino.'
        : risultato.quante + ' task vincolanti sono scadute e sono finite nel cestino.');
    }
  }

  // Navigazione

  document.querySelectorAll('.nav-btn[data-sezione]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.sezione === 'aggiungi') taskInModifica = null;
      vaiA(btn.dataset.sezione);
    });
  });

  // Esporta e importa

  document.getElementById('esporta').addEventListener('click', () => {
    const blob = new Blob([esportaJSON(tasks)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'task-' + oggi() + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  });

  const inputImporta = document.getElementById('file-importa');
  document.getElementById('importa').addEventListener('click', () => inputImporta.click());
  inputImporta.addEventListener('change', async () => {
    const file = inputImporta.files[0];
    inputImporta.value = '';
    if (!file) return;
    const risultato = importaJSON(await file.text());
    if (risultato.ok) {
      tasks = risultato.stato;
      taskInModifica = null;
      aggiorna();
      avvisa('Importate ' + risultato.stato.length + ' task. Le precedenti sono state sostituite.');
    } else {
      avvisa(risultato.errore, true);
    }
  });

  // Avvisi (toast)

  function avvisa(testo, errore = false) {
    const el = document.createElement('div');
    el.className = 'avviso' + (errore ? ' avviso-errore' : '');
    el.textContent = testo;
    document.body.append(el);
    setTimeout(() => el.remove(), 4000);
  }

  // Avvio

  spazzaScadute();
  setInterval(spazzaScadute, 60 * 1000);
  aggiorna();
})();
