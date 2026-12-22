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

  // Small line drawings used as icons. Each is one path on a 24 × 24 grid.
  var ICONS = {
    back: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v5.5M12 7.5v.2',
    home: 'M3 11.5L12 4l9 7.5M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5',
    calculator: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8.5 6.5h7v3h-7zM8.5 13v.2M12 13v.2M15.500 13v.2M8.500 17v.2M12 17v.2M15.500 17v.2',
    book: 'M12 6.500C10 5 6.500 4.500 3 5v13.500c3.500-.5 7 0 9 1.500c2-1.500 5.500-2 9-1.500V5c-3.500-.5-7 0-9 1.500zM12 6.500V20',
    shield: 'M12 3l8 3v5.500c0 5-3.500 8-8 9.500c-4.500-1.500-8-4.500-8-9.500V6zM8.500 12l2.500 2.500L15.500 10',
    lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2',
    copy: 'M9 9h11v11H9zM5.500 15H4V4h11v1.500',
    clipboard: 'M8.500 5H6v16h12V5h-2.500M9 3.500h6v3H9zM9 12h6M9 16h4',
    chart: 'M4 20h16M7 20v-6M12 20V9M17 20V4',
    grid: 'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16',
    kidneys: 'M8 3C4.500 3 2.500 6.500 2.500 10.500S4.500 18 7 18c2 0 3-1.300 3-2.800c0-1.600-1.600-2-1.600-4S10.500 8 10.500 5.800S9.600 3 8 3zM16 3c3.500 0 5.500 3.500 5.500 7.500S19.500 18 17 18c-2 0-3-1.300-3-2.800c0-1.600 1.600-2 1.600-4S13.500 8 13.500 5.800S14.400 3 16 3zM8.500 11.200c2 .3 2.600 3 2.600 10M15.500 11.200c-2 .3-2.600 3-2.600 10'
  };

  function drawIcon(el, name) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.appendChild(path);
    clear(el);
    el.appendChild(svg);
    el.setAttribute('aria-hidden', 'true');
  }

  // The bar at the bottom of the main screens. `current` is home, tools, guides or about.
  function renderNav(current) {
    var items = [
      ['home', 'index.html', 'home', 'Home'],
      ['tools', 'kidney.html', 'calculator', 'Tools'],
      ['guides', 'guides.html', 'book', 'Guides'],
      ['about', 'privacy.html', 'shield', 'About']
    ];
    var nav = make('nav', 'bottom-nav');
    nav.setAttribute('aria-label', 'Main');
    var ul = make('ul');
    items.forEach(function (it) {
      var li = make('li');
      var a = make('a');
      a.href = it[1];
      if (it[0] === current) a.setAttribute('aria-current', 'page');
      var icon = make('span', 'icon');
      drawIcon(icon, it[2]);
      a.appendChild(icon);
      a.appendChild(make('span', null, it[3]));
      li.appendChild(a);
      ul.appendChild(li);
    });
    nav.appendChild(ul);
    document.body.appendChild(nav);
  }

  // The KDIGO risk map as a table. `map` is FORMULAS.kdigoHeatMap; if a G and A stage are
  // given, that square is marked. Words are in every square, so it never relies on colour alone.
  function kdigoMap(map, gStage, aStage) {
    var WORDS = { green: 'Low', yellow: 'Moderate', orange: 'High', red: 'Very high' };
    var table = make('table', 'kdigo-map');
    var head = make('tr');
    head.appendChild(make('td'));
    ['A1', 'A2', 'A3'].forEach(function (a) {
      var th = make('th', null, a);
      th.scope = 'col';
      head.appendChild(th);
    });
    table.appendChild(head);
    Object.keys(map.colours).forEach(function (g) {
      var row = make('tr');
      var th = make('th', null, g);
      th.scope = 'row';
      row.appendChild(th);
      ['A1', 'A2', 'A3'].forEach(function (a) {
        var colour = map.colours[g][a];
        var here = g === gStage && a === aStage;
        var td = make('td', 'risk-' + colour + (here ? ' here' : ''), WORDS[colour]);
        if (here) td.setAttribute('aria-label', WORDS[colour] + ', this patient');
        row.appendChild(td);
      });
      table.appendChild(row);
    });
    return table;
  }

  // Add the source references (a list of strings) and the disclaimer to a container.
  function renderFooter(container, references) {
    clear(container);
    container.appendChild(make('p', 'disclaimer', DISCLAIMER));
    if (references && references.length) {
      var refs = make('details', 'references');
      refs.open = true;
      refs.appendChild(make('summary', null, 'Sources'));
      var ol = make('ol');
      references.forEach(function (r) { ol.appendChild(make('li', null, r)); });
      refs.appendChild(ol);
      container.appendChild(refs);
    }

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
    renderNav: renderNav,
    kdigoMap: kdigoMap,
    renderFooter: renderFooter
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = UI;
  else {
    window.UI = UI;
    // Fill in every <span data-icon="..."> on the page.
    Array.prototype.forEach.call(document.querySelectorAll('[data-icon]'), function (el) {
      drawIcon(el, el.getAttribute('data-icon'));
    });
  }
})();
