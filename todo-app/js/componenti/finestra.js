'use strict';

/*
 * Finestre modali: conferma prima di eliminare
 * e scelta su come ripristinare una task con la scadenza passata.
 */

(function () {
  function apri(costruttore) {
    return new Promise((risolvi) => {
      const contenitore = document.getElementById('finestra');
      const pannello = document.getElementById('finestra-pannello');
      pannello.innerHTML = '';

      const chiudi = (valore) => {
        contenitore.hidden = true;
        pannello.innerHTML = '';
        risolvi(valore);
      };

      costruttore(pannello, chiudi);
      contenitore.hidden = false;
    });
  }

  function creaBtn(testo, classe, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn ' + classe;
    btn.textContent = testo;
    btn.addEventListener('click', onClick);
    return btn;
  }

  function conferma(titolo, messaggio, testoConferma = 'Elimina') {
    return apri((pannello, chiudi) => {
      const h = document.createElement('h3');
      h.textContent = titolo;
      const p = document.createElement('p');
      p.textContent = messaggio;
      const barra = document.createElement('div');
      barra.className = 'finestra-azioni';
      barra.append(
        creaBtn('Annulla', 'btn-secondario', () => chiudi(false)),
        creaBtn(testoConferma, 'btn-pericolo', () => chiudi(true))
      );
      pannello.append(h, p, barra);
    });
  }

  /*
   * Restituisce una Promise:
   *   null                       → annullato,
   *   { senzaScadenza: true }    → ripristina senza data,
   *   { nuovaScadenza: '...' }   → ripristina vincolante con una nuova data.
   */
  function finestraRipristino(task) {
    return apri((pannello, chiudi) => {
      const h = document.createElement('h3');
      h.textContent = 'Ripristina «' + task.titolo + '»';
      const intro = document.createElement('p');
      intro.textContent = 'Questa task aveva una scadenza già passata. Come la vuoi ripristinare?';

      const opzioni = document.createElement('div');
      opzioni.className = 'scelte';
      opzioni.style.flexDirection = 'column';

      const radioSenza = document.createElement('input');
      radioSenza.type = 'radio';
      radioSenza.name = 'modo-ripristino';
      radioSenza.checked = true;
      const sceltaSenza = document.createElement('label');
      sceltaSenza.className = 'scelta';
      const testoSenza = document.createElement('span');
      testoSenza.textContent = 'Senza scadenza: torna una task normale';
      sceltaSenza.append(radioSenza, testoSenza);

      const radioNuova = document.createElement('input');
      radioNuova.type = 'radio';
      radioNuova.name = 'modo-ripristino';
      const sceltaNuova = document.createElement('label');
      sceltaNuova.className = 'scelta';
      const testoNuova = document.createElement('span');
      testoNuova.textContent = 'Con una nuova scadenza (resta vincolante)';
      sceltaNuova.append(radioNuova, testoNuova);

      const campoData = document.createElement('div');
      campoData.className = 'campo';
      const etichettaData = document.createElement('label');
      etichettaData.textContent = 'Nuova data';
      const inputData = document.createElement('input');
      inputData.type = 'date';
      inputData.disabled = true;
      campoData.append(etichettaData, inputData);

      opzioni.append(sceltaSenza, sceltaNuova);
      const aggiornaStato = () => {
        inputData.disabled = !radioNuova.checked;
      };
      radioSenza.addEventListener('change', aggiornaStato);
      radioNuova.addEventListener('change', aggiornaStato);

      const errore = document.createElement('p');
      errore.className = 'finestra-errore nascosto';
      errore.textContent = 'Scegli la nuova data della scadenza.';

      const barra = document.createElement('div');
      barra.className = 'finestra-azioni';
      const ripristina = creaBtn('Ripristina', 'btn-primario', () => {
        if (radioNuova.checked && !inputData.value) {
          errore.classList.remove('nascosto');
          return;
        }
        if (radioNuova.checked) chiudi({ nuovaScadenza: inputData.value });
        else chiudi({ senzaScadenza: true });
      });
      barra.append(creaBtn('Annulla', 'btn-secondario', () => chiudi(null)), ripristina);

      pannello.append(h, intro, opzioni, campoData, errore, barra);
    });
  }

  window.todoApp.finestra = { conferma, finestraRipristino };
})();
