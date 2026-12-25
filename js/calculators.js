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

  /** Convert urine ACR to mg/g, which is what KFRE uses. unit is 'mgmmol' or 'mgg'. */
  function acrToMgg(value, unit) {
    if (unit === 'mgg') return value;
    if (unit === 'mgmmol') return value * FORMULAS.units.acrMggPerMgmmol;
    throw new Error('Unknown ACR unit: ' + unit);
  }

  /** KDIGO A stage from ACR, using the published cut-offs for the unit it was entered in. */
  function kdigoAStage(acr, unit) {
    var a = FORMULAS.kdigoAStages;
    var cut = a[unit];
    if (!cut) throw new Error('Unknown ACR unit: ' + unit);
    var stage = acr < cut.a2Start ? 'A1' : (acr <= cut.a2End ? 'A2' : 'A3');
    return { stage: stage, description: a.descriptions[stage] };
  }

  /** KDIGO risk colour for a G stage and an A stage. */
  function kdigoRiskColour(gStage, aStage) {
    var map = FORMULAS.kdigoHeatMap;
    var colour = map.colours[gStage][aStage];
    return { colour: colour, label: map.labels[colour] };
  }

  /**
   * 4-variable KFRE. Returns { twoYear, fiveYear } as fractions (0.05 means 5%).
   * region is 'nonNorthAmerican' or 'northAmerican'.
   */
  function kfre4(age, sex, egfr, acrMgg, region) {
    var k = FORMULAS.kfre4;
    var c = k.coefficients;
    var m = k.means;
    var male = sex === 'male' ? 1 : 0;

    var lp = c.ageDiv10 * (age / 10 - m.ageDiv10)
           + c.male * (male - m.male)
           + c.egfrDiv5 * (egfr / 5 - m.egfrDiv5)
           + c.lnAcrMgg * (Math.log(acrMgg) - m.lnAcrMgg);

    var base = k.baselineSurvival[region];
    if (!base) throw new Error('Unknown KFRE region: ' + region);
    return {
      twoYear: 1 - Math.pow(base.twoYear, Math.exp(lp)),
      fiveYear: 1 - Math.pow(base.fiveYear, Math.exp(lp))
    };
  }

  /**
   * Everything the kidney page needs for its CKD risk result.
   * egfrResult is what kidneyEgfr() returned. Inputs must already have passed validation.
   * kfre is null when eGFR is 60 or above (KFRE is only shown below 60).
   */
  function kidneyRisk(egfrResult, age, sex, acr, acrUnit, region) {
    var k = FORMULAS.kfre4;
    var a = kdigoAStage(acr, acrUnit);
    var colour = kdigoRiskColour(egfrResult.gStage, a.stage);
    var acrMgg = acrToMgg(acr, acrUnit);

    var kfre = null;
    if (egfrResult.egfr < k.showBelowEgfr) {
      var risk = kfre4(age, sex, egfrResult.egfr, acrMgg, region);
      kfre = {
        region: region,
        twoYear: risk.twoYear,
        fiveYear: risk.fiveYear,
        refer: risk.fiveYear >= k.referralFiveYearFrom
      };
    }

    var references = [FORMULAS.kdigoAStages.reference];
    if (kfre) references = references.concat(k.references);

    return {
      acrMgg: acrMgg,
      aStage: a.stage,
      aDescription: a.description,
      colour: colour.colour,
      colourLabel: colour.label,
      kfre: kfre,
      references: references
    };
  }

  var Calc = {
    creatinineToMgdl: creatinineToMgdl,
    egfrCkdEpi2021: egfrCkdEpi2021,
    kdigoGStage: kdigoGStage,
    kidneyEgfr: kidneyEgfr,
    acrToMgg: acrToMgg,
    kdigoAStage: kdigoAStage,
    kdigoRiskColour: kdigoRiskColour,
    kfre4: kfre4,
    kidneyRisk: kidneyRisk
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
  else window.Calc = Calc;
})();
