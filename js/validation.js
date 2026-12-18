/* validation.js — checks what the user typed before any maths is done.
   Each check returns either { ok: true, value: <number> } or { ok: false, message: "<plain English>" }. */

(function () {
  'use strict';

  /**
   * Check one number typed into a form.
   * raw  - what was typed (a string, as it comes from the page)
   * rule - { label, unit, min, max, integer, minExclusive }
   *        min/max are the limits allowed. minExclusive: true means the value must be
   *        strictly greater than min (useful for "must be above 0").
   */
  function checkNumber(raw, rule) {
    var label = rule.label;
    var unit = rule.unit ? ' ' + rule.unit : '';
    var text = raw === null || raw === undefined ? '' : String(raw).trim();

    if (text === '') {
      return { ok: false, message: 'Please enter ' + label.toLowerCase() + '.' };
    }

    // Number('') is 0 and Number('12abc') is NaN, so we checked empty first and test for NaN here.
    var value = Number(text);
    if (!isFinite(value)) {
      return { ok: false, message: label + ' must be a number.' };
    }

    if (rule.integer && !Number.isInteger(value)) {
      return { ok: false, message: label + ' must be a whole number.' };
    }

    var tooLow = rule.minExclusive ? value <= rule.min : value < rule.min;
    if (rule.min !== undefined && tooLow) {
      var lowWord = rule.minExclusive ? 'greater than ' : 'at least ';
      return { ok: false, message: label + ' must be ' + lowWord + rule.min + unit + '.' };
    }
    if (rule.max !== undefined && value > rule.max) {
      return { ok: false, message: label + ' must be no more than ' + rule.max + unit + '.' };
    }

    return { ok: true, value: value };
  }

  /**
   * Check a choice from a list (such as sex: 'female' or 'male').
   */
  function checkChoice(raw, rule) {
    if (rule.options.indexOf(raw) === -1) {
      return { ok: false, message: 'Please choose ' + rule.label.toLowerCase() + '.' };
    }
    return { ok: true, value: raw };
  }

  var Validate = { checkNumber: checkNumber, checkChoice: checkChoice };

  if (typeof module !== 'undefined' && module.exports) module.exports = Validate;
  else window.Validate = Validate;
})();
