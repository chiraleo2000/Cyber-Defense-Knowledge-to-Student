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
| **แอป Android "เช็คก่อนโอน"** (`mobile/`) | ✅ **คอมไพล์เป็น APK และทดสอบบน Android 16 (Pixel API 36) แล้ว** (`flutter test` **34/34 PASS**, Core **74.58%**, Total **46.78%**) | เครื่องมือครบชุดแบบออฟไลน์ + **ตรวจ SMS/อีเมล & ไฟล์แนบ `.zip`** + **ผู้พิทักษ์แจ้งเตือนเฉพาะ Blacklist ตำรวจ/`+697`** |
| **แอป Cross-Platform iOS + Android** (`mobile-expo/`) | ✅ **พร้อมรันผ่าน Expo Go, Android Emulator & EAS (Jest 10/10 Suites, 97/97 PASS, 91.06% Lines, Live 7/7 Screens PASS)** | โค้ด React Native TypeScript + **กรองฟิชชิ่ง ลิงก์ อีเมล & ไฟล์แนบ `.zip`/นามสกุลซ้อนอัตโนมัติ** + **แจ้งเตือนเฉพาะ Blacklist ตำรวจ/`+697`** + EAS `.aab` `b5173bd0-3c7a-4902-b6bf-c44bfcd2afad` |
| **ผู้ช่วย AI Pathumma** (`worker/`) | ⚙️ **ออฟไลน์พร้อมใช้ / ออนไลน์รอตั้ง Worker** | ตอบอัตโนมัติด้วยกฎออฟไลน์ทันที หรือเชื่อมโมเดล Pathumma เมื่อตั้ง Cloudflare Worker URL |

---

### 2. วิธีใช้งานแอป Android (Prototype ที่รันจริงบนมือถือ/Emulator)

#### 2.1 หน้าแรกและการนำทาง
- แถบล่างมี 5 แท็บหลัก: **หน้าแรก** · **สแกน** · **ผู้พิทักษ์** · **SOS** · **AI**
- แถบบนมีทางลัด: **ตรวจ SMS (`💬`)** · **ตรวจวิดีโอคอล (`🎥`)** · **ถอดเสียง (`🎙️`)**
- ทุกหน้ามีแถบคำเตือนและปุ่มโทรสายด่วนฉุกเฉิน **1441 / 191 / 1599**

![หน้าแรกแอป Android เช็คก่อนโอน](docs/assets/readme/android/home.png)

#### 2.2 วิธีใช้ "ตรวจ SMS / อีเมล ฟิชชิ่ง & ไฟล์แนบ `.zip` (Rule-Based 3 ปัจจัย)"
1. กดการ์ดแรก **"ได้รับ SMS แนบลิงก์ / แจ้งค้างบิล / พัสดุ"** หรือไอคอน SMS ด้านบนขวา (บน Expo เลือกช่องทาง **`SMS`** หรือ **`อีเมล (Mail)`** ได้)
2. กรอก **เบอร์โทร / ชื่อผู้ส่ง / อีเมลผู้ส่ง** (เช่น `+6970981234`, `KBank`, `billing@kbank-notice-th.xyz`), ชื่อไฟล์แนบถ้ามี (เช่น `ใบแจ้งหนี้_2569.pdf.zip`, `statement.zip`) และวางข้อความหรือเลือกชิปตัวอย่าง
3. ระบบจะแสดงผลภายในเครื่องทันทีแบบ **ลด False Positive** (SMS แจ้งยอดธนาคารจริงหรืออีเมลมหาวิทยาลัยแนบ `.pdf` จะได้คะแนนต่ำเป็นสีเขียว):
   - **ระดับความเสี่ยง 3 สี:** เขียว (ปลอดภัยเบื้องต้น `<30`) / ส้ม (ควรระวัง `30–59`) / แดง (อันตราย `60–100`)
   - **ตารางคะแนนแยก 3 ปัจจัย:**
     1. **ผู้ส่ง / Blacklist ตำรวจ (0–35):** เตือนเฉพาะเบอร์ใน Blacklist ตำรวจ/AOC 1441, รหัส VoIP `+697/+698/+699`, เบอร์ต่างประเทศ/มือถือที่แนบลิงก์หรือไฟล์เสี่ยง, Fake Base Station และโดเมนอีเมลปลอม/เลียนแบบองค์กร
     2. **ลิงก์ฟิชชิ่ง / ไฟล์แนบ `.zip`/`.apk` (0–45):** ดึงลิงก์มาแสดงแบบ **กดไม่ได้** พร้อมตรวจนามสกุลซ้อน (`.pdf.zip`, `.pdf.exe`), ไฟล์ติดตั้ง/สคริปต์/มาโคร (`.apk`, `.exe`, `.docm`), ไฟล์ `.zip`/`.rar` พร้อมคำล่อให้ใส่รหัสเปิดไฟล์ (`รหัสเปิดไฟล์`/`แตกไฟล์`), ลิงก์ย่อ, IP ตรง, `xn--` และ Lookalike Domain
     3. **การใช้คำ / กลลวง / ภัยไซเบอร์ (0–45):** ตรวจจับ 12 หมวดกลลวง รวมถึงลิงก์ของขวัญ/คูปองปีใหม่ปลอม, นิติกรศาล, กักขังทิพย์, AnyDesk/TeamViewer/Accessibility และคำเร่งรัด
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
   - **ข้อ 4 (Android 10+):** เปิดบทบาท **Call Screening** เพื่อให้ระบบแจ้งเตือน **เฉพาะเบอร์ใน Blacklist ตำรวจ / AOC 1441 / DE-fence และรหัส `+697`/`+698`/`+699` เท่านั้น** *(ไม่เตือนทุกเบอร์แปลกทั่วไป เช่น ไรเดอร์ส่งของ เพื่อลดการรบกวน; **แอปไม่บล็อกและไม่ตัดสายอัตโนมัติ**)*
   - **ข้อ 5 (ทางเลือก):** สิทธิ์ **Contacts** เพื่อไม่ให้แจ้งเตือนซ้ำกับเพื่อน/ครอบครัวที่บันทึกชื่อไว้ในเครื่อง
3. เลือกแอปโซเชียลมีเดียที่ต้องการให้เฝ้าระวังได้อิสระ *(สวิตช์ `โหมดเตือนคนแปลกหน้า (Nudge)` ถูกปิดเป็นค่าเริ่มต้น เพื่อไม่ให้เด้งเตือนบ่อยเกินจำเป็น)* และลองกดปุ่ม **"จำลอง"** จากเคสข่าวจริงได้ทันที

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
2. **ระบบกรองฟิชชิ่ง อีเมล & ไฟล์แนบ `.zip` อัตโนมัติ (`/sms`):**
   - สลับช่องทางระหว่าง **`SMS`** และ **`อีเมล (Mail)`** พร้อมช่องระบุ **`ชื่อไฟล์แนบ`** เพื่อตรวจ `.pdf.zip`, `.pdf.exe`, `.apk`, `.docm` และรหัสเปิดไฟล์/แตกไฟล์อัตโนมัติ
   - เปิดสวิตช์ **"ตรวจจับลิงก์/SMS จากคลิปบอร์ดอัตโนมัติ"** (เปิดไว้เป็นค่าเริ่มต้น) — เมื่อคัดลอกลิงก์หรือ SMS น่าสงสัยจาก LINE/SMS แล้วสลับกลับมาที่แอป ระบบจะดึงมาวิเคราะห์ให้อัตโนมัติทันทีโดยไม่ต้องกดปุ่ม
   - แสดงการ์ดวิเคราะห์แยกทีละลิงก์แบบ **กดเปิดไม่ได้** (`hxxp://...[.]...`) และการ์ดความเสี่ยงแยกตามไฟล์แนบแต่ละไฟล์ พร้อมสถานะ `ฟิชชิ่ง / อันตราย`, `ควรระวัง`, หรือ `ปลอดภัย/เอกสารทั่วไป`

#### ภาพหน้าจอแอป Expo จริงบน `Pixel_API_36` (UX/UI Walkthrough 31 ธ.ค. 2569)

| หน้าแรก (`1441/191/1599/1323`) | SMS ของขวัญปีใหม่ (`92/100`) | อีเมล `.pdf.zip` (`95/100`) | SMS KBank จริง (`0/100`) |
|---|---|---|---|
| ![หน้าแรก Expo](docs/assets/readme/expo/expo-01-home.png) | ![SMS ของขวัญปีใหม่ 92/100](docs/assets/readme/expo/expo-02-sms-newyear-phish.png) | ![อีเมล .pdf.zip 95/100](docs/assets/readme/expo/expo-03-email-zip-danger.png) | ![SMS KBank จริง 0/100](docs/assets/readme/expo/expo-04-benign-safe.png) |

| ตั้งค่า Blacklist-Only (ปิด Nudge) | Pop-up เตือนสาย `+697` / Blacklist | ขอความช่วยเหลือ & รหัสลับครอบครัว |
|---|---|---|
| ![ตั้งค่า Blacklist-Only](docs/assets/readme/expo/expo-05-guardian-settings.png) | ![Pop-up เตือนสาย +697](docs/assets/readme/expo/expo-06-guardian-blacklist-modal.png) | ![หน้า SOS และรหัสลับครอบครัว Expo](docs/assets/readme/expo/expo-07-sos-safeword.png) |

---

### 3. วิธีใช้งานเว็บไซต์และเว็บแอป (`/webapp/`)

| แบบประเมินหน้าแรก | สแกนข้อความเสี่ยง | ตรวจสอบวิดีโอคอล | ขอความช่วยเหลือ (SOS) |
|---|---|---|---|
| ![แบบประเมินบนเว็บ](docs/assets/readme/quiz.png) | ![สแกนข้อความบนเว็บ](docs/assets/readme/scan.png) | ![ตรวจวิดีโอคอลบนเว็บ](docs/assets/readme/video.png) | ![ขอความช่วยเหลือบนเว็บ](docs/assets/readme/help.png) |

- เว็บไซต์หลัก (`docs/index.html`) รองรับการติดตั้งเป็น **PWA** บนมือถือทั้ง iOS (Safari → Share → Add to Home Screen) และ Android (Chrome → Install App) เพื่ออ่านคู่มือและดูเบอร์ฉุกเฉินได้แม้ไม่มีอินเทอร์เน็ต
- หน้า **ดาวน์โหลด** มี PDF ครบทั้ง 14 หน้า และโปสเตอร์ 5 ภาพพร้อมแคปชั่นสำหรับนำไปรณรงค์ในมหาวิทยาลัย/ครอบครัว

---

### 4. รายงานผลการทดสอบจริงและ Full Coverage ล่าสุด (31 ธันวาคม 2569)

![สรุปผลทดสอบ Full Coverage 31 ธ.ค. 2569](docs/assets/readme/test-coverage-summary-2569-12-31.png)

| ชุดทดสอบ | คำสั่ง / สภาพแวดล้อม | ผลลัพธ์ |
|---|---|---|
| **SonarLint Static Quality** | 4 ไฟล์ (`attachmentInspector.ts`, `policeBlacklist.ts`, `smsScamAnalyzer.ts`, `check-kon-oon.html`) | ✅ **แก้ไขครบ 28 จุด** (รวม ReDoS `S8786` ใน `policeBlacklist.ts` ด้วย two-pointer และ `S2486` `console.warn` ใน `check-kon-oon.html`) |
| **Rule & WebApp Sync Hash** | SHA-256 (`shared/scam-rules.json` ↔ Flutter/Expo · `webapp-source` ↔ `docs/webapp`) | ✅ `rules match: True`, `webapp match: True` |
| **Static Site, PDFs & PWA** | `python tools/test_site.py 8910` (หลัง rebuild PDF และ `sw.js`) | ✅ **PASS=45 FAIL=0**, broken links = `none`, PWA = `ok` (`sw.js v=cko-ed9d961c97`) |
| **Expo Jest + Full Coverage** | `npm test -- --watchAll=false --coverage --collectCoverageFrom="src/core/**/*.ts"` | ✅ **10/10 Suites, 97/97 PASS** · **88.03% Stmts / 75.24% Branch / 95.28% Funcs / 91.06% Lines** |
| **Expo TypeScript, Doctor & Export** | `npx tsc --noEmit` · `npx expo-doctor` · `npx expo export --platform ios --platform android` | ✅ `tsc`: **0 errors** · `expo-doctor`: **20/20 PASS** · Bundle iOS (`2.9MB`, 1224 mods) + Android (`3.2MB`, 1373 mods) **PASS** |
| **Flutter Analyze & Coverage** | `flutter analyze --no-fatal-infos` · `flutter test --concurrency=1 --coverage` | ✅ Exit **0** (0 errors, 0 warnings, 10 legacy infos) · **34/34 PASS** · Core `lib/core`: **74.58% (402/539)** · Total `lib/`: **46.78% (909/1943)** |
| **EAS Android Production `.aab`** | Build ID `b5173bd0-3c7a-4902-b6bf-c44bfcd2afad` (`com.cyberdefense.checkbeforetransfer`, v1.0.0 code 3) | ✅ **FINISHED** (channel/branch `production` พร้อมรองรับ `expo-updates`) |
| **Live Android 16 Emulator UX/UI Test** | `Pixel_API_36` (`emulator-5554`, Expo Go `58.0.7`) | ✅ **7/7 หน้าจอผ่านครบ** (Home, SMS ของขวัญปีใหม่ `92/100`, Email `.pdf.zip` `95/100`, KBank จริง `0/100`, Guardian Blacklist-Only, `+697` Modal, SOS & รหัสลับครอบครัว) · **0 `ReactNativeJS` errors** |

#### ภาพหน้าจอเว็บไซต์ & เว็บแอปที่อัปเดตล่าสุด (31 ธ.ค. 2569)

| หน้าข่าวล่าสุดและบทวิเคราะห์ (29–31 ธ.ค. 2569) | เว็บแอป SOS `1441/191/1599/1323` & รหัสลับครอบครัว |
|---|---|
| ![หน้าข่าวล่าสุดและบทวิเคราะห์ 31 ธ.ค. 2569](docs/assets/readme/site-news-dec31.png) | ![หน้าขอความช่วยเหลือและรหัสลับครอบครัวบนเว็บแอป](docs/assets/readme/webapp-help-safeword.png) |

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
