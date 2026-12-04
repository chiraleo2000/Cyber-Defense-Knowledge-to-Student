# เช็คก่อนโอน (`check_before_transfer`)

แอป Flutter (Android + iOS) สำหรับ **หยุดก่อนเงินออกจากบัญชี** — พอร์ตเครื่องมือจากเว็บแอป `webapp-source/check-kon-oon.html` / `docs/webapp/` พร้อมเกราะแจ้งเตือนบน Android

## สถานะตาม Roadmap

| เฟส | ขอบเขต | สถานะในโฟลเดอร์นี้ |
|---|---|---|
| **Phase 1** | Quiz, สแกนข้อความ, วิดีโอ, ภาพ/EXIF, Romance, ลงทุน, Help/SOS, disclaimer, privacy baseline | ✅ โค้ดพร้อม |
| **Phase 1.5** | Native STT → สแกนเดียวกัน + ผู้ช่วย AI (Pathumma worker ทางเลือก + ออฟไลน์) | ✅ โค้ดพร้อม |
| **Android Guard** | เกราะแจ้งเตือนคนแปลกหน้า (`NotificationListenerService` + `CallScreeningService`/`PHONE_STATE` + Heads-Up Notification + Floating Pop-up คำถามกระตุ้นสติ) | ✅ **คอมไพล์ APK และทดสอบจริงบน Android 16 (Pixel API 36) แล้ว (opt-in, บนเครื่อง 100%, ไม่ตัดสายอัตโนมัติ)** |
| **SMS 3-Factor Engine** | หน้า `/sms` ตรวจ SMS มิจฉาชีพแบบ Rule-Based 3 ปัจจัยหลัก (เบอร์โทร + ลิงก์/โดเมนปลอม/`.apk` + คำเสี่ยง 12 หมวด) + ผู้ช่วย AI | ✅ **โค้ดพร้อม & ทดสอบแล้ว** |
| **Phase 2B** | ถอดเสียงสนทนาสายโทรแบบสดอัตโนมัติ (Live Call Audio STT) | 🧪 **ยังไม่เปิดใช้** — ติดข้อจำกัดระบบปฏิบัติการ (ใช้แท็บถอดเสียงผ่านไมค์แทนได้) |

## เกราะแจ้งเตือนคนแปลกหน้า (Android Guard)

แท็บ **ผู้พิทักษ์** (`/guardian`) บน Android เชื่อมต่อกับ native Kotlin services ใน `android/app/src/main/kotlin/.../`:

- **`SocialNotificationGuardService` (`NotificationListenerService`)** — ตรวจข้อความแจ้งเตือนจาก LINE, Messenger, Facebook, WhatsApp, Telegram, Instagram, TikTok และ SMS ในหน่วยความจำเท่านั้น
- **`UnknownCallGuardService` (`CallScreeningService`, Android 10+) + `CallStateReceiver`** — เตือนเมื่อมีสายเข้าจากเบอร์ที่ไม่อยู่ในรายชื่อ **โดยไม่บล็อกและไม่ตัดสายอัตโนมัติ**
- **`GuardianNotificationHelper` & `PausePromptOverlayService`** — เด้ง Heads-Up Notification และการ์ด Pop-up คำถามกระตุ้นสติ 3 ข้อ เพื่อให้หยุดคิดก่อนโอนหรือบอกรหัส พร้อมปุ่มเปิดแอปและโทร `1441`
- **`ScamPauseEngine`** — กฎออฟไลน์ซิงก์กับ `shared/scam-rules.json` ครอบคลุมมุกหลอกงัดตู้เซฟ, Romance AI ติดด่าน ตม., OpenChat บัตรร้านค้า, งานเสริมโอนก่อน และคริปโต

### สิทธิ์ที่ใช้ (เลือกเปิดเองได้ทั้งหมด)

| สิทธิ์ | วัตถุประสงค์ | จำเป็นหรือไม่ |
|---|---|---|
| `POST_NOTIFICATIONS` | แสดง Heads-Up Notification คำถามตั้งสติ | จำเป็นสำหรับแจ้งเตือน |
| Notification Access (`BIND_NOTIFICATION_LISTENER_SERVICE`) | อ่านข้อความแจ้งเตือนจากแอปโซเชียลบนเครื่อง | จำเป็นเฉพาะโหมดตรวจแชทโซเชียล |
| Display Over Other Apps (`SYSTEM_ALERT_WINDOW`) | เด้งการ์ด Pop-up คำถามทับหน้าจอแชท/โทร | ทางเลือก (ถ้าปิดจะใช้ Notification แทน) |
| `READ_PHONE_STATE` / `ROLE_CALL_SCREENING` | รู้เมื่อมีสายเข้าเบอร์แปลก | จำเป็นเฉพาะโหมดเตือนสายแปลก |
| `READ_CONTACTS` | แยกคนรู้จักในเครื่องออกจากคนแปลกหน้า | ทางเลือก |

## ความเป็นส่วนตัว

- สแกนข้อความ / แจ้งเตือนโซเชียล / ตรวจเบอร์แปลก / checklist / EXIF ทำงานบนเครื่อง 100%
- ไม่ถามและไม่เก็บเลขบัตรประชาชน / เลขบัญชี / OTP
- ไม่ส่งเนื้อหาแชทหรือประวัติการโทรออกนอกเครื่อง และไม่บันทึกข้อความแชทลงดิสก์ (เก็บเฉพาะข้อมูลสรุปไม่ระบุตัวตนในหน่วยความจำชั่วคราว ล้างได้ทันที)
- ผู้ช่วย AI ส่งเฉพาะข้อความที่ผู้ใช้พิมพ์ เมื่อตั้งค่า worker URL เท่านั้น

## วิธีรันและสร้าง APK

ต้องมี [Flutter SDK](https://docs.flutter.dev/get-started/install) และ Android SDK (สำหรับ build APK)

```bash
cd mobile
flutter pub get
flutter analyze
flutter test --concurrency=1
flutter run
```

สร้างไฟล์ติดตั้ง Android (`.apk`):

```bash
cd mobile
flutter build apk --debug
```

หรือกดรัน workflow **Build Android APK** (`.github/workflows/build-android.yml`) บน GitHub Actions เพื่อดาวน์โหลด debug APK ได้ทันที

Deep links ในแอป (go_router): `/quiz`, `/scan`, `/guardian`, `/help` (+ โมดูลอื่น)  
สคีมตัวอย่าง: `checkbeforetransfer://guardian`

## ซิงก์กฎกับเว็บแอป (สำคัญ)

แหล่งความจริงของน้ำหนัก/LEXICON คือ **`webapp-source/check-kon-oon.html`**

สำเนาที่แชร์:

1. `../shared/scam-rules.json` — JSON ร่วมสำหรับอ้างอิง/ซิงก์
2. `assets/scam-rules.json` — สำเนาในแอป
3. `lib/core/lexicon.dart` + `lib/core/checklists.dart` + `lib/core/scoring.dart` — ฝังใน Dart
4. `android/app/src/main/kotlin/com/cyberdefense/check_before_transfer/ScamPauseEngine.kt` — ฝังใน Android native

**เช็คลิสต์เมื่อแก้กฎบนเว็บ:**

1. อัปเดต LEXICON / quiz weights ใน `check-kon-oon.html` (แล้ว sync `docs/webapp/`)
2. คัดลอกเข้า `shared/scam-rules.json` และ `mobile/assets/scam-rules.json`
3. อัปเดต Dart ใน `lib/core/` และ Kotlin ใน `ScamPauseEngine.kt` ให้ตรงกัน
4. รัน `flutter test --concurrency=1` ใน `mobile/`
