/* kidney.js — connects the kidney page's form to the maths.
   Read the boxes → check them → calculate → show the result. Nothing is saved or sent. */

(function () {
  'use strict';

  var form = document.getElementById('kidney-form');
  var errorsBox = document.getElementById('errors');
  var resultBox = document.getElementById('result');
  var riskBox = document.getElementById('risk');
  var footer = document.getElementById('footer');

  var REGION_NAMES = {
    nonNorthAmerican: 'outside North America',
    northAmerican: 'North America'
  };

  function checkedValue(name) {
    var picked = form.querySelector('input[name="' + name + '"]:checked');
    return picked ? picked.value : '';
  }

  function byId(id) { return document.getElementById(id); }

  // Show a risk as a percentage with one decimal place, e.g. 0.1985 → "19.9%".
  function percent(fraction) {
    var p = fraction * 100;
    return p < 0.1 ? '< 0.1%' : p.toFixed(1) + '%';
  }

  function hideResults() {
    resultBox.hidden = true;
    riskBox.hidden = true;
    UI.renderFooter(footer, [FORMULAS.ckdEpi2021.reference, FORMULAS.kdigoGStages.reference]);
  }

  function showRisk(egfr, risk) {
    byId('a-stage').textContent = risk.aStage;
    byId('a-description').textContent = risk.aDescription;

    var band = byId('risk-band');
    band.className = 'risk-band risk-' + risk.colour;
    byId('risk-g').textContent = egfr.gStage;
    byId('risk-a').textContent = risk.aStage;
    byId('risk-label').textContent = risk.colourLabel;

    var kfreBox = byId('kfre');
    var notShown = byId('kfre-not-shown');
    if (risk.kfre) {
      byId('kfre-2').textContent = percent(risk.kfre.twoYear);
      byId('kfre-5').textContent = percent(risk.kfre.fiveYear);
      byId('kfre-region').textContent = REGION_NAMES[risk.kfre.region];
      byId('referral').hidden = !risk.kfre.refer;
      kfreBox.hidden = false;
      notShown.hidden = true;
    } else {
      kfreBox.hidden = true;
      notShown.hidden = false;
    }
    riskBox.hidden = false;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault(); // stop the browser from reloading the page

    var egfrCheck = Validate.kidneyEgfrInputs({
      age: byId('age').value,
      sex: checkedValue('sex'),
      creatinine: byId('creatinine').value,
      creatinineUnit: byId('creatinine-unit').value
    });
    var riskCheck = Validate.kidneyRiskInputs({
      acr: byId('acr').value,
      acrUnit: byId('acr-unit').value,
      region: checkedValue('region')
    });

    var errors = (egfrCheck.ok ? [] : egfrCheck.errors).concat(riskCheck.ok ? [] : riskCheck.errors);
    if (errors.length) {
      UI.showErrors(errorsBox, errors);
      hideResults();
      errorsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    UI.showErrors(errorsBox, []);
    var v = egfrCheck.values;
    var egfr = Calc.kidneyEgfr(v.age, v.sex, v.creatinine, v.creatinineUnit);

    byId('egfr-value').textContent = egfr.egfr;
    byId('g-stage').textContent = egfr.gStage;
    byId('g-description').textContent = egfr.gDescription;
    resultBox.hidden = false;

    var references = egfr.references.slice();
    if (riskCheck.values) {
      var r = riskCheck.values;
      var risk = Calc.kidneyRisk(egfr, v.age, v.sex, r.acr, r.acrUnit, r.region);
      showRisk(egfr, risk);
      // Add the risk references without repeating the KDIGO one.
      risk.references.forEach(function (ref) {
        if (references.indexOf(ref) === -1) references.push(ref);
      });
    } else {
      riskBox.hidden = true;
    }

    UI.renderFooter(footer, references);
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // If any input changes after a result is shown, hide the old result so it can't be misread.
  form.addEventListener('input', function () {
    if (!resultBox.hidden) hideResults();
  });
  form.addEventListener('change', function () {
    if (!resultBox.hidden) hideResults();
  });

  hideResults();
})();
