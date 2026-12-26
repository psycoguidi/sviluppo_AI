'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ordina, raggruppaPerPriorita, LIVELLI } = require('../js/modelli/ordinamento.js');

function task(id, priorita, scadenza = null, dataCreazione = '2026-12-26') {
  return {
    id, titolo: id, priorita, scadenza,
    scadenzaVincolante: false, completata: false, eliminata: false, dataCreazione
  };
}

test('la priorità alta sta in cima', () => {
  const tasks = [task('b', 'media'), task('a', 'alta'), task('c', 'bassa')];
  assert.deepEqual(ordina(tasks).map(t => t.id), ['a', 'b', 'c']);
});

test('a parità di priorità vince la scadenza più vicina', () => {
  const tasks = [task('lontana', 'media', '2027-03-01'), task('vicina', 'media', '2027-01-05')];
  assert.deepEqual(ordina(tasks).map(t => t.id), ['vicina', 'lontana']);
});

test('senza scadenza la task va in fondo al suo gruppo', () => {
  const tasks = [task('senza', 'media', null), task('con', 'media', '2027-01-05')];
  assert.deepEqual(ordina(tasks).map(t => t.id), ['con', 'senza']);
});

test('a parità totale vince la creazione più vecchia', () => {
  const tasks = [
    task('nuova', 'media', '2027-01-05', '2027-01-02'),
    task('vecchia', 'media', '2027-01-05', '2027-01-01')
  ];
  assert.deepEqual(ordina(tasks).map(t => t.id), ['vecchia', 'nuova']);
});

test('la priorità conta più della scadenza', () => {
  const tasks = [task('bassa-domani', 'bassa', '2026-12-27'), task('alta-fra-un-mese', 'alta', '2027-01-26')];
  assert.deepEqual(ordina(tasks).map(t => t.id), ['alta-fra-un-mese', 'bassa-domani']);
});

test('raggruppaPerPriorita restituisce alta, media, bassa', () => {
  const tasks = [task('m', 'media'), task('b', 'bassa'), task('a', 'alta')];
  const gruppi = raggruppaPerPriorita(tasks);
  assert.deepEqual(gruppi.map(g => g.priorita), ['alta', 'media', 'bassa']);
  assert.deepEqual(gruppi.map(g => g.tasks.map(t => t.id)), [['a'], ['m'], ['b']]);
});

test('LIVELLI assegna valori decrescenti', () => {
  assert.ok(LIVELLI.alta > LIVELLI.media);
  assert.ok(LIVELLI.media > LIVELLI.bassa);
});
