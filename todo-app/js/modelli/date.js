'use strict';

/*
 * Date e regole di scadenza.
 * In Node viene esportato come modulo CommonJS (per i test),
 * nel browser finisce in window.todoApp.date.
 */

(function () {

const esporta = {};

function aData(iso) {
  const parti = iso.split('-').map(Number);
  return new Date(parti[0], parti[1] - 1, parti[2]);
}

function aISO(data) {
  const anno = String(data.getFullYear()).padStart(4, '0');
  const mese = String(data.getMonth() + 1).padStart(2, '0');
  const giorno = String(data.getDate()).padStart(2, '0');
  return anno + '-' + mese + '-' + giorno;
}

function oggi() {
  return aISO(new Date());
}

function eDataValida(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return aISO(aData(iso)) === iso;
}

/*
 * Una task è "scaduta" solo se:
 * - ha una scadenza ed è vincolante,
 * - non è completata e non è già nel cestino,
 * - la scadenza è un giorno già finito (quindi < data di riferimento).
 */
function eScaduta(task, riferimentoISO = oggi()) {
  if (!task.scadenza || !task.scadenzaVincolante) return false;
  if (task.completata || task.eliminata) return false;
  return task.scadenza < riferimentoISO;
}

function inizioSettimana(data) {
  const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const giornoSettimana = (d.getDay() + 6) % 7; // lunedì = 0
  d.setDate(d.getDate() - giornoSettimana);
  return d;
}

function aggiungiGiorni(data, n) {
  const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  d.setDate(d.getDate() + n);
  return d;
}

function aggiungiMesi(data, n) {
  return new Date(data.getFullYear(), data.getMonth() + n, 1);
}

function formatoIt(iso) {
  if (!iso) return '';
  const parti = iso.split('-');
  return parti[2] + '/' + parti[1] + '/' + parti[0];
}

const NOMI_GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const NOMI_MESI = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'
];

esporta.aData = aData;
esporta.aISO = aISO;
esporta.oggi = oggi;
esporta.eDataValida = eDataValida;
esporta.eScaduta = eScaduta;
esporta.inizioSettimana = inizioSettimana;
esporta.aggiungiGiorni = aggiungiGiorni;
esporta.aggiungiMesi = aggiungiMesi;
esporta.formatoIt = formatoIt;
esporta.NOMI_GIORNI = NOMI_GIORNI;
esporta.NOMI_MESI = NOMI_MESI;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = esporta;
} else {
  (window.todoApp = window.todoApp || {}).date = esporta;
}

})();
