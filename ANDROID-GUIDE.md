# Android app: step-by-step guide

Since 2026-12-19 the Android app is a **small native app** in the `android/` folder. It has its
own built-in web view and carries a copy of the calculator files inside it.

- **Chrome isn't used**, so there is no "Running in Chrome" notice and no address bar.
- It **works with no internet** from the first launch and asks for **no permissions**.
- Every build copies the website files from this folder into the app automatically, so the app
  always matches the website here. (`tests/android.test.js` checks nothing is left out.)
- **Trade-off:** the app no longer updates by itself when the website changes. Each update to
  the Android app is a new build uploaded to Google Play.

Steps marked **(you)** involve passwords, payment or legal declarations, so you do them yourself.

---

## 1. Install Android Studio (you, once)

1. Download **Android Studio** from https://developer.android.com/studio (free, about 1 GB).
2. Install it with the default options, open it, and choose **Standard** in the setup wizard.
   Accept the licences and let it download the Android SDK (several GB; it takes a while).

## 2. Open the project

1. In Android Studio: **File → Open**, choose the `android` folder inside `clinical-calculators`.
2. Wait for **Gradle sync** to finish (bottom status bar). The first time it downloads tools.

## 3. Build a test version and try it on your phone

1. **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
2. The test APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.
3. **Uninstall the old NijiNephro app first.** The test APK uses a different test key, and
   Android won't install it over an app signed with another key.
4. Copy the APK to your phone and install it. Check: kidney icon, no Chrome notice, calculations
   work, Back button works, About page links open your browser and email app, airplane mode works.

## 4. Build the signed file for Google Play (you)

1. **Build → Generate Signed App Bundle or APK → Android App Bundle → Next**.
2. **Key store path:** choose your existing `signing.keystore` (from the PWABuilder zip).
   Type the **key store password**, **key alias** and **key password** from `signing-key-info.txt`.
   Use the same key as before. Don't create a new one.
3. Choose **release**, then **Create**. The `.aab` is in `android/app/release/`.
4. **Never** put the keystore or the passwords in the project folder or on GitHub.
   (`.gitignore` blocks `*.keystore`, `*.jks`, `*.aab` and `*.apk`, but keep them elsewhere anyway.)

## 5. Upload and release (you, with STORE-LISTING.md)

1. Create the app in Play Console and fill in everything in `STORE-LISTING.md`.
2. Upload the `.aab` to **Internal testing** first, install it from Play, and check it.
3. Personal account: run a **Closed test** with 12+ testers for 14 days, then apply for production.
4. Choose countries (see the note in STORE-LISTING.md) and submit for review.

## Updating the app later

1. Make and publish the website change as usual.
2. In `android/app/build.gradle.kts`, raise **`versionCode`** by 1 (Play refuses a repeated
   number) and update **`versionName`** (e.g. `1.0.1`).
3. Repeat step 4 (signed bundle, same key) and upload the new `.aab` to Play.

## Package name

**`io.github.nijinephro.nephrocalc`** (permanent once uploaded to Play).

## Previous approach (PWABuilder, Trusted Web Activity)

Until 2026-12-19 the app was built with PWABuilder: a wrapper that opened the website in Chrome.
It worked, but Chrome showed a "Running in Chrome" notice on every launch. Nothing from it was
uploaded to Play. `/.well-known/assetlinks.json` on the website belongs to that approach. It's
harmless and can stay, but the new app doesn't need it.
