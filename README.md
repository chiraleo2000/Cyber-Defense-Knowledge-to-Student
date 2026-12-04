# เช็คก่อนโอน (Check Before Transfer) — หยุด ถาม ตรวจ ก่อนโอนหรือกดลิงก์

**ภาษา:** [🇹🇭 ภาษาไทย](#ภาษาไทย) | [🇬🇧 English](#english)

[![Web Pages](https://img.shields.io/badge/Live%20Web-GitHub%20Pages-1D4ED8)](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/)
[![Android APK](https://img.shields.io/badge/Android-Rule--Based%20Guard%20%2B%20APK-1F7A4C)](.github/workflows/build-android.yml)
[![Tests](https://img.shields.io/badge/Flutter%20%26%20Site%20Tests-Passing-1F7A4C)](#สถานะโปรเจกต์ปัจจุบัน--project-status)

> **คำเตือนสำคัญ:** เครื่องมือนี้เป็น **ตัวช่วยตัดสินใจเชิงป้องกันและกระตุ้นให้ตั้งคำถามกับตัวเอง** ไม่ใช่คำวินิจฉัยทางกฎหมายหรือการเงิน หากกำลังถูกข่มขู่หรือสงสัยว่ากำลังโดนหลอก ให้วางสายทันทีแล้วโทร **AOC 1441** (ตลอด 24 ชม.) หรือ **191**

---

<a id="ภาษาไทย"></a>
## 🇹🇭 ภาษาไทย — ภาพรวมโปรเจกต์

**เช็คก่อนโอน** คือชุดเครื่องมือและองค์ความรู้ป้องกันภัยไซเบอร์สำหรับ **นักศึกษา ผู้ปกครอง ประชาชนทั่วไป และสถาบันการศึกษา** เพื่อหยุดยั้งความสูญเสีย **ก่อนโอนเงิน ส่งรหัส OTP กดลิงก์ SMS หรือเปิดตู้เซฟตามคำสั่งคนแปลกหน้า**

แกนหลักของระบบไม่ใช่แค่การอ่านบทความตอนใจเย็น แต่คือการสร้าง **"เกราะขัดจังหวะในจังหวะตกใจ" (Cognitive Tunnel Breaker)** ทั้งบนเว็บไซต์ เว็บแอป และแอป Android ที่เด้งแจ้งเตือนพร้อม Pop-up ตั้งคำถาม 3 ข้อทันทีเมื่อรับสายเบอร์แปลก หรือได้รับข้อความโซเชียล/SMS ที่มีสัญญาณอันตราย

🌐 **เว็บไซต์เผยแพร่จริง:** https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/  
📱 **เว็บแอปประเมินความเสี่ยง:** https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/

---

### สถานะโปรเจกต์ปัจจุบัน / Project Status

| ส่วนประกอบ | โฟลเดอร์ / ไฟล์ | สถานะปัจจุบัน (4 ธ.ค. 2569) | การทดสอบและใช้งาน |
|---|---|---|---|
| **เว็บไซต์ความรู้ & PWA** | `docs/` | ✅ **พร้อมใช้งานบน GitHub Pages** (14 หน้า, PDF 14 ไฟล์, โปสเตอร์ 5 ภาพ, อ่านออฟไลน์) | ผ่าน `tools/test_site.py` (45/45 PASS) |
| **เว็บแอปประเมินความเสี่ยง** | `webapp-source/` → `docs/webapp/` | ✅ **พร้อมใช้งานบนเว็บ** (แบบประเมิน, สแกนข้อความ 12 หมวด, ตรวจวิดีโอ/ภาพ EXIF, Romance/ลงทุน, ถอดเสียง Whisper, SOS) | ซิงก์กฎกับ `shared/scam-rules.json` |
| **ผู้ช่วย AI (Pathumma)** | `worker/` | ⚙️ **โครงสร้างพร้อม** (ต้อง deploy Cloudflare Worker + API Key; ถ้ายังไม่ตั้งจะใช้โหมดกฎออฟไลน์) | ดู [`AGENT-SETUP.md`](AGENT-SETUP.md) |
| **แอป Android/Flutter** | `mobile/` | ✅ **คอมไพล์เป็น APK และรันทดสอบบน Android Emulator จริงแล้ว** (ยังไม่ลง Play Store) | ผ่าน `flutter test`, `flutter build apk --debug` & `Pixel_API_36` |
| **ตรวจ SMS มิจฉาชีพ (Rule-Based 3 ปัจจัย)** | `mobile/lib/core/sms_scam_analyzer.dart` | ✅ **พร้อมใช้งานบนแอป** วิเคราะห์ 3 ปัจจัยหลัก: **เบอร์โทร/ผู้ส่ง + ลิงก์/ไฟล์อันตราย + การใช้คำ 12 หมวด** บนเครื่อง 100% | ครอบคลุม `+697/+698`, Fake Base Station, `.apk`, Lookalike Domain |
| **ผู้พิทักษ์แจ้งเตือนคนแปลกหน้า (Android Guard)** | `mobile/android/.../` | ✅ **ใช้งานจริงบน Android (opt-in)** อ่านแจ้งเตือนแชทโซเชียล/SMS + ดักสายเบอร์แปลก + Heads-Up Notification + Floating Pop-up ตั้งคำถาม (ไม่ตัดสายอัตโนมัติ) | ทดสอบรับ SMS & สายโทรจริงบน Android 16 (API 36) แล้ว |
| **ถอดเสียงสายโทรแบบสด (Live Call Audio STT)** | อนาคต (Phase ถัดไป) | 🚧 **ยังไม่เปิดใช้จริง** (ติดข้อจำกัด OS ด้านการดักเสียงสายโทร; ใช้แท็บถอดเสียงผ่านไมโครโฟนแทนได้) | ดู [`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md) |

---

### ขอบเขตมุกหลอกลวง ฟิชชิ่ง และภัยไซเบอร์ที่ตรวจจับได้ (12 หมวดกฎ + 3 ปัจจัย)

| ประเภทภัย / Attack Vector | ตัวอย่างกลโกงที่ครอบคลุม | ปัจจัยที่ตรวจจับ |
|---|---|---|
| **1. แก๊งคอลเซ็นเตอร์ / หลอกงัดตู้เซฟ** | อ้างค่ายมือถือ/ตำรวจ/DSI/ปปง./สภ.พิจิตร ขู่ฟอกเงิน บังคับวิดีโอคอลค้าง 4 วัน สอนงัดตู้เซฟ/จำนำทอง | คำศัพท์ `authority`, `threat`, `control`, `handoff` + สายเบอร์แปลก/`+697` |
| **2. SMS มิจฉาชีพ (Smishing & Fake Base Station)** | ค้างค่าไฟ กฟน./กฟภ./M-Flow, พัสดุตีกลับ, คืนภาษี, บัญชีถูกระงับ, ปลอม Sender ID ธนาคาร | ปัจจัยเบอร์ (`+697`, มือถือ, FBS) + ปัจจัยลิงก์ (`bit.ly`, `.xyz`, IP) + คำ `smishing` |
| **3. โจมตีไซเบอร์ / รีโมท / มัลแวร์ดูดเงิน** | หลอกโหลด `.apk`, สั่งติดตั้ง AnyDesk / TeamViewer / RustDesk, เปิดสิทธิ์ Accessibility, แชร์หน้าจอ, ขอ PIN/CVV/OTP | ตรวจนามสกุล `.apk`/`.exe`/`.zip`, โดเมนปลอม `xn--` + หมวด `cyberattack` |
| **4. ฟิชชิ่งเลียนแบบแบรนด์ (Lookalike & Typosquatting)** | เว็บปลอมใส่ชื่อ `kbank`, `scb`, `krungthai`, `truemoney`, `thaipost`, `mflow` บนโดเมนเถื่อน | ตรวจ host เทียบรายชื่อโดเมนทางการ (`.go.th`, `.or.th`, เว็บธนาคารจริง) |
| **5. Romance Scam & แฟนทิพย์ AI** | โปรไฟล์ AI จีบผ่าน FB/WhatsApp/LINE นัดเจอสนามบินแล้วอ้างติดด่าน ตม., ค่าภาษีพัสดุกล่องผี | หมวด `romance` + AI วิเคราะห์แชท + ป๊อปอัปกระตุ้นคำถาม |
| **6. กลโกง OpenChat "บัตรร้านค้า" & งานเสริม** | ชวนเข้า OpenChat เปิดบัญชีร้านค้า/สร้างเครดิต, กดไลก์/แพ็กของ โอนเงินสำรองเพื่อปลดล็อกระบบ | หมวด `merchant`, `job` + คำแนะนำ "โอนก่อนทำงาน = สแกม 100%" |
| **7. หลอกลงทุน & คริปโต (Pig Butchering)** | การันตีกำไรคงที่/คริปโต บังคับโอนเพิ่มเพื่อปลดล็อกการถอน | หมวด `crypto` + แบบประเมิน ก.ล.ต. |
| **8. ลักพาตัวเสมือนจริง / แบล็กเมล์ (Sextortion)** | ยึด LINE สั่งถ่ายภาพทำร้ายตัวเองขอเงินทุนจากพ่อแม่, ขู่ปล่อยคลิปลับประจาน | หมวด `threat`, `control`, `money` + หน้าช่วยเหลือฉุกเฉิน |
| **9. หลอกโอนบัญชีคู่ค้า / ปลอมผู้บริหาร (BEC / CEO Fraud)** | สั่งฝ่ายบัญชีโอนด่วนเป็นความลับ, เปลี่ยนเลขบัญชีคู่ค้า, สแกน QR รับเงินรางวัล | หมวด `bec_phishing` |

---

### ภาพหน้าจอการทำงานจริง (WebApp & Android Prototype)

#### แอป Android (`mobile/` ทดสอบจริงบน Pixel API 36 / Android 16)

| หน้าแรก & ทางลัด | ตรวจ SMS แบบ Rule-Based (Input) | ผลวิเคราะห์ 3 ปัจจัยหลัก (Output) |
|---|---|---|
| ![หน้าแรกแอป Android เช็คก่อนโอน](docs/assets/readme/android/home.png) | ![หน้าตรวจ SMS มิจฉาชีพและตัวอย่างภัยไซเบอร์](docs/assets/readme/android/sms-input.png) | ![ผลวิเคราะห์กฎ 3 ปัจจัย เบอร์โทร ลิงก์ และการใช้คำ](docs/assets/readme/android/sms-result.png) |

| ตั้งค่าผู้พิทักษ์แจ้งเตือน (Android Guard) | เด้งเตือนอัตโนมัติเมื่อได้ SMS เสี่ยง | เด้งเตือนอัตโนมัติเมื่อมีสายเบอร์แปลก |
|---|---|---|
| ![หน้าตั้งค่าสิทธิ์และแอปที่เฝ้าระวัง](docs/assets/readme/android/guardian-settings.png) | ![แจ้งเตือนและ Pop-up ตั้งคำถามเมื่อได้รับ SMS เสี่ยง](docs/assets/readme/android/popup-sms.png) | ![Pop-up ตั้งคำถามใต้แบนเนอร์สายเข้าโดยไม่ตัดสาย](docs/assets/readme/android/popup-call.png) |

#### เว็บแอปบนเบราว์เซอร์ (`docs/webapp/`)

| แบบประเมินหน้าแรก | สแกนข้อความเสี่ยง | ตรวจสอบวิดีโอคอล | ขอความช่วยเหลือ (SOS) |
|---|---|---|---|
| ![แบบประเมินความเสี่ยงบนเว็บ](docs/assets/readme/quiz.png) | ![สแกนข้อความบนเว็บ](docs/assets/readme/scan.png) | ![ตรวจวิดีโอคอลบนเว็บ](docs/assets/readme/video.png) | ![หน้าขอความช่วยเหลือบนเว็บ](docs/assets/readme/help.png) |

---

### วิธีใช้งานและรันโปรเจกต์อย่างรวดเร็ว

1. **ใช้งานเว็บไซต์และเว็บแอปทันที (ไม่ต้องติดตั้ง):**
   - เปิด https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/
   - รันเว็บในเครื่อง: `cd docs && python -m http.server 8910` แล้วทดสอบด้วย `python tools/test_site.py 8910`
2. **รันและสร้าง APK แอป Android (`mobile/`):**
   ```powershell
   # ตั้งค่า path ของ Flutter และ Android Studio SDK / JBR (ตัวอย่างบน Windows)
   $env:JAVA_HOME = "D:\Andriod_Studio\jbr"
   $env:ANDROID_HOME = "D:\android_sdk-windows"
   $env:PATH = "D:\flutter\bin;$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

   cd mobile
   flutter pub get
   flutter analyze --no-fatal-infos
   flutter test --concurrency=1
   flutter build apk --debug
   # หรือรันตรงบน Android Emulator / มือถือ:
   flutter run
   ```
   > หรือดาวน์โหลดไฟล์ `app-debug.apk` ที่สร้างอัตโนมัติได้จากแท็บ **GitHub Actions → Build Android APK**
3. **อ่านคู่มือฉบับเต็ม:**
   - **คู่มือการใช้งาน + ผลทดสอบล่าสุด:** [`USER-MANUAL.md`](USER-MANUAL.md)
   - **คู่มือสำหรับนักพัฒนา การต่อยอด และ Roadmap:** [`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md)
   - **คู่มือตั้งค่าผู้ช่วย AI Pathumma (Cloudflare Worker):** [`AGENT-SETUP.md`](AGENT-SETUP.md)

---

<a id="english"></a>
## 🇬🇧 English — Project Overview & Technical Summary

**Check Before Transfer (`เช็คก่อนโอน`)** is an open-source cyber-defense toolkit and Thai-first anti-scam Android/Web platform built to protect students, parents, and citizens **before** transferring money, sharing OTPs, clicking phishing links, or installing remote-access/malware APKs.

Rather than relying solely on passive articles read in a calm state, the project provides **in-the-moment friction ("Stop – Pause – Ask 3 Questions")** that interrupts psychological manipulation (Amygdala Hijack) right when a suspicious call, social chat, or SMS arrives.

### Key Capabilities

1. **Rule-Based 3-Factor SMS, Phishing & Cyberattack Analyzer (`mobile/lib/core/sms_scam_analyzer.dart`)**:
   - **Factor 1 — Phone Number & Sender (`0–35 pts`)**: Detects NBTC high-risk international VoIP prefixes (`+697` / `+698` / `+699`), foreign prefixes (`+855`, `+95`, etc.), personal mobile numbers impersonating institutions, **Fake Base Station (Alphanumeric Brand Spoofing)** when paired with links, and embedded callback numbers in message text.
   - **Factor 2 — Link & Cyberattack Payload (`0–45 pts`)**: Extracts non-clickable URLs and flags Zero-Link policy violations, URL shorteners (`bit.ly`, `lin.ee`, `wa.me`, `t.me`), high-risk TLDs (`.xyz`, `.top`, `.vip`, `.cc`, `.icu`, `.tk`, etc.), malware payloads (`.apk`, `.exe`, `.zip`), raw IP URLs, Punycode (`xn--`) / `@` masking, and Thai bank/government **lookalike domains**.
   - **Factor 3 — Wording & 12-Category Threat Taxonomy (`0–45 pts`)**: Evaluates 12 synchronized rule categories (`authority`, `threat`, `control`, `money`, `handoff`, `job`, `crypto`, `romance`, `merchant`, `smishing`, `cyberattack`, `bec_phishing`) covering call-center safe-breaking, AI romance, OpenChat merchant cards, AnyDesk/TeamViewer/Accessibility remote-access attacks, virtual kidnapping, sextortion, and CEO/BEC fraud.
2. **Real-Time On-Device Android Guard (`mobile/android/.../`)**:
   - **`SocialNotificationGuardService`** (`NotificationListenerService`): Inspects incoming LINE, Messenger, Facebook, WhatsApp, Telegram, Instagram, TikTok, and SMS notifications strictly in RAM (never stored to disk or uploaded).
   - **`UnknownCallGuardService`** (`CallScreeningService`, API 29+) + **`CallStateReceiver`** (`PHONE_STATE` fallback): Alerts users on unknown/foreign/`+697` calls **without ever blocking or auto-hanging up**.
   - **`GuardianNotificationHelper` & `PausePromptOverlayService`**: Shows a high-priority Heads-Up Notification and a non-blocking floating Pause Card positioned cleanly below system banners with 3 interactive checkboxes and one-tap `AOC 1441` dialing.
3. **Static Knowledge Portal, PWA & Browser WebApp (`docs/`, `webapp-source/`)**:
   - 14 Thai cyber-defense guides + auto-generated PDFs + 5 social posters + offline Service Worker + 100% client-side triage WebApp + optional ThaiLLM Pathumma AI Cloudflare Worker proxy (`worker/`).

### Quick Verification & Build Commands

```powershell
# 1. Verify static site, PDFs, links, and PWA
cd docs; python -m http.server 8910
# In repo root:
python tools/test_site.py 8910

# 2. Verify Flutter analyzer, 3-factor SMS & Guardian unit/widget tests, and build Android APK
cd mobile
flutter pub get
flutter analyze --no-fatal-infos
flutter test --concurrency=1
flutter build apk --debug
```

### Documentation Map

| Document | Audience | Contents |
|---|---|---|
| [`USER-MANUAL.md`](USER-MANUAL.md) | End users, students, parents, teachers | Step-by-step usage guide for Website/PWA, WebApp, Android App permissions & live protection + visual walkthroughs + latest test report |
| [`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md) | Developers, security researchers, maintainers | System architecture, 3-factor rule engine internals, Kotlin/Flutter bridge, Play Store readiness checklist, and detailed continuation roadmap |
| [`AGENT-SETUP.md`](AGENT-SETUP.md) | Maintainers | Deploying the optional Cloudflare Worker for Pathumma AI chat |
| [`mobile/README.md`](mobile/README.md) | Mobile contributors | Android/Flutter quick reference & rule sync checklist |

---

*เนื้อหาและซอร์สโค้ดทั้งหมดเผยแพร่เพื่อการศึกษาและป้องกันภัยสาธารณะ — ห้าม commit คีย์ API, `.env` หรือข้อมูลส่วนบุคคลของผู้เสียหาย*
