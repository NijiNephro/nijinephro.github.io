// Tests for ACR, KDIGO A stage, KDIGO risk colour and the 4-variable KFRE.  Run with:  node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const Calc = require('../js/calculators.js');
const Validate = require('../js/validation.js');

/* ---------- ACR conversion (factor specified by the owner) ---------- */
test('ACR 1 mg/mmol is 8.84 mg/g; mg/g is left unchanged', () => {
  assert.equal(Calc.acrToMgg(1, 'mgmmol'), 8.84);
  assert.ok(Math.abs(Calc.acrToMgg(30, 'mgmmol') - 265.2) < 1e-9);
  assert.equal(Calc.acrToMgg(100, 'mgg'), 100);
});

/* ---------- A stages (derived from published thresholds, KDIGO 2024) ---------- */
const aBoundaries = [
  [2.9, 'mgmmol', 'A1'], [3, 'mgmmol', 'A2'], [30, 'mgmmol', 'A2'], [30.1, 'mgmmol', 'A3'],
  [29, 'mgg', 'A1'], [30, 'mgg', 'A2'], [300, 'mgg', 'A2'], [301, 'mgg', 'A3']
];
for (const [acr, unit, stage] of aBoundaries) {
  test(`derived from published thresholds: ACR ${acr} ${unit} is ${stage}`, () => {
    assert.equal(Calc.kdigoAStage(acr, unit).stage, stage);
  });
}

/* ---------- Risk colour: every cell of the KDIGO heat map, as confirmed by the owner ---------- */
const heatMap = {
  G1:  ['green', 'yellow', 'orange'],
  G2:  ['green', 'yellow', 'orange'],
  G3a: ['yellow', 'orange', 'red'],
  G3b: ['orange', 'red', 'red'],
  G4:  ['red', 'red', 'red'],
  G5:  ['red', 'red', 'red']
};
for (const [g, row] of Object.entries(heatMap)) {
  ['A1', 'A2', 'A3'].forEach((a, i) => {
    test(`heat map: ${g} ${a} is ${row[i]}`, () => {
      assert.equal(Calc.kdigoRiskColour(g, a).colour, row[i]);
    });
  });
}

/* ---------- KFRE ---------- */
// Hand-calculated check (worked out step by step with a calculator, NOT an owner example):
// 60-year-old man, eGFR 30, ACR 30 mg/mmol (265.2 mg/g), non-North American.
// LP = 0.22802 + 0.10751 + 0.68029 + 0.20002 = 1.21584; exp(LP) = 3.3731
// 2-year = 1 - 0.9832^3.3731 = 5.55%;  5-year = 1 - 0.9365^3.3731 = 19.85%
test('hand-calculated check: 60 M, eGFR 30, ACR 30 mg/mmol, non-North American', () => {
  const r = Calc.kfre4(60, 'male', 30, 265.2, 'nonNorthAmerican');
  assert.ok(Math.abs(r.twoYear * 100 - 5.55) < 0.05, `2-year was ${r.twoYear * 100}`);
  assert.ok(Math.abs(r.fiveYear * 100 - 19.85) < 0.05, `5-year was ${r.fiveYear * 100}`);
});

test('North American calibration gives a higher risk than non-North American', () => {
  const na = Calc.kfre4(60, 'male', 30, 265.2, 'northAmerican');
  const non = Calc.kfre4(60, 'male', 30, 265.2, 'nonNorthAmerican');
  assert.ok(na.twoYear > non.twoYear && na.fiveYear > non.fiveYear);
});

test('risk goes up with more albuminuria and down with higher eGFR', () => {
  const base = Calc.kfre4(60, 'female', 40, 100, 'nonNorthAmerican').fiveYear;
  assert.ok(Calc.kfre4(60, 'female', 40, 1000, 'nonNorthAmerican').fiveYear > base);
  assert.ok(Calc.kfre4(60, 'female', 50, 100, 'nonNorthAmerican').fiveYear < base);
});

/* Owner-supplied worked examples (2026-12-18), as reported by the online KFRE calculators at
   physify.com.au/calculators/kfre and nephrocenter.com/en/calculators/kfre.
   ACR in mg/g. Expected risks in %, to one decimal place. */
const ownerKfreExamples = [
  { age: 68, sex: 'female', egfr: 42, acrMgg: 85,
    northAmerican: [0.9, 2.7], nonNorthAmerican: [0.6, 2.3] },
  { age: 58, sex: 'male', egfr: 26, acrMgg: 450,
    northAmerican: [16.2, 42.4], nonNorthAmerican: [11.2, 36.8] },
  { age: 49, sex: 'male', egfr: 18, acrMgg: 1200,
    northAmerican: [55.9, 92.2], nonNorthAmerican: [42.1, 88.0] }
];
for (const ex of ownerKfreExamples) {
  for (const region of ['northAmerican', 'nonNorthAmerican']) {
    const [two, five] = ex[region];
    test(`owner KFRE example: ${ex.age} ${ex.sex}, eGFR ${ex.egfr}, ACR ${ex.acrMgg} mg/g, ${region}: ${two}% / ${five}%`, () => {
      const r = Calc.kfre4(ex.age, ex.sex, ex.egfr, ex.acrMgg, region);
      assert.equal(+(r.twoYear * 100).toFixed(1), two);
      assert.equal(+(r.fiveYear * 100).toFixed(1), five);
    });
  }
}

/* ---------- The kidney page's combined result ---------- */
test('KFRE is NOT given when eGFR is 60 (shown only below 60)', () => {
  const egfr = { egfr: 60, gStage: 'G2' };
  const r = Calc.kidneyRisk(egfr, 60, 'male', 30, 'mgmmol', 'nonNorthAmerican');
  assert.equal(r.kfre, null);
  assert.equal(r.aStage, 'A2');
  assert.equal(r.colour, 'yellow');
});

test('KFRE IS given when eGFR is 59, with the KFRE references added', () => {
  const egfr = { egfr: 59, gStage: 'G3a' };
  const r = Calc.kidneyRisk(egfr, 60, 'male', 30, 'mgmmol', 'nonNorthAmerican');
  assert.notEqual(r.kfre, null);
  assert.ok(r.references.some((ref) => /Tangri/.test(ref)));
});

test('referral prompt appears when 5-year risk is 3% or more and not when it is below', () => {
  const high = Calc.kidneyRisk({ egfr: 30, gStage: 'G3b' }, 60, 'male', 30, 'mgmmol', 'nonNorthAmerican');
  assert.ok(high.kfre.fiveYear > 0.05);
  assert.equal(high.kfre.refer, true);

  // Between 3% and 5%: prompted since the owner's decision of 2026-12-25.
  const between = Calc.kidneyRisk({ egfr: 40, gStage: 'G3b' }, 60, 'male', 10, 'mgmmol', 'nonNorthAmerican');
  assert.ok(between.kfre.fiveYear >= 0.03 && between.kfre.fiveYear < 0.05, `was ${between.kfre.fiveYear}`);
  assert.equal(between.kfre.refer, true);

  const low = Calc.kidneyRisk({ egfr: 55, gStage: 'G3a' }, 80, 'female', 1, 'mgmmol', 'nonNorthAmerican');
  assert.ok(low.kfre.fiveYear < 0.03);
  assert.equal(low.kfre.refer, false);
});

test('ACR entered in mg/g gives the same KFRE as the same value in mg/mmol', () => {
  const egfr = { egfr: 30, gStage: 'G3b' };
  const a = Calc.kidneyRisk(egfr, 60, 'male', 30, 'mgmmol', 'nonNorthAmerican');
  const b = Calc.kidneyRisk(egfr, 60, 'male', 265.2, 'mgg', 'nonNorthAmerican');
  assert.ok(Math.abs(a.kfre.fiveYear - b.kfre.fiveYear) < 1e-12);
});

/* ---------- Input checks ---------- */
test('an empty ACR box is allowed and means "eGFR only"', () => {
  assert.deepEqual(Validate.kidneyRiskInputs({ acr: '', acrUnit: 'mgmmol', region: 'nonNorthAmerican' }),
    { ok: true, values: null });
});

test('ACR of 0 is rejected because KFRE needs its logarithm', () => {
  const v = Validate.kidneyRiskInputs({ acr: '0', acrUnit: 'mgmmol', region: 'nonNorthAmerican' });
  assert.deepEqual(v.errors, ['Urine ACR must be greater than 0 mg/mmol.']);
});

test('negative ACR is rejected, and the message uses mg/g when mg/g is chosen', () => {
  const v = Validate.kidneyRiskInputs({ acr: '-4', acrUnit: 'mgg', region: 'nonNorthAmerican' });
  assert.deepEqual(v.errors, ['Urine ACR must be greater than 0 mg/g.']);
});

test('valid ACR inputs are accepted', () => {
  assert.deepEqual(Validate.kidneyRiskInputs({ acr: '30', acrUnit: 'mgmmol', region: 'northAmerican' }),
    { ok: true, values: { acr: 30, acrUnit: 'mgmmol', region: 'northAmerican' } });
});
