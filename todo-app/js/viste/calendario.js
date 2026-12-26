'use strict';

/*
 * Sezione "Calendario": viste mese, settimana e giorno.
 * Mostra solo le task con una scadenza; le completate appaiono barrate.
 */

(function () {
  const {
    aISO, aData, inizioSettimana, aggiungiGiorni, aggiungiMesi,
    formatoIt, NOMI_GIORNI, NOMI_MESI, eScaduta, oggi
  } = window.todoApp.date;
  const { ordina } = window.todoApp.ordinamento;

  let vista = 'mese';
  let dataRiferimento = new Date();
  let ultimoContenitore = null;
  let ultimeProps = null;

  const MASSIMO_CHIP = 3;

  function mostraCalendario(contenitore, props) {
    ultimoContenitore = contenitore;
    ultimeProps = props;
    contenitore.innerHTML = '';

    const tasks = props.tasks.filter(t => t.scadenza && !t.eliminata);

    // Barra: selettore vista + navigazione temporale
    const barra = document.createElement('div');
    barra.className = 'cal-barra';

    const viste = document.createElement('div');
    viste.className = 'cal-viste';
    [['mese', 'Mese'], ['settimana', 'Settimana'], ['giorno', 'Giorno']].forEach(([nome, testo]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = testo;
      btn.classList.toggle('attivo', vista === nome);
      btn.addEventListener('click', () => { vista = nome; renderizza(); });
      viste.append(btn);
    });

    const nav = document.createElement('div');
    nav.className = 'cal-nav';
    const indietro = document.createElement('button');
    indietro.type = 'button';
    indietro.className = 'btn btn-secondario';
    indietro.textContent = '←';
    indietro.setAttribute('aria-label', 'Periodo precedente');
    indietro.addEventListener('click', () => sposta(-1));
    const btnOggi = document.createElement('button');
    btnOggi.type = 'button';
    btnOggi.className = 'btn btn-secondario';
    btnOggi.textContent = 'Oggi';
    btnOggi.addEventListener('click', () => { dataRiferimento = new Date(); renderizza(); });
    const avanti = document.createElement('button');
    avanti.type = 'button';
    avanti.className = 'btn btn-secondario';
    avanti.textContent = '→';
    avanti.setAttribute('aria-label', 'Periodo successivo');
    avanti.addEventListener('click', () => sposta(1));
    nav.append(indietro, btnOggi, avanti);

    barra.append(viste, nav);
    contenitore.append(barra);

    const titolo = document.createElement('h2');
    titolo.className = 'cal-titolo';
    titolo.textContent = testoTitolo();
    contenitore.append(titolo);

    if (vista === 'mese') contenitore.append(renderMese(tasks, props));
    else if (vista === 'settimana') contenitore.append(renderSettimana(tasks, props));
    else contenitore.append(renderGiorno(tasks, props));
  }

  function renderizza() {
    if (ultimoContenitore && ultimeProps) {
      mostraCalendario(ultimoContenitore, ultimeProps);
    }
  }

  function sposta(direzione) {
    if (vista === 'mese') dataRiferimento = aggiungiMesi(dataRiferimento, direzione);
    else if (vista === 'settimana') dataRiferimento = aggiungiGiorni(dataRiferimento, direzione * 7);
    else dataRiferimento = aggiungiGiorni(dataRiferimento, direzione);
    renderizza();
  }

  function testoTitolo() {
    if (vista === 'mese') {
      return NOMI_MESI[dataRiferimento.getMonth()] + ' ' + dataRiferimento.getFullYear();
    }
    if (vista === 'settimana') {
      const lunedi = inizioSettimana(dataRiferimento);
      const domenica = aggiungiGiorni(lunedi, 6);
      return 'dal ' + formatoIt(aISO(lunedi)) + ' al ' + formatoIt(aISO(domenica));
    }
    return dataRiferimento.toLocaleDateString('it-IT', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  function vaiGiorno(data) {
    vista = 'giorno';
    dataRiferimento = data;
    renderizza();
  }

  function creaChip(task, props) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip priorita-' + task.priorita;
    if (task.completata) chip.classList.add('completata');
    if (eScaduta(task)) chip.classList.add('scaduta');
    chip.textContent = task.titolo;
    chip.title = task.titolo +
      (task.completata ? ' (completata)' : '') +
      (task.scadenzaVincolante ? ' · vincolante' : ' · indicativa');
    chip.addEventListener('click', () => props.onModifica && props.onModifica(task));
    return chip;
  }

  function renderMese(tasks, props) {
    const griglia = document.createElement('div');
    griglia.className = 'cal-griglia';

    for (const nome of NOMI_GIORNI) {
      const testa = document.createElement('div');
      testa.className = 'cal-giorno-nome';
      testa.textContent = nome.charAt(0).toUpperCase() + nome.slice(1);
      griglia.append(testa);
    }

    const primoMese = new Date(dataRiferimento.getFullYear(), dataRiferimento.getMonth(), 1);
    const inizioGriglia = inizioSettimana(primoMese);
    const isoOggi = oggi();

    for (let i = 0; i < 42; i++) {
      const data = aggiungiGiorni(inizioGriglia, i);
      const iso = aISO(data);

      const cella = document.createElement('div');
      cella.className = 'cal-cella';
      if (data.getMonth() !== dataRiferimento.getMonth()) cella.classList.add('fuori-mese');
      if (iso === isoOggi) cella.classList.add('oggi');

      const numero = document.createElement('button');
      numero.type = 'button';
      numero.className = 'cal-numero';
      numero.textContent = String(data.getDate());
      numero.addEventListener('click', () => vaiGiorno(data));
      cella.append(numero);

      const delGiorno = ordina(tasks.filter(t => t.scadenza === iso));
      delGiorno.slice(0, MASSIMO_CHIP).forEach(t => cella.append(creaChip(t, props)));
      if (delGiorno.length > MASSIMO_CHIP) {
        const altri = document.createElement('button');
        altri.type = 'button';
        altri.className = 'cal-altri';
        altri.textContent = '+' + (delGiorno.length - MASSIMO_CHIP) + ' altre';
        altri.addEventListener('click', () => vaiGiorno(data));
        cella.append(altri);
      }

      griglia.append(cella);
    }
    return griglia;
  }

  function renderSettimana(tasks, props) {
    const griglia = document.createElement('div');
    griglia.className = 'cal-settimana';

    const lunedi = inizioSettimana(dataRiferimento);
    const isoOggi = oggi();

    for (let i = 0; i < 7; i++) {
      const data = aggiungiGiorni(lunedi, i);
      const iso = aISO(data);

      const colonna = document.createElement('div');
      colonna.className = 'cal-colonna';

      const testa = document.createElement('div');
      testa.className = 'cal-colonna-testa' + (iso === isoOggi ? ' oggi' : '');
      const nome = NOMI_GIORNI[i];
      testa.textContent = nome.charAt(0).toUpperCase() + nome.slice(1) + ' ' + data.getDate();
      testa.addEventListener('click', () => vaiGiorno(data));

      const corpo = document.createElement('div');
      corpo.className = 'cal-colonna-corpo';
      ordina(tasks.filter(t => t.scadenza === iso)).forEach(t => corpo.append(creaChip(t, props)));

      colonna.append(testa, corpo);
      griglia.append(colonna);
    }
    return griglia;
  }

  function renderGiorno(tasks, props) {
    const iso = aISO(dataRiferimento);
    const delGiorno = ordina(tasks.filter(t => t.scadenza === iso));

    const lista = document.createElement('div');
    lista.className = 'cal-giorno-lista';

    if (delGiorno.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'Nessuna task per questo giorno.';
      p.style.color = 'var(--testo-chiaro)';
      lista.append(p);
      return lista;
    }

    for (const t of delGiorno) lista.append(creaChip(t, props));
    return lista;
  }

  window.todoApp.vistaCalendario = { mostraCalendario };
})();
