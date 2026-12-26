'use strict';

/*
 * Badge colorato con il livello di priorità.
 */

(function () {
  const ETICHETTE = { alta: 'Alta', media: 'Media', bassa: 'Bassa' };

  function creaBadge(priorita) {
    const badge = document.createElement('span');
    badge.className = 'badge badge-' + priorita;
    badge.textContent = ETICHETTE[priorita] || priorita;
    return badge;
  }

  (window.todoApp = window.todoApp || {}).badgePriorita = { creaBadge, ETICHETTE };
})();
