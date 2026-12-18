/* kidney.js — connects the kidney page's form to the maths.
   Read the boxes → check them → calculate → show the result. Nothing is saved or sent. */

(function () {
  'use strict';

  var form = document.getElementById('kidney-form');
  var errorsBox = document.getElementById('errors');
  var resultBox = document.getElementById('result');
  var footer = document.getElementById('footer');

  function checkedSex() {
    var picked = form.querySelector('input[name="sex"]:checked');
    return picked ? picked.value : '';
  }

  function hideResult() {
    resultBox.hidden = true;
    UI.renderFooter(footer, [FORMULAS.ckdEpi2021.reference, FORMULAS.kdigoGStages.reference]);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault(); // stop the browser from reloading the page

    var check = Validate.kidneyEgfrInputs({
      age: document.getElementById('age').value,
      sex: checkedSex(),
      creatinine: document.getElementById('creatinine').value,
      creatinineUnit: document.getElementById('creatinine-unit').value
    });

    if (!check.ok) {
      UI.showErrors(errorsBox, check.errors);
      hideResult();
      errorsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    UI.showErrors(errorsBox, []);
    var v = check.values;
    var r = Calc.kidneyEgfr(v.age, v.sex, v.creatinine, v.creatinineUnit);

    document.getElementById('egfr-value').textContent = r.egfr;
    document.getElementById('g-stage').textContent = r.gStage;
    document.getElementById('g-description').textContent = r.gDescription;
    resultBox.hidden = false;
    UI.renderFooter(footer, r.references);
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // If any input changes after a result is shown, hide the old result so it can't be misread.
  form.addEventListener('input', function () {
    if (!resultBox.hidden) hideResult();
  });

  hideResult();
})();
