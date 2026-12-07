# เช็คก่อนโอน (Check Before Transfer) — หยุด ถาม ตรวจ ก่อนโอนเงินหรือกดลิงก์

**ภาษา / Language:** [🇹🇭 ภาษาไทย](#ภาษาไทย) | [🇬🇧 English](#english)

[![Part 1: GitHub Pages Demo](https://img.shields.io/badge/Part%201%20Web%20Demo-GitHub%20Pages-1D4ED8)](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/)
[![Part 2: Android Mobile App](https://img.shields.io/badge/Part%202%20Mobile%20App-Android%20APK%20%2B%20Guard-1F7A4C)](.github/workflows/build-android.yml)

> **เป้าหมายเดียวของโปรเจกต์นี้:** ช่วยให้ **นักศึกษา ผู้ปกครอง และประชาชนทั่วไป** ตั้งสติและตั้งคำถามกับตัวเอง **ก่อนโอนเงิน ส่งรหัส OTP กดลิงก์ SMS หรือทำตามคำสั่งคนแปลกหน้า**
>
> หากกำลังตกใจหรือถูกข่มขู่ ให้วางสายทันทีแล้วโทร **AOC 1441** (ตลอด 24 ชม.) หรือ **191** — เครื่องมือนี้เป็น **ตัวช่วยตัดสินใจเชิงป้องกัน** ไม่ใช่คำวินิจฉัยทางกฎหมายหรือการเงิน

---

## รีโปนี้แบ่งออกเป็น 2 ส่วนชัดเจน (2 Deliverables, 1 Shared Mission)

เพื่อไม่ให้สับสนระหว่าง **"หน้าเว็บเดโมเดิม"** กับ **"แอปมือถือ Android ตัวหลักที่พัฒนาต่อยอด"** โปรเจกต์นี้แยกผลงานออกเป็น 2 ส่วนอย่างชัดเจนดังนี้:

| หัวข้อ | 🌐 ส่วนที่ 1: เว็บไซต์ & WebApp Demo (GitHub Pages — ฉบับเว็บเดิม) | 📱 ส่วนที่ 2: แอปพลิเคชัน Android "เช็คก่อนโอน" (ตัวหลักสำหรับใช้งานบนมือถือ) |
|---|---|---|
| **บทบาท** | **เดโมและฐานความรู้บนเว็บ** ที่เผยแพร่ไว้ก่อนหน้า สำหรับเปิดอ่าน ศึกษา และลองใช้เครื่องมือบนเบราว์เซอร์ทันทีโดยไม่ต้องติดตั้ง | **แอป Android จริง (Flutter + Native Kotlin)** ที่พัฒนาต่อยอดเพื่อให้ป้องกันเชิงรุกขณะใช้งานโทรศัพท์จริง |
| **โฟลเดอร์ในรีโป** | `docs/`, `webapp-source/`, `worker/` | `mobile/` (เชื่อมกฎกลางจาก `shared/scam-rules.json`) |
| **วิธีเข้าใช้งาน** | เปิดผ่านเบราว์เซอร์ได้ทันที (รองรับ PWA):<br>• เว็บไซต์ความรู้: [GitHub Pages](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/)<br>• เว็บแอป Demo: [`/webapp/`](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/) | คอมไพล์เป็นไฟล์ `.apk` จาก `mobile/` หรือดาวน์โหลด Artifact จาก [GitHub Actions (`Build Android APK`)](.github/workflows/build-android.yml) *(ยังไม่เผยแพร่บน Google Play Store)* |
| **จุดเด่นเฉพาะตัว** | บทความ 14 หน้า, PDF 14 ไฟล์, โปสเตอร์ 5 ภาพ, แบบทดสอบประเมินความเสี่ยง, สแกนข้อความ, ตรวจภาพ EXIF, ถอดเสียง Whisper บนเว็บ | • **ตรวจ SMS มิจฉาชีพแบบ Rule-Based 3 ปัจจัย** (เบอร์โทร/VoIP `+697` + ลิงก์/`.apk`/Fake Base Station + คำเสี่ยง 12 หมวด)<br>• **Android Guard ทำงานในพื้นหลัง (opt-in):** เตือนทันทีเมื่อได้ SMS/แชทโซเชียลเสี่ยง หรือมีสายเบอร์แปลก/`+697` โทรเข้า พร้อม Pop-up คำถามตั้งสติ 3 ข้อ *(ไม่ตัดสายอัตโนมัติ)* |
| **สถานะปัจจุบัน (7 ธ.ค. 2569)** | ✅ **เผยแพร่ออนไลน์แล้ว** (ผ่าน `tools/test_site.py` 45/45) | ✅ **คอมไพล์ APK และทดสอบจริงบน Android 16 Emulator (`Pixel_API_36`) แล้ว** (`flutter test` 30/30)<br>✅ **เพิ่มเวอร์ชัน Cross-Platform iOS + Android (`mobile-expo/`, React TypeScript + Expo SDK 58)** พร้อมระบบกรองฟิชชิ่งอัตโนมัติ & EAS Cloud Simulators (Jest 38/38 PASS) |

---

<a id="ภาษาไทย"></a>
## 🇹🇭 ภาษาไทย

---

### 🌐 ส่วนที่ 1: เว็บไซต์ข้อมูล & WebApp Demo (GitHub Pages — ฉบับเว็บเดิม)

ส่วนนี้คือ **ต้นแบบบนเว็บ (Static Web + PWA)** ที่เปิดให้บริการอยู่บน GitHub Pages เพื่อเป็นแหล่งความรู้กลางและเครื่องมือให้ผู้ใช้เปิดตรวจเบื้องต้นผ่านเบราว์เซอร์ได้ทันทีโดยไม่ต้องลงแอป

- **เว็บไซต์ความรู้ (`docs/`):** [เปิดหน้าเว็บ](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/) — รวม 14 หน้าเนื้อหา (ข่าวล่าสุด, คดีจริงในไทย, สคริปต์มิจฉาชีพ, หลัก 4 ไม่, คู่มือรับมือ, ข้อเสนอแนะเชิงนโยบาย, Roadmap), ไฟล์ **PDF 14 ไฟล์**, **โปสเตอร์ 5 ภาพ**, และ Service Worker อ่านแบบออฟไลน์
- **เว็บแอป Demo (`webapp-source/check-kon-oon.html` → `docs/webapp/`):** [เปิดเว็บแอป](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/) — แบบประเมินความเสี่ยง 16 ข้อ, สแกนข้อความ, ตรวจวิดีโอคอล, ตรวจภาพ/EXIF, Romance/ลงทุน, ถอดเสียง Whisper ในเบราว์เซอร์, ขั้นตอนขอความช่วยเหลือ และผู้ช่วย AI (ต่อ Cloudflare Worker `worker/` ได้ตาม [`AGENT-SETUP.md`](AGENT-SETUP.md) หรือตอบแบบออฟไลน์)

#### ภาพหน้าจอเว็บแอป Demo บนเบราว์เซอร์ (`docs/webapp/`)

| แบบประเมินหน้าแรก | สแกนข้อความเสี่ยง | ตรวจสอบวิดีโอคอล | ขอความช่วยเหลือ (SOS) |
|---|---|---|---|
| ![แบบประเมินความเสี่ยงบนเว็บ](docs/assets/readme/quiz.png) | ![สแกนข้อความบนเว็บ](docs/assets/readme/scan.png) | ![ตรวจวิดีโอคอลบนเว็บ](docs/assets/readme/video.png) | ![หน้าขอความช่วยเหลือบนเว็บ](docs/assets/readme/help.png) |

#### รันและทดสอบส่วนเว็บในเครื่อง

```powershell
# เทอร์มินัล 1: เปิดเว็บจากโฟลเดอร์ docs/
cd docs
python -m http.server 8910

# เทอร์มินัล 2 (ที่รากโปรเจกต์): ตรวจ HTTP 200, PDF, ลิงก์ภายใน, PWA
python tools/test_site.py 8910
```

---

### 📱 ส่วนที่ 2: แอปพลิเคชัน Android "เช็คก่อนโอน" (`mobile/` — ตัวหลักสำหรับใช้งานบนมือถือ)

ส่วนนี้คือ **แอปพลิเคชัน Android จริง** ที่พัฒนาต่อยอดจากบทเรียนของเว็บเดโมเดิม เพื่อแก้จุดอ่อนที่ว่า *"ตอนตกใจหรือกำลังคุยกับมิจฉาชีพ คนมักลืมเปิดเว็บขึ้นมาเช็ก"* โดยเพิ่มระบบป้องกันเชิงรุกบนเครื่อง 100%:

1. **ตรวจ SMS มิจฉาชีพ & ฟิชชิ่งแบบ Rule-Based 3 ปัจจัย (`/sms`)** — วิเคราะห์โดยไม่ต้องพึ่งเซิร์ฟเวอร์ภายนอก:
   - **ปัจจัยที่ 1: เบอร์โทร & ผู้ส่ง (`0–35` คะแนน):** ตรวจรหัส VoIP ต่างประเทศเสี่ยงสูงตามประกาศ กสทช. (**`+697` / `+698` / `+699`**), เบอร์ต่างประเทศ, เบอร์มือถือส่วนตัวแอบอ้างหน่วยงาน, **Fake Base Station** (ชื่อผู้ส่งตัวอักษรที่แนบลิงก์) และเบอร์โทรกลับที่ฝังในข้อความ
   - **ปัจจัยที่ 2: ลิงก์ & เพย์โหลดภัยไซเบอร์ (`0–45` คะแนน):** แสดงลิงก์แบบ **กดไม่ได้** พร้อมตรวจกฎ Zero-Link SMS, ลิงก์ย่อ (`bit.ly`, `lin.ee`, `wa.me`, `t.me`), โดเมนเสี่ยง (`.xyz`, `.top`, `.vip`, `.cc`, `.icu`, `.tk`), ไฟล์ติดตั้งอันตราย (`.apk`, `.exe`, `.zip`), IP URL ตรง, Punycode (`xn--`), และโดเมนเลียนแบบธนาคาร/หน่วยงานไทย (**Lookalike Domain**)
   - **ปัจจัยที่ 3: การใช้คำ & กลลวง 12 หมวด (`0–45` คะแนน):** ครอบคลุมคอลเซ็นเตอร์งัดตู้เซฟ, รีโมทดูดเงิน (AnyDesk / TeamViewer / Accessibility / PIN / CVV), Romance AI, OpenChat บัตรร้านค้า, งานเสริม, คริปโต, แบล็กเมล์ และ BEC
2. **ผู้พิทักษ์แจ้งเตือนคนแปลกหน้า — Android Guard (`/guardian`)** *(opt-in บนเครื่อง 100%, ไม่ส่งแชทขึ้นคลาวด์, ไม่ตัดสายอัตโนมัติ)*:
   - **`SocialNotificationGuardService` (`NotificationListenerService`):** เฝ้าตรวจการแจ้งเตือนจาก LINE, Messenger, Facebook, WhatsApp, Telegram, Instagram, TikTok และ SMS ในหน่วยความจำเท่านั้น
   - **`UnknownCallGuardService` (`CallScreeningService`, Android 10+) + `CallStateReceiver`:** เตือนเมื่อมีสายเข้าจากเบอร์แปลกหน้าหรือสาย VoIP `+697/+698` โดยไม่บล็อกและไม่ตัดสายเอง
   - **`GuardianNotificationHelper` & `PausePromptOverlayService`:** เด้ง Heads-Up Notification และการ์ด Pop-up คำถามกระตุ้นสติ 3 ข้อพร้อมปุ่มเปิดแอปและโทร `1441` (จัดวางใต้แบนเนอร์สายเข้า/SMS ของระบบ ไม่บังปุ่มรับสาย/วางสาย)
3. **เครื่องมือเช็กออฟไลน์ครบชุดในแอป:** แบบประเมิน, สแกนข้อความ, วิดีโอคอล, EXIF ภาพ, Romance/ลงทุน, ถอดเสียงผ่านไมโครโฟนระบบ, ผู้ช่วย AI (Pathumma / ออฟไลน์) และปุ่ม SOS `1441 / 191 / 1599`

#### ภาพหน้าจอแอป Android จริง (ทดสอบบน Pixel API 36 / Android 16)

| หน้าแรก & ทางลัด | หน้ากรอกตรวจ SMS (Rule-Based) | ผลวิเคราะห์ 3 ปัจจัยหลัก |
|---|---|---|
| ![หน้าแรกแอป Android เช็คก่อนโอน](docs/assets/readme/android/home.png) | ![หน้าตรวจ SMS มิจฉาชีพและตัวอย่างภัยไซเบอร์](docs/assets/readme/android/sms-input.png) | ![ผลวิเคราะห์กฎ 3 ปัจจัย เบอร์โทร ลิงก์ และการใช้คำ](docs/assets/readme/android/sms-result.png) |

| ตั้งค่าผู้พิทักษ์แจ้งเตือน (Android Guard) | เด้งเตือนอัตโนมัติเมื่อได้ SMS เสี่ยง | เด้งเตือนอัตโนมัติเมื่อมีสาย `+697`/เบอร์แปลก |
|---|---|---|
| ![หน้าตั้งค่าสิทธิ์และแอปที่เฝ้าระวัง](docs/assets/readme/android/guardian-settings.png) | ![แจ้งเตือนและ Pop-up ตั้งคำถามเมื่อได้รับ SMS เสี่ยง](docs/assets/readme/android/popup-sms.png) | ![Pop-up ตั้งคำถามใต้แบนเนอร์สายเข้าโดยไม่ตัดสาย](docs/assets/readme/android/popup-call.png) |

#### วิธีคอมไพล์ รัน และทดสอบแอป Android (`mobile/`)

```powershell
# ตั้งค่า SDK / Java บน Windows (ตัวอย่างตามเครื่องพัฒนา)
$env:JAVA_HOME = "D:\Andriod_Studio\jbr"
$env:ANDROID_HOME = "D:\android_sdk-windows"
$env:PATH = "D:\flutter\bin;$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

cd mobile
flutter pub get
flutter analyze --no-fatal-infos
flutter test --concurrency=1
flutter build apk --debug
# หรือรันตรงบน Android Studio Emulator / มือถือที่เสียบอยู่:
flutter run
```

> สามารถดาวน์โหลดไฟล์ `app-debug.apk` ที่คอมไพล์อัตโนมัติได้จากแท็บ **GitHub Actions → Build Android APK** ([`.github/workflows/build-android.yml`](.github/workflows/build-android.yml))

---

### 📱 ส่วนที่ 2B: แอปมือถือ Cross-Platform iOS & Android (`mobile-expo/` — React TypeScript + Expo)

เวอร์ชันต่อยอดสำหรับรันได้ทั้ง **iOS และ Android** จากโค้ด TypeScript ชุดเดียว พร้อม **ระบบกรองฟิชชิ่ง & ตรวจลิงก์ฉ้อโกงอัตโนมัติ** (ตรวจจับทันทีที่พิมพ์ วาง หรือคัดลอกจากคลิปบอร์ด โดยไม่เปิดลิงก์จริง), รองรับ **Expo Go**, **Android Studio Emulator**, **Expo Cloud Simulators (iOS/Android บน Windows)** และ **EAS Beta/Production Build**:

```powershell
cd mobile-expo
npm install

# 1. รัน Local Server + สแกน QR Code ผ่านแอป Expo Go (iOS / Android)
npx expo start

# 2. รันบน Android Studio Emulator (เช่น Pixel_API_36)
npx expo start --android

# 3. เชื่อม EAS และใช้ Expo Cloud Simulators (จำลอง iOS/Android บนคลาวด์)
npx eas-cli@latest login
npx eas-cli@latest init --id 7ffec819-2031-4f7b-8f11-7d8b41713905
npx eas-cli@latest simulator --platform ios

# 4. สร้าง Beta Build / Production Build และส่งขึ้น Store
npx eas-cli@latest build --profile preview      # Beta APK + iOS Internal/TestFlight
npx eas-cli@latest build --profile production   # Production .aab + .ipa
npx eas-cli@latest submit --profile beta        # ส่งขึ้น Beta Track / TestFlight
```

> ดูคู่มือรันและตั้งค่าทั้งหมดได้ที่ [`mobile-expo/README.md`](mobile-expo/README.md) · นโยบายความเป็นส่วนตัวสำหรับ Store: [`docs/privacy/index.html`](docs/privacy/index.html) · CI: [`.github/workflows/mobile-expo-ci.yml`](.github/workflows/mobile-expo-ci.yml)

---

### ฐานกฎกลาง (12 หมวดภัยไซเบอร์) & คู่มือทั้งหมด

ทั้ง **ส่วนที่ 1 (WebApp Demo)** และ **ส่วนที่ 2 (Android App)** ใช้ฐานคำเสี่ยงและน้ำหนักคะแนนเดียวกันที่ [`shared/scam-rules.json`](shared/scam-rules.json) ครอบคลุม 12 หมวดหลัก:
`authority` · `threat` · `control` · `money` · `handoff` · `job` · `crypto` · `romance` · `merchant` · `smishing` · `cyberattack` · `bec_phishing`

| เอกสาร | สำหรับใคร | เนื้อหา |
|---|---|---|
| [`USER-MANUAL.md`](USER-MANUAL.md) | ผู้ใช้งานทั่วไป, นักศึกษา, ผู้ปกครอง | คู่มือใช้งานทั้ง 2 ส่วนอย่างละเอียด + การตั้งค่าสิทธิ์ Android 5 ข้อ + ผลทดสอบล่าสุด |
| [`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md) | นักพัฒนา, อาจารย์, ผู้ต่อยอด | สถาปัตยกรรมระบบ, โครงสร้างกฎ 3 ปัจจัย, การซิงก์โค้ด, Play Store Checklist และ Roadmap ต่อยอด |
| [`AGENT-SETUP.md`](AGENT-SETUP.md) | ผู้ดูแลระบบ | คู่มือตั้งค่า Cloudflare Worker เชื่อมผู้ช่วย AI Pathumma (ThaiLLM) |
| [`mobile/README.md`](mobile/README.md) | นักพัฒนา Flutter / Android | สรุปโมดูลใน `mobile/`, สิทธิ์ Android และคำสั่งซิงก์กฎ |
| [`mobile-expo/README.md`](mobile-expo/README.md) | นักพัฒนา React Native / Expo (iOS + Android) | แอปเวอร์ชัน React TypeScript + Expo + Expo Go + EAS Cloud Simulators + Beta/Production Build |

---

<a id="english"></a>
## 🇬🇧 English — Two Clear Parts Under One Shared Mission

This repository shares one goal — **helping students and citizens pause, verify, and protect themselves before transferring money or clicking malicious links** — organized into **two clearly separated deliverables**:

| Aspect | 🌐 Part 1: GitHub Pages Web Demo (Legacy / Live Web) | 📱 Part 2: Android Mobile App (`mobile/` — Active Primary App) |
|---|---|---|
| **Role** | Original web knowledge portal & browser-based interactive demo, live on GitHub Pages with zero installation | Full native-backed Android application built for real-time, on-device protection during actual calls, social chats, and SMS |
| **Directory** | `docs/`, `webapp-source/`, `worker/` | `mobile/` (synchronized with `shared/scam-rules.json`) |
| **Access** | [Knowledge Site](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/) · [WebApp Demo](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/) | Build `.apk` from `mobile/` or download from [GitHub Actions (`Build Android APK`)](.github/workflows/build-android.yml) *(not yet on Google Play)* |
| **Core Features** | 14 Thai scam-defense guides + 14 PDFs + 5 posters + offline PWA + client-side triage WebApp + optional Pathumma AI Worker | **1) Rule-Based 3-Factor SMS/Phishing Inspector** (Phone/VoIP `+697` + Link/`.apk`/Lookalike + 12-Category Wording)<br>**2) On-Device Android Guard** (`NotificationListenerService` + `CallScreeningService`/`PHONE_STATE` + Heads-Up Notification + Floating Pause Card; *never blocks/auto-hangs up*) |
| **Status (Dec 4, 2026)** | ✅ Live on GitHub Pages (`tools/test_site.py`: 45/45 PASS) | ✅ APK built & verified live on Android 16 (`Pixel_API_36`) emulator (`flutter test`: 30/30 PASS) |

### Quick Commands (English)

- **Part 1 — Run & Verify Web Demo:**
  ```powershell
  cd docs && python -m http.server 8910
  # From repo root:
  python tools/test_site.py 8910
  ```
- **Part 2 — Analyze, Test & Build Android APK:**
  ```powershell
  cd mobile
  flutter pub get
  flutter analyze --no-fatal-infos
  flutter test --concurrency=1
  flutter build apk --debug
  ```
- **Part 2B — Run & Test Cross-Platform Expo App (iOS & Android, `mobile-expo/`):**
  ```powershell
  cd mobile-expo
  npm install
  npm run typecheck
  npm test
  npx expo start            # Scan QR in Expo Go (iOS / Android)
  npx expo start --android  # Launch on Android Studio Emulator (Pixel_API_36)
  ```
  See [`mobile-expo/README.md`](mobile-expo/README.md) for **Expo Cloud Simulators** (`eas simulator`), **Beta (`--profile preview`)**, and **Production (`--profile production`)** build/submit commands.
- **Full Documentation:** See [`USER-MANUAL.md`](USER-MANUAL.md) (Bilingual User Guide & Live Test Report) and [`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md) (Architecture, 3-Factor Rule Engine, Play Store Checklist & Continuation Roadmap).

---

*เนื้อหาและซอร์สโค้ดเผยแพร่เพื่อการศึกษาและป้องกันภัยสาธารณะ — ห้าม commit คีย์ API, `.env` หรือข้อมูลส่วนบุคคลของผู้เสียหาย*
