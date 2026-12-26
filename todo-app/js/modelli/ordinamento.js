'use strict';

/*
 * Ordinamento delle task: prima la priorità più alta,
 * poi la scadenza più vicina, le task senza scadenza in fondo.
 */

(function () {

const esporta = {};

const LIVELLI = { alta: 3, media: 2, bassa: 1 };

function confronto(a, b) {
  const diffPriorita = LIVELLI[b.priorita] - LIVELLI[a.priorita];
  if (diffPriorita !== 0) return diffPriorita;

  if (a.scadenza !== b.scadenza) {
    if (!a.scadenza) return 1; // senza scadenza in fondo
    if (!b.scadenza) return -1;
    return a.scadenza < b.scadenza ? -1 : 1;
  }

  if (a.dataCreazione !== b.dataCreazione) {
    return a.dataCreazione < b.dataCreazione ? -1 : 1;
  }
  return 0;
}

function ordina(tasks) {
  return [...tasks].sort(confronto);
}

function raggruppaPerPriorita(tasks) {
  return ['alta', 'media', 'bassa'].map(priorita => ({
    priorita,
    tasks: tasks.filter(t => t.priorita === priorita)
  }));
}

esporta.LIVELLI = LIVELLI;
esporta.confronto = confronto;
esporta.ordina = ordina;
esporta.raggruppaPerPriorita = raggruppaPerPriorita;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = esporta;
} else {
  (window.todoApp = window.todoApp || {}).ordinamento = esporta;
}

})();
