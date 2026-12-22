/* kidney.js — connects the kidney page's form to the maths.
   Read the boxes → check them → calculate → show the results screen. Nothing is saved or sent.
   The form and the results are two screens on one page; "#results" in the address says which
   is showing, so the phone's Back button returns from the results to the form. */

(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  var form = byId('kidney-form');
  var errorsBox = byId('errors');
  var copyText = '';   // the current result in words; empty when there is no result

  var REGION_NAMES = {
    nonNorthAmerican: 'outside North America',
    northAmerican: 'North America'
  };

  function checkedValue(name) {
    var picked = form.querySelector('input[name="' + name + '"]:checked');
    return picked ? picked.value : '';
  }

  // Show a risk as a percentage with one decimal place, e.g. 0.1985 → "19.9%".
  function percent(fraction) {
    var p = fraction * 100;
    return p < 0.1 ? '< 0.1%' : p.toFixed(1) + '%';
  }

  function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  function showScreen() {
    var results = window.location.hash === '#results' && copyText !== '';
    byId('results-view').hidden = !results;
    byId('form-view').hidden = results;
    window.scrollTo(0, 0);
    if (results) byId('results-title').focus({ preventScroll: true });
  }

  function fillResults(egfr, risk) {
    byId('egfr-value').textContent = egfr.egfr;
    byId('g-stage').textContent = egfr.gStage;
    byId('interpret-g').textContent = 'GFR category ' + egfr.gStage + ': ' + lowerFirst(egfr.gDescription) + '.';
    copyText = 'eGFR ' + egfr.egfr + ' mL/min/1.73 m² (CKD-EPI 2021), KDIGO ' + egfr.gStage;

    var aStage = byId('a-stage');
    aStage.textContent = risk ? risk.aStage : 'Not entered';
    aStage.className = risk ? 'mid' : 'mid none';
    var kfre = risk ? risk.kfre : null;
    byId('risk').hidden = !risk;
    byId('map-card').hidden = !risk;
    byId('map-card').open = false;
    byId('kfre').hidden = !kfre;
    byId('kfre-not-shown').hidden = !risk || !!kfre;
    byId('referral').hidden = !(kfre && kfre.refer);
    byId('copy-status').textContent = '';

    if (!risk) {
      byId('interpret-a').textContent = 'Add a urine ACR to see the albuminuria stage and KDIGO risk category'
        + (egfr.egfr < FORMULAS.kfre4.showBelowEgfr ? ', and the kidney failure risk (KFRE).' : '.');
      copyText += '.';
      return;
    }

    byId('interpret-a').textContent = 'Albuminuria category ' + risk.aStage + ': ' + lowerFirst(risk.aDescription) + '.';

    // "Low risk (if no other markers...)" is split into a headline and a smaller second line.
    var parts = risk.colourLabel.split(' (');
    byId('risk-band').className = 'risk-band risk-' + risk.colour;
    byId('risk-label').textContent = parts[0];
    byId('risk-extra').textContent = egfr.gStage + ' ' + risk.aStage + (parts[1] ? '. ' + parts[1].charAt(0).toUpperCase() + parts[1].slice(1).replace(')', '.') : '');
    UI.clear(byId('map'));
    byId('map').appendChild(UI.kdigoMap(FORMULAS.kdigoHeatMap, egfr.gStage, risk.aStage));
    copyText += ' ' + risk.aStage + ', ' + lowerFirst(risk.colourLabel) + '.';

    if (kfre) {
      byId('kfre-2').textContent = percent(kfre.twoYear);
      byId('kfre-5').textContent = percent(kfre.fiveYear);
      byId('kfre-region').textContent = REGION_NAMES[kfre.region];
      copyText += ' KFRE (4-variable, ' + REGION_NAMES[kfre.region] + '): 2-year ' + percent(kfre.twoYear)
        + ', 5-year ' + percent(kfre.fiveYear) + '.';
    }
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
      region: byId('region').value
    });

    var errors = (egfrCheck.ok ? [] : egfrCheck.errors).concat(riskCheck.ok ? [] : riskCheck.errors);
    UI.showErrors(errorsBox, errors);
    if (errors.length) {
      copyText = '';
      errorsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var v = egfrCheck.values;
    var r = riskCheck.values;
    var egfr = Calc.kidneyEgfr(v.age, v.sex, v.creatinine, v.creatinineUnit);
    var risk = r ? Calc.kidneyRisk(egfr, v.age, v.sex, r.acr, r.acrUnit, r.region) : null;
    fillResults(egfr, risk);

    // List each source once.
    var references = egfr.references.concat(risk ? risk.references : []);
    UI.renderFooter(byId('footer'), references.filter(function (ref, i) { return references.indexOf(ref) === i; }));

    if (window.location.hash === '#results') showScreen();
    else window.location.hash = 'results';
  });

  // If any input changes, the old result is thrown away so it can't be misread.
  function forget() { copyText = ''; }
  form.addEventListener('input', forget);
  form.addEventListener('change', forget);

  function backToForm() { window.history.back(); }
  byId('results-back').addEventListener('click', backToForm);

  // New patient: empty the patient's values. Units and region stay as the doctor set them.
  byId('new-patient').addEventListener('click', function () {
    ['age', 'creatinine', 'acr'].forEach(function (id) { byId(id).value = ''; });
    byId('sex-female').checked = false;
    byId('sex-male').checked = false;
    forget();
    backToForm();
  });

  // Copy the result in words (no age, sex or other patient details).
  function oldCopy(text) {
    var box = UI.make('textarea');
    box.value = text;
    document.body.appendChild(box);
    box.select();
    var ok = document.execCommand('copy');
    document.body.removeChild(box);
    return ok;
  }
  byId('copy').addEventListener('click', function () {
    var say = function (ok) {
      byId('copy-status').textContent = ok ? 'Result copied' : 'Could not copy automatically. ' + copyText;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(copyText).then(function () { say(true); }, function () { say(oldCopy(copyText)); });
    } else {
      say(oldCopy(copyText));
    }
  });

  byId('form-disclaimer').textContent = UI.DISCLAIMER;
  window.addEventListener('hashchange', showScreen);
  showScreen();
})();
