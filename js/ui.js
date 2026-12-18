/* ui.js — shared page helpers used by every calculator page.
   This file only deals with showing things on screen. It contains no medical maths. */

(function () {
  'use strict';

  var DISCLAIMER = 'For use by healthcare professionals. Does not replace clinical judgement.';

  // Remove everything inside an element.
  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  // Make an element with optional class and text. We always use textContent (never innerHTML)
  // so nothing typed into the page can ever be run as code.
  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Show a list of error messages in a red box. An empty list hides the box.
  function showErrors(container, messages) {
    clear(container);
    if (!messages || messages.length === 0) {
      container.hidden = true;
      return;
    }
    var list = make('ul');
    messages.forEach(function (m) { list.appendChild(make('li', null, m)); });
    container.appendChild(list);
    container.hidden = false;
  }

  // Add the source references (a list of strings) and the disclaimer to a container.
  function renderFooter(container, references) {
    clear(container);
    if (references && references.length) {
      var refs = make('section', 'references');
      refs.appendChild(make('h2', null, 'Sources'));
      var ol = make('ol');
      references.forEach(function (r) { ol.appendChild(make('li', null, r)); });
      refs.appendChild(ol);
      container.appendChild(refs);
    }
    container.appendChild(make('p', 'disclaimer', DISCLAIMER));

    // Link to the About & privacy page (required in-app for Google Play), on every page but itself.
    if (!/privacy\.html$/.test(window.location.pathname)) {
      var p = make('p', 'footer-links');
      var a = make('a', null, 'About & privacy');
      a.href = 'privacy.html';
      p.appendChild(a);
      container.appendChild(p);
    }
  }

  var UI = {
    DISCLAIMER: DISCLAIMER,
    clear: clear,
    make: make,
    showErrors: showErrors,
    renderFooter: renderFooter
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = UI;
  else window.UI = UI;
})();
