// Tests for js/validation.js. Run all tests with:  node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const Validate = require('../js/validation.js');

const age = { label: 'Age', unit: 'years', min: 18, max: 120, integer: true };
const creatinine = { label: 'Creatinine', unit: 'µmol/L', min: 0, minExclusive: true, max: 3000 };

test('accepts a normal value and turns it into a number', () => {
  assert.deepEqual(Validate.checkNumber('54', age), { ok: true, value: 54 });
  assert.deepEqual(Validate.checkNumber(' 88.4 ', creatinine), { ok: true, value: 88.4 });
});

test('rejects an empty box', () => {
  assert.equal(Validate.checkNumber('', age).ok, false);
  assert.equal(Validate.checkNumber('', age).message, 'Please enter age.');
});

test('rejects text that is not a number', () => {
  assert.equal(Validate.checkNumber('abc', age).message, 'Age must be a number.');
});

test('rejects negative age and age below the minimum', () => {
  assert.equal(Validate.checkNumber('-5', age).ok, false);
  assert.equal(Validate.checkNumber('17', age).message, 'Age must be at least 18 years.');
});

test('rejects a decimal age when whole numbers are required', () => {
  assert.equal(Validate.checkNumber('40.5', age).message, 'Age must be a whole number.');
});

test('rejects creatinine of 0 (must be greater than 0)', () => {
  assert.equal(Validate.checkNumber('0', creatinine).message, 'Creatinine must be greater than 0 µmol/L.');
});

test('rejects a value above the maximum', () => {
  assert.equal(Validate.checkNumber('121', age).message, 'Age must be no more than 120 years.');
});

test('checks a choice from a list', () => {
  const sex = { label: 'Sex', options: ['female', 'male'] };
  assert.deepEqual(Validate.checkChoice('female', sex), { ok: true, value: 'female' });
  assert.equal(Validate.checkChoice('', sex).message, 'Please choose sex.');
});
