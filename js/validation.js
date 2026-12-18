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

  /**
   * Check all the inputs for the eGFR part of the kidney page.
   * raw = { age, sex, creatinine, creatinineUnit } as strings from the page.
   * Returns { ok: true, values: {...numbers...} } or { ok: false, errors: [messages] }.
   */
  function kidneyEgfrInputs(raw) {
    var FORMULAS = (typeof module !== 'undefined' && module.exports)
      ? require('./formulas.js')
      : window.FORMULAS;
    var limits = FORMULAS.limits;
    var errors = [];
    var values = {};

    var unit = raw.creatinineUnit === 'mgdl' ? 'mgdl' : 'umol';
    values.creatinineUnit = unit;

    var checks = [
      ['age', checkNumber(raw.age, limits.age)],
      ['sex', checkChoice(raw.sex, { label: 'Sex', options: ['female', 'male'] })],
      ['creatinine', checkNumber(raw.creatinine,
        unit === 'mgdl' ? limits.creatinineMgdl : limits.creatinineUmol)]
    ];

    checks.forEach(function (c) {
      if (c[1].ok) values[c[0]] = c[1].value;
      else errors.push(c[1].message);
    });

    return errors.length ? { ok: false, errors: errors } : { ok: true, values: values };
  }

  /**
   * Check the optional CKD risk inputs. ACR is optional: if the box is empty we return
   * { ok: true, values: null } and the page shows the eGFR only.
   * raw = { acr, acrUnit, region }
   */
  function kidneyRiskInputs(raw) {
    var FORMULAS = (typeof module !== 'undefined' && module.exports)
      ? require('./formulas.js')
      : window.FORMULAS;

    var text = raw.acr === null || raw.acr === undefined ? '' : String(raw.acr).trim();
    if (text === '') return { ok: true, values: null };

    var unit = raw.acrUnit === 'mgg' ? 'mgg' : 'mgmmol';
    var errors = [];
    var acr = checkNumber(text, unit === 'mgg' ? FORMULAS.limits.acrMgg : FORMULAS.limits.acrMgmmol);
    if (!acr.ok) errors.push(acr.message);

    var region = checkChoice(raw.region, {
      label: 'Region for KFRE', options: ['nonNorthAmerican', 'northAmerican']
    });
    if (!region.ok) errors.push(region.message);

    if (errors.length) return { ok: false, errors: errors };
    return { ok: true, values: { acr: acr.value, acrUnit: unit, region: region.value } };
  }

  var Validate = {
    checkNumber: checkNumber,
    checkChoice: checkChoice,
    kidneyEgfrInputs: kidneyEgfrInputs,
    kidneyRiskInputs: kidneyRiskInputs
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Validate;
  else window.Validate = Validate;
})();
