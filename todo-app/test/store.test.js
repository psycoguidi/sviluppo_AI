'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  creaTask, modificaTask, completaTask, riapriTask, eliminaTask,
  ripristinaTask, segnaScadute, trovaTask,
  taskAttive, taskCompletate, taskEliminate
} = require('../js/stato/store.js');

const dati = {
  titolo: 'Sito per il mio amico',
  descrizione: 'Landing page',
  priorita: 'alta',
  scadenza: '2026-12-31',
  scadenzaVincolante: false
};

test('creaTask aggiunge la task con i campi di default', () => {
  const prima = [];
  const dopo = creaTask(prima, dati, '2026-12-26T10:00:00.000Z');
  assert.equal(prima.length, 0); // lo stato di partenza non viene mutato
  assert.equal(dopo.length, 1);
  const t = dopo[0];
  assert.equal(t.titolo, 'Sito per il mio amico');
  assert.equal(t.descrizione, 'Landing page');
  assert.equal(t.priorita, 'alta');
  assert.equal(t.scadenza, '2026-12-31');
  assert.equal(t.scadenzaVincolante, false);
  assert.equal(t.completata, false);
  assert.equal(t.dataCompletamento, null);
  assert.equal(t.eliminata, false);
  assert.equal(t.motivoEliminazione, null);
  assert.equal(t.dataEliminazione, null);
  assert.equal(t.dataCreazione, '2026-12-26T10:00:00.000Z');
  assert.ok(t.id);
});

test('completaTask e riapriTask', () => {
  let s = creaTask([], dati, '2026-12-26T10:00:00.000Z');
  s = completaTask(s, s[0].id, '2026-12-27T09:00:00.000Z');
  assert.equal(s[0].completata, true);
  assert.equal(s[0].dataCompletamento, '2026-12-27T09:00:00.000Z');
  s = riapriTask(s, s[0].id);
  assert.equal(s[0].completata, false);
  assert.equal(s[0].dataCompletamento, null);
});

test('eliminaTask sposta nel cestino senza perdere lo stato', () => {
  let s = creaTask([], dati, '2026-12-26T10:00:00.000Z');
  s = completaTask(s, s[0].id, '2026-12-27T09:00:00.000Z');
  s = eliminaTask(s, s[0].id, 'manuale', '2026-12-28T09:00:00.000Z');
  assert.equal(s[0].eliminata, true);
  assert.equal(s[0].motivoEliminazione, 'manuale');
  assert.equal(s[0].dataEliminazione, '2026-12-28T09:00:00.000Z');
  assert.equal(s[0].completata, true); // lo stato serve per il ripristino
});

test('ripristinaTask senza scadenza pulisce la task', () => {
  let s = creaTask([], dati, '2026-12-26T10:00:00.000Z');
  s = eliminaTask(s, s[0].id, 'scaduta', '2026-12-28T09:00:00.000Z');
  s = ripristinaTask(s, s[0].id, { senzaScadenza: true });
  assert.equal(s[0].eliminata, false);
  assert.equal(s[0].motivoEliminazione, null);
  assert.equal(s[0].dataEliminazione, null);
  assert.equal(s[0].scadenza, null);
  assert.equal(s[0].scadenzaVincolante, false);
});

test('ripristinaTask con nuova scadenza la rende vincolante', () => {
  let s = creaTask([], dati, '2026-12-26T10:00:00.000Z');
  s = eliminaTask(s, s[0].id, 'scaduta', '2026-12-28T09:00:00.000Z');
  s = ripristinaTask(s, s[0].id, { nuovaScadenza: '2027-01-15' });
  assert.equal(s[0].eliminata, false);
  assert.equal(s[0].scadenza, '2027-01-15');
  assert.equal(s[0].scadenzaVincolante, true);
});

test('ripristinaTask può mantenere una scadenza futura', () => {
  let s = creaTask([], { ...dati, scadenza: '2027-01-15' }, '2026-12-26T10:00:00.000Z');
  s = eliminaTask(s, s[0].id, 'manuale', '2026-12-28T09:00:00.000Z');
  s = ripristinaTask(s, s[0].id, { mantieniScadenza: true });
  assert.equal(s[0].eliminata, false);
  assert.equal(s[0].scadenza, '2027-01-15');
  assert.equal(s[0].scadenzaVincolante, false);
});

test('modificaTask aggiorna i campi del form senza toccare lo stato', () => {
  let s = creaTask([], dati, '2026-12-01T08:00:00.000Z');
  s = modificaTask(s, s[0].id, {
    titolo: 'Sito aggiornato', descrizione: '', priorita: 'bassa',
    scadenza: null, scadenzaVincolante: false
  });
  assert.equal(s[0].titolo, 'Sito aggiornato');
  assert.equal(s[0].priorita, 'bassa');
  assert.equal(s[0].scadenza, null);
  assert.equal(s[0].completata, false);
});

test('segnaScadute sposta solo le vincolanti non completate', () => {
  let s = creaTask([], { ...dati, scadenza: '2026-12-20', scadenzaVincolante: true }, '2026-12-01T08:00:00.000Z');
  s = creaTask(s, { ...dati, titolo: 'Consegna', scadenza: '2026-12-20', scadenzaVincolante: true }, '2026-12-01T08:00:00.000Z');
  s = completaTask(s, s[1].id, '2026-12-19T08:00:00.000Z');
  s = creaTask(s, { ...dati, titolo: 'Indicativa', scadenza: '2026-12-20', scadenzaVincolante: false }, '2026-12-01T08:00:00.000Z');
  s = creaTask(s, { ...dati, titolo: 'Gia nel cestino', scadenza: '2026-12-20', scadenzaVincolante: true }, '2026-12-01T08:00:00.000Z');
  s = eliminaTask(s, s[3].id, 'manuale', '2026-12-02T08:00:00.000Z');

  const r = segnaScadute(s, '2026-12-26', '2026-12-26T07:00:00.000Z');
  assert.equal(r.quante, 1);

  const spostata = r.stato.find(t => t.titolo === 'Sito per il mio amico');
  assert.equal(spostata.eliminata, true);
  assert.equal(spostata.motivoEliminazione, 'scaduta');
  assert.equal(spostata.dataEliminazione, '2026-12-26T07:00:00.000Z');

  const consegnata = r.stato.find(t => t.titolo === 'Consegna');
  assert.equal(consegnata.eliminata, false);
  const giaEliminata = r.stato.find(t => t.titolo === 'Gia nel cestino');
  assert.equal(giaEliminata.motivoEliminazione, 'manuale');
});

test('i selettori separano attive, completate ed eliminate', () => {
  let s = [];
  s = creaTask(s, dati, '2026-12-01T08:00:00.000Z');
  s = creaTask(s, { ...dati, titolo: 'Fatta' }, '2026-12-01T08:00:00.000Z');
  s = completaTask(s, s[1].id, '2026-12-02T08:00:00.000Z');
  s = creaTask(s, { ...dati, titolo: 'Buttata' }, '2026-12-01T08:00:00.000Z');
  s = eliminaTask(s, s[2].id, 'manuale', '2026-12-03T08:00:00.000Z');

  assert.deepEqual(taskAttive(s).map(t => t.titolo), ['Sito per il mio amico']);
  assert.deepEqual(taskCompletate(s).map(t => t.titolo), ['Fatta']);
  assert.deepEqual(taskEliminate(s).map(t => t.titolo), ['Buttata']);
});

test('trovaTask trova per id e restituisce undefined se assente', () => {
  const s = creaTask([], dati, '2026-12-01T08:00:00.000Z');
  assert.equal(trovaTask(s, s[0].id).titolo, 'Sito per il mio amico');
  assert.equal(trovaTask(s, 'inesistente'), undefined);
});
