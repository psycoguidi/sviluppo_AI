'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  salvaStato, caricaStato, esportaJSON, importaJSON, CHIAVE_SALVATAGGIO
} = require('../js/stato/storage.js');

function creaBackend() {
  const dati = new Map();
  return {
    setItem: (chiave, valore) => dati.set(chiave, String(valore)),
    getItem: (chiave) => (dati.has(chiave) ? dati.get(chiave) : null),
    dati
  };
}

const dueTask = [
  {
    id: 'a', titolo: 'Prima', descrizione: '', priorita: 'alta',
    scadenza: '2027-01-05', scadenzaVincolante: false,
    completata: false, dataCompletamento: null,
    eliminata: false, motivoEliminazione: null, dataEliminazione: null,
    dataCreazione: '2026-12-01'
  },
  {
    id: 'b', titolo: 'Seconda', priorita: 'bassa',
    scadenza: null, scadenzaVincolante: false,
    completata: true, dataCompletamento: '2026-12-02',
    eliminata: false, motivoEliminazione: null, dataEliminazione: null,
    dataCreazione: '2026-12-01'
  }
];

test('salva e ricarica lo stato', () => {
  const backend = creaBackend();
  salvaStato(dueTask, backend);
  assert.ok(backend.dati.has(CHIAVE_SALVATAGGIO));
  const ricaricate = caricaStato(backend);
  assert.equal(ricaricate.length, 2);
  assert.equal(ricaricate[1].titolo, 'Seconda');
  assert.equal(ricaricate[1].descrizione, ''); // campo mancante: riempito dal normalizzatore
});

test('chiave assente: lista vuota', () => {
  assert.deepEqual(caricaStato(creaBackend()), []);
});

test('dati rovinati: lista vuota senza errori', () => {
  const backend = creaBackend();
  backend.dati.set(CHIAVE_SALVATAGGIO, 'non è json');
  assert.deepEqual(caricaStato(backend), []);

  const backend2 = creaBackend();
  backend2.dati.set(CHIAVE_SALVATAGGIO, '{"tasks": 3}');
  assert.deepEqual(caricaStato(backend2), []);
});

test('esporta e importano fanno un giro completo', () => {
  const testo = esportaJSON(dueTask);
  const r = importaJSON(testo);
  assert.equal(r.ok, true);
  assert.equal(r.stato.length, 2);
  assert.equal(r.stato[0].titolo, 'Prima');
});

test('importa rifiuta testi non validi', () => {
  assert.equal(importaJSON('che?').ok, false);
  assert.equal(importaJSON('[]').ok, false); // file vuoto: non sostituisce nulla
  assert.equal(importaJSON(JSON.stringify([{ titolo: 'senza id' }])).ok, false);
});
