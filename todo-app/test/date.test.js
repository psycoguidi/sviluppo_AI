'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  eScaduta, inizioSettimana, aggiungiGiorni, aISO, eDataValida, formatoIt
} = require('../js/modelli/date.js');

const vincolante = { scadenza: '2026-12-20', scadenzaVincolante: true, completata: false, eliminata: false };

test('una task vincolante con data passata è scaduta', () => {
  assert.equal(eScaduta(vincolante, '2026-12-26'), true);
});

test('una task vincolante scade solo a fine giornata', () => {
  assert.equal(eScaduta(vincolante, '2026-12-20'), false);
});

test('una task indicativa non scade mai', () => {
  assert.equal(eScaduta({ ...vincolante, scadenzaVincolante: false }, '2026-12-26'), false);
});

test('una task completata non è scaduta', () => {
  assert.equal(eScaduta({ ...vincolante, completata: true }, '2026-12-26'), false);
});

test('una task eliminata non è scaduta', () => {
  assert.equal(eScaduta({ ...vincolante, eliminata: true }, '2026-12-26'), false);
});

test('una task senza data non è scaduta', () => {
  assert.equal(eScaduta({ scadenza: null, scadenzaVincolante: true, completata: false, eliminata: false }, '2026-12-26'), false);
});

test('inizioSettimana riporta al lunedì', () => {
  const domenica = new Date(2026, 11, 27); // 27/12/2026 è domenica
  assert.equal(aISO(inizioSettimana(domenica)), '2026-12-21');
});

test('aggiungiGiorni attraversa il cambio mese', () => {
  assert.equal(aISO(aggiungiGiorni(new Date(2026, 11, 30), 3)), '2027-01-02');
});

test('eDataValida rifiuta date inesistenti o formati sbagliati', () => {
  assert.equal(eDataValida('2027-02-30'), false);
  assert.equal(eDataValida('2027-02-28'), true);
  assert.equal(eDataValida('32/01/2027'), false);
});

test('formatoIt mostra la data in italiano', () => {
  assert.equal(formatoIt('2026-12-26'), '26/12/2026');
});
