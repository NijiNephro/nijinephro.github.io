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
    creatinineUmolPerMgdl: 88.4,
    // Urine ACR: 1 mg/mmol = 8.84 mg/g (1 mmol creatinine = 113.12 mg; 1000 / 113.12 = 8.84).
    // Factor specified by the owner; it is the standard conversion used with KFRE.
    acrMggPerMgmmol: 8.84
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
     KDIGO albuminuria categories (A stages) from urine ACR
     Source: KDIGO 2024 CKD guideline (reference as above).
     A1: below a2Start.  A2: from a2Start up to and including a2End.  A3: above a2End.
     KDIGO gives the mg/mmol and mg/g cut-offs as rounded equivalents, so each unit is
     staged by its own published cut-offs rather than by converting between units.
     ------------------------------------------------------------------ */
  FORMULAS.kdigoAStages = {
    reference: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117-S314.',
    mgmmol: { a2Start: 3, a2End: 30 },
    mgg: { a2Start: 30, a2End: 300 },
    descriptions: {
      A1: 'Normal to mildly increased',
      A2: 'Moderately increased',
      A3: 'Severely increased'
    }
  };

  /* ------------------------------------------------------------------
     KDIGO risk colours ("heat map") by G stage and A stage
     Source: KDIGO 2024 CKD guideline, prognosis of CKD by GFR and albuminuria categories.
     Confirmed by the owner 2026-12-18.
     ------------------------------------------------------------------ */
  FORMULAS.kdigoHeatMap = {
    reference: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117-S314.',
    colours: {
      G1:  { A1: 'green',  A2: 'yellow', A3: 'orange' },
      G2:  { A1: 'green',  A2: 'yellow', A3: 'orange' },
      G3a: { A1: 'yellow', A2: 'orange', A3: 'red' },
      G3b: { A1: 'orange', A2: 'red',    A3: 'red' },
      G4:  { A1: 'red',    A2: 'red',    A3: 'red' },
      G5:  { A1: 'red',    A2: 'red',    A3: 'red' }
    },
    labels: {
      green: 'Low risk (if no other markers of kidney disease, no CKD)',
      yellow: 'Moderately increased risk',
      orange: 'High risk',
      red: 'Very high risk'
    }
  };

  /* ------------------------------------------------------------------
     Kidney Failure Risk Equation (KFRE), 4-variable
     Sources:
       Tangri N, et al. A predictive model for progression of chronic kidney disease to
         kidney failure. JAMA. 2011;305(15):1553-1559.
       Tangri N, et al. Multinational assessment of accuracy of equations for predicting
         risk of kidney failure: a meta-analysis. JAMA. 2016;315(2):164-174.
     Linear predictor (LP):
       -0.2201 × (age/10 - 7.036) + 0.2467 × (male - 0.5642)
       - 0.5567 × (eGFR/5 - 7.222) + 0.4510 × (ln(ACR mg/g) - 5.137)
       (male = 1 for men, 0 for women)
     Risk = 1 - baselineSurvival ^ exp(LP)
     All values confirmed by the owner against the papers, 2026-12-18.
     ------------------------------------------------------------------ */
  FORMULAS.kfre4 = {
    references: [
      'Tangri N, et al. A predictive model for progression of chronic kidney disease to kidney failure. JAMA. 2011;305:1553-1559.',
      'Tangri N, et al. Multinational assessment of accuracy of equations for predicting risk of kidney failure: a meta-analysis. JAMA. 2016;315:164-174.',
      FORMULAS.kdigoAStages.reference // referral threshold
    ],
    coefficients: { ageDiv10: -0.2201, male: 0.2467, egfrDiv5: -0.5567, lnAcrMgg: 0.4510 },
    means:        { ageDiv10: 7.036,   male: 0.5642, egfrDiv5: 7.222,   lnAcrMgg: 5.137 },
    baselineSurvival: {
      nonNorthAmerican: { twoYear: 0.9832, fiveYear: 0.9365 },
      northAmerican:    { twoYear: 0.9750, fiveYear: 0.9240 }
    },
    // The two rules below are the owner's specification for this app, not values from the papers.
    // KFRE is shown only when eGFR (the rounded number on screen) is below this:
    showBelowEgfr: 60,
    // A referral prompt is shown when the 5-year risk is this or more (0.03 = 3%).
    // Source: KDIGO 2024 CKD guideline, practice point 2.2.1: a 5-year risk of 3%-5% can be used to
    // decide on nephrology referral, in addition to eGFR, urine ACR and other clinical considerations.
    // The owner chose 3% or more on 2026-12-25 (it was above 5%), the same as Niji KidneyRisk.
    referralFiveYearFrom: 0.03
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
    creatinineMgdl: { label: 'Creatinine', unit: 'mg/dL', min: 0, minExclusive: true, max: 34 },
    // ACR must be above 0 because KFRE uses its logarithm. Upper limit catches typing mistakes;
    // 3000 mg/mmol × 8.84 ≈ 26520, so 26500 mg/g is the same limit in mg/g.
    acrMgmmol: { label: 'Urine ACR', unit: 'mg/mmol', min: 0, minExclusive: true, max: 3000 },
    acrMgg: { label: 'Urine ACR', unit: 'mg/g', min: 0, minExclusive: true, max: 26500 }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = FORMULAS;
  else window.FORMULAS = FORMULAS;
})();
