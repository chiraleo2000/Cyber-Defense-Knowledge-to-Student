export interface ChecklistItem {
  question: string;
  weight: number;
  hint?: string;
  icon?: string;
  gotoRoutes?: readonly string[];
}

export const QUIZ_ITEMS: readonly ChecklistItem[] = [
  {
    question: 'มีคนโทรหรือทักมาอ้างว่าเป็นตำรวจ นิติกรศาล เจ้าหน้าที่รัฐ หรือค่ายมือถือ',
    weight: 8,
    icon: 'badge',
    gotoRoutes: ['scan'],
  },
  {
    question:
      'พอจะขอวางสายเพื่อเช็กเองกับหน่วยงาน ฝ่ายตรงข้ามกลับบ่ายเบี่ยงหรือรีบเร่งให้เชื่อทันที',
    weight: 10,
    icon: 'doc',
    gotoRoutes: ['image'],
  },
  {
    question: 'ถูกสั่งให้เปิดวิดีโอคอลค้างไว้เป็นเวลานาน',
    weight: 10,
    icon: 'video',
    gotoRoutes: ['video'],
  },
  {
    question: 'ถูกสั่งห้ามบอกพ่อแม่ เพื่อน หรืออาจารย์ พร้อมข่มขู่',
    weight: 14,
    icon: 'mute',
    gotoRoutes: ['voice', 'help'],
  },
  {
    question: 'ถูกขอให้โอนเงินเข้าบัญชีเพื่อ "ตรวจสอบ" หรือ "บัญชีกลาง"',
    weight: 16,
    icon: 'money',
    gotoRoutes: ['scan'],
  },
  {
    question: 'ถูกสั่งให้คุยต่อใน Telegram หรือห้องแชทชื่อ "ห้องสอบสวน"',
    weight: 40,
    icon: 'chat',
    gotoRoutes: ['scan', 'video'],
  },
  {
    question: 'ถูกสั่งให้ย้ายออกจากที่พัก เช่าห้องรายวัน หรือเปลี่ยนเบอร์โทร',
    weight: 40,
    icon: 'mute',
    gotoRoutes: ['help'],
  },
  {
    question: 'ถูกขอรหัสยืนยัน (OTP) ของ LINE หรือแอปอื่น',
    weight: 60,
    icon: 'ban',
    gotoRoutes: ['help', 'scan'],
  },
  {
    question:
      'ถูกสั่งให้สร้างภาพว่าถูกทำร้ายหรือถูกกักขัง เพื่อให้ครอบครัวโอนเงิน',
    weight: 70,
    icon: 'cash',
    gotoRoutes: ['help', 'image'],
  },
  {
    question: 'ถูกขอให้ถอนเงินสดหรือนำเงินไปส่งให้คนแปลกหน้า',
    weight: 16,
    icon: 'cash',
    gotoRoutes: ['help'],
  },
  {
    question: 'รู้สึกถูกเร่งรัดกดดันให้ตัดสินใจอย่างรวดเร็ว',
    weight: 8,
    icon: 'clock',
    gotoRoutes: ['help'],
  },
  {
    question: 'ฝ่ายตรงข้ามย้ำว่าเรื่องนี้เป็น "ความลับที่สุด" ห้ามปรึกษาใคร',
    weight: 8,
    icon: 'mute',
    gotoRoutes: ['voice'],
  },
  {
    question:
      'ฝ่ายตรงข้ามปฏิเสธให้คุณโทรกลับยืนยันผ่านเบอร์ทางการของหน่วยงาน',
    weight: 6,
    icon: 'ban',
    gotoRoutes: ['video'],
  },
  {
    question:
      '(กรณีความสัมพันธ์ออนไลน์) คู่สนทนาที่ไม่เคยเจอตัวจริงขอยืมเงินหรือชวนลงทุน',
    weight: 4,
    icon: 'heart',
    gotoRoutes: ['romance', 'invest'],
  },
  {
    question:
      'ถูกชวนทำงานเสริมออนไลน์ (กดไลก์/ดูคลิป/แพ็กของ) แล้วต้องโอนเงินก่อนหรือโอนเพิ่มเพื่อ "ปลดล็อก"',
    weight: 16,
    icon: 'money',
    gotoRoutes: ['scan', 'invest'],
  },
  {
    question:
      'ถูกชวนลงทุนคริปโต/สินทรัพย์ดิจิทัลที่การันตีกำไรสูง หรือกดดันให้โอนเพิ่มก่อนถอนได้',
    weight: 14,
    icon: 'chart',
    gotoRoutes: ['invest', 'scan'],
  },
];

export const VIDEO_ITEMS: readonly ChecklistItem[] = [
  {
    question: 'ใช้แอปแชทส่วนตัว เช่น LINE, Facetime, Telegram โทรมาขู่หรือเร่งให้ทำตาม',
    weight: 20,
  },
  {
    question: 'พื้นหลัง แสง หรือมุมกล้องดูจัดฉากไม่เป็นธรรมชาติ',
    weight: 15,
  },
  {
    question: 'มีเสียงวิทยุสื่อสาร (เสียง ว.) แทรกแต่ฟังดูเหมือนเสียงประกอบ',
    weight: 10,
  },
  {
    question: 'ส่งรูปเอกสารหรือบัตรมาทางแชทแล้วเร่งให้เชื่อ โดยไม่ให้เวลาเอาไปเช็กเอง',
    weight: 20,
  },
  {
    question: 'ไม่ยอมให้วางสายเพื่อโทรเช็กเองกับเบอร์กลางของหน่วยงานหรือคนใกล้ตัว',
    weight: 20,
  },
  {
    question: 'บังคับห้ามวางสาย ห้ามปิดกล้อง หรือห้ามคุยกับคนอื่นระหว่างสาย',
    weight: 15,
  },
];

export const ROMANCE_ITEMS: readonly ChecklistItem[] = [
  {
    question: 'พัฒนาความสัมพันธ์รวดเร็วผิดปกติ ทุ่มเทคำหวานภายในไม่กี่วัน',
    weight: 20,
  },
  {
    question: 'ปฏิเสธหรือหาข้ออ้างไม่ยอมวิดีโอคอลสดหรือนัดเจอตัวจริง',
    weight: 20,
  },
  {
    question:
      'อ้างว่าทำงานหรืออาศัยอยู่ต่างประเทศ (ทหารแพทย์อเมริกัน แท่นขุดเจาะ วิศวกรโครงการต่างแดน)',
    weight: 20,
  },
  {
    question: 'มีเหตุฉุกเฉินกะทันหันและขอให้ช่วยเหลือทางการเงิน',
    weight: 20,
  },
  {
    question: 'ขอให้โอนเงินผ่านช่องทางที่ตรวจสอบยาก หรือชวนให้ช่วย "ลงทุน" แทน',
    weight: 20,
  },
];

export const INVEST_ITEMS: readonly ChecklistItem[] = [
  {
    question: 'การันตีผลตอบแทนสูงคงที่ในเวลาสั้น โดยไม่มีความเสี่ยง',
    weight: 18,
  },
  {
    question:
      'ชักชวนผ่านแอปหรือแพลตฟอร์มที่ไม่รู้จัก หรือไม่ได้รับอนุญาตจาก ก.ล.ต./ธปท.',
    weight: 16,
  },
  {
    question: 'ให้เห็นกำไรก้อนแรกอย่างรวดเร็วเพื่อสร้างความเชื่อใจ',
    weight: 16,
  },
  {
    question: 'กดดันให้ลงทุนเพิ่มเรื่อยๆ หรือชวนเพื่อน/ครอบครัวมาร่วมลงทุน',
    weight: 16,
  },
  {
    question: 'เริ่มถอนเงินไม่ได้ หรือมีข้ออ้างเรื่อยๆ เมื่อขอถอนเงินคืน',
    weight: 18,
  },
  {
    question:
      'ชวนลงทุนคริปโต/สินทรัพย์ดิจิทัล พร้อมกดดันว่าต้องโอนเพิ่มเพื่อปลดล็อกหรือถอนกำไร',
    weight: 16,
  },
];

export const IMAGE_ITEMS: readonly ChecklistItem[] = [
  {
    question: 'ส่งรูปเอกสารอ้างว่าเป็นของหน่วยงานรัฐมาทางแชทส่วนตัวแล้วเร่งให้ทำตามทันที',
    weight: 25,
  },
  {
    question: 'ตัวหนังสือดูแปลก ๆ ฟอนต์ไม่สม่ำเสมอ มีคำสะกดผิด หรือดูเหมือนตัดแปะ',
    weight: 20,
  },
  {
    question: 'เป็นภาพหน้าจอแอปแชทส่วนตัว ไม่ใช่ระบบหรือแอปทางการของหน่วยงาน',
    weight: 20,
  },
  {
    question: 'รายละเอียดในภาพดูคลุมเครือ ไม่ชัดเจน หรือไม่ยอมให้เราไปเช็กเองกับหน่วยงาน',
    weight: 15,
  },
  {
    question: 'ตรา สัญลักษณ์ หรือโลโก้เบลอ ไม่คมชัด เหมือนถูกตัดแปะ',
    weight: 20,
  },
];

export const PAGE_LABELS: Record<string, string> = {
  quiz: 'หน้าแรก',
  video: 'ตรวจสอบวิดีโอคอล',
  image: 'ตรวจสอบภาพ/เอกสาร',
  scan: 'สแกนข้อความ',
  voice: 'ถอดเสียงสนทนา',
  romance: 'Romance Scam',
  invest: 'หลอกลงทุน',
  help: 'ขอความช่วยเหลือ',
  agent: 'ผู้ช่วย AI',
  guardian: 'ผู้พิทักษ์แจ้งเตือน',
  sms: 'กรองฟิชชิ่ง & ตรวจลิงก์อัตโนมัติ',
};

export interface TriageTile {
  route: string;
  label: string;
  hint: string;
  icon: string;
}

export const TRIAGE_TILES: readonly TriageTile[] = [
  {
    route: 'sms',
    label: 'ได้รับ SMS แนบลิงก์ / แจ้งค้างบิล / พัสดุ',
    hint: 'กรองลิงก์ฟิชชิ่งและ SMS หลอกลวง-ฉ้อโกงอัตโนมัติ (กฎ 3 ปัจจัย)',
    icon: 'sms',
  },
  {
    route: 'scan',
    label: 'ได้รับข้อความ/แชทที่น่าสงสัย',
    hint: 'สแกนคำเสี่ยง เช่น บัญชีกลาง ห้องสอบสวน',
    icon: 'chat',
  },
  {
    route: 'video',
    label: 'กำลังอยู่ในวิดีโอคอลที่น่าสงสัย',
    hint: 'ตรวจสอบว่าเป็นการจัดฉากหรือไม่',
    icon: 'video',
  },
  {
    route: 'image',
    label: 'ได้รับภาพ/เอกสารอ้างเป็นทางการ',
    hint: 'ตรวจ EXIF และเกณฑ์เอกสารปลอม',
    icon: 'doc',
  },
  {
    route: 'voice',
    label: 'ได้ยินบทสนทนาแล้วอยากถอดเสียง',
    hint: 'ใช้ไมโครโฟนคีย์บอร์ด/พิมพ์ข้อความแล้วสแกนคำเสี่ยง',
    icon: 'mic',
  },
  {
    route: 'romance',
    label: 'คนรักออนไลน์ที่ไม่เคยเจอตัวขอเงิน',
    hint: 'เช็คสัญญาณ Romance Scam',
    icon: 'heart',
  },
  {
    route: 'invest',
    label: 'ถูกชวนลงทุนผลตอบแทนสูงเกินจริง',
    hint: 'เช็คสัญญาณหลอกลงทุน',
    icon: 'chart',
  },
  {
    route: 'help',
    label: 'ต้องการความช่วยเหลือด่วน',
    hint: 'โทร 1441 / 191 / 1599 ได้ทันที',
    icon: 'help',
  },
  {
    route: 'guardian',
    label: 'เกราะเตือนแชท/สายคนแปลกหน้า (Guardian)',
    hint: 'จำลอง Pop-up คำถามตั้งสติเมื่อคุยกับคนแปลกหน้า (iOS + Android)',
    icon: 'shield',
  },
  {
    route: 'agent',
    label: 'ถามผู้ช่วย AI',
    hint: 'ออฟไลน์ได้ หรือตั้งค่า Pathumma worker',
    icon: 'chat',
  },
];
