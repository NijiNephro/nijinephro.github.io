// Checks that the shared files load and that the disclaimer wording is exactly as required.
const test = require('node:test');
const assert = require('node:assert/strict');

test('shared files load without errors', () => {
  assert.equal(typeof require('../js/formulas.js'), 'object');
  assert.equal(typeof require('../js/calculators.js'), 'object');
  assert.equal(typeof require('../js/ui.js').renderFooter, 'function');
});

test('disclaimer wording is exactly as required', () => {
  assert.equal(
    require('../js/ui.js').DISCLAIMER,
    'For use by healthcare professionals. Does not replace clinical judgement.'
  );
});
