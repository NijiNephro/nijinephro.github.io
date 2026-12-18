/* formulas.js — THE ONLY PLACE where coefficients and thresholds live.

   Rules:
   - Every number here has a comment giving its published source.
   - No value is added until the project owner has confirmed it against the original paper.
   - calculators.js reads from here and never contains its own medical numbers. */

(function () {
  'use strict';

  var FORMULAS = {};

  /* ------------------------------------------------------------------
     Unit conversions
     ------------------------------------------------------------------ */
  FORMULAS.units = {
    // 1 mg/dL of creatinine = 88.4 µmol/L (creatinine molar mass 113.12 g/mol).
    // This is the standard factor used by KDIGO and in the CKD-EPI publications.
    creatinineUmolPerMgdl: 88.4
  };

  /* ------------------------------------------------------------------
     CKD-EPI 2021 creatinine equation (race-free)
     Source: Inker LA, Eneanya ND, Coresh J, et al. New creatinine- and cystatin C-based
     equations to estimate GFR without race. N Engl J Med. 2021;385(19):1737-1749.
     eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^-1.200 × 0.9938^age × 1.012 [if female]
     Scr in mg/dL. Result in mL/min/1.73 m². Adults (18 years and over) only.
     Values confirmed by the owner's six worked examples (see tests/egfr.test.js).
     ------------------------------------------------------------------ */
  FORMULAS.ckdEpi2021 = {
    reference: 'Inker LA, et al. New creatinine- and cystatin C-based equations to estimate GFR without race. N Engl J Med. 2021;385:1737-1749.',
    constant: 142,
    kappa: { female: 0.7, male: 0.9 },
    alpha: { female: -0.241, male: -0.302 },
    exponentAboveKappa: -1.200,
    ageBase: 0.9938,
    femaleFactor: 1.012
  };

  /* ------------------------------------------------------------------
     KDIGO GFR categories (G stages), in mL/min/1.73 m²
     Source: KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of
     Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117-S314.
     Each stage applies from its "min" value upwards, up to the next stage's min.
     Listed from highest to lowest.
     ------------------------------------------------------------------ */
  FORMULAS.kdigoGStages = {
    reference: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117-S314.',
    stages: [
      { stage: 'G1',  min: 90, description: 'Normal or high' },
      { stage: 'G2',  min: 60, description: 'Mildly decreased' },
      { stage: 'G3a', min: 45, description: 'Mildly to moderately decreased' },
      { stage: 'G3b', min: 30, description: 'Moderately to severely decreased' },
      { stage: 'G4',  min: 15, description: 'Severely decreased' },
      { stage: 'G5',  min: 0,  description: 'Kidney failure' }
    ]
  };

  /* ------------------------------------------------------------------
     Input limits. These are NOT from a paper: they are plausibility limits chosen for
     this app (approved by the owner) to catch typing mistakes.
     ------------------------------------------------------------------ */
  FORMULAS.limits = {
    // CKD-EPI 2021 was developed in adults, so under-18s are rejected.
    age: { label: 'Age', unit: 'years', min: 18, max: 120, integer: true },
    creatinineUmol: { label: 'Creatinine', unit: 'µmol/L', min: 0, minExclusive: true, max: 3000 },
    // 3000 µmol/L ÷ 88.4 ≈ 33.9, so 34 mg/dL is the same upper limit in mg/dL.
    creatinineMgdl: { label: 'Creatinine', unit: 'mg/dL', min: 0, minExclusive: true, max: 34 }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = FORMULAS;
  else window.FORMULAS = FORMULAS;
})();
