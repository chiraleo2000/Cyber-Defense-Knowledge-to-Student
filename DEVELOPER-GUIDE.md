# คู่มือพัฒนาต่อยอด & สถาปัตยกรรมระบบ (Developer Handover & Continuation Guide)

**ภาษา:** [🇹🇭 ภาษาไทย](#dev-th) | [🇬🇧 English](#dev-en)

เอกสารนี้จัดทำขึ้นสำหรับนักพัฒนา อาจารย์ นักวิจัย หรือทีมสานต่อโปรเจกต์ **เช็คก่อนโอน (`Cyber-Defense-Knowledge-to-Student`)** เพื่อเข้าใจสถาปัตยกรรม โครงสร้างกฎ Rule-Based 3 ปัจจัย การเชื่อม Flutter ↔ Android Kotlin และแนวทางต่อยอดสู่ระบบ Production / Play Store

---

<a id="dev-th"></a>
## 🇹🇭 ส่วนภาษาไทย — สถาปัตยกรรมและการพัฒนาต่อยอด

### 1. สถาปัตยกรรมภาพรวม (System Architecture)

```mermaid
flowchart LR
  subgraph Rules["กฎกลาง (Single Source of Truth)"]
    WebSrc["webapp-source/check-kon-oon.html"]
    SharedJson["shared/scam-rules.json"]
    MobileJson["mobile/assets/scam-rules.json"]
  end

  subgraph Web["GitHub Pages (Static + PWA)"]
    Docs["docs/content/*.md + PDF + sw.js"]
    WebApp["docs/webapp/index.html"]
    Worker["worker/ (Cloudflare Proxy -> Pathumma LLM)"]
    WebApp -. "Optional AI" .-> Worker
  end

  subgraph AndroidApp["แอป Android Flutter + Native Kotlin (mobile/)"]
    FlutterUI["Flutter UI: Quiz / Scan / SMS 3-Factor / Guardian / AI"]
    NotifSvc["SocialNotificationGuardService (NotificationListenerService)"]
    CallSvc["UnknownCallGuardService (CallScreeningService) + CallStateReceiver"]
    KotlinEngine["ScamPauseEngine.kt (Rule-Based 3 Factors + 12 Categories)"]
    NotifHelper["GuardianNotificationHelper (Heads-Up Notification)"]
    OverlaySvc["PausePromptOverlayService (WindowManager Floating Card)"]

    NotifSvc --> KotlinEngine
    CallSvc --> KotlinEngine
    KotlinEngine --> NotifHelper
    KotlinEngine --> OverlaySvc
    FlutterUI <-->|"MethodChannel & EventChannel"| KotlinEngine
  end

  WebSrc --> SharedJson --> MobileJson
```

---

### 2. โครงสร้างไฟล์สำคัญในรีโป

| โฟลเดอร์ / ไฟล์ | หน้าที่ |
|---|---|
| `docs/` | เว็บไซต์ GitHub Pages (Markdown SPA, `app.js`, `sw.js`, PDF 14 ไฟล์, โปสเตอร์, รูปภาพใน `docs/assets/readme/`) |
| `webapp-source/check-kon-oon.html` | ต้นฉบับเว็บแอป — **จุดเริ่มต้นเวลาแก้กฎ LEXICON** แล้วคัดลอกทับ `docs/webapp/index.html` |
| `shared/scam-rules.json` | ไฟล์ JSON กลางเก็บหมวดกฎและน้ำหนักทั้ง 12 หมวด |
| `worker/` | Cloudflare Worker ซ่อน API key สำหรับเชื่อม Pathumma LLM (ThaiLLM) |
| `tools/` | `build_pdfs.py` (สร้าง PDF จาก Markdown), `build_sw.py` (อัปเดต precache `sw.js`), `test_site.py` (ตรวจเว็บ/ลิงก์/PWA) |
| `mobile/lib/core/lexicon.dart` | ตัวสแกนคำเสี่ยง 12 หมวดใน Dart (`scanMessage`) |
| `mobile/lib/core/sms_scam_analyzer.dart` | เครื่องยนต์ตรวจ SMS แบบ **Rule-Based 3 ปัจจัย** (`analyzeSmsMessage`) |
| `mobile/lib/core/reflection_prompts.dart` | กฎจัดกลุ่มสถานการณ์ + คำถามกระตุ้นสติ + ชุดจำลองสถานการณ์จริง |
| `mobile/lib/screens/sms_ai_screen.dart` | หน้า UI ตรวจ SMS 3 ปัจจัย + AI เสริม |
| `mobile/lib/screens/call_guardian_screen.dart` | หน้า UI ตั้งค่าสิทธิ์ Android Guard + เลือกแอป + จำลอง Pop-up |
| `mobile/lib/services/android_guardian_service.dart` | ตัวเชื่อม Flutter `MethodChannel` / `EventChannel` ไปยัง Android |
| `mobile/android/app/src/main/kotlin/.../` | โค้ด Native Android Kotlin (`MainActivity`, `GuardianConfig`, `ScamPauseEngine`, `SocialNotificationGuardService`, `UnknownCallGuardService`, `CallStateReceiver`, `GuardianNotificationHelper`, `PausePromptOverlayService`) |
| `mobile-expo/` | แอป Cross-Platform iOS + Android (React Native TypeScript + Expo SDK 58 + Expo Router): `linkPhishingInspector.ts` (ตรวจลิงก์ฟิชชิ่งอัตโนมัติ), `smsScamAnalyzer.ts`, `sms.tsx` (Auto Clipboard Shield + Real-Time Filter), `eas.json` (Beta/Production/iOS Simulator), `plugins/withAndroidGuard.js` |
| `.github/workflows/` | `deploy-pages.yml` (Pages), `deploy-worker.yml` (Worker), `build-android.yml` (สร้าง `app-debug.apk`), `mobile-expo-ci.yml` (ตรวจ `typecheck`, Jest, rule sync และ Metro bundle iOS+Android) |

---

### 3. กลไกการให้คะแนน Rule-Based 3 ปัจจัย (SMS & Phishing Engine)

คะแนนรวมอยู่ในช่วง `0–100` แบ่งเป็น 3 ระดับ: **`<30` ปลอดภัยเบื้องต้น** · **`30–59` ควรระวัง** · **`60–100` อันตราย/เสี่ยงสูง**

1. **ปัจจัยที่ 1: เบอร์โทร & ผู้ส่ง (`phoneScore`, 0–35 คะแนน)**
   - `+697` / `+698` / `+699` (รหัสสาย VoIP ต่างประเทศที่ กสทช. เตือน): `+35` (สายโทรเข้าเด้งเป็น `80/100` ทันที)
   - เบอร์ต่างประเทศที่ไม่ใช่ `+66` ส่งข้อความไทย/อ้างหน่วยงาน: `+20` ถึง `+30`
   - เบอร์มือถือส่วนตัว (`06x/08x/09x`) แอบอ้างหน่วยงานหรือแนบลิงก์: `+25`
   - ชื่อผู้ส่งตัวอักษร (Alphanumeric Sender ID) แต่มีลิงก์แนบ (เสี่ยง **Fake Base Station**): `+20`
   - เบอร์มือถือฝังในเนื้อหาข้อความให้โทรกลับเมื่ออ้างหน่วยงาน: `+15` (หรือ `+30` ถ้าเป็น `+697/+698`)
2. **ปัจจัยที่ 2: ลิงก์ & เพย์โหลดภัยไซเบอร์ (`linkScore`, 0–45 คะแนน)**
   - มีลิงก์ใน SMS (ขัดหลัก Zero-Link SMS ของธนาคาร/รัฐ): `+25`
   - ลิงก์ย่อ / พาออกแชท (`bit.ly`, `lin.ee`, `tinyurl.com`, `wa.me`, `t.me`, `cutt.ly` ฯลฯ): `+15`
   - โดเมน TLD เสี่ยงสูง (`.xyz`, `.top`, `.vip`, `.cc`, `.icu`, `.click`, `.tk`, `.buzz` ฯลฯ): `+20`
   - ไฟล์ติดตั้ง / มัลแวร์ (`.apk`, `.exe`, `.msi`, `.zip`): `+35`
   - IP URL ตรง (`http://198.51.100.24/...`): `+25`
   - Punycode (`xn--`) หรือซ่อนโฮสต์ด้วย `@`: `+20`
   - โดเมนเลียนแบบแบรนด์/หน่วยงานไทย (`kbank`, `scb`, `ktb`, `truemoney`, `thaipost`, `mflow`, `mea` ฯลฯ) ที่ไม่อยู่บนโดเมนทางการที่ยืนยันแล้ว: `+25`
3. **ปัจจัยที่ 3: การใช้คำ & กลลวง 12 หมวด (`wordScore`, 0–45 คะแนน)**
   - สแกนครบทั้ง 12 หมวด (`authority`, `threat`, `control`, `money`, `handoff`, `job`, `crypto`, `romance`, `merchant`, `smishing`, `cyberattack`, `bec_phishing`) + โบนัสกรณีแอบอ้างหน่วยงานร่วมกับคำเร่งรัด (`+15`)

> **เช็คลิสต์เมื่อเพิ่มคำหรือกฎใหม่ (Rule Sync Discipline):**  
> แก้พร้อมกันทั้ง 6 จุดเสมอ: `webapp-source/check-kon-oon.html` → `docs/webapp/index.html` → `shared/scam-rules.json` → `mobile/assets/scam-rules.json` + `mobile-expo/assets/scam-rules.json` → `mobile/lib/core/lexicon.dart` + `ScamPauseEngine.kt` แล้วรัน `flutter test --concurrency=1` และ `cd mobile-expo; npm test`

---

### 4. การเตรียมแอป Android ขึ้น Google Play Store (Production Checklist)

1. **Release Signing & Build:** สร้าง Keystore (`.jks`) + `key.properties` และ build `.aab` ด้วย `flutter build appbundle --release` (เปิด R8/ProGuard)
2. **Google Play Policy Declarations (สำคัญมาก):**
   - `NotificationListenerService`: อธิบายชัดว่าอ่านข้อความใน RAM เฉพาะเพื่อคัดกรองคำ/ลิงก์หลอกลวง ไม่เก็บและไม่ส่งออกนอกเครื่อง
   - `CallScreeningService`: อธิบายว่าเป็น caller alert แบบ opt-in เพื่อป้องกันแก๊งคอลเซ็นเตอร์ (ไม่บันทึก call log และไม่บล็อกสาย)
   - `SYSTEM_ALERT_WINDOW`: อธิบายการใช้งาน Overlay Pop-up คำถามตั้งสติ (พร้อม fallback เป็น Notification หากผู้ใช้ไม่อนุญาต)
3. **Privacy Policy Page:** ระบุใน Play Console ให้ตรงกับนโยบายประมวลผลบนเครื่อง 100%

---

### 5. แผนการพัฒนาต่อยอดในอนาคต (Continuation Roadmap)

| ระยะ | เป้าหมาย | แนวทางพัฒนาเชิงเทคนิค |
|---|---|---|
| **ระยะสั้น (1–2 เดือน)** | **ซิงก์ฐานข้อมูลภัยคุกคาม & ปรับจูนความแม่นยำ** | 1) โหลดรายชื่อโดเมนปลอม/บัญชีม้า/เบอร์เสี่ยงแบบอัปเดตอัตโนมัติ (signed JSON feed จาก AOC/ศูนย์ข่าว, ไม่ส่งข้อมูลผู้ใช้ขึ้นเซิร์ฟเวอร์)<br>2) เพิ่มตัวสแกน QR Code ในหน้าเว็บ/แอปเพื่อกัน **Quishing** (QR ปลอม)<br>3) เพิ่มตัวสแกนคำและลิงก์แบบแยกบริบทเพื่อลด False Positive จากแชทเพื่อนที่ส่งลิงก์ปกติ |
| **ระยะกลาง (3–6 เดือน)** | **On-Device AI + ขยายแพลตฟอร์ม** | 1) ผสานโมเดลภาษาขนาดเล็กบนเครื่อง (เช่น Gemini Nano / TFLite Thai classifier) เสริมเหนือ Rule-Based 3 ปัจจัย โดยยังออฟไลน์ 100%<br>2) พัฒนา **iOS Share Extension + Call Directory Extension** (ระบุเบอร์เสี่ยง `+697` บนหน้าจอสายเข้า iOS ภายใต้ข้อจำกัดของ Apple)<br>3) พัฒนา **LINE OA / Chatbot** สำหรับนักศึกษาและผู้ปกครองส่งสลิป/SMS เข้ามาตรวจได้ทันที |
| **ระยะยาว (6–12 เดือน)** | **ระบบเครือข่ายป้องกันระดับมหาวิทยาลัย** | 1) **Dashboard เฝ้าระวังระดับสถาบัน** (เก็บเฉพาะสถิติรูปแบบภัยที่พบแบบไม่ระบุตัวตน opt-in เพื่อแจ้งเตือนนักศึกษาในหอพัก/คณะทันท่วงที)<br>2) โหมด **"Trusted Second Person / ปุ่มขอความเห็นจากผู้ปกครองหรืออาจารย์"** ส่งสรุปสัญญาณเตือน (ไม่ส่งแชทดิบ) เมื่อคะแนนถึงระดับอันตรายเฉียบพลัน |

---

<a id="dev-en"></a>
## 🇬🇧 English — Architecture, Extension & Continuation Guide

### 1. Codebase Layout & Sync Rules
- **Single Source of Truth**: `webapp-source/check-kon-oon.html` & `shared/scam-rules.json`. Keep synchronized with `docs/webapp/index.html`, `mobile/assets/scam-rules.json`, `mobile/lib/core/lexicon.dart`, `mobile/lib/core/sms_scam_analyzer.dart`, and `mobile/android/.../ScamPauseEngine.kt`.
- **Android Platform Bridge**: `AndroidGuardianService` (`mobile/lib/services/android_guardian_service.dart`) communicates with `MainActivity.kt` via `MethodChannel("com.cyberdefense.check_before_transfer/guardian")` (`getPermissionStatus`, `openNotificationAccessSettings`, `openOverlaySettings`, `requestRuntimePermissions`, `requestCallScreeningRole`, `getConfig`, `updateConfig`, `simulateTrigger`, `dismissOverlay`, `getRecentAlerts`, `clearRecentAlerts`) and `EventChannel(".../guardian_events")`.
- **Build & CI Requirements**:
  - Android Gradle Plugin `9.1.1`, Gradle `9.5.0`, JDK 17–25 (`JAVA_HOME` e.g. Android Studio JBR), `minSdk >= 24`.
  - Run `flutter test --concurrency=1` on Windows to avoid Flutter's parallel `test_cache` lock race.
  - Automated CI lives in `.github/workflows/build-android.yml` and `.github/workflows/deploy-pages.yml`.

### 2. Recommended Next Steps for Contributors
1. **Signed Threat-Intel Feed**: Serve a signed `rules-delta.json` (known phishing domains, lookalike hosts, high-risk prefixes) via GitHub Releases / CDN that the app caches locally for offline matching.
2. **QR Phishing (Quishing) Scanner**: Add on-device QR decoding + factor-2 URL inspection before opening any QR destination.
3. **Hybrid On-Device ML Classifier**: Combine the deterministic 3-Factor Rule Engine (explainable flags) with a compact on-device Thai text classifier (TFLite / MediaPipe / Gemini Nano) for unseen social-engineering phrasing.
4. **iOS Companion Features**: Implement `CXCallDirectoryProvider` (offline high-risk prefix/number labeling) and an iOS Share Extension routing suspicious SMS/chats straight into the 3-Factor Inspector.
