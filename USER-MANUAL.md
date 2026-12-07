# คู่มือการใช้งาน "เช็คก่อนโอน" (User Manual & Live Test Report)

**ภาษา:** [🇹🇭 ภาษาไทย](#user-th) | [🇬🇧 English](#user-en)

🌐 **เว็บไซต์ & เว็บแอป:** https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/  
📱 **แอป Android (ซอร์ส & APK):** โฟลเดอร์ [`mobile/`](mobile/README.md) หรือดาวน์โหลด Artifact จาก [GitHub Actions (`Build Android APK`)](.github/workflows/build-android.yml)

---

<a id="user-th"></a>
## 🇹🇭 คู่มือการใช้งานฉบับสมบูรณ์ (ภาษาไทย)

### 1. สถานะปัจจุบันและสิ่งที่มีให้ใช้งานวันนี้

| แพลตฟอร์ม | สถานะ | จุดเด่นหลัก |
|---|---|---|
| **เว็บไซต์ข้อมูล & PWA** (`docs/`) | ✅ **ออนไลน์พร้อมใช้** | 14 บทความข่าว/สถิติ/คู่มือ + PDF 14 ไฟล์ + โปสเตอร์ 5 ภาพ + ติดตั้งลงหน้าจอโฮมอ่านออฟไลน์ |
| **เว็บแอปประเมินความเสี่ยง** (`/webapp/`) | ✅ **ออนไลน์พร้อมใช้** | แบบประเมิน 16 ข้อ, สแกนข้อความ, ตรวจวิดีโอคอล, ตรวจ EXIF ภาพ, Romance/ลงทุน, ถอดเสียง Whisper |
| **แอป Android "เช็คก่อนโอน"** (`mobile/`) | ✅ **คอมไพล์เป็น APK และทดสอบบน Android 16 (Pixel API 36) แล้ว** | เครื่องมือครบชุดแบบออฟไลน์ + **ตรวจ SMS แบบ Rule-Based 3 ปัจจัย** + **ผู้พิทักษ์แจ้งเตือนเบื้องหลัง (Notification + Pop-up คำถาม)** |
| **แอป Cross-Platform iOS + Android** (`mobile-expo/`) | ✅ **พร้อมรันผ่าน Expo Go, Android Emulator & EAS Cloud Simulators (Jest 38/38 PASS)** | โค้ด React Native TypeScript + **กรองฟิชชิ่ง & ตรวจลิงก์ฉ้อโกงอัตโนมัติ** (รวมตรวจคลิปบอร์ดอัตโนมัติ) + Guardian Modal + ส่ง Beta/Production ผ่าน EAS |
| **ผู้ช่วย AI Pathumma** (`worker/`) | ⚙️ **ออฟไลน์พร้อมใช้ / ออนไลน์รอตั้ง Worker** | ตอบอัตโนมัติด้วยกฎออฟไลน์ทันที หรือเชื่อมโมเดล Pathumma เมื่อตั้ง Cloudflare Worker URL |

---

### 2. วิธีใช้งานแอป Android (Prototype ที่รันจริงบนมือถือ/Emulator)

#### 2.1 หน้าแรกและการนำทาง
- แถบล่างมี 5 แท็บหลัก: **หน้าแรก** · **สแกน** · **ผู้พิทักษ์** · **SOS** · **AI**
- แถบบนมีทางลัด: **ตรวจ SMS (`💬`)** · **ตรวจวิดีโอคอล (`🎥`)** · **ถอดเสียง (`🎙️`)**
- ทุกหน้ามีแถบคำเตือนและปุ่มโทรสายด่วนฉุกเฉิน **1441 / 191 / 1599**

![หน้าแรกแอป Android เช็คก่อนโอน](docs/assets/readme/android/home.png)

#### 2.2 วิธีใช้ "ตรวจ SMS มิจฉาชีพ & ฟิชชิ่ง (Rule-Based 3 ปัจจัย)"
1. กดการ์ดแรก **"ได้รับ SMS แนบลิงก์ / แจ้งค้างบิล / พัสดุ"** หรือไอคอน SMS ด้านบนขวา
2. กรอก **เบอร์โทร/ชื่อผู้ส่ง** (เช่น `+6970981234`, `0981234567` หรือ `KBANK-ALERT`) และวางข้อความ SMS (กดปุ่ม **"วางจากคลิปบอร์ด"** ได้) หรือเลือกชิปตัวอย่าง
3. กด **"ตรวจ SMS ด้วยกฎ 3 ปัจจัย"** ระบบจะแสดงผลภายในเครื่องทันที:
   - **ระดับความเสี่ยง 3 สี:** เขียว (ปลอดภัยเบื้องต้น `<30`) / ส้ม (ควรระวัง `30–59`) / แดง (อันตราย `60–100`)
   - **ตารางคะแนนแยก 3 ปัจจัย:**
     1. **เบอร์โทร / ผู้ส่ง (0–35):** เตือนเบอร์ VoIP `+697/+698/+699`, เบอร์ต่างประเทศ, เบอร์มือถืออ้างหน่วยงาน และ Fake Base Station
     2. **ลิงก์ / โดเมนปลอม / `.apk` (0–45):** ดึงลิงก์มาแสดงแบบ **กดไม่ได้** พร้อมเตือน `bit.ly`, `.xyz/.top/.vip`, ไฟล์ `.apk`, IP ตรง, `xn--` และโดเมนเลียนแบบธนาคารไทย
     3. **การใช้คำ / กลลวง / ภัยไซเบอร์ (0–45):** ตรวจจับ 12 หมวดกลลวง รวมถึง AnyDesk/TeamViewer/Accessibility และคำเร่งรัด
   - สามารถกด **"วิเคราะห์เชิงลึกด้วย AI"** เพื่อดูคำอธิบายเพิ่มเติม (ใช้ Pathumma เมื่อออนไลน์ หรือกฎออฟไลน์ทันที)

| หน้ากรอกและตัวอย่าง SMS | ผลวิเคราะห์ Rule-Based 3 ปัจจัย |
|---|---|
| ![หน้ากรอกตรวจ SMS](docs/assets/readme/android/sms-input.png) | ![ผลวิเคราะห์ 3 ปัจจัยหลัก](docs/assets/readme/android/sms-result.png) |

#### 2.3 วิธีตั้งค่า "ผู้พิทักษ์แจ้งเตือนคนแปลกหน้า (Android Guard)" ให้ทำงานในพื้นหลัง
1. เปิดแท็บ **ผู้พิทักษ์** แล้วเปิดสวิตช์ **"เปิดใช้งานผู้พิทักษ์แจ้งเตือน"** (ระบบทำงานแบบ opt-in)
2. กดอนุญาตสิทธิ์ที่ต้องการในรายการ **ตั้งค่าสิทธิ์บน Android**:
   - **ข้อ 1 (จำเป็น):** สิทธิ์แสดงแจ้งเตือน (`POST_NOTIFICATIONS`) และสถานะสายโทร (`READ_PHONE_STATE`)
   - **ข้อ 2 (สำหรับแชทโซเชียล/SMS):** เปิดสิทธิ์ **Notification Access** ให้ `ผู้พิทักษ์แชท เช็คก่อนโอน` เพื่ออ่านแจ้งเตือนจาก LINE, Messenger, Facebook, WhatsApp, Telegram, Instagram, TikTok และ SMS ในหน่วยความจำ
   - **ข้อ 3 (สำหรับ Pop-up คำถาม):** เปิดสิทธิ์ **Display Over Other Apps** เพื่อให้การ์ดคำถามเด้งทับหน้าจอได้ขณะคุยแชทหรือมีสายเข้า (หากไม่เปิด ระบบจะใช้ Heads-Up Notification แทน)
   - **ข้อ 4 (Android 10+):** เปิดบทบาท **Call Screening** เพื่อตรวจสายเบอร์แปลก/`+697` ได้แม่นยำขึ้น (**แอปไม่บล็อกและไม่ตัดสายอัตโนมัติ**)
   - **ข้อ 5 (ทางเลือก):** สิทธิ์ **Contacts** เพื่อไม่ให้แจ้งเตือนซ้ำกับเพื่อน/ครอบครัวที่บันทึกชื่อไว้ในเครื่อง
3. เลือกแอปโซเชียลมีเดียที่ต้องการให้เฝ้าระวังได้อิสระ และลองกดปุ่ม **"จำลอง"** จากเคสข่าวจริงได้ทันที

| หน้าตั้งค่าสิทธิ์ผู้พิทักษ์ | เตือนอัตโนมัติเมื่อได้ SMS เสี่ยง | เตือนอัตโนมัติเมื่อมีสายเบอร์แปลก |
|---|---|---|
| ![ตั้งค่าผู้พิทักษ์](docs/assets/readme/android/guardian-settings.png) | ![Pop-up เตือน SMS เสี่ยง](docs/assets/readme/android/popup-sms.png) | ![Pop-up เตือนสายเบอร์แปลก](docs/assets/readme/android/popup-call.png) |

> **ความเป็นส่วนตัว:** ข้อความแชท SMS และเบอร์โทรที่ตรวจจับจะถูกประมวลผล **ใน RAM ของเครื่องเท่านั้น** ไม่บันทึกลงดิสก์ถาวร และไม่ส่งขึ้นเซิร์ฟเวอร์ใดๆ

---

### 2B. วิธีรันและใช้งานแอป Cross-Platform iOS + Android (`mobile-expo/` — Expo)

1. **เปิดใช้งานบนมือถือจริงผ่าน Expo Go:**
   - ติดตั้งแอป **Expo Go** จาก Google Play Store หรือ Apple App Store
   - รันคำสั่งในโฟลเดอร์ `mobile-expo/`:
     ```powershell
     cd mobile-expo
     npm install
     npx expo start
     ```
   - สแกน QR Code จากเทอร์มินัลเพื่อเปิดแอปทันทีทั้ง iOS และ Android (หรือรัน `npx expo start --android` เพื่อเปิดบน Android Studio Emulator)
2. **ระบบกรองฟิชชิ่ง & ตรวจลิงก์ฉ้อโกงอัตโนมัติ (`/sms`):**
   - เปิดสวิตช์ **"ตรวจจับลิงก์/SMS จากคลิปบอร์ดอัตโนมัติ"** (เปิดไว้เป็นค่าเริ่มต้น) — เมื่อคัดลอกลิงก์หรือ SMS น่าสงสัยจาก LINE/SMS แล้วสลับกลับมาที่แอป ระบบจะดึงมาวิเคราะห์ให้อัตโนมัติทันทีโดยไม่ต้องกดปุ่ม
   - แสดงการ์ดวิเคราะห์แยกทีละลิงก์แบบ **กดเปิดไม่ได้** (`hxxp://...[.]...`) พร้อมสถานะ `ฟิชชิ่ง / เข้าข่ายหลอกลวง-ฉ้อโกง`, `ลิงก์มีความเสี่ยง`, หรือ `โดเมนทางการที่ยืนยันแล้ว`

---

### 3. วิธีใช้งานเว็บไซต์และเว็บแอป (`/webapp/`)

| แบบประเมินหน้าแรก | สแกนข้อความเสี่ยง | ตรวจสอบวิดีโอคอล | ขอความช่วยเหลือ (SOS) |
|---|---|---|---|
| ![แบบประเมินบนเว็บ](docs/assets/readme/quiz.png) | ![สแกนข้อความบนเว็บ](docs/assets/readme/scan.png) | ![ตรวจวิดีโอคอลบนเว็บ](docs/assets/readme/video.png) | ![ขอความช่วยเหลือบนเว็บ](docs/assets/readme/help.png) |

- เว็บไซต์หลัก (`docs/index.html`) รองรับการติดตั้งเป็น **PWA** บนมือถือทั้ง iOS (Safari → Share → Add to Home Screen) และ Android (Chrome → Install App) เพื่ออ่านคู่มือและดูเบอร์ฉุกเฉินได้แม้ไม่มีอินเทอร์เน็ต
- หน้า **ดาวน์โหลด** มี PDF ครบทั้ง 14 หน้า และโปสเตอร์ 5 ภาพพร้อมแคปชั่นสำหรับนำไปรณรงค์ในมหาวิทยาลัย/ครอบครัว

---

### 4. รายงานผลการทดสอบจริงล่าสุด (4 ธันวาคม 2569)

| ชุดทดสอบ | คำสั่ง / สภาพแวดล้อม | ผลลัพธ์ |
|---|---|---|
| **Static Site, PDFs & PWA** | `python tools/test_site.py 8910` | ✅ **PASS=45 FAIL=0**, broken links = `none`, PWA = `ok` |
| **Flutter Static Analysis** | `flutter analyze --no-fatal-infos` | ✅ **Exit 0** (0 errors / 0 warnings) |
| **Flutter Unit & Widget Tests** | `flutter test --concurrency=1` | ✅ **ผ่านครบทุกเคส** (LEXICON 12 หมวด, 3-Factor SMS & Cyberattack rules, Reflection prompts, Offline AI, UI widget tests) |
| **Android Debug APK Build** | `flutter build apk --debug` (AGP 9.1.1 / Gradle 9.5.0) | ✅ **สำเร็จ** ทั้งบนเครื่อง (`D:\android_sdk-windows`) และ GitHub Actions CI |
| **Live Android 16 Emulator Test** | `Pixel_API_36` (`emulator-5554`) | ✅ ทดสอบรับ SMS มิจฉาชีพจริง (`adb emu sms send`) และสายโทรเข้าจริง (`adb emu gsm call`) ในพื้นหลัง — เด้ง Notification + Pop-up Card ไม่บังสายเข้าและไร้ crash ใน `logcat` |
| **Expo TypeScript & Jest (`mobile-expo/`)** | `npm run typecheck` · `npm test` · `npm run check:bundle` · `npx expo-doctor` | ✅ `tsc`: **0 errors**, Jest: **7/7 suites (38/38 tests PASS)**, Bundle iOS+Android: **PASS**, `expo-doctor`: **20/20 PASS** |
| **Live Expo Go Emulator Test (`mobile-expo/`)** | `Pixel_API_36` (`emulator-5554`, `npx expo start --android`) | ✅ ทดสอบหน้าแรก, กรองฟิชชิ่งอัตโนมัติ (`/sms`), Guardian Modal (`/guardian`), SOS (`/help`), และ AI (`/agent`) บน Expo Go จริง — ไร้ error ใน Metro |

---

<a id="user-en"></a>
## 🇬🇧 User Manual & Current Verification Status (English)

### 1. How to Use Each Platform
- **Website & PWA**: Open https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/ to read verified Thai scam intelligence, case timelines, and download 14 PDFs or 5 campaign posters. Installable on iOS/Android home screens for offline access.
- **WebApp (`/webapp/`)**: Client-side risk assessment quiz, message scanner, video-call checklist, EXIF image inspector, romance/investment checklists, browser Whisper audio transcription, and SOS workflow.
- **Android App (`mobile/`)**:
  1. **Rule-Based 3-Factor SMS & Phishing Inspector (`/sms`)**: Paste any suspicious SMS and optional sender ID/phone number to score **Phone/Sender (0–35)** + **Link/Cyberattack Payload (0–45)** + **Wording/Taxonomy (0–45)** strictly on-device with non-clickable URL extraction.
  2. **Android Guard (`/guardian`)**: Opt-in background protection combining `NotificationListenerService` (social chats & SMS) and `CallScreeningService` / `PHONE_STATE` (unknown/`+697` calls). Displays a Heads-Up Notification and an unobstructed floating Pause Card with 3 reflective questions and one-tap `AOC 1441` dialing — **never blocks or auto-hangs up calls, and never uploads chat logs**.
- **Cross-Platform iOS & Android Expo App (`mobile-expo/`)**:
  - Run `cd mobile-expo; npm install; npx expo start` to scan with **Expo Go** (iOS/Android), or `npx expo start --android` for Android Studio Emulator (`Pixel_API_36`). See [`mobile-expo/README.md`](mobile-expo/README.md) for **Expo Cloud Simulators** and EAS Beta/Production builds.
  - **Automatic Phishing Filter & Clipboard Shield (`/sms`)**: Automatically inspects typed, pasted, deep-linked, or copied URLs/SMS on-device and displays defanged non-clickable per-link fraud verdicts.

### 2. Privacy Guarantees
- All SMS, social notification, caller, checklist, and EXIF inspections execute **100% locally in device memory**.
- No national ID, bank account number, PIN, or OTP is ever requested or persisted.
- Only if the user voluntarily configures a Cloudflare Worker URL and presses **Ask AI** is that specific user-submitted prompt sent to the Pathumma LLM proxy.
