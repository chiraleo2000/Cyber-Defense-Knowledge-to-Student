# เช็คก่อนโอน — Expo (React Native + TypeScript) Edition (`mobile-expo/`)

Cross-platform **iOS & Android** React Native (TypeScript) + Expo Router implementation of **เช็คก่อนโอน (Check Before Transfer)**, synchronized with [`../shared/scam-rules.json`](../shared/scam-rules.json) and linked to EAS project ID `7ffec819-2031-4f7b-8f11-7d8b41713905` (`slug: chiraleo2000`, `scheme: checkbeforetransfer`).

---

## Key Features (100% On-Device First)

- **Automatic Phishing, Email & `.zip` Attachment Filter (`/sms`)**
  - Switch cleanly between **`SMS`** and **`อีเมล (Mail)`** channels with an optional attachment filename input.
  - Inspects messages, URLs, and attachments **automatically** in real time (debounced on input + **Automatic Clipboard Phishing Shield** + deep links `checkbeforetransfer://sms?text=...`).
  - Per-link analysis (`src/core/linkPhishingInspector.ts`) displays links **defanged and non-clickable** (`hxxp://...[.]...`).
  - Attachment analysis (`src/core/attachmentInspector.ts`) detects double extensions (`.pdf.zip`, `.pdf.exe`), executables/macros/scripts (`.apk`, `.exe`, `.docm`, `.mobileconfig`), password-protected `.zip`/`.rar` lures (`รหัสเปิดไฟล์`/`แตกไฟล์`), and phishing `.html`/`.svg`.
- **Low-False-Positive Police-Blacklist-Only Guard (`/guardian`)**:
  - Uses `src/core/policeBlacklist.ts` (DE-fence 3-tier model): **incoming call alerts fire ONLY on confirmed Police / AOC 1441 blacklist numbers or NBTC scam VoIP prefixes (`+697`/`+698`/`+699`)** — ordinary unknown numbers (e.g., delivery riders) do NOT alert to prevent alert fatigue.
  - `strangerNudgeEnabled` defaults to **`false`** (explicit opt-in).
  - Interactive `PausePromptModal` ("หยุด 10 วินาที!") with real Thai scam case simulations, custom message tester, and in-memory alert history.
- **OTA Updates (`expo-updates`)**: Configured for EAS channel/branch `production` (`runtimeVersion: { policy: "appVersion" }`).
- **Full Triage Suite**: 16-question Risk Quiz (`/`), Video Call (`/video`), Image/EXIF Check (`/image`), Voice Dictation (`/voice`), Romance Scam (`/romance`), Investment Fraud (`/invest`), SOS Hotlines `1441 / 191 / 1599 / 1323` + Family Safe-Word (`/help`), and Pathumma AI / Offline Fallback (`/agent`).

---

## 1. Prerequisites & Setup

- **Node.js** (LTS 20+ or 22+) and **npm**
- **Android Studio** (for local Android Emulator, e.g., `Pixel_API_36`)
- **Expo Go** mobile app on iOS (App Store) or Android (Google Play Store) for instant phone preview

```powershell
cd mobile-expo
npm install
```

*(Optional — install official Expo AI agent skills if setting up a fresh clone:)*
```powershell
npx skills install
```

---

## 2. How to Run Locally

### Option A: Expo Go on Physical iOS / Android Phone (QR Code)
1. Connect your phone and computer to the **same Wi-Fi network**.
2. Start the Expo Metro dev server:
   ```powershell
   cd mobile-expo
   npx expo start
   ```
3. Scan the QR code shown in your terminal:
   - **Android:** Open **Expo Go** app → **Scan QR Code**.
   - **iOS:** Open the **Camera** app → point at QR code → tap **Open in Expo Go**.

### Option B: Local Android Studio Emulator (`Pixel_API_36`)
1. Ensure Android SDK environment variables are set (example on Windows):
   ```powershell
   $env:ANDROID_HOME = "D:\android_sdk-windows"
   $env:PATH = "$env:ANDROID_HOME\platform-tools;$env:PATH"
   ```
2. Launch directly (starts Metro and opens Expo Go on the emulator):
   ```powershell
   cd mobile-expo
   npx expo start --android
   ```
3. **Useful Metro terminal shortcuts while running:**
   - Press `r` — reload app
   - Press `a` — open/re-open Android emulator
   - Press `i` — open iOS Simulator (macOS)
   - Press `m` — toggle dev menu
   - Press `Ctrl + C` — stop Metro dev server

---

## 3. Run on Expo Cloud Simulators (iOS & Android from Windows/Linux)

> **Note:** Expo Cloud Simulators (`eas simulator:*`) allow testing **iOS Simulators directly from Windows/Linux** via a browser preview stream. Requires an Expo account (`eas login`) on a paid EAS plan that includes Expo Simulators.

```powershell
cd mobile-expo

# 1. Authenticate and link to EAS project ID
npx eas-cli@latest login
npx eas-cli@latest init --id 7ffec819-2031-4f7b-8f11-7d8b41713905

# 2. Check cloud simulator availability (read-only)
npx eas-cli@latest simulator:availability --json

# 3. Build an iOS Simulator app bundle (no Apple Developer signing needed)
npx eas-cli@latest build --profile ios-simulator --platform ios

# 4. Launch an iOS or Android cloud simulator session
npx eas-cli@latest simulator --platform ios
# or:
npx eas-cli@latest simulator --platform android
```

---

## 4. Build & Submit (Beta & Production)

All build/submit profiles are preconfigured in [`eas.json`](eas.json) and privacy/app store metadata in [`app.json`](app.json) (Privacy Policy URL ready at `docs/privacy/index.html`).

| Purpose | Command | Output / Target |
|---|---|---|
| **Development Client** | `npx eas-cli@latest build --profile development` | Custom dev build (`developmentClient: true`) |
| **Beta Build (Android APK + iOS Internal/TestFlight)** | `npx eas-cli@latest build --profile preview` | Installable Android `.apk` & iOS internal build (`channel: beta`) |
| **Beta Android APK only** | `npx eas-cli@latest build --profile preview --platform android` | Direct `.apk` for Android Studio & testers |
| **Submit Beta (Play Internal Track / TestFlight)** | `npx eas-cli@latest submit --profile beta` | Uploads to Google Play `internal` track / App Store Connect TestFlight |
| **Production Build** | `npx eas-cli@latest build --profile production` | Play Store `.aab` + App Store `.ipa` (`autoIncrement: true`) |
| **Production Submit** | `npx eas-cli@latest submit --profile production` | Submits to Google Play & Apple App Store |

---

## 5. Verification, Tests & Rule Sync

```powershell
cd mobile-expo

npm run sync:rules   # Copies ../shared/scam-rules.json -> assets/scam-rules.json
npm run typecheck    # TypeScript strict check (tsc --noEmit)
npm test -- --watchAll=false --coverage --collectCoverageFrom="src/core/**/*.ts"
npm run check:bundle # Compiles iOS & Android Metro bundles into dist/
npx expo-doctor      # Validates Expo SDK 58 config & dependencies (20/20 checks)
```

### Latest Verified Results (Dec 31, 2026)

![Cross-Platform Full Coverage Summary](../docs/assets/readme/test-coverage-summary-2569-12-31.png)

- `tsc --noEmit`: **0 errors**
- `npm test` (Jest with `--coverage` on `src/core/**/*.ts`): **10/10 suites, 97/97 tests PASS**
  - **All core files:** `88.03%` Stmts | `75.24%` Branch | `95.28%` Funcs | `91.06%` Lines
  - **100% Lines:** `agentOffline.ts`, `hotlines.ts`, `lexicon.ts`, `theme.ts`
  - **90%+ Lines:** `attachmentInspector.ts` (`96.55%`), `scoring.ts` (`96.15%`), `linkPhishingInspector.ts` (`94.54%`), `reflectionPrompts.ts` (`93.65%`), `policeBlacklist.ts` (`93.33%`, `84.00%` Branch), `smsScamAnalyzer.ts` (`91.58%`)
  - **Remaining:** `exif.ts` (`76.34%`), `familySafeWord.ts` (`57.89%`)
- `expo export --platform ios --platform android`: **PASS** (iOS `1224` modules / `2.9MB` `.hbc`, Android `1373` modules / `3.2MB` `.hbc`)
- `npx expo-doctor`: **20/20 checks PASS**
- **EAS Production Android `.aab`:** Build ID `b5173bd0-3c7a-4902-b6bf-c44bfcd2afad` (`FINISHED`, `version: 1.0.0`, `versionCode: 3`, channel `production`)
- **Live Emulator (`Pixel_API_36`, Expo Go `58.0.7`):** **7/7 screens verified** with **0 `ReactNativeJS` errors**:

| Home (`1441/191/1599/1323`) | New Year Phishing (`92/100`) | Email `.pdf.zip` (`95/100`) | Benign `KBank` SMS (`0/100`) |
|---|---|---|---|
| ![Home](../docs/assets/readme/expo/expo-01-home.png) | ![New Year SMS](../docs/assets/readme/expo/expo-02-sms-newyear-phish.png) | ![Email .pdf.zip](../docs/assets/readme/expo/expo-03-email-zip-danger.png) | ![Benign KBank](../docs/assets/readme/expo/expo-04-benign-safe.png) |

| Guardian Blacklist-Only | `+697` Blacklist Modal | SOS & Family Safe-Word |
|---|---|---|
| ![Guardian Settings](../docs/assets/readme/expo/expo-05-guardian-settings.png) | ![+697 Modal](../docs/assets/readme/expo/expo-06-guardian-blacklist-modal.png) | ![SOS & Safe-Word](../docs/assets/readme/expo/expo-07-sos-safeword.png) |
