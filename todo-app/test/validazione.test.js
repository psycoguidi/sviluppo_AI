'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validaTask } = require('../js/modelli/validazione.js');

test('il titolo è obbligatorio', () => {
  const r = validaTask({ titolo: '   ', priorita: 'media', haScadenza: false });
  assert.equal(r.valida, false);
  assert.ok(r.errori.titolo);
});

test('titolo e priorità validi passano', () => {
  const r = validaTask({ titolo: 'Sito per il mio amico', priorita: 'alta', haScadenza: false });
  assert.equal(r.valida, true);
  assert.deepEqual(r.errori, {});
  assert.equal(r.dati.titolo, 'Sito per il mio amico');
  assert.equal(r.dati.priorita, 'alta');
  assert.equal(r.dati.scadenza, null);
  assert.equal(r.dati.scadenzaVincolante, false);
});

test('la priorità deve essere alta, media o bassa', () => {
  const r = validaTask({ titolo: 'Task', priorita: 'urgente', haScadenza: false });
  assert.equal(r.valida, false);
  assert.ok(r.errori.priorita);
});

test('con la scadenza attiva la data è obbligatoria', () => {
  const r = validaTask({ titolo: 'Task', priorita: 'media', haScadenza: true, scadenza: '' });
  assert.equal(r.valida, false);
  assert.ok(r.errori.scadenza);
});

test('scadenza attiva con data e vincolante passa', () => {
  const r = validaTask({ titolo: 'Task', priorita: 'media', haScadenza: true, scadenza: '2027-01-15', scadenzaVincolante: true });
  assert.equal(r.valida, true);
  assert.equal(r.dati.scadenza, '2027-01-15');
  assert.equal(r.dati.scadenzaVincolante, true);
});

test('senza la casella spuntata la data viene ignorata', () => {
  const r = validaTask({ titolo: 'Task', priorita: 'media', haScadenza: false, scadenza: '2027-01-15', scadenzaVincolante: true });
  assert.equal(r.valida, true);
  assert.equal(r.dati.scadenza, null);
  assert.equal(r.dati.scadenzaVincolante, false);
});

test('una data non valida viene rifiutata', () => {
  const r = validaTask({ titolo: 'Task', priorita: 'media', haScadenza: true, scadenza: '15/01/2027' });
  assert.equal(r.valida, false);
  assert.ok(r.errori.scadenza);
});
