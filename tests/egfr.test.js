// Tests for the CKD-EPI 2021 eGFR and KDIGO G stage.  Run with:  node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const Calc = require('../js/calculators.js');
const Validate = require('../js/validation.js');

/* ---------- Owner-supplied worked examples (creatinine in mg/dL) ---------- */
const ownerExamples = [
  { age: 35, sex: 'female', mgdl: 0.8, expected: 98 },
  { age: 35, sex: 'male',   mgdl: 1.0, expected: 101 },
  { age: 55, sex: 'female', mgdl: 1.1, expected: 59 },
  { age: 55, sex: 'male',   mgdl: 1.3, expected: 65 },
  { age: 70, sex: 'female', mgdl: 1.5, expected: 37 },
  { age: 70, sex: 'male',   mgdl: 1.8, expected: 40 }
];

for (const ex of ownerExamples) {
  test(`owner example: ${ex.age} ${ex.sex}, ${ex.mgdl} mg/dL gives eGFR ${ex.expected}`, () => {
    const r = Calc.kidneyEgfr(ex.age, ex.sex, ex.mgdl, 'mgdl');
    assert.equal(r.egfr, ex.expected);
  });

  // The same patient entered in µmol/L must give the same answer.
  // We use the exact conversion (mg/dL × 88.4), not the rounded µmol/L values in the table.
  test(`owner example in µmol/L: ${ex.age} ${ex.sex}, ${+(ex.mgdl * 88.4).toFixed(2)} µmol/L gives eGFR ${ex.expected}`, () => {
    const r = Calc.kidneyEgfr(ex.age, ex.sex, ex.mgdl * 88.4, 'umol');
    assert.equal(r.egfr, ex.expected);
  });
}

/* ---------- G stage boundaries (derived from published thresholds, KDIGO 2024) ---------- */
const boundaries = [
  [120, 'G1'], [90, 'G1'], [89, 'G2'], [60, 'G2'], [59, 'G3a'], [45, 'G3a'],
  [44, 'G3b'], [30, 'G3b'], [29, 'G4'], [15, 'G4'], [14, 'G5'], [3, 'G5']
];
for (const [egfr, stage] of boundaries) {
  test(`derived from published thresholds: eGFR ${egfr} is ${stage}`, () => {
    assert.equal(Calc.kdigoGStage(egfr).stage, stage);
  });
}

test('stage follows the rounded number shown on screen (59.5 shows as 60, so G2)', () => {
  // 55-year-old woman, 97 µmol/L: exact eGFR is about 59.5, displayed as 60.
  const r = Calc.kidneyEgfr(55, 'female', 97, 'umol');
  assert.ok(r.egfrExact > 59.4 && r.egfrExact < 59.6);
  assert.equal(r.egfr, 60);
  assert.equal(r.gStage, 'G2');
});

test('result carries both source references', () => {
  const r = Calc.kidneyEgfr(35, 'female', 71, 'umol');
  assert.equal(r.references.length, 2);
  assert.match(r.references[0], /Inker/);
  assert.match(r.references[1], /KDIGO 2024/);
});

/* ---------- Input checks for the kidney page ---------- */
test('accepts valid inputs', () => {
  const v = Validate.kidneyEgfrInputs({ age: '55', sex: 'female', creatinine: '97', creatinineUnit: 'umol' });
  assert.deepEqual(v, { ok: true, values: { creatinineUnit: 'umol', age: 55, sex: 'female', creatinine: 97 } });
});

test('rejects under 18, missing sex and creatinine of 0, listing all three errors', () => {
  const v = Validate.kidneyEgfrInputs({ age: '16', sex: '', creatinine: '0', creatinineUnit: 'umol' });
  assert.equal(v.ok, false);
  assert.deepEqual(v.errors, [
    'Age must be at least 18 years.',
    'Please choose sex.',
    'Creatinine must be greater than 0 µmol/L.'
  ]);
});

test('uses the mg/dL limit when mg/dL is chosen (97 mg/dL is impossible)', () => {
  const v = Validate.kidneyEgfrInputs({ age: '55', sex: 'male', creatinine: '97', creatinineUnit: 'mgdl' });
  assert.deepEqual(v.errors, ['Creatinine must be no more than 34 mg/dL.']);
});
