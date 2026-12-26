'use strict';

/*
 * Sezione "Aggiungi": form usato sia per creare una task nuova
 * sia per modificarne una esistente.
 */

(function () {
  const { validaTask } = window.todoApp.validazione;

  function mostraForm(contenitore, props) {
    const task = props.task;
    const inModifica = !!task;
    contenitore.innerHTML = '';

    // Contenitore normale (non un <form>): l'anteprima in-app blocca
    // l'invio dei form nativi, quindi il salvataggio parte dal pulsante.
    const form = document.createElement('div');
    form.className = 'form-task';

    const h2 = document.createElement('h2');
    h2.textContent = inModifica ? 'Modifica la task' : 'Nuova task';
    form.append(h2);

    // Titolo
    const campoTitolo = document.createElement('div');
    campoTitolo.className = 'campo';
    const etichettaTitolo = document.createElement('label');
    etichettaTitolo.htmlFor = 'campo-titolo';
    etichettaTitolo.textContent = 'Titolo';
    const inputTitolo = document.createElement('input');
    inputTitolo.type = 'text';
    inputTitolo.id = 'campo-titolo';
    inputTitolo.value = task ? task.titolo : '';
    inputTitolo.placeholder = 'Es. Sito per il mio amico';
    campoTitolo.append(etichettaTitolo, inputTitolo);

    // Descrizione
    const campoDescrizione = document.createElement('div');
    campoDescrizione.className = 'campo';
    const etichettaDescrizione = document.createElement('label');
    etichettaDescrizione.htmlFor = 'campo-descrizione';
    etichettaDescrizione.textContent = 'Descrizione (facoltativa)';
    const areaDescrizione = document.createElement('textarea');
    areaDescrizione.id = 'campo-descrizione';
    areaDescrizione.rows = 3;
    areaDescrizione.value = task ? (task.descrizione || '') : '';
    campoDescrizione.append(etichettaDescrizione, areaDescrizione);

    // Priorità
    const campoPriorita = document.createElement('fieldset');
    campoPriorita.className = 'campo';
    const legendaPriorita = document.createElement('legend');
    legendaPriorita.textContent = 'Priorità';
    campoPriorita.append(legendaPriorita);
    const sceltePriorita = document.createElement('div');
    sceltePriorita.className = 'scelte';
    ['alta', 'media', 'bassa'].forEach(livello => {
      const wrapper = document.createElement('label');
      wrapper.className = 'scelta';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'priorita';
      radio.value = livello;
      radio.checked = (task ? task.priorita : 'media') === livello;
      const testo = document.createElement('span');
      testo.textContent = livello === 'alta' ? 'Alta' : livello === 'media' ? 'Media' : 'Bassa';
      wrapper.append(radio, testo);
      sceltePriorita.append(wrapper);
    });
    campoPriorita.append(sceltePriorita);

    // Casella "Ha una scadenza"
    const campoCheckbox = document.createElement('div');
    campoCheckbox.className = 'campo campo-check';
    const checkScadenza = document.createElement('input');
    checkScadenza.type = 'checkbox';
    checkScadenza.id = 'check-scadenza';
    checkScadenza.checked = !!(task && task.scadenza);
    const etichettaCheck = document.createElement('label');
    etichettaCheck.htmlFor = 'check-scadenza';
    etichettaCheck.textContent = 'Ha una scadenza';
    campoCheckbox.append(checkScadenza, etichettaCheck);

    // Blocco visibile solo con la casella spuntata
    const bloccoScadenza = document.createElement('div');
    bloccoScadenza.className = 'blocco-scadenza' + (checkScadenza.checked ? '' : ' nascosto');

    const campoData = document.createElement('div');
    campoData.className = 'campo';
    const etichettaData = document.createElement('label');
    etichettaData.htmlFor = 'campo-scadenza';
    etichettaData.textContent = 'Data della scadenza';
    const inputScadenza = document.createElement('input');
    inputScadenza.type = 'date';
    inputScadenza.id = 'campo-scadenza';
    inputScadenza.value = task && task.scadenza ? task.scadenza : '';
    campoData.append(etichettaData, inputScadenza);

    const campoVincolante = document.createElement('fieldset');
    campoVincolante.className = 'campo';
    const legendaVincolante = document.createElement('legend');
    legendaVincolante.textContent = 'È una scadenza vincolante?';
    campoVincolante.append(legendaVincolante);
    const scelteVincolante = document.createElement('div');
    scelteVincolante.className = 'scelte';
    [['no', 'No, è indicativa'], ['si', 'Sì, è vincolante']].forEach(([valore, testo]) => {
      const wrapper = document.createElement('label');
      wrapper.className = 'scelta';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'vincolante';
      radio.value = valore;
      radio.checked = ((task && task.scadenzaVincolante) ? 'si' : 'no') === valore;
      const span = document.createElement('span');
      span.textContent = testo;
      wrapper.append(radio, span);
      scelteVincolante.append(wrapper);
    });
    campoVincolante.append(scelteVincolante);

    bloccoScadenza.append(campoData, campoVincolante);

    checkScadenza.addEventListener('change', () => {
      bloccoScadenza.classList.toggle('nascosto', !checkScadenza.checked);
    });

    // Barra pulsanti
    const barra = document.createElement('div');
    barra.className = 'barra-pulsanti';
    const salva = document.createElement('button');
    salva.type = 'button';
    salva.className = 'btn btn-primario';
    salva.textContent = 'Salva';
    const annulla = document.createElement('button');
    annulla.type = 'button';
    annulla.className = 'btn btn-secondario';
    annulla.textContent = 'Annulla';
    annulla.addEventListener('click', props.onAnnulla);
    barra.append(salva, annulla);

    form.append(campoTitolo, campoDescrizione, campoPriorita, campoCheckbox, bloccoScadenza, barra);
    contenitore.append(form);

    function salvaTask() {
      pulisciErrori(form);

      const input = {
        titolo: inputTitolo.value,
        descrizione: areaDescrizione.value,
        priorita: form.querySelector('input[name="priorita"]:checked').value,
        haScadenza: checkScadenza.checked,
        scadenza: inputScadenza.value,
        scadenzaVincolante: form.querySelector('input[name="vincolante"]:checked').value === 'si'
      };

      const risultato = validaTask(input);
      if (!risultato.valida) {
        mostraErrori(form, risultato.errori);
        return;
      }
      props.onSalva(risultato.dati);
    }

    salva.addEventListener('click', salvaTask);

    // Invio nei campi di testo: salva; nella descrizione manda a capo.
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target !== areaDescrizione) {
        e.preventDefault();
        salvaTask();
      }
    });
  }

  function pulisciErrori(form) {
    form.querySelectorAll('.errore-campo').forEach(el => el.remove());
    form.querySelectorAll('.campo-errore').forEach(el => el.classList.remove('campo-errore'));
  }

  function mostraErrori(form, errori) {
    const campi = {
      titolo: document.getElementById('campo-titolo').closest('.campo'),
      priorita: form.querySelector('input[name="priorita"]').closest('fieldset'),
      scadenza: document.getElementById('campo-scadenza').closest('.campo')
    };
    for (const [campo, messaggio] of Object.entries(errori)) {
      const dove = campi[campo];
      if (!dove) continue;
      dove.classList.add('campo-errore');
      const p = document.createElement('p');
      p.className = 'errore-campo';
      p.textContent = messaggio;
      dove.append(p);
    }
  }

  window.todoApp.vistaForm = { mostraForm };
})();
