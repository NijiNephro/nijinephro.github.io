# NijiNephroCalc — project memory

A free, mobile-friendly website of bedside calculators for doctors, built for international
use (African and non-African) and race-free. Started for doctors in Nigeria. It will be hosted on
GitHub Pages, work offline as a PWA, and later be packaged for Google Play.

The owner is a doctor and a beginner at programming. Explain every step in plain English.

## Current scope (decided 2026-12-18)

- **CKD only for now:** one combined kidney page (`kidney.html`) with
  1. eGFR: CKD-EPI 2021 creatinine equation (race-free) and KDIGO G stage
  2. CKD risk: KDIGO A stage from urine ACR, KDIGO risk colour (green/yellow/orange/red),
     and 4-variable KFRE (Tangri), giving 2- and 5-year risk, shown ONLY when eGFR < 60
     - North American vs non-North American calibration toggle, default non-North American
     - ACR mg/mmol → mg/g internally: × 8.84
     - Referral prompt if 5-year risk is 3% or more (KDIGO 2024 PP 2.2.1 gives 3%-5%; owner chose 3% on 2026-12-25, was > 5%)
     - Note: KFRE is not for AKI, dialysis or transplant patients; validation in
       sub-Saharan African populations is limited
- **Deferred (not started):** Cockcroft-Gault CrCl, CURB-65, NEWS2. Ask the owner before starting these.
- **Separate future app:** Wells score (DVT/PE). Do not build it here.

## Decisions already made

- International and race-free (decided 2026-12-18). Each lab input has a unit switch with SI
  as the default: creatinine µmol/L (mg/dL option); ACR mg/mmol (mg/g option, from Stage 2).
- eGFR is rounded to a whole number, and the G stage comes from the rounded number.
- KFRE uses that same rounded eGFR (owner's defaults, adopted 2026-12-18). ACR ≤ 0 is rejected
  because KFRE uses ln(ACR). ACR is optional: if it's blank, the page shows eGFR only.
- A stage uses each unit's own KDIGO cut-offs (3/30 mg/mmol, 30/300 mg/g), not a conversion.
- KFRE coefficients, means and baseline survivals were confirmed by the owner 2026-12-18.
- Owner-supplied test cases so far: six CKD-EPI 2021 examples (tests/egfr.test.js). They match
  when creatinine is in mg/dL, or in µmol/L converted exactly (× 88.4).
- Cockcroft-Gault (when built): actual body weight only, with a note on its limits in obesity.
- eGFR and CKD risk share one page, so age, sex and creatinine are entered once.
- Wells: show both 2-tier and 3-tier PE results (for the future app). NEWS2: SpO₂ Scale 2
  available as an option, with Scale 1 as the default.

## Stages

| # | Stage | Status |
|---|-------|--------|
| 0 | Setup: Git, skeleton, shared UI, validation, test runner | done |
| 1 | eGFR (CKD-EPI 2021) + G stage on kidney page | done |
| 2 | ACR, A stage, KDIGO colour, KFRE | done; 3 owner KFRE examples (both calibrations) match |
| 3 | PWA (offline) + publish to GitHub Pages | done 2026-12-18; live and offline verified |
| 4 | Android packaging + Play Store | in progress: switched 2026-12-19 from PWABuilder TWA to a native WebView app in `android/` (no Chrome notice); owner installs Android Studio, signs, uses Play Console |

### Stage 4 state (2026-12-18)
- Done: `privacy.html` (About & privacy, linked in every footer via ui.js), `.nojekyll` (so
  `/.well-known/` is served), manifest `"id"`, sw CACHE_VERSION v2, `.gitignore` for keys/builds,
  `store-assets/` (4 screenshots 1080×1920 via `tools/screenshots.js`, feature graphic and Play icon
  via `tools/render-icons.js`), `STORE-LISTING.md`, `ANDROID-GUIDE.md`.
- Google policy (read from Google's help pages 2026-12-18): the store description must contain
  "not a medical device and does not diagnose, treat, cure, or prevent any medical condition";
  the Health apps declaration is required (choose Medical → Clinical Decision Support); a privacy
  policy is required in-app and in the console. The organization-account rule for medical apps
  is reported by blogs only, not confirmed. The 12 testers × 14 days rule applies to new personal accounts.
- Package name: `io.github.nijinephro.nephrocalc` (regenerated 2026-12-18 with a new key; the earlier .twa package and its key were discarded, never uploaded). Permanent once uploaded to Play.
- assetlinks.json is published with the upload-key fingerprint 5F:F7:43:...:37:DD. Still to add: Play app-signing SHA-256 after the first upload.
- 2026-12-18: the owner side-loaded the test APK on an Android phone. It works, with no browser bar and working offline.
- 2026-12-19: rebuilt in PWABuilder with the new kidney logo (icons renamed kidney-*.png to beat PWABuilder's cache), same package and same key ("Use mine"). Owner checked on phone: kidney icon, no browser bar, works offline. This zip's .aab is the one to upload. Chrome's "Running in Chrome" notice shows every launch on newer Android; that is Chrome's required disclosure and cannot be removed.
  The Play Console account is Personal, developer name NijiNephro, waiting on Google identity
  verification, then phone verification. Create app stays locked until both are done.
- Next: the owner sends the `assetlinks.json` contents from PWABuilder and, after the first upload,
  Play's app-signing SHA-256. Publish both fingerprints at `.well-known/assetlinks.json`.
  Never commit the keystore.

After each stage: run the tests, tell the owner how to open the page, explain in plain
English, and commit with a clear message. Build one stage at a time and wait for approval.

## Accuracy rules (must follow)

- Every coefficient and threshold lives in `js/formulas.js`, each with a comment giving its
  published source. No numbers in `calculators.js` or the page code.
- Never guess a coefficient. Before coding a calculator, list the values and their sources,
  and have the owner confirm them from the original paper. KFRE values especially.
- Validate inputs (`js/validation.js`): reject impossible or out-of-range values with clear messages.
- Tests for every calculator. Use the owner's worked examples. Label any test we derived
  ourselves (such as stage boundaries) as "derived from published thresholds".
- Every result shows its source reference and the disclaimer:
  "For use by healthcare professionals. Does not replace clinical judgement."
- No patient data is stored or sent. No analytics, no external scripts or fonts.

## Technology and layout

- Plain HTML/CSS/JS. No frameworks, no build step, no npm packages.
- JS files are plain scripts (not ES modules) so the site opens by double-clicking the
  HTML file (`file://`). Each file ends with a small block that does `module.exports` under
  Node (for the tests) or sets a global (`window.FORMULAS`, `window.Calc`, `window.Validate`,
  `window.UI`) in the browser.
- `js/formulas.js` holds the constants and sources, `js/calculators.js` the pure maths,
  `js/validation.js` the input checks, and `js/ui.js` the shared page helpers.
  `js/pages/*.js` wires each page's form.
- Tests: `tests/*.test.js` use Node's built-in runner. Run `node --test` from the project
  folder. Node v26 is installed. Git is also installed.
- Provider: **Niji NephroCare Therapeutics**, CAC-registered in Nigeria (RC 9041199). Public contact:
  nijinephrocaretherapeutics@gmail.com (on the About page and in the store listing). The About page
  invites hospitals and organisations to ask about institutional versions. The owner plans to get a
  D-U-N-S number and may switch the Play account to Organization.
- App name: **NijiNephroCalc** (chosen 2026-12-18). Home-screen short name: NijiNephro.
  The local folder is still `clinical-calculators`. Owner to check the name is free on
  GitHub, Google Play and as a domain.
- Offline (PWA): `manifest.webmanifest`, `sw.js` (network first with a 3-second timeout, then
  the saved copy), and `js/register-sw.js` (only on https or localhost). Every new app file
  must be added to `APP_FILES` in sw.js (tests/offline.test.js enforces this). Bump
  `CACHE_VERSION` on each release. App icon (owner chose option B, 2026-12-25, replacing the teal one): the company symbol in its own colours with a calculator, on white, kept in `store-assets/app-symbol.svg` (not shipped). The company logo on Home and About keeps its own colours. `node tools/render-icons.js` makes every icon, the Play icon and the feature graphic from it with headless Edge. No text in the icon.
- The Claude desktop browser pane blocks service workers. To test offline, use headless Edge
  over DevTools (remote-debugging-port), loading the site and then stopping the local server.
- **Live site: https://nijinephro.github.io**. Repo: github.com/NijiNephro/nijinephro.github.io
  (public, owned by the GitHub *organization* NijiNephro; branch `main`, served from root).
  It's an org root site, so `/.well-known/assetlinks.json` can be served for the Android TWA.
  To publish an update: commit, bump CACHE_VERSION in sw.js if app files changed, then `git push`.
  Pages takes about a minute to update.
- The GitHub CLI (gh) is not installed. Git Credential Manager holds the sign-in. The browser
  sign-in got stuck the first time; device-code mode worked
  (`GCM_GITHUB_AUTHMODES=device git push`). The owner enters the code at github.com/login/device.
- Git author: "NijiNephro" with a placeholder email (repo-local). The first four commits show
  "Clinical Calculators". This keeps the owner's personal name and email out of the public history.

### Android app (from 2026-12-19): native WebView app in `android/`
- Owner asked for an app without Chrome (the TWA showed "Running in Chrome" on every launch).
- `android/`: plain Java, one `MainActivity` with a WebView. `WebViewAssetLoader` serves the packed
  files at https://appassets.androidplatform.net/assets/www/ (never goes to the internet). No permissions.
  External links open in the phone's browser; mailto opens the email app; Back goes back a page.
- Gradle `copyWebApp` (app/build.gradle.kts `webAppFiles`) copies the website into
  `build/webapp/www` before each build. `tests/android.test.js` checks it against APP_FILES.
  `register-sw.js` skips the service worker on the appassets host.
- AGP 9.5.3, Gradle 9.9.4, compileSdk 37, targetSdk 36, minSdk 24, Java 17 source. Owner has Android Studio 2026.2 (JBR 25, SDK platform 37), installed 2026-12-19.
- Same package and same upload key as the TWA. Owner signs in Android Studio (Generate Signed
  App Bundle). Raise versionCode for every Play upload. Launcher icons come from `tools/render-icons.js`.
- Downside: Android updates need a new build and Play upload. The website still updates instantly.
- 2026-12-19: owner tested the debug APK on a phone. All checks passed: kidney icon, no Chrome notice, calculations, Back button, external links, airplane mode, system bars. 2026-12-19: owner built the signed release android/app/release/app-release.aab (versionCode 1); certificate SHA-256 checked = 5F:F7:43:...:37:DD (same upload key). This is the file to upload to Play. The key lives outside the project (owner's Documents folder).
- 2026-12-22: added the company logo (`icons/company-logo.webp`, trimmed from `store-assets/company-logo-original.webp`) to the home and About pages; the app icon was changed the same day (see App icon above). The 2026-12-19 .aab predates this: owner must rebuild the signed bundle (versionCode stays 1 until something is uploaded).
- 2026-12-22: interface redesigned from the owner's mockup (teal, navy, gold). See the Interface section. Status and navigation bars are dark teal; the web view also stays clear of the keyboard.
- 2026-12-22: owner tested the redesigned test APK on a phone (passed) and rebuilt the signed release `app-release.aab` (versionCode 1, 11:14). Checked: same upload key 5F:F7:43:...:37:DD, new design and icon, all web files match the project. **This is the file to upload to Play**; it replaces the 2026-12-19 one.
- See ANDROID-GUIDE.md.

### Interface (redesigned 2026-12-22 from the owner's mockup)
- Home (hero, cards), `kidney.html` (form and results are two screens on one page, `#results` in the address so Back works), `guides.html` (tables built from `formulas.js`), `privacy.html`. Bottom navigation, icons and the KDIGO map are in `js/ui.js`.
- Left out of the mockup on purpose: settings gear (nothing to set), a preselected sex, KFRE at eGFR 60 or above, and the "Next steps" advice (repeat testing in 6-12 months etc.). Clinical advice needs a source confirmed by the owner first. "Other clinical tools" shows as Coming soon.
- Any input change or New patient discards the old result. Copy result holds no patient details.

## Notes for later stages

- Android TWA needs `/.well-known/assetlinks.json` at the domain root. A GitHub project site
  (`user.github.io/repo/`) can't serve that. Use a `user.github.io` repo or a custom domain.
  Decided: the org root site nijinephro.github.io can serve it.
- With Play App Signing, assetlinks.json needs Google's app-signing SHA-256 fingerprint,
  copied from the Play Console, as well as the upload key's.
- New personal Play developer accounts usually need a closed test (≥12 testers for 14 days)
  before production. Check Google's current health app policy and account-type rules at Stage 4.
  The owner does the fee payment, key passwords and form submissions themselves.
