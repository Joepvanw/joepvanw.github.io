/* PROTOTYPE — wisselt tussen 3 varianten van de "Over mij"-sectie via ?variant=A|B|C.
   De zwevende switcher verschijnt alleen lokaal (localhost / file://), nooit op het live domein.
   Weggooicode: na keuze verwijderen. */
(function () {
  var section = document.getElementById('over-mij');
  if (!section) return;

  var VARIANTS = [
    { key: 'A', name: 'Klassiek: titel + 3 alinea\'s' },
    { key: 'B', name: 'Grote titel "Ik ben Joep,"' },
    { key: 'C', name: 'Verhaal met accenten' }
  ];

  var params = new URLSearchParams(location.search);
  var current = (params.get('variant') || 'A').toUpperCase();
  if (!VARIANTS.some(function (v) { return v.key === current; })) current = 'A';

  var isLocal = location.protocol === 'file:' ||
    ['localhost', '127.0.0.1', ''].indexOf(location.hostname) !== -1;

  var label;

  function apply(key) {
    current = key;
    section.setAttribute('data-om-variant', key);
    if (label) {
      var v = VARIANTS.filter(function (x) { return x.key === key; })[0];
      label.textContent = v.key + ' — ' + v.name;
    }
    var url = new URL(location.href);
    url.searchParams.set('variant', key);
    history.replaceState(null, '', url);
    console.log('[prototype] Over mij-variant:', key);
  }

  function step(dir) {
    var i = VARIANTS.findIndex(function (v) { return v.key === current; });
    apply(VARIANTS[(i + dir + VARIANTS.length) % VARIANTS.length].key);
  }

  if (isLocal) {
    var bar = document.createElement('div');
    bar.className = 'proto-switcher';
    bar.innerHTML = '<button type="button" aria-label="Vorige variant">&larr;</button><span></span><button type="button" aria-label="Volgende variant">&rarr;</button>';
    var btns = bar.querySelectorAll('button');
    label = bar.querySelector('span');
    btns[0].addEventListener('click', function () { step(-1); });
    btns[1].addEventListener('click', function () { step(1); });
    document.body.appendChild(bar);

    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  apply(current);
})();
