/* calculators.js — the maths. Each function takes plain numbers and returns a result object.
   It never reads the web page and never contains its own coefficients: those come from formulas.js.

   Stage 0: empty on purpose. Stage 1 adds the eGFR function. */

(function () {
  'use strict';

  // Under Node (tests) we load formulas.js with require. In the browser it is already a global.
  var FORMULAS = (typeof module !== 'undefined' && module.exports)
    ? require('./formulas.js')
    : window.FORMULAS;

  var Calc = {};

  if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
  else window.Calc = Calc;
})();
