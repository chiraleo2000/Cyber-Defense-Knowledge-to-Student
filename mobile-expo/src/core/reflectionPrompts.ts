import { inspectAllAttachments } from './attachmentInspector';
import { LEXICON } from './lexicon';
import { isPoliceBlacklistedPhone } from './policeBlacklist';
import { tierFor } from './scoring';

export type GuardianScenario =
  | 'authoritySafe'
  | 'courtOfficer'
  | 'virtualKidnapping'
  | 'recoveryScam'
  | 'phoneBorrowScam'
  | 'romanceAi'
  | 'merchantOrJob'
  | 'cryptoInvest'
  | 'smsPhishing'
  | 'cyberattackRemote'
  | 'policeBlacklistedCall'
  | 'unknownCall'
  | 'strangerSocial';

export interface PausePromptResult {
  shouldAlert: boolean;
  score: number;
  tierLabel: string;
  scenario: GuardianScenario;
  headline: string;
  matchedCategories: string[];
  matchedWords: string[];
  questions: readonly string[];
  actionTip: string;
}

export interface DemoGuardianScenario {
  id: string;
  title: string;
  subtitle: string;
  channel: 'social' | 'call';
  appPackage: string;
  sampleText: string;
}

export const DEMO_GUARDIAN_SCENARIOS: readonly DemoGuardianScenario[] = [
  {
    id: 'virtual_kidnapping_udon',
    title: 'กักขังทิพย์! นศ.ปี 3 เปิดโรงแรม + ขู่ยายไถ่ตัว 1 แสน',
    subtitle: 'จากข่าวช่อง 7HD 20 ธ.ค. 2569 (จ.อุดรธานี — ช่วยปลอดภัยแล้ว)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'จับตัวประกันหลานสาวไว้แล้วเพราะติดหนี้พนัน สั่งเปิดห้องพักและจ่ายค่าห้องให้ตัดขาดการติดต่อ ' +
      'ถ้าไม่โอนไถ่ตัว 1 แสนบาทจะตัดนิ้วส่งขายต่างประเทศ',
  },
  {
    id: 'recovery_lost_item_scam',
    title: 'ช้ำซ้ำซ้อน! โพสต์ตามรถหาย โดนสวมรอยตำรวจหลอกโอนค่าไถ่',
    subtitle: 'จากข่าวเวิร์คพอยท์ 18 ธ.ค. 2569 (จ.ชัยภูมิ สูญเกือบ 17,000 บาท)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'สวัสดีครับ ตำรวจแจ้งว่าเจอรถจักรยานยนต์ที่โพสต์ตามหาแล้ว อยู่ที่ร้านมือสอง ' +
      'ให้รีบโอนค่าไถ่รถและโอนค่ามัดจำรับของ 17,000 บาทก่อนถึงจะรับรถคืนได้',
  },
  {
    id: 'phone_borrow_bank_scam',
    title: 'ตีสนิทขอยืมโทรศัพท์ แอบเข้าแอปธนาคารโอนเงิน',
    subtitle: 'จากข่าวเวิร์คพอยท์ 18 ธ.ค. 2569 (จ.ระยอง บัญชีถูกอายัด)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'เพิ่งรู้จักกันเมื่อกี้ เขาตีสนิทแล้วขอยืมโทรศัพท์ไปใช้งานแป๊บเดียว ' +
      'ก่อนแอบเข้าแอปธนาคารโอนเงินออกไปจนบัญชีถูกอายัด',
  },
  {
    id: 'court_officer_impersonation',
    title: 'มุกใหม่! อ้างเป็นนิติกรศาล ขู่ส่งคนไปตามถึงบ้าน',
    subtitle: 'จากข่าวเตือนภัย 17 ธ.ค. 2569 (ปลอมเป็นนิติกรศาลหลอกให้ตกใจ)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'สวัสดีครับ โทรจากนิติกรศาลแขวง แจ้งว่าคุณไม่มาตามนัดศาล มีคดีค้างอยู่ ' +
      'ถ้าไม่รีบคุยเพื่อเคลียร์คดีและตรวจสอบสำนวนตอนนี้ จะส่งสายตรวจไปตามตัวถึงบ้าน ห้ามบอกใครนะครับ',
  },
  {
    id: 'authority_safe',
    title: 'ขู่คดีบัญชีม้า + สอนงัดตู้เซฟ (2.8 ล้าน)',
    subtitle: 'จากเคสนักศึกษา 19 ปี วิดีโอคอล 4 วัน (ปลาย พ.ย. 2569)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'ตำรวจ สภ.พิจิตร แจ้งคุณเอี่ยวคดีฟอกเงิน บัญชีม้า ห้ามวางสาย ห้ามบอกพ่อแม่ ' +
      'เปิดวิดีโอคอลค้างไว้ ให้เปิดตู้เซฟที่บ้านนำเงินและทองไปเช่าอพาร์ตเมนต์รายวันเพื่อตรวจสอบ',
  },
  {
    id: 'romance_ai',
    title: 'แฟนทิพย์ AI ติดด่าน ตม. สนามบินเชียงใหม่',
    subtitle: 'จากเคสหญิง 63 ปี รอเก้อสนามบิน (ปลาย พ.ย. 2569)',
    channel: 'social',
    appPackage: 'com.whatsapp',
    sampleText:
      'ที่รัก พี่บินมาหาและจะมาใช้ชีวิตด้วยกันแล้ว แต่ตอนนี้ติด ตม. ที่ด่านตรวจคนเข้าเมือง ' +
      'ช่วยโอนค่าดำเนินการสนามบิน 7,000 บาทก่อนนะ อย่าเพิ่งบอกใคร',
  },
  {
    id: 'job_openchat',
    title: 'กลโกง OpenChat "บัตรร้านค้า" / งานเสริมโอนก่อน',
    subtitle: 'จากประกาศเตือนศูนย์ AOC 1441 (พ.ย. 2569)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'เชิญเข้ากลุ่ม OpenChat เพื่อทำบัตรร้านค้าและสร้างเครดิตรับเงินลูกค้า ' +
      'กรุณาโอนเงินสำรองเพื่อปลดล็อกระบบก่อนถอนเงิน',
  },
  {
    id: 'sms_phishing',
    title: 'SMS +697 ค้างค่าไฟ/M-Flow แนบลิงก์ปลอม (Smishing)',
    subtitle: 'จำลองกฎ 3 ปัจจัย (เบอร์ +697 + ลิงก์ bit.ly + คำเร่งรัด)',
    channel: 'social',
    appPackage: 'com.google.android.apps.messaging',
    sampleText:
      '+6970981234 แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วน https://bit.ly/pay-elec-th',
  },
  {
    id: 'cyberattack_remote',
    title: 'หลอกรีโมท AnyDesk / เปิด Accessibility / ขอ PIN',
    subtitle: 'จำลองการโจมตีไซเบอร์ควบคุมเครื่องดูดเงิน',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
      'เจ้าหน้าที่ธนาคารแจ้งบัญชีถูกล็อก ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และแจ้ง PIN 6 หลัก',
  },
  {
    id: 'police_blacklist_call',
    title: 'สายเข้าจากเบอร์ Blacklist ตำรวจ / +697 (VoIP)',
    subtitle: 'แจ้งเตือนเฉพาะเบอร์ใน Blacklist ตำรวจและรหัส +697/+698/+699 (ลดการรบกวน)',
    channel: 'call',
    appPackage: '',
    sampleText: '+6970981234',
  },
];

export const MONITORED_SOCIAL_APPS: Record<string, string> = {
  'jp.naver.line.android': 'LINE',
  'com.facebook.orca': 'Messenger',
  'com.facebook.katana': 'Facebook',
  'com.whatsapp': 'WhatsApp',
  'org.telegram.messenger': 'Telegram',
  'com.instagram.android': 'Instagram',
  'com.zhiliaoapp.musically': 'TikTok',
  'com.google.android.apps.messaging': 'SMS (Messages)',
};

const PROTO_OR_WWW_REGEX = /https?:\/\/\S+|www\.\S+/i;
const BARE_DOMAIN_PATH_REGEX = /\b[a-z0-9-]+\.([a-z]{2,10})\/\S*/gi;
const SOCIAL_URL_TLDS = new Set([
  'xyz',
  'top',
  'vip',
  'cc',
  'icu',
  'site',
  'online',
  'click',
  'shop',
  'info',
  'ly',
  'gd',
  'to',
  'me',
]);
const SOCIAL_SHORTENER_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'is.gd',
  'rebrand.ly',
  'lin.ee',
  'line.me/ti',
];
const SOCIAL_RISKY_TLDS = new Set([
  'xyz',
  'top',
  'vip',
  'cc',
  'icu',
  'click',
  'loan',
  'work',
]);
const APK_REGEX = /\.apk\b/i;
const IP_URL_REGEX = /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}/i;
const DOT_TLD_REGEX = /\.([a-z]{2,10})(?:\/|\b)/gi;

function hasSocialUrl(text: string): boolean {
  if (PROTO_OR_WWW_REGEX.test(text)) return true;
  BARE_DOMAIN_PATH_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = BARE_DOMAIN_PATH_REGEX.exec(text);
  while (match !== null) {
    if (SOCIAL_URL_TLDS.has(match[1].toLowerCase())) return true;
    match = BARE_DOMAIN_PATH_REGEX.exec(text);
  }
  return false;
}

function hasRiskySocialLink(text: string): boolean {
  if (APK_REGEX.test(text) || IP_URL_REGEX.test(text)) return true;
  DOT_TLD_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = DOT_TLD_REGEX.exec(text);
  while (match !== null) {
    if (SOCIAL_RISKY_TLDS.has(match[1].toLowerCase())) return true;
    match = DOT_TLD_REGEX.exec(text);
  }
  return false;
}

const COURT_IMPERSONATION_WORDS = new Set([
  'นิติกรศาล',
  'นิติกร',
  'ศาลแขวง',
  'ศาลจังหวัด',
  'เจ้าหน้าที่ศาล',
  'หมายนัดศาล',
  'ไม่มาตามนัดศาล',
  'ส่งสายตรวจ',
  'เคลียร์คดี',
  'ตรวจสอบสำนวน',
]);

const RECOVERY_SCAM_WORDS = new Set([
  'ค่าไถ่รถ',
  'ไถ่รถคืน',
  'ค่าไถ่ของ',
  'ค่าตามของคืน',
  'โอนค่ามัดจำรับของ',
]);

const PHONE_BORROW_WORDS = new Set([
  'ขอยืมโทรศัพท์',
  'ยืมโทรศัพท์',
  'ขอยืมมือถือ',
  'แอบเข้าแอปธนาคาร',
  'ปลดล็อกแอปธนาคาร',
]);

const VIRTUAL_KIDNAPPING_WORDS = new Set([
  'ตัดนิ้ว',
  'ขายต่างประเทศ',
  'จับตัวประกัน',
  'ไถ่ตัว',
  'ติดหนี้พนัน',
  'ไม่รับรองความปลอดภัย',
  'เปิดห้องพัก',
  'จ่ายค่าห้อง',
  'ตัดขาดการติดต่อ',
  'ห้ามติดต่อใคร',
]);

const SCENARIO_BY_CATEGORY: ReadonlyArray<[string, GuardianScenario]> = [
  ['cyberattack', 'cyberattackRemote'],
  ['smishing', 'smsPhishing'],
  ['romance', 'romanceAi'],
  ['merchant', 'merchantOrJob'],
  ['job', 'merchantOrJob'],
  ['crypto', 'cryptoInvest'],
];

function pickScenario(
  categories: readonly string[],
  matchedWords: readonly string[]
): GuardianScenario {
  if (matchedWords.some((w) => PHONE_BORROW_WORDS.has(w))) {
    return 'phoneBorrowScam';
  }
  if (matchedWords.some((w) => RECOVERY_SCAM_WORDS.has(w))) {
    return 'recoveryScam';
  }
  if (matchedWords.some((w) => VIRTUAL_KIDNAPPING_WORDS.has(w))) {
    return 'virtualKidnapping';
  }
  const catMatch = SCENARIO_BY_CATEGORY.find(([cat]) =>
    categories.includes(cat)
  );
  if (catMatch) return catMatch[1];
  if (matchedWords.some((w) => COURT_IMPERSONATION_WORDS.has(w))) {
    return 'courtOfficer';
  }
  return 'authoritySafe';
}

function questionsFor(
  scenario: GuardianScenario
): [readonly string[], string] {
  switch (scenario) {
    case 'cyberattackRemote':
      return [
        [
          'มีคนสั่งให้โหลดแอป AnyDesk / TeamViewer หรือเปิดสิทธิ์ Accessibility (การช่วยเหลือพิเศษ) ใช่ไหม?',
          'มีคนขอให้แชร์หน้าจอ บอก PIN 6 หลัก เลขหลังบัตร CVV หรือรหัส OTP ใช่ไหม?',
          'ธนาคารจริงไม่มีทางสั่งให้โหลดแอปรีโมท! ปิดเน็ต/วางสายแล้วโทรเบอร์หลังบัตรหรือ 1441 ทันที',
        ],
        'ภัยโจมตีไซเบอร์ควบคุมเครื่อง! ห้ามติดตั้งแอปรีโมทหรือไฟล์ .apk เด็ดขาด โทร 1441 ทันที',
      ];
    case 'smsPhishing':
      return [
        [
          'ห้ามกดลิงก์! ธนาคาร หน่วยงานรัฐ การไฟฟ้า และขนส่งจริงไม่มีนโยบายส่ง SMS แนบลิงก์ให้กด',
          'ข้อความนี้เร่งให้ยืนยันตัวตน จ่ายบิลค้าง รับเงินคืน หรือโหลดไฟล์ .apk ใช่ไหม?',
          'ลองเปิดแอปทางการของธนาคาร/หน่วยงานนั้นเอง แทนการกดลิงก์ใน SMS นี้ได้ไหม?',
        ],
        'ห้ามคลิกลิงก์ใน SMS เด็ดขาด! แจ้งบล็อกผ่านค่ายมือถือ (*1185#), แอป DE-fence หรือโทร AOC 1441',
      ];
    case 'romanceAi':
      return [
        [
          'คุณเคยเจอตัวจริงหรือวิดีโอคอลแบบเป็นธรรมชาติกับคนนี้หรือยัง? (รูปโปรไฟล์อาจสร้างจาก AI หรืออ้างเป็นทหารแพทย์อเมริกัน/ต่างชาติ)',
          'ทำไมคนที่บอกว่ารักคุณ จึงขอให้โอนเงินค่าด่าน ตม. ค่าภาษีพัสดุ หรือค่าเดินทาง?',
          'แม้เคยมีธนาคารหรือตำรวจช่วยเบรกไว้แล้ว ห้ามแอบกลับไปโอนซ้ำในวันถัดไปเด็ดขาด ลองให้คนใกล้ตัวช่วยดูแชทนี้ก่อนไหม?',
        ],
        'รักออนไลน์ที่ไม่เคยเจอตัวจริง (เช่น อ้างทหารแพทย์ต่างชาติ) ห้ามโอนเงินเด็ดขาด และห้ามแอบโอนซ้ำวันถัดไป โทร AOC 1441',
      ];
    case 'merchantOrJob':
      return [
        [
          'งานสุจริตหรือการขายของจริง ทำไมต้องโอนเงินสำรอง เปิดบัตรร้านค้า หรือปลดล็อกระบบก่อน?',
          'ถ้าต้องจ่ายเงินก่อนถึงจะได้เงินคืนหรือถอนได้ — นี่คือกลโกงที่ ACSC เตือน 100% ใช่ไหม?',
          'ลองหยุดพัก 10 นาทีแล้วถามคนไว้ใจก่อนโอนเพิ่มได้ไหม?',
        ],
        'งานสบาย รายได้สูง หรือขายของแล้วต้องโอนก่อน = สแกม 100% หยุดโอนทันที',
      ];
    case 'cryptoInvest':
      return [
        [
          'มีการันตีกำไรสูงคงที่หรือเร่งให้โอนเพิ่มก่อนถอนได้ใช่ไหม?',
          'คุณตรวจสอบชื่อแพลตฟอร์มนี้ในแอป SEC Check First ของ ก.ล.ต. แล้วหรือยัง?',
          'ถ้าต้องกู้ยืมหรือใช้เงินเก็บทั้งหมด — ลองหยุดคิดและปรึกษาครอบครัวก่อนไหม?',
        ],
        'การันตีกำไรคริปโตคือสัญญาณแดง หยุดโอนเพิ่มและตรวจใบอนุญาต ก.ล.ต.',
      ];
    case 'policeBlacklistedCall':
      return [
        [
          'เบอร์นี้ตรงกับรายการ Blacklist ของตำรวจ / AOC 1441 หรือรหัสสายต่างประเทศเสี่ยงสูง (+697/+698/+699)',
          'เขากำลังอ้างเป็นตำรวจ ค่ายมือถือ หรือธนาคาร และเร่งให้รีบตัดสินใจใช่ไหม?',
          'กฎเหล็ก: วางสายทันที แล้วโทรเช็กเบอร์ทางการที่หาเอง หรือโทร 1441',
        ],
        'เตือนภัยสายใน Blacklist ตำรวจ / +697! วางสายทันทีและโทร AOC 1441 (บล็อกสาย +697 กด *138*1#)',
      ];
    case 'unknownCall':
      return [
        [
          'เบอร์นี้ไม่อยู่ในรายชื่อ — ถ้าเขาอ้างเป็นตำรวจ ค่ายมือถือ หรือธนาคาร ให้สงสัยไว้ก่อน',
          'เขากำลังขู่คดี ห้ามวางสาย ห้ามบอกใคร หรือชวนย้ายไปคุย LINE / Telegram ใช่ไหม?',
          'กฎเหล็ก: วางสายก่อน แล้วโทรกลับเบอร์ทางการที่หาเอง หรือโทร 1441',
        ],
        'อย่ารีบเชื่อสายแปลกหน้า ตั้งสติแล้วเช็กผ่านเบอร์ทางการหรือ AOC 1441',
      ];
    case 'strangerSocial':
      return [
        [
          'นี่คือข้อความจากคนแปลกหน้า — อย่ารีบเชื่อรูปโปรไฟล์หรือเรื่องด่วนที่เขาเล่า',
          'เขากำลังขอเงิน ขอ OTP ชวนทำงานโอนก่อน หรือชวนย้ายไปแอปอื่นใช่ไหม?',
          'หยุดหายใจ 5 วินาที แล้วถามคนใกล้ตัวก่อนตอบตกลงหรือโอนเงิน',
        ],
        'คนแปลกหน้าทักแชท: ไม่เชื่อ ไม่รีบ ไม่โอน ไม่บอกรหัส',
      ];
    case 'virtualKidnapping':
      return [
        [
          'คนโทรมาอ้างว่าจับตัวลูกหลานไว้หรือสั่งให้เปิดห้องพักโรงแรมแยกตัวออกจากครอบครัวใช่ไหม?',
          'เช็กด้วย "รหัสลับครอบครัว" หรือโทรหาเพื่อนสนิท/หอพัก/อาจารย์ผ่านเบอร์เดิมที่บันทึกไว้แล้วหรือยัง?',
          'อย่าโอนเงินให้เบอร์ที่โทรกลับไม่ได้! รีบโทร 191 ช่วยตรวจโรงแรมใกล้มหาวิทยาลัย และโทร 1441 ทันที',
        ],
        'ระวังมุกกักขังทิพย์! ห้ามโอนเงินค่าไถ่ โทร 191 ช่วยตามหาลูกหลานและ 1441 (หากเครียด/ตกใจโทรสายด่วนสุขภาพจิต 1323 ได้ 24 ชม.)',
      ];
    case 'recoveryScam':
      return [
        [
          'คุณเพิ่งโพสต์ตามหารถหาย/ของหาย หรือตามหาเงินที่ถูกโกงทางโซเชียลใช่ไหม?',
          'มีคนอ้างเป็นตำรวจหรือผู้ช่วยตามของ โทรเร่งให้โอนค่าไถ่หรือค่ามัดจำก่อนเห็นของจริงใช่ไหม?',
          'หยุดโอนก่อน! ไปติดต่อโรงพักใกล้บ้านด้วยตัวเองหรือโทร AOC 1441 เพื่อเช็กให้ชัวร์ก่อนดีไหม?',
        ],
        'ระวังโดนหลอกซ้ำซ้อน! ห้ามโอนค่าไถ่รถ/ค่ามัดจำให้คนที่โทรมาหลังโพสต์ของหาย ติดต่อสถานีตำรวจใกล้บ้านหรือโทร 1441 ทันที',
      ];
    case 'phoneBorrowScam':
      return [
        [
          'มีคนเพิ่งรู้จักหรือตีสนิทขอยืมโทรศัพท์ของคุณไปกดเองใช่ไหม?',
          'อย่าปล่อยมือถือที่ปลดล็อกแล้วให้คนอื่นถือลับสายตา เพราะอาจถูกแอบเข้าแอปธนาคารโอนเงินออกได้',
          'รีบตรวจสอบแอปธนาคาร เปลี่ยน PIN ทันที และหากพบเงินออกผิดปกติให้โทรอายัดกับธนาคารและ AOC 1441 ทันที',
        ],
        'ห้ามให้คนแปลกหน้ายืมมือถือที่ปลดล็อกแล้วเด็ดขาด! แยก PIN หน้าจอกับแอปธนาคาร หากสงสัยเงินออกรีบโทรธนาคารและ 1441',
      ];
    case 'courtOfficer':
      return [
        [
          'มีคนโทรหรือทักมาอ้างว่าเป็นนิติกรศาล เจ้าหน้าที่ศาล หรือขู่ว่าจะให้คนมาตามถึงบ้านใช่ไหม?',
          'เขาเร่งให้รีบคุยต่อทางแชทส่วนตัว ขอให้โอนเงินเคลียร์เรื่อง หรือสั่งห้ามบอกคนใกล้ตัวใช่ไหม?',
          'ถ้าวางสายตอนนี้แล้วถามคนใกล้ตัว หรือโทรเช็กกับสายด่วน 1441 ก่อน จะปลอดภัยกว่าไหม?',
        ],
        'อย่าเพิ่งตกใจ! หน่วยงานรัฐหรือศาลจะไม่โทรหรือทักแชทส่วนตัวมาเร่งให้โอนเงิน วางสายแล้วโทร 1441 หรือปรึกษาคนใกล้ตัวทันที',
      ];
    case 'authoritySafe':
      return [
        [
          'เขาห้ามคุณวางสาย ห้ามบอกพ่อแม่/เพื่อน หรือสั่งเปิดวิดีโอคอลค้างไว้ใช่ไหม?',
          'หน่วยงานรัฐจริงไม่เคยสั่งให้โอนเงินตรวจสอบ หรือแตะต้องตู้เซฟ/ทองคำที่บ้าน — ทำไมเขาถึงเร่งให้ทำทันที?',
          'ถ้าวางสายตอนนี้แล้วโทรเช็กเบอร์กลางของหน่วยงานเอง หรือโทร 1441 จะปลอดภัยกว่าไหม?',
        ],
        'วางสายทันที! ห้ามโอน ห้ามเปิดตู้เซฟ ห้ามบอกรหัส OTP แล้วโทร AOC 1441 หรือ 191',
      ];
  }
}

function scanLexiconCaseInsensitive(lower: string): {
  score: number;
  cats: string[];
  words: string[];
} {
  let score = 0;
  const cats: string[] = [];
  const words: string[] = [];

  for (const cat of LEXICON) {
    const matched = cat.words.filter((w) => lower.includes(w.toLowerCase()));
    if (matched.length === 0) continue;
    score += cat.weight;
    cats.push(cat.key);
    for (const w of matched) {
      if (!words.includes(w)) words.push(w);
    }
  }
  return { score, cats, words };
}

function addUniqueWord(words: string[], label: string): void {
  if (!words.includes(label)) words.push(label);
}

function scoreSocialLinks(
  trimmed: string,
  sourceLabel: string,
  cats: string[],
  words: string[]
): number {
  if (!hasSocialUrl(trimmed)) return 0;

  let linkScore = 20;
  const lower = trimmed.toLowerCase();
  if (SOCIAL_SHORTENER_DOMAINS.some((d) => lower.includes(d))) {
    linkScore += 20;
    addUniqueWord(words, 'ลิงก์ย่อซ่อนปลายทาง');
  }
  if (hasRiskySocialLink(trimmed)) {
    linkScore += 30;
    addUniqueWord(words, 'ลิงก์โดเมนเสี่ยง/ไฟล์ .apk');
  }
  if (sourceLabel.toLowerCase().includes('sms') || cats.includes('smishing')) {
    linkScore += 20;
    addUniqueWord(words, 'SMS แนบลิงก์');
  }
  if (!cats.includes('smishing')) cats.push('smishing');
  return linkScore;
}

const EMPTY_PAUSE_RESULT: PausePromptResult = {
  shouldAlert: false,
  score: 0,
  tierLabel: 'ปลอดภัย',
  scenario: 'strangerSocial',
  headline: '',
  matchedCategories: [],
  matchedWords: [],
  questions: [],
  actionTip: '',
};

export function evaluateSocialPausePrompt(params: {
  sourceLabel: string;
  text: string;
  sender?: string;
  attachments?: readonly string[];
  policeBlacklist?: readonly string[];
  isKnownContact?: boolean;
  strangerNudgeEnabled?: boolean;
}): PausePromptResult {
  const {
    sourceLabel,
    text,
    sender,
    attachments,
    policeBlacklist,
    isKnownContact = false,
    strangerNudgeEnabled = false,
  } = params;
  const trimmed = text.trim();
  if (!trimmed && !sender?.trim() && (attachments?.length ?? 0) === 0) {
    return EMPTY_PAUSE_RESULT;
  }

  const lex = scanLexiconCaseInsensitive(trimmed.toLowerCase());
  const linkScore = scoreSocialLinks(trimmed, sourceLabel, lex.cats, lex.words);
  const channel: 'sms' | 'email' = sourceLabel.toLowerCase().includes('mail') ||
    sourceLabel.includes('อีเมล')
    ? 'email'
    : 'sms';
  const attResults = inspectAllAttachments({
    explicitAttachments: attachments,
    bodyText: trimmed,
    channel,
    hasScamWording: lex.score > 0,
  });
  const hasDangerousAtt = attResults.some((a) => a.verdict === 'danger');
  if (hasDangerousAtt) {
    const first = attResults.find((a) => a.verdict === 'danger')!;
    addUniqueWord(lex.words, `ไฟล์อันตราย ${first.fileName}`);
    if (!lex.cats.includes('cyberattack')) lex.cats.push('cyberattack');
  }

  const blacklistHit = isPoliceBlacklistedPhone(sender, policeBlacklist);
  if (blacklistHit.blacklisted) {
    addUniqueWord(
      lex.words,
      blacklistHit.matchedRule === 'voipPrefix'
        ? 'เบอร์ +697/+698/+699'
        : 'เบอร์ใน Blacklist ตำรวจ'
    );
  }

  const rawScore =
    lex.score +
    linkScore +
    (hasDangerousAtt ? 60 : 0) +
    (blacklistHit.blacklisted ? 35 : 0);
  const score = Math.min(
    100,
    hasDangerousAtt || blacklistHit.blacklisted
      ? Math.max(rawScore, 60)
      : rawScore
  );

  if (score >= 15) {
    const scenario = pickScenario(lex.cats, lex.words);
    const tier = tierFor(score);
    const [questions, actionTip] = questionsFor(scenario);
    return {
      shouldAlert: true,
      score,
      tierLabel: tier.label,
      scenario,
      headline: `${sourceLabel} • พบสัญญาณเสี่ยง (${score}/100: ${tier.label})`,
      matchedCategories: lex.cats,
      matchedWords: lex.words.slice(0, 5),
      questions,
      actionTip,
    };
  }

  if (strangerNudgeEnabled && !isKnownContact && trimmed.length >= 10) {
    const [questions, actionTip] = questionsFor('strangerSocial');
    return {
      shouldAlert: true,
      score: 20,
      tierLabel: 'เตือนสติคนแปลกหน้า',
      scenario: 'strangerSocial',
      headline: `${sourceLabel} • ข้อความจากคนแปลกหน้า`,
      matchedCategories: ['stranger_nudge'],
      matchedWords: [],
      questions,
      actionTip,
    };
  }

  return EMPTY_PAUSE_RESULT;
}

/**
 * Alerts ONLY on phone numbers confirmed in the Thai Police / AOC 1441 / DE-fence blacklist
 * or NBTC scam VoIP prefixes (+697/+698/+699). Ordinary unknown numbers do NOT alert.
 */
export function evaluateIncomingCallPrompt(params?: {
  phoneNumber?: string;
  policeBlacklist?: readonly string[];
  isKnownContact?: boolean;
  isHiddenOrPrivate?: boolean;
}): PausePromptResult {
  const isKnownContact = params?.isKnownContact ?? false;
  const isHiddenOrPrivate = params?.isHiddenOrPrivate ?? false;

  if (isKnownContact && !isHiddenOrPrivate) {
    return {
      ...EMPTY_PAUSE_RESULT,
      scenario: 'policeBlacklistedCall',
    };
  }

  const check = isPoliceBlacklistedPhone(
    params?.phoneNumber,
    params?.policeBlacklist
  );
  if (!check.blacklisted) {
    return {
      ...EMPTY_PAUSE_RESULT,
      scenario: 'unknownCall',
    };
  }

  const [questions, actionTip] = questionsFor('policeBlacklistedCall');
  const isVoip = check.matchedRule === 'voipPrefix';
  const headline = isVoip
    ? 'สายต่างประเทศเสี่ยงสูง (+697/+698/+699) — วางสายทันที'
    : 'เบอร์ใน Blacklist ตำรวจ / AOC 1441 — ห้ามหลงเชื่อ';

  return {
    shouldAlert: true,
    score: 85,
    tierLabel: 'อันตรายเฉียบพลัน',
    scenario: 'policeBlacklistedCall',
    headline,
    matchedCategories: [
      isVoip ? 'voip_scam_prefix' : 'police_blacklist',
    ],
    matchedWords: [
      isVoip ? 'รหัส +697/+698/+699 (กสทช. เตือน)' : 'Blacklist ตำรวจ / AOC 1441',
    ],
    questions,
    actionTip,
  };
}
