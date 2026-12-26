'use strict';

/*
 * Salvataggio nello spazio del browser (localStorage) ed esporta/importa JSON.
 * Il backend è iniettabile, così i test usano una versione finta.
 */

(function () {

const { LIVELLI } = typeof require !== 'undefined'
  ? require('../modelli/ordinamento.js')
  : (window.todoApp.ordinamento || {});

const esporta = {};

const CHIAVE_SALVATAGGIO = 'todo-app.tasks';

function backendPredefinito() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch (e) {
    return null;
  }
}

function eTaskSalvabile(t) {
  return Boolean(
    t &&
    typeof t === 'object' &&
    typeof t.id === 'string' && t.id &&
    typeof t.titolo === 'string' && t.titolo.trim() &&
    Object.prototype.hasOwnProperty.call(LIVELLI, t.priorita)
  );
}

function normalizza(t) {
  return {
    id: t.id,
    titolo: t.titolo,
    descrizione: typeof t.descrizione === 'string' ? t.descrizione : '',
    priorita: t.priorita,
    scadenza: typeof t.scadenza === 'string' ? t.scadenza : null,
    scadenzaVincolante: !!t.scadenzaVincolante,
    completata: !!t.completata,
    dataCompletamento: typeof t.dataCompletamento === 'string' ? t.dataCompletamento : null,
    eliminata: !!t.eliminata,
    motivoEliminazione: t.motivoEliminazione === 'scaduta' || t.motivoEliminazione === 'manuale' ? t.motivoEliminazione : null,
    dataEliminazione: typeof t.dataEliminazione === 'string' ? t.dataEliminazione : null,
    dataCreazione: typeof t.dataCreazione === 'string' ? t.dataCreazione : ''
  };
}

function salvaStato(stato, backend) {
  const b = backend || backendPredefinito();
  if (b) b.setItem(CHIAVE_SALVATAGGIO, JSON.stringify(stato));
}

function caricaStato(backend) {
  const b = backend || backendPredefinito();
  if (!b) return [];
  let grezzo;
  try {
    grezzo = JSON.parse(b.getItem(CHIAVE_SALVATAGGIO));
  } catch (e) {
    return [];
  }
  if (!Array.isArray(grezzo) || !grezzo.every(eTaskSalvabile)) return [];
  return grezzo.map(normalizza);
}

function esportaJSON(stato) {
  return JSON.stringify(
    { versione: 1, esportatoIl: new Date().toISOString(), tasks: stato },
    null,
    2
  );
}

function importaJSON(testo) {
  let grezzo;
  try {
    grezzo = JSON.parse(testo);
  } catch (e) {
    return { ok: false, errore: 'Il file non contiene JSON valido.' };
  }
  const lista = Array.isArray(grezzo)
    ? grezzo
    : (grezzo && Array.isArray(grezzo.tasks) ? grezzo.tasks : null);
  if (!lista) return { ok: false, errore: 'Il file non contiene una lista di task.' };
  if (lista.length === 0) return { ok: false, errore: 'Il file non contiene nessuna task.' };
  if (!lista.every(eTaskSalvabile)) {
    return { ok: false, errore: 'Nel file ci sono task incomplete o non valide.' };
  }
  return { ok: true, stato: lista.map(normalizza) };
}

esporta.CHIAVE_SALVATAGGIO = CHIAVE_SALVATAGGIO;
esporta.salvaStato = salvaStato;
esporta.caricaStato = caricaStato;
esporta.esportaJSON = esportaJSON;
esporta.importaJSON = importaJSON;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = esporta;
} else {
  (window.todoApp = window.todoApp || {}).storage = esporta;
}

})();
