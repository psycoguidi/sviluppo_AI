'use strict';

/*
 * Regole del form Aggiungi/Modifica:
 * - il titolo è obbligatorio,
 * - la priorità è alta, media o bassa,
 * - la data serve solo se la casella "Ha una scadenza" è spuntata,
 *   e la scadenza vincolante esiste solo insieme a una data.
 */

(function () {

const { eDataValida } = typeof require !== 'undefined'
  ? require('./date.js')
  : (window.todoApp.date || {});

const esporta = {};

const PRIORITA_VALIDE = ['alta', 'media', 'bassa'];

function validaTask(input) {
  const errori = {};
  const titolo = (input.titolo || '').trim();
  const descrizione = (input.descrizione || '').trim();
  const priorita = input.priorita;

  if (!titolo) errori.titolo = 'Il titolo è obbligatorio.';
  if (!PRIORITA_VALIDE.includes(priorita)) {
    errori.priorita = 'Scegli una priorità tra alta, media e bassa.';
  }

  let scadenza = null;
  let scadenzaVincolante = false;
  if (input.haScadenza) {
    const data = (input.scadenza || '').trim();
    if (!data) {
      errori.scadenza = 'Scegli la data della scadenza.';
    } else if (!eDataValida(data)) {
      errori.scadenza = 'La data non è valida.';
    } else {
      scadenza = data;
      scadenzaVincolante = !!input.scadenzaVincolante;
    }
  }

  return {
    valida: Object.keys(errori).length === 0,
    errori,
    dati: { titolo, descrizione, priorita, scadenza, scadenzaVincolante }
  };
}

esporta.validaTask = validaTask;
esporta.PRIORITA_VALIDE = PRIORITA_VALIDE;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = esporta;
} else {
  (window.todoApp = window.todoApp || {}).validazione = esporta;
}

})();
