# Google Play Store Launch & Closed Testing Playbook — เช็คก่อนโอน

**Package name:** `com.cyberdefense.checkbeforetransfer`  
**EAS Project ID:** `7ffec819-2031-4f7b-8f11-7d8b41713905` (`slug: chiraleo2000`)  
**Play Console Account:** `PartialGamer` (`https://play.google.com/console/u/0/developers/7100498832897225957/home`)  
**Privacy Policy URL:** `https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/privacy/`

---

## 1. Ready-to-Copy Store Listing Metadata

### ภาษาไทย (th-TH — Default)
- **App name (≤30 chars):**  
  `เช็คก่อนโอน — กันภัยสแกม`
- **Short description (≤80 chars):**  
  `เครื่องมือออฟไลน์ช่วยประเมินความเสี่ยง กรองลิงก์ฟิชชิ่ง และเช็กมุกมิจฉาชีพไทย`
- **Full description:**
  ```text
  เช็คก่อนโอน (Check Before Transfer) คือแอปพลิเคชันเพื่อการศึกษาและป้องกันภัยไซเบอร์สำหรับนักศึกษาและประชาชนทั่วไป ทำงานบนเครื่อง 100% (Offline-First) เพื่อช่วย "หยุด ถาม ตรวจ" ก่อนโอนเงินหรือกดลิงก์ต้องสงสัย

  ฟีเจอร์หลัก:
  • กรองลิงก์ฟิชชิ่งและ SMS หลอกลวงอัตโนมัติ (กฎ 3 ปัจจัย: เบอร์ผู้ส่ง + โครงสร้างลิงก์ + คำหลอกลวง พร้อมซ่อนลิงก์อันตรายแบบ defanged ไม่ให้เผลอกด)
  • สแกนข้อความ/แชทเสี่ยงด้วยคลังคำมิจฉาชีพ 12 หมวดหมู่อัปเดตตามข่าวไทย (เช่น ปลอมเป็นนิติกรศาล, หลอกค่าไถ่รถหาย, ทหารแพทย์อเมริกัน/UN, ตีสนิทยืมมือถือ, กักขังทิพย์)
  • โหมดผู้พิทักษ์แจ้งเตือน (Guardian): จำลองป๊อปอัป "หยุด 10 วินาที!" เพื่อฝึกตั้งคำถามดึงสติ
  • เกราะกันกักขังทิพย์: บันทึก "รหัสลับครอบครัว (Family Safe-Word)" ไว้บนเครื่องเท่านั้น (ไม่ส่งออกอินเทอร์เน็ต) พร้อมปุ่มคัดลอกส่งให้ครอบครัว
  • แบบประเมินความเสี่ยง, ตรวจวิดีโอคอล, ตรวจ EXIF ภาพเอกสารบนเครื่อง, ถอดเสียงสนทนา, Romance Scam, หลอกลงทุน
  • ปุ่มโทรออกสายด่วนช่วยเหลือฉุกเฉิน: AOC 1441, เหตุด่วน 191, ตำรวจไซเบอร์ 1599 และสายด่วนสุขภาพจิต 1323

  ความเป็นส่วนตัว:
  • ประมวลผลบนอุปกรณ์ทั้งหมด ไม่ถามและไม่เก็บเลขบัตรประชาชน เลขบัญชี รหัสผ่าน หรือ OTP
  • ฟีเจอร์ผู้ช่วย AI แบบออนไลน์ (Pathumma Worker) เป็นทางเลือกเท่านั้น หากไม่ได้ตั้งค่าจะใช้กฎออฟไลน์บนเครื่อง

  คำชี้แจงสำคัญ:
  แอปนี้เป็นโครงการ Open-Source อิสระเพื่อการศึกษาและป้องกันภัยสาธารณะ ไม่ได้เป็นแอปทางการของหน่วยงานภาครัฐ ตำรวจ ศาล หรือธนาคารใด ๆ และไม่แสวงหากำไร
  ```

### English (en-US)
- **App name (≤30 chars):**  
  `Check Before Transfer TH`
- **Short description (≤80 chars):**  
  `Offline Thai scam triage, phishing link filter, and Family Safe-Word shield.`
- **Full description:**
  ```text
  Check Before Transfer (เช็คก่อนโอน) is a free, open-source, offline-first cyber-safety education app designed to help Thai students and families pause and verify before transferring money or clicking suspicious links.

  Key Features:
  • Automatic Phishing Link & 3-Factor SMS Filter (sender rules + URL risk heuristics + 12-category Thai scam lexicon; always displays risky URLs defanged and non-clickable)
  • Up-to-date scam pattern checks based on public Thai news alerts (court legal officer impersonation, lost-item ransom scams, romance/military doctor scams, phone-borrowing bank theft, virtual kidnapping)
  • Interactive Guardian Pause Simulator ("Pause 10 seconds!") with realistic scenarios
  • Family Safe-Word Shield stored 100% locally on-device with one-tap copy to share with parents
  • Risk checklists, video-call red flags, local JPEG EXIF inspector, offline AI triage guide, and quick-dial emergency buttons (1441, 191, 1599, 1323)

  Disclaimer:
  This is an independent open-source educational project. It is NOT affiliated with, endorsed by, or an official app of any government agency, law enforcement body, court, or bank.
  ```

---

## 2. Play Console Declarations (Copy/Paste Answers)

| Section | Recommended Value |
|---|---|
| **App or game** | App |
| **Free or paid** | Free |
| **Category** | Education (or Tools) |
| **Privacy Policy URL** | `https://chiraleo2000.github.io/Cyber-Defense-Knowledge-to-Student/privacy/` |
| **Ads** | No, my app does not contain ads |
| **App access** | All functionality is available without special access (no login required) |
| **Content rating (IARC)** | Complete questionnaire honestly (no violence/gambling/user-generated public chat; mentions scam safety/education) |
| **Target audience** | 13+ / 18+ (Students & general public — **do not** select under-13 unless completing Families Policy review) |
| **Government apps** | **No** (clearly state in description: independent open-source educational app) |
| **Data safety** | **Does your app collect or share any of the required user data types?** → **No** (default offline mode; all scanning, EXIF checks, and Family Safe-Word stay strictly on-device; optional user-entered Pathumma Worker URL is user-configured) |
| **Sensitive permissions** | v1.0 requests only `POST_NOTIFICATIONS` and `VIBRATE` (overlay/call/contacts permissions were removed from `withAndroidGuard.js` to pass review cleanly) |

### Reviewer Notes (App Access / Notes for Google Reviewer)
```text
No login or account is required. All core features work 100% offline on-device.
This is an independent open-source educational cyber-defense app (NOT affiliated with any government agency).
To test quickly:
1) Open "สแกน" (Scan) or tap the SMS icon in the header → tap any sample button to see automatic phishing link & 3-factor scoring.
2) Open "ผู้พิทักษ์" (Guardian) → tap any simulation button to preview the 10-second pause modal.
3) Open "SOS" → set a local Family Safe-Word (stored only in AsyncStorage) or view emergency hotline links (1441, 191, 1599, 1323).
The Pathumma AI Worker URL field in the "ผู้ช่วย AI" tab is optional; without it, the app uses built-in offline keyword rules.
```

---

## 3. Build & Upload Commands (Expo EAS)

Run inside `mobile-expo/` after completing Play Console app creation:

```powershell
# 1) Log in to Expo in your browser (owner does this interactively)
npx --yes eas-cli@latest login --browser

# 2) Confirm project account
npx --yes eas-cli@latest whoami

# 3) Build Android Production App Bundle (.aab) on EAS Cloud
npx --yes eas-cli@latest build -p android --profile production
```

1. **First upload MUST be manual in Play Console:**
   - Download the `.aab` from the finished EAS build link.
   - Open Play Console → **เช็คก่อนโอน** → **Testing → Internal testing** → **Create new release** → upload the `.aab` → **Save → Next → Start rollout to Internal testing**.
2. **Subsequent uploads can be automated with EAS Submit** (after configuring a Google Play service account via `npx --yes eas-cli@latest credentials -p android`):
   ```powershell
   npx --yes eas-cli@latest submit -p android --profile beta --id <VERIFIED_BUILD_ID>
   ```

---

## 4. How to Pass Google Play's **12 Testers × 14 Continuous Days** Requirement

Personal Google Play Console accounts created after Nov 2023 must run a **Closed Testing** track with **at least 12 testers opted in continuously for 14 days** before Google unlocks **Production**.

1. **Step A — Start on Internal Testing (Day 0):**
   - Upload your first `.aab` to **Internal testing** and install it on your own Android phone to confirm zero crashes.
2. **Step B — Set up Closed Testing (Alpha) with a Google Group (easiest way to manage testers):**
   - Create a free **Google Group** (e.g., `check-before-transfer-testers@googlegroups.com`) set to *"Anyone on the web can join"* or invite emails manually.
   - In Play Console → **Testing → Closed testing → Manage track → Testers**: select **Google Groups**, paste the group email, and save.
   - Promote your working `.aab` from Internal testing → **Closed testing (Alpha)** and submit for Google's short initial review (1–3 days).
3. **Step C — Recruit 15–20 real testers (buffer above 12!):**
   - Always recruit **15–20 people** (friends, classmates, family, university club, or developer testing communities) because if 1 person opts out and you drop to 11, your 14-day clock can stall.
   - Send them **both links**:
     1. Join the Google Group first.
     2. Open the Play Console **Closed testing opt-in link** → tap **"Become a tester"** → install from Google Play.
   - Ask testers to **keep the app installed for all 14+ days** and open/use it every couple of days (try Scan, SMS, Guardian, Family Safe-Word).
4. **Step D — Ship 1–2 real feedback updates during the 14 days:**
   - Google reviews whether you actually *tested and iterated*. Collect a few short feedback notes (e.g., via Google Form) and push at least 1 minor update (`versionCode` auto-increments via EAS) during the 14-day window.
5. **Step E — Apply for Production (After Day 14):**
   - Go to **Dashboard → Apply for production**.
   - Answer Google's 3 short questions honestly with concrete facts (how you recruited testers, what feedback they gave, and what bugs/UI tweaks you shipped).
   - Once approved, promote the verified `.aab` to **Production**!
