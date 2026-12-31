# เช็คก่อนโอน (Check Before Transfer) — หยุด ถาม ตรวจ ก่อนโอนเงินหรือกดลิงก์

**ภาษา / Language:** [🇹🇭 ภาษาไทย](#ภาษาไทย) | [🇬🇧 English](#english)

[![License: MIT](https://img.shields.io/badge/code-MIT-green)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-blue)](https://creativecommons.org/licenses/by/4.0/)
[![Part 1: GitHub Pages Demo](https://img.shields.io/badge/Part%201%20Web%20Demo-GitHub%20Pages-1D4ED8)](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/)
[![Part 2: Android Mobile App](https://img.shields.io/badge/Part%202%20Mobile%20App-Android%20APK%20%2B%20Guard-1F7A4C)](https://github.com/chiraleo2000/Cyber-Defense-Knowledge-to-Student/releases)

**ศูนย์ข้อมูลและเครื่องมือฟรี สำหรับ นักศึกษา ผู้ปกครอง และประชาชนไทย** เพื่อรู้ทันแก๊งคอลเซ็นเตอร์/มิจฉาชีพออนไลน์ — มีข่าวและคดีจริงที่อ้างอิงแหล่งข่าวได้ คู่มือรับมือ โปสเตอร์พิมพ์แจกได้ แบบประเมินความเสี่ยง และแอป Android ที่ช่วยเตือนเมื่อได้รับ SMS/สายต้องสงสัย

### 🚀 เริ่มใช้งานได้เลย

| ต้องการ | ลิงก์ |
|---|---|
| 📚 อ่านข่าว/คู่มือ (ไม่ต้องติดตั้ง) | **[เว็บไซต์ความรู้](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/)** |
| 🛡️ ทำแบบประเมิน / สแกนข้อความที่น่าสงสัย | **[เว็บแอปเช็คก่อนโอน](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/)** |
| 📱 ติดตั้งบน Android (รุ่นทดลอง) | **[ดาวน์โหลด APK (v1.0.0-beta)](https://github.com/chiraleo2000/Cyber-Defense-Knowledge-to-Student/releases/tag/v1.0.0-beta)** — debug build ยังไม่อยู่บน Google Play |
| 🖨️ โปสเตอร์ / PDF พิมพ์แจก | [หน้าดาวน์โหลด](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/p/downloads.html) |
| 🤝 ร่วมพัฒนา / แจ้งข่าวใหม่ | [CONTRIBUTING.md](CONTRIBUTING.md) · [Issues](https://github.com/chiraleo2000/Cyber-Defense-Knowledge-to-Student/issues) |

**English (short):** A free, open-source Thai-language scam-awareness hub for students and families — verified news and real cases, response guides, printable posters, a client-side risk quiz / message scanner (PWA, works offline), and an experimental Android app that warns about suspicious SMS and calls (never auto-blocks). Try the [live site](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/) or the [web app](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/). Code: MIT · Content: CC BY 4.0. Details in the [English section](#english).

**สัญญาอนุญาต:** โค้ด [MIT](LICENSE) · เนื้อหาบทความ/PDF/โปสเตอร์ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (นำไปใช้ต่อได้ โปรดให้เครดิต)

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
| **สถานะปัจจุบัน (31 ธ.ค. 2569)** | ✅ **เผยแพร่ออนไลน์แล้ว** (ผ่าน `tools/test_site.py` **45/45**, PDF & `sw.js v=cko-ed9d961c97` สร้างใหม่แล้ว) | ✅ **คอมไพล์ APK และทดสอบจริงบน Android 16 Emulator (`Pixel_API_36`) แล้ว** (`flutter test` **34/34**, Core **74.58%**, Total **46.78%**)<br>✅ **Cross-Platform iOS + Android (`mobile-expo/`, Expo SDK 58)** แจ้งเตือนเฉพาะ Blacklist ตำรวจ/`+697`, ตรวจอีเมล & ไฟล์แนบ `.zip` นามสกุลซ้อน, **Jest 10/10 Suites (97/97 PASS, 91.06% Lines)**, **Live Emulator 7/7 Screens PASS**, **EAS `.aab` Build `b5173bd0-...` FINISHED** |

---

<a id="ภาษาไทย"></a>
## 🇹🇭 ภาษาไทย

---

### 🌐 ส่วนที่ 1: เว็บไซต์ข้อมูล & WebApp Demo (GitHub Pages — ฉบับเว็บเดิม)

ส่วนนี้คือ **ต้นแบบบนเว็บ (Static Web + PWA)** ที่เปิดให้บริการอยู่บน GitHub Pages เพื่อเป็นแหล่งความรู้กลางและเครื่องมือให้ผู้ใช้เปิดตรวจเบื้องต้นผ่านเบราว์เซอร์ได้ทันทีโดยไม่ต้องลงแอป

- **เว็บไซต์ความรู้ (`docs/`):** [เปิดหน้าเว็บ](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/) — รวม 14 หน้าเนื้อหา (ข่าวล่าสุด, คดีจริงในไทย, สคริปต์มิจฉาชีพ, หลัก 4 ไม่, คู่มือรับมือ, ข้อเสนอแนะเชิงนโยบาย, Roadmap), ไฟล์ **PDF 14 ไฟล์**, **โปสเตอร์ 5 ภาพ**, และ Service Worker อ่านแบบออฟไลน์
- **เว็บแอป Demo (`webapp-source/check-kon-oon.html` → `docs/webapp/`):** [เปิดเว็บแอป](https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/webapp/) — แบบประเมินความเสี่ยง 16 ข้อ, สแกนข้อความ, ตรวจวิดีโอคอล, ตรวจภาพ/EXIF, Romance/ลงทุน, ถอดเสียง Whisper ในเบราว์เซอร์, ขั้นตอนขอความช่วยเหลือ และผู้ช่วย AI (ต่อ Cloudflare Worker `worker/` ได้ตาม [`AGENT-SETUP.md`](AGENT-SETUP.md) หรือตอบแบบออฟไลน์)

#### ธีมใหม่ **2027 Year of the Fire Goat (ปีมะแม) × Cyber-Resilient** (31 ธ.ค. 2569)

| เว็บไซต์ความรู้ (Obsidian Teal + Goat Gold) | เว็บแอป (โลโก้โล่ไซเบอร์ × เขามะแม) |
|---|---|
| ![ธีม 2027 บนเว็บไซต์ความรู้](docs/assets/readme/theme-2027-site.png) | ![ธีม 2027 บนเว็บแอป เช็คก่อนโอน](docs/assets/readme/theme-2027-webapp.png) |

#### ภาพหน้าจอแอป Expo (React Native + TypeScript) จริงบน `Pixel_API_36` (31 ธ.ค. 2569)

| หน้าแรก & สายด่วน 4 เบอร์ | SMS แจกของขวัญปีใหม่ (`92/100`) | อีเมล `.pdf.zip` (`95/100` นามสกุลซ้อน) | SMS ธนาคารจริง (`0/100` ปลอดภัย) |
|---|---|---|---|
| ![หน้าแรก Expo](docs/assets/readme/expo/expo-01-home.png) | ![SMS ของขวัญปีใหม่ 92/100](docs/assets/readme/expo/expo-02-sms-newyear-phish.png) | ![อีเมล .pdf.zip 95/100](docs/assets/readme/expo/expo-03-email-zip-danger.png) | ![SMS KBank จริง 0/100](docs/assets/readme/expo/expo-04-benign-safe.png) |

| ตั้งค่า Blacklist-Only (ปิด Nudge) | Pop-up เตือนสาย `+697` / Blacklist | ขอความช่วยเหลือ & รหัสลับครอบครัว |
|---|---|---|
| ![ตั้งค่า Blacklist-Only](docs/assets/readme/expo/expo-05-guardian-settings.png) | ![Pop-up เตือนสาย +697](docs/assets/readme/expo/expo-06-guardian-blacklist-modal.png) | ![หน้า SOS และรหัสลับครอบครัว Expo](docs/assets/readme/expo/expo-07-sos-safeword.png) |

#### ภาพหน้าจออัปเดตล่าสุด & ผลทดสอบ Full Coverage (31 ธ.ค. 2569)

| เว็บไซต์ความรู้ (ข่าว 29–31 ธ.ค. 2569) | เว็บแอป SOS `1441/191/1599/1323` & รหัสลับครอบครัว | สรุปผลทดสอบ & Full Coverage ข้ามแพลตฟอร์ม |
|---|---|---|
| ![หน้าข่าวล่าสุดและบทวิเคราะห์ 31 ธ.ค. 2569](docs/assets/readme/site-news-dec31.png) | ![หน้าขอความช่วยเหลือและรหัสลับครอบครัวบนเว็บแอป](docs/assets/readme/webapp-help-safeword.png) | ![สรุปผลทดสอบ Full Coverage 31 ธ.ค. 2569](docs/assets/readme/test-coverage-summary-2569-12-31.png) |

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

เวอร์ชันต่อยอดสำหรับรันได้ทั้ง **iOS และ Android** จากโค้ด TypeScript ชุดเดียว พร้อม:
- **แจ้งเตือนสายเฉพาะ Blacklist ตำรวจ / AOC 1441 / DE-fence และรหัส `+697`/`+698`/`+699` เท่านั้น** *(ไม่เตือนทุกเบอร์แปลกหน้า เพื่อลดการรบกวน / False Positive; ปิด `strangerNudgeEnabled` เป็นค่าเริ่มต้น)*
- **ระบบกรองฟิชชิ่ง ลิงก์ อีเมล (Mail) & ไฟล์แนบ `.zip` / นามสกุลซ้อนอัตโนมัติ (`/sms`)** — ตรวจจับ `.pdf.zip`, `.pdf.exe`, ไฟล์ติดตั้ง/สคริปต์/มาโคร, ไฟล์ `.zip`/`.rar` พร้อมรหัสเปิดไฟล์ (`รหัสเปิดไฟล์`/`แตกไฟล์`) และลิงก์ฟิชชิ่งทันทีที่พิมพ์ วาง หรือคัดลอกจากคลิปบอร์ด โดยไม่เปิดลิงก์จริง
- รองรับ **Expo Go**, **Android Studio Emulator**, **Expo Cloud Simulators (iOS/Android บน Windows)**, **`expo-updates`** และ **EAS Beta/Production Build** *(Production `.aab` Build ID: `b5173bd0-3c7a-4902-b6bf-c44bfcd2afad`)*:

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

### 📰 ข่าวภัยหลอกลวงล่าสุด (อัปเดตล่าสุด: 31 ธันวาคม 2569 / 2026-12-31)

สรุปข่าวช่วง พ.ย.–ธ.ค. 2569 เพื่อใช้เป็นตัวอย่างประกอบการเรียนรู้ — **รายละเอียดเต็ม วิธีโจมตี บทเรียนสำหรับนักศึกษา และแหล่งอ้างอิงอยู่ที่ [`docs/content/ข่าวล่าสุดและบทวิเคราะห์.md`](docs/content/ข่าวล่าสุดและบทวิเคราะห์.md)** (เปิดอ่านบนเว็บได้ที่เมนู "ข่าวล่าสุดและบทวิเคราะห์")

> 📌 **อัปเดตส่งท้ายปี 29–31 ธ.ค. 2569:** ACSC / ตำรวจไซเบอร์เตือน **"ลิงก์ปลอมแจกของขวัญปีใหม่ / คูปองส่วนลดปีใหม่ / รับเงินฟรีส่งท้ายปี"** และ **"พัสดุทิพย์ / COD"** พร้อมทีมเฉพาะกิจคลัง–ธปท.–ธนาคาร เฝ้าระวัง **24 ชม.** ตลอดวันหยุดยาว · ตม.ชลบุรี ทลาย **"โอปป้าคอลเซ็นเตอร์"** เกาหลีใต้ในพัทยา (**2,600 ล้านวอน**) · ปฏิบัติการ **"Operation Love Trap"** จับผู้ต้องหาไนจีเรีย+บัญชีม้าไทย 3 ราย (**2.7 ล้านบาท**) · ติดตามเงิน **"ค้างท่อ" 4,000+ ล้านบาท** · แนวทาง **DE-fence 3 ระดับ** (Blacklist สีแดง / Greylist สีเหลือง / Whitelist สีเขียว) และการระวัง **อีเมล/ไฟล์ `.zip` นามสกุลซ้อน**
>
> 📌 **ภาพรวมสถิติล่าสุด:** ACSC **20–26 ธ.ค. 2569:** **5,441 คดี / 196+ ล้านบาท** (แอบอ้างจนท.รัฐสูงสุด **76+ ลบ.**) · **13–19 ธ.ค. 2569:** **4,904 คดี / 783+ ล้านบาท** (ลงทุน/คริปโทฯ ปลอม **543+ ลบ.**) · ยอดสะสม **ThaiPoliceOnline ณ 17 ธ.ค. 2569:** **681,399 คดี / 41,215.8 ล้านบาท** ([thaipoliceonline.go.th](https://www.thaipoliceonline.go.th/))

#### ข่าวในประเทศไทย

| วันที่ | ข่าวโดยสรุป | วิธีโจมตี | บทเรียนสำหรับนักศึกษา | ที่มา |
|---|---|---|---|---|
| 15 ธ.ค. 2569 | ACSC สถิติ 6–12 ธ.ค.: 5,700 คดี / 222 ล้านบาท (แอบอ้างเจ้าหน้าที่ 79 ล้านบาท, ร้านค้าปลอม 25.1 ล้านบาท) | แอบอ้างตำรวจ/DSI/ปปง., ร้านค้าปลอม, งานเสริม, Tech Support | เจ้าหน้าที่รัฐไม่โทรสั่งโอนตรวจบัญชี · งานจริงไม่ต้องจ่ายก่อน | [The Standard](https://thestandard.co/acsc-warns-fake-pages-new-year/) |
| 14 ธ.ค. 2569 | จับผู้ต้องหาคดีหลอกลงทุนหุ้นผ่านแอปปลอม ผู้เสียหายสูญราว 200 ล้านบาท (ผู้ต้องหาปฏิเสธข้อกล่าวหา) | ตีสนิททาง Facebook + แอปเทรดโชว์กำไรลวง + เก็บค่าธรรมเนียมถอน | ต้องจ่ายก่อนถอน = สแกม | [Khaosod English](https://www.khaosodenglish.com/news/2026/12/14/police-arrest-suspect-in-alleged-200-million-baht-fake-stock-trading-scam/) |
| 14 ธ.ค. 2569 | Whoscall: ธ.ค. เป็นเดือนที่มิจฉาชีพรบกวนคนไทยสูงสุดของปี (ปี 2568: โทร 39 ล้านครั้ง, SMS 134 ล้านข้อความ) | SMS แนบลิงก์ แอบอ้างขนส่ง/โปรโมชัน/เจ้าหน้าที่รัฐ | ไม่กดลิงก์ใน SMS · ไม่ติดตั้ง `.apk` นอกร้านแอป | [ฐานเศรษฐกิจ](https://www.thansettakij.com/business/675876) |
| 11 ธ.ค. 2569 | กรมการปกครองเตือน AI Deepfake ปลอมหน้า–ปลอมเสียงหลอกโอนเงิน | Deepfake วิดีโอคอล / Voice Cloning | ไม่เชื่อ ไม่รีบ ไม่โอน · วางสายแล้วโทรกลับเบอร์เดิม | [GCC 1111](https://gcc.go.th/%e0%b8%81%e0%b8%a3%e0%b8%a1%e0%b8%81%e0%b8%b2%e0%b8%a3%e0%b8%9b%e0%b8%81%e0%b8%84%e0%b8%a3%e0%b8%ad%e0%b8%87-%e0%b9%80%e0%b8%95%e0%b8%b7%e0%b8%ad%e0%b8%99%e0%b8%a0%e0%b8%b1%e0%b8%a2-ai-deepfake/) |
| 9 ธ.ค. 2569 | จับขบวนการฟอกเงินด้วยทองคำ คดีนักศึกษาถูกหลอกสูญ 2.489 ล้านบาท | แอบอ้างค่ายมือถือ→ตำรวจทาง LINE, คุมวิดีโอคอลในห้องโรงแรม, บัญชีม้า | "ห้ามบอกใคร" + "โอนเงินตรวจสอบ" = หลอกลวง · เล่าให้ผู้ปกครองฟังทันที | [Thai.news](https://thai.news/news/thailand/thai-police-arrest-vietnamese-pair-gold-scam-ring), [ชฎานิวส์](https://chadanews.org/vietnamese-couple-gold-laundering-call-center-arrest/) |
| 9 ธ.ค. 2569 | จับ 12 ราย เครือข่ายร้านค้าออนไลน์ปลอม/ฟอกเงินกว่า 100 ล้านบาท | เพจ Facebook → LINE → OpenChat, ภารกิจสร้างยอดขายปลอม | ไม่จ่ายค่าสมัคร/เปิดระบบเพื่อ "ขายของ" | [Khaosod English](https://www.khaosodenglish.com/news/2026/12/09/12-arrested-over-fake-online-shop-scam-and-laundering-over-100-million-baht/) |
| 5 ธ.ค. 2569 | กองปราบจับ 4 ราย เครือข่าย SIM Box เอื้อแก๊งคอลเซ็นเตอร์ต่างประเทศ | SIM Box แปลงสายต่างประเทศให้เป็นเบอร์ไทย | เบอร์ไทยก็ปลอมได้ · ไม่รับจ้างเช่าห้อง/ฝากอุปกรณ์แปลก ๆ | [เดลินิวส์](https://www.dailynews.co.th/news/6416526/) |
| 3 ธ.ค. 2569 | ACSC "ปิดเกมลวงนักศึกษา" จับ 54 ราย ยึดทรัพย์กว่า 18.7 ล้านบาท (แก๊งเปลี่ยนเป้ามาที่นักศึกษา 18–22 ปี) | ขู่คดี + จัดฉากลักพาตัวรีดค่าไถ่ผู้ปกครอง + ฐานข้อมูลรั่วไหล | คลิป "ถูกลักพาตัว" ที่ถูกสั่งให้ทำคือการจัดฉาก · ผู้ปกครองโทรหาลูกโดยตรงก่อนโอน | [MGR Online](https://mgronline.com/crime/detail/9690000114991) |
| 2–4 ธ.ค. 2569 | "Disruption Week Bangkok" (ACSC+FBI+Meta) ตัดเน็ต/โทรศัพท์ศูนย์สแกมเมียนมา 40 แห่ง จับ 50 ราย อายัดคริปโต ~231 ล้านบาท | ศูนย์สแกมข้ามพรมแดน, internet mule | ไม่รับจ้างต่อเน็ต/เช่าซิม/เปิดบัญชีให้ใคร | [Thaiger](https://thethaiger.com/news/national/thai-police-fbi-meta-myanmar-scam-centres) |
| 23 & 28 พ.ย. 2569 | จับบัญชีม้าแก๊ง AI โคลนเสียงเพื่อนหลอกยืมเงิน (เพชรบูรณ์ 9,000 บาท) · โฆษก ตร. เตือน Gen Z | Voice Cloning, Sextortion, ชวนเยาวชนเปิดบัญชีม้า | ตั้งคำลับ · ตรวจชื่อบัญชีผู้รับ · ถูกขู่ภาพส่วนตัวห้ามโอน แจ้ง 1441 | [ไทยรอด](https://thairod.com/a/1900-ai-voice-clone-friend-borrow-money/), [MGR Online](https://mgronline.com/crime/detail/9690000113363) |

**มาตรการภาครัฐปี 2569 ที่เกี่ยวข้อง:** ธปท. จำกัดวงเงินโอนบัญชีเยาวชนอายุต่ำกว่า 18 ปี 3,000/5,000/10,000 บาทต่อวันตามช่วงอายุ ([ธปท. 31 ก.ค.](https://www.bot.or.th/th/news-and-media/news/news-20260731-2.html)) · กสทช. ระงับซิมผี 28,112 เลขหมายในเดือน ม.ค. ([ฐานเศรษฐกิจ](https://www.thansettakij.com/technology/651845)) · ดีอีรายงานระงับบัญชีม้า 1,183,326 บัญชี และ ครม. ให้หน่วยงานรัฐยกเลิกส่ง SMS/อีเมลแนบลิงก์ ([ดีอี 6 ก.พ.](https://mdes.go.th/news/detail/10521)) · เครื่องมือเช็กลิงก์/เบอร์/บัญชี [NCSA Fake Check](https://anticyberscamcenter.go.th/pages/fake-chk-tools)

#### ข่าวต่างประเทศ

| วันที่ | ข่าวโดยสรุป | วิธีโจมตี | บทเรียนสำหรับนักศึกษา | ที่มา |
|---|---|---|---|---|
| 14–15 ธ.ค. 2569 | กัมพูชาตรวจค้น 94 แห่งในพนมเปญ พบแก๊ง Pig-Butchering จับ 8 ชาวต่างชาติ · แถลงต่อทูต 26 ประเทศ (ข้อมูลที่รัฐบาลแถลงเอง) | Romance → ลงทุนปลอม | แฟนออนไลน์ที่ชวนลงทุน = สัญญาณแดง | [Cambodia News Gazette](https://cambodianewsgazette.com/phnom-penh-crackdown-nets-94-tech-scam-sites-8-foreign-nationals-arrested/) |
| 8–14 ธ.ค. 2569 | เมียนมาส่งตัวชาวจีน 478 คนผ่านแม่สอด · ควบคุมคนไทย 827 คน (บุกตรวจ 27 พ.ย.) · รื้ออาคารสแกมที่ชเวโก๊กโก่ | ศูนย์สแกมที่มีแรงงานถูกหลอกไปทำงาน | งานต่างประเทศเงินเดือนสูงแบบไม่ต้องมีประสบการณ์อาจเป็นกับดัก | [Pattaya Mail](https://www.pattayamail.com/news/myanmar-repatriates-478-chinese-cyber-scam-suspects-through-thailand-574381), [MOI เมียนมา](https://www.moi.gov.mm/moi:eng/index.php/news/22990) |
| 7 ธ.ค. 2569 | FBI/กระทรวงการคลังสหรัฐฯ เตือนช่วงเทศกาล: ใช้ AI ปลอมเสียง เว็บ และเบอร์โทร (ความเสียหายจาก AI ปี 2568 > 893 ล้านดอลลาร์) | Voice Cloning, ร้านค้าปลอม, Caller ID Spoofing | วางสาย–ติดต่อกลับด้วยเบอร์เดิม · เร่งรีบ+ความลับ = สัญญาณแดง | [FBI Denver](https://www.fbi.gov/contact-us/field-offices/denver/news/fbi-dcso-be-on-the-lookout-for-scams-during-the-holidays), [US Treasury](https://home.treasury.gov/system/files/136/Treasury%20OCCIP%202026%20Seasonal%20Scam%20Advisory.pdf) |
| 2 & 11 ธ.ค. 2569 | เนเธอร์แลนด์จับแก๊งแอบอ้างพนักงานธนาคารที่ส่ง "ผู้ไปรับของ" · เยอรมนีจับคอลเซ็นเตอร์โทรหลอกไปโปแลนด์ | Bank Impersonation + Courier รับเงินสด | อย่ารับงาน "ไปรับของ/ส่งเงิน" ที่รู้จักแต่ในแชต | [ตำรวจเนเธอร์แลนด์](https://www.politie.nl/nieuws/2026/december/2/aanhoudingen-in-onderzoek-naar-bankhelpdeskfraude.html), [SZ/dpa](https://www.sueddeutsche.de/panorama/callcenterbetrug-sek-einsatz-in-worms-zwei-mutmassliche-betrueger-in-u-haft-dpa.urn-newsml-dpa-com-20090101-261211-930-134184) |
| พ.ย. 2569 | INTERPOL ประชุม Task Force "Shadow Storm" ครั้งแรกที่สิงคโปร์ (20 ประเทศ) ต่อเนื่องจากเปิดตัวเมื่อ มี.ค. 2569 | ศูนย์สแกม + ค้ามนุษย์ + ฟอกเงิน | แจ้งความ/แจ้งธนาคารให้ไวที่สุดเพื่อให้อายัดเส้นทางเงินได้ | [AML Intelligence](https://www.amlintelligence.com/2026/11/news-interpol-holds-first-session-of-anti-scam-task-force-shadow-storm/), [INTERPOL](https://www.interpol.int/en/News-and-Events/News/2026/INTERPOL-report-warns-of-increasingly-sophisticated-global-financial-fraud-threat) |
| 3 พ.ย. 2569 | Europol ทลายผู้จัดหาแพลตฟอร์มเทรดปลอม ยึดเซิร์ฟเวอร์ 100+ เครื่อง จับ 7 ราย (ความเสียหาย >4 ล้านยูโร) | Investment Fraud-as-a-Service | ผลตอบแทนสูง/กำไรขึ้นเร็ว/ถอนไม่ได้ต้องจ่ายเพิ่ม = หยุดทันที | [Europol](https://www.europol.europa.eu/media-press/newsroom/news/investment-scams-potential-victims-in-least-50-countries-over-100-servers-seized) |
| 22 ต.ค. 2569 | INTERPOL "Serengeti III" (แอฟริกา) จับ 1,462 ราย คืนเงินกว่า 105 ล้านดอลลาร์ | Investment/Pension Scam, BEC, แอปกู้เงินอันตราย | เลี่ยงแอปกู้เงินที่ขอเข้าถึงรายชื่อ/รูป | [INTERPOL](https://www.interpol.int/en/News-and-Events/News/2026/Cybercrime-crackdown-in-Africa-nets-1-462-arrests-recovers-over-USD-105-million) |

> ข้อมูลทั้งหมดอ้างอิงข่าว/เอกสารทางการที่ตรวจสอบได้ ณ 31 ธ.ค. 2569 — ผู้ต้องหาถือว่าบริสุทธิ์จนกว่าศาลจะพิพากษา และตัวเลขของรัฐบาลกัมพูชา/เมียนมาเป็นข้อมูลที่รัฐบาลแถลงเอง · ไฟล์ PDF ใน `docs/downloads/` และ `docs/sw.js` (`version=cko-ed9d961c97`) สร้างใหม่ตรงกับเนื้อหาล่าสุดแล้ว

---

### ฐานกฎกลาง (12 หมวดภัยไซเบอร์) & คู่มือทั้งหมด

ทั้ง **ส่วนที่ 1 (WebApp Demo)** และ **ส่วนที่ 2 (Android App)** ใช้ฐานคำเสี่ยงและน้ำหนักคะแนนเดียวกันที่ [`shared/scam-rules.json`](shared/scam-rules.json) ครอบคลุม 12 หมวดหลัก:
`authority` · `threat` · `control` · `money` · `handoff` · `job` · `crypto` · `romance` · `merchant` · `smishing` · `cyberattack` · `bec_phishing`

| เอกสาร | สำหรับใคร | เนื้อหา |
|---|---|---|
| [`docs/content/ข่าวล่าสุดและบทวิเคราะห์.md`](docs/content/ข่าวล่าสุดและบทวิเคราะห์.md) | นักศึกษา, ผู้ปกครอง, อาจารย์ | ข่าวภัยหลอกลวงไทย/ต่างประเทศล่าสุด (อัปเดต 16 ธ.ค. 2569) พร้อมเทคนิคโจมตี บทเรียน และแหล่งอ้างอิง |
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
| **Status (Dec 31, 2026)** | ✅ Live on GitHub Pages (`tools/test_site.py`: **45/45 PASS**, PDFs & SW rebuilt) | ✅ Android APK (`flutter test`: **34/34 PASS**, Core **74.58%**, Total **46.78%**) & Expo SDK 58 (`mobile-expo/`: **97/97 Jest PASS**, **91.06% Lines**, Live `Pixel_API_36` **7/7 screens PASS**, `expo-doctor` **20/20**, EAS `.aab` `FINISHED`) |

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
  npm test -- --watchAll=false --coverage --collectCoverageFrom="src/core/**/*.ts"
  npx expo start            # Scan QR in Expo Go (iOS / Android)
  npx expo start --android  # Launch on Android Studio Emulator (Pixel_API_36)
  ```
  See [`mobile-expo/README.md`](mobile-expo/README.md) for **Expo Cloud Simulators** (`eas simulator`), **Beta (`--profile preview`)**, and **Production (`--profile production`)** build/submit commands.
- **Full Documentation:** See [`USER-MANUAL.md`](USER-MANUAL.md) (Bilingual User Guide & Live Test Report) and [`DEVELOPER-GUIDE.md`](DEVELOPER-GUIDE.md) (Architecture, 3-Factor Rule Engine, Play Store Checklist & Continuation Roadmap).

---

*เนื้อหาและซอร์สโค้ดเผยแพร่เพื่อการศึกษาและป้องกันภัยสาธารณะ — ห้าม commit คีย์ API, `.env` หรือข้อมูลส่วนบุคคลของผู้เสียหาย*
