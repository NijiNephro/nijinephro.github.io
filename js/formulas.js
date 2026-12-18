/* formulas.js — THE ONLY PLACE where coefficients and thresholds live.

   Rules:
   - Every number here has a comment giving its published source.
   - No value is added until the project owner has confirmed it against the original paper.
   - calculators.js reads from here and never contains its own medical numbers.

   Stage 0: empty on purpose. Stage 1 adds CKD-EPI 2021 and the KDIGO G stages. */

(function () {
  'use strict';

  var FORMULAS = {};

  if (typeof module !== 'undefined' && module.exports) module.exports = FORMULAS;
  else window.FORMULAS = FORMULAS;
})();
