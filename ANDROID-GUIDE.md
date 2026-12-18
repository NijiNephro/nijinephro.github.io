# Android app: step-by-step guide

The Android app is a **Trusted Web Activity (TWA)**: a small Android wrapper that opens
https://nijinephro.github.io full-screen. When the website updates, the app updates too.
No re-upload is needed unless the wrapper itself changes.

Steps marked **(you)** involve payment, passwords or legal declarations, so you do them yourself.

---

## 1. Choose a Play developer account type (you)

| | Personal account | Organization account |
|---|---|---|
| Fee | One-off registration fee (currently US$25, check at sign-up) | Same |
| Identity checks | Government ID | A **D-U-N-S number** for a registered organization (free from Dun & Bradstreet, can take a few weeks) plus verification |
| Before going public | **Closed test: at least 12 testers opted in for 14 days in a row**, then apply for production access | No tester requirement |
| Health apps | Several guides report that some medical apps must come from organization accounts. Google's health policy page doesn't say so. **Check Play Console's account-type help before you choose.** | Safe for medical apps |

Sign up at https://play.google.com/console. Use a contact email you're happy to show publicly.

## 2. Choose the package name (once, permanently)

Chosen (PWABuilder default): **`io.github.nijinephro.twa`**
(It's the reverse of the web address you control. It can never be changed after the first upload.)

## 3. Generate the app with PWABuilder

1. Go to https://www.pwabuilder.com, enter `https://nijinephro.github.io` and click **Start**.
2. Click **Package for stores → Android → Generate package**, then open **All settings / Options**:
   - Package ID: `io.github.nijinephro.twa`
   - App name: `NijiNephroCalc`. Launcher name: `NijiNephro`
   - App version: `1.0.0`. Version code: `1`
   - Display mode: **Standalone**. Leave notification/location delegation and Play Billing **off**.
   - **Signing key: "Create new"**. **(you)** Type your own key password and store password, and
     your name/organization and country. Don't let anyone else, including me, see these passwords.
3. Download the zip. It contains:
   - `*.aab`: the file you upload to Google Play
   - `*.apk`: for installing directly on your own phone to test
   - `signing.keystore` and `signing-key-info.txt`: **your upload key**
   - `assetlinks.json`: the file that removes the browser bar

### Keep the signing key safe (you)

- Store `signing.keystore` and the passwords in **two safe places** (e.g. a password manager plus an
  encrypted USB drive). Without them you can't update the app. (Google can reset an upload key, but it's slow.)
- **Never** put the keystore or passwords in the project folder or on GitHub.

## 4. Remove the browser bar (Digital Asset Links)

1. Send me (or paste) the **contents** of `assetlinks.json` from the zip. It holds only the package
   name and a public fingerprint, nothing secret. I'll publish it at
   `https://nijinephro.github.io/.well-known/assetlinks.json`. (The site already has the
   `.nojekyll` file GitHub Pages needs to serve that folder.)
2. After your first upload to Play Console, open **Test and release → App integrity → App signing**,
   copy the **App signing key certificate SHA-256 fingerprint** (Google's key), and send it to me.
   I'll add it to the same file. **Both fingerprints must be listed.** If Google's is missing, the app
   from Play shows a browser bar.

## 5. Set up the listing in Play Console (you, with STORE-LISTING.md)

Create the app (name, default language English, **App**, **Free**), then fill in everything
in `STORE-LISTING.md`: listing text, graphics, and every item under **Policy → App content**,
including the **Health apps declaration** (Medical → Clinical Decision Support).

## 6. Test, then release (you)

1. **Internal testing** first: upload the `.aab`, add your own Google account as a tester, install
   from the link, and check that the app opens **without a browser bar** and works in airplane mode.
2. Personal account: create a **Closed testing** track, add 12+ testers (colleagues' Google account
   emails), and keep it running for 14 days. Then apply for production access.
3. Choose countries (see the note in STORE-LISTING.md), then submit for review.

## Updating the app later

- **Calculator or text changes:** just update the website. The app picks them up automatically.
- **Wrapper changes** (name, icon, package settings): regenerate in PWABuilder **using the same
  keystore** ("Use existing signing key"), increase the version code, and upload the new `.aab`.
