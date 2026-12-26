'use strict';

/*
 * Stato delle task. Tutte le funzioni sono pure:
 * ricevono lo stato (array) e ne restituiscono uno nuovo,
 * senza mutare quello di partenza.
 */

(function () {

const { ordina } = typeof require !== 'undefined'
  ? require('../modelli/ordinamento.js')
  : (window.todoApp.ordinamento || {});
const { eScaduta } = typeof require !== 'undefined'
  ? require('../modelli/date.js')
  : (window.todoApp.date || {});

const esporta = {};

function nuovoId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 't-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

function trovaTask(stato, id) {
  return stato.find(t => t.id === id);
}

function mappa(stato, id, modifica) {
  return stato.map(t => (t.id === id ? modifica(Object.assign({}, t)) : t));
}

function creaTask(stato, dati, ora = new Date().toISOString()) {
  return [...stato, {
    id: nuovoId(),
    titolo: dati.titolo,
    descrizione: dati.descrizione || '',
    priorita: dati.priorita,
    scadenza: dati.scadenza || null,
    scadenzaVincolante: !!dati.scadenzaVincolante,
    completata: false,
    dataCompletamento: null,
    eliminata: false,
    motivoEliminazione: null,
    dataEliminazione: null,
    dataCreazione: ora
  }];
}

function modificaTask(stato, id, dati) {
  return mappa(stato, id, t => {
    t.titolo = dati.titolo;
    t.descrizione = dati.descrizione || '';
    t.priorita = dati.priorita;
    t.scadenza = dati.scadenza || null;
    t.scadenzaVincolante = !!dati.scadenzaVincolante;
    return t;
  });
}

function completaTask(stato, id, ora = new Date().toISOString()) {
  return mappa(stato, id, t => {
    t.completata = true;
    t.dataCompletamento = ora;
    return t;
  });
}

function riapriTask(stato, id) {
  return mappa(stato, id, t => {
    t.completata = false;
    t.dataCompletamento = null;
    return t;
  });
}

function eliminaTask(stato, id, motivo, ora = new Date().toISOString()) {
  return mappa(stato, id, t => {
    t.eliminata = true;
    t.motivoEliminazione = motivo;
    t.dataEliminazione = ora;
    return t;
  });
}

/*
 * scelta può essere:
 *   { nuovaScadenza: 'AAAA-MM-GG' } → la task torna vincolante,
 *   { senzaScadenza: true }         → torna una task normale,
 *   { mantieniScadenza: true }      → la data resta com'è.
 */
function ripristinaTask(stato, id, scelta) {
  return mappa(stato, id, t => {
    t.eliminata = false;
    t.motivoEliminazione = null;
    t.dataEliminazione = null;
    if (scelta.nuovaScadenza) {
      t.scadenza = scelta.nuovaScadenza;
      t.scadenzaVincolante = true;
    } else if (scelta.senzaScadenza) {
      t.scadenza = null;
      t.scadenzaVincolante = false;
    }
    return t;
  });
}

/*
 * Sposta nel cestino, con motivo "scaduta",
 * tutte le task vincolanti non completate il cui giorno è già finito.
 */
function segnaScadute(stato, riferimentoISO, ora = new Date().toISOString()) {
  let quante = 0;
  const nuovoStato = stato.map(t => {
    if (!eScaduta(t, riferimentoISO)) return t;
    quante += 1;
    return { ...t, eliminata: true, motivoEliminazione: 'scaduta', dataEliminazione: ora };
  });
  return { stato: nuovoStato, quante };
}

function taskAttive(stato) {
  return ordina(stato.filter(t => !t.completata && !t.eliminata));
}

function taskCompletate(stato) {
  return stato
    .filter(t => t.completata && !t.eliminata)
    .sort((a, b) => (a.dataCompletamento < b.dataCompletamento ? 1 : -1));
}

function taskEliminate(stato) {
  return stato
    .filter(t => t.eliminata)
    .sort((a, b) => (a.dataEliminazione < b.dataEliminazione ? 1 : -1));
}

esporta.trovaTask = trovaTask;
esporta.creaTask = creaTask;
esporta.modificaTask = modificaTask;
esporta.completaTask = completaTask;
esporta.riapriTask = riapriTask;
esporta.eliminaTask = eliminaTask;
esporta.ripristinaTask = ripristinaTask;
esporta.segnaScadute = segnaScadute;
esporta.taskAttive = taskAttive;
esporta.taskCompletate = taskCompletate;
esporta.taskEliminate = taskEliminate;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = esporta;
} else {
  (window.todoApp = window.todoApp || {}).store = esporta;
}

})();
