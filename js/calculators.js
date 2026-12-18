/* calculators.js — the maths. Each function takes plain numbers and returns a result.
   It never reads the web page and never contains its own coefficients: those come from formulas.js. */

(function () {
  'use strict';

  // Under Node (tests) we load formulas.js with require. In the browser it is already a global.
  var FORMULAS = (typeof module !== 'undefined' && module.exports)
    ? require('./formulas.js')
    : window.FORMULAS;

  /**
   * Convert a creatinine value to mg/dL, which is what CKD-EPI uses.
   * unit is 'umol' (µmol/L) or 'mgdl' (mg/dL).
   */
  function creatinineToMgdl(value, unit) {
    if (unit === 'mgdl') return value;
    if (unit === 'umol') return value / FORMULAS.units.creatinineUmolPerMgdl;
    throw new Error('Unknown creatinine unit: ' + unit);
  }

  /**
   * CKD-EPI 2021 eGFR in mL/min/1.73 m². Returns the exact (unrounded) number.
   * age in years, sex 'female' or 'male', creatinine in mg/dL.
   */
  function egfrCkdEpi2021(age, sex, creatinineMgdl) {
    var f = FORMULAS.ckdEpi2021;
    var ratio = creatinineMgdl / f.kappa[sex];

    var egfr = f.constant
      * Math.pow(Math.min(ratio, 1), f.alpha[sex])
      * Math.pow(Math.max(ratio, 1), f.exponentAboveKappa)
      * Math.pow(f.ageBase, age);

    if (sex === 'female') egfr = egfr * f.femaleFactor;
    return egfr;
  }

  /**
   * KDIGO G stage for an eGFR value. We pass in the rounded whole number, so the stage
   * always agrees with the number shown on screen (a displayed 60 is G2, never G3a).
   */
  function kdigoGStage(egfr) {
    var stages = FORMULAS.kdigoGStages.stages;
    for (var i = 0; i < stages.length; i++) {
      if (egfr >= stages[i].min) return stages[i];
    }
    return stages[stages.length - 1];
  }

  /**
   * Everything the kidney page needs for its eGFR result, in one call.
   * Input values must already have passed validation.
   */
  function kidneyEgfr(age, sex, creatinine, creatinineUnit) {
    var mgdl = creatinineToMgdl(creatinine, creatinineUnit);
    var exact = egfrCkdEpi2021(age, sex, mgdl);
    var rounded = Math.round(exact);
    var g = kdigoGStage(rounded);
    return {
      egfrExact: exact,
      egfr: rounded,
      gStage: g.stage,
      gDescription: g.description,
      references: [FORMULAS.ckdEpi2021.reference, FORMULAS.kdigoGStages.reference]
    };
  }

  var Calc = {
    creatinineToMgdl: creatinineToMgdl,
    egfrCkdEpi2021: egfrCkdEpi2021,
    kdigoGStage: kdigoGStage,
    kidneyEgfr: kidneyEgfr
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
  else window.Calc = Calc;
})();
