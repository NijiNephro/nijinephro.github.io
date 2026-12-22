/* guides.js — fills the Clinical guides page from formulas.js, so the guide always shows
   exactly the same thresholds the calculator uses. No numbers are typed here. */

(function () {
  'use strict';

  var make = UI.make;

  function table(headings, rows) {
    var t = make('table', 'plain-table');
    var head = make('tr');
    headings.forEach(function (h) {
      var th = make('th', null, h);
      th.scope = 'col';
      head.appendChild(th);
    });
    t.appendChild(head);
    rows.forEach(function (r) {
      var tr = make('tr');
      r.forEach(function (text) { tr.appendChild(make('td', null, text)); });
      t.appendChild(tr);
    });
    return t;
  }

  // G stages run from highest to lowest; each one ends just below the stage above it.
  var stages = FORMULAS.kdigoGStages.stages;
  document.getElementById('g-table').appendChild(table(['Stage', 'eGFR', 'Meaning'], stages.map(function (s, i) {
    var range;
    if (i === 0) range = s.min + ' or above';
    else if (i === stages.length - 1) range = 'Below ' + stages[i - 1].min;
    else range = s.min + ' to ' + (stages[i - 1].min - 1);
    return [s.stage, range, s.description];
  })));

  var a = FORMULAS.kdigoAStages;
  function aRange(stage, cut) {
    if (stage === 'A1') return 'Below ' + cut.a2Start;
    if (stage === 'A2') return cut.a2Start + ' to ' + cut.a2End;
    return 'Above ' + cut.a2End;
  }
  document.getElementById('a-table').appendChild(table(['Stage', 'mg/mmol', 'mg/g', 'Meaning'], ['A1', 'A2', 'A3'].map(function (s) {
    return [s, aRange(s, a.mgmmol), aRange(s, a.mgg), a.descriptions[s]];
  })));

  document.getElementById('map').appendChild(UI.kdigoMap(FORMULAS.kdigoHeatMap));
  document.getElementById('low-note').textContent = FORMULAS.kdigoHeatMap.labels.green + '.';

  UI.renderNav('guides');
  UI.renderFooter(document.getElementById('footer'),
    [FORMULAS.ckdEpi2021.reference, FORMULAS.kdigoGStages.reference].concat(FORMULAS.kfre4.references));
})();
