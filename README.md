# NijiNephroCalc

Free bedside calculators for doctors, built for use on a phone and offline.

All calculations run in your browser. No patient data is stored or sent anywhere.

> For use by healthcare professionals. Does not replace clinical judgement.

## Open the app

**Online:** https://nijinephro.github.io. Open it once while online and it keeps working offline.
On Android, use Chrome's menu → *Add to Home screen* to install it like an app.

**On this computer:** double-click `index.html`. It opens in your web browser.

## Run the tests

You need [Node.js](https://nodejs.org). In a terminal, from this folder, run:

```
node --test
```

Every line should say `ok`, and the summary should show `fail 0`.

## Where things are

| File | What it does |
|------|--------------|
| `js/formulas.js` | Every coefficient and threshold, with its published source |
| `js/calculators.js` | The maths |
| `js/validation.js` | Checks inputs and writes error messages |
| `js/ui.js` | Shared page code: results, errors, references, disclaimer |
| `tests/` | Automated tests |
