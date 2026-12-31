/// Message scanner LEXICON — ported from webapp-source/check-kon-oon.html.
/// Keep in sync with ../../shared/scam-rules.json and the webapp LEXICON array.

class LexiconCategory {
  const LexiconCategory({
    required this.key,
    required this.weight,
    required this.words,
  });

  final String key;
  final int weight;
  final List<String> words;
}

class ScanHit {
  const ScanHit({
    required this.start,
    required this.end,
    required this.categoryKey,
    required this.word,
  });

  final int start;
  final int end;
  final String categoryKey;
  final String word;

  int get length => end - start;
}

class ScanResult {
  const ScanResult({
    required this.score,
    required this.hits,
    required this.categoriesHit,
  });

  final int score;
  final List<ScanHit> hits;
  final Set<String> categoriesHit;
}

const List<LexiconCategory> kLexicon = [
  LexiconCategory(
    key: 'authority',
    weight: 15,
    words: [
      'ปปง.',
      'ดีเอสไอ',
      'DSI',
      'สภ.เมืองเลย',
      'สภ.พิจิตร',
      'สภ.เมืองพิจิตร',
      'บก.สอท',
      'หมายจับ',
      'หมายศาล',
      'เจ้าหน้าที่ AIS',
      'สำนักงานใหญ่',
      'ตำรวจไซเบอร์',
      'กรมสอบสวนคดีพิเศษ',
      'ห้องสอบสวน',
      'Telegram',
      'เทเลแกรม',
      'กสทช.',
      'ศาลอาญา',
      'เจ้าหน้าที่ธนาคาร',
      'กรมสรรพากร',
      'กรมพัฒนาธุรกิจการค้า',
      'นิติกรศาล',
      'นิติกร',
      'ศาลแขวง',
      'ศาลจังหวัด',
      'เจ้าหน้าที่ศาล',
      'หมายนัดศาล',
      'ไม่มาตามนัดศาล',
      'ส่งสายตรวจ',
      'ตรวจสอบสำนวน',
      'เคลียร์คดี',
    ],
  ),
  LexiconCategory(
    key: 'threat',
    weight: 20,
    words: [
      'คดีฟอกเงิน',
      'ฟอกเงิน',
      'ยาเสพติด',
      'เว็บพนัน',
      'บัญชีม้า',
      'อายัดบัญชี',
      'ความลับที่สุด',
      'ดำเนินคดี',
      'จับกุม',
      'ค่าไถ่',
      'คราบเลือด',
      'แบล็กเมล์',
      'คลิปลับ',
      'ประจาน',
      'ถูกดำเนินคดีทันที',
      'ตัดนิ้ว',
      'ขายต่างประเทศ',
      'จับตัวประกัน',
      'ไถ่ตัว',
      'ติดหนี้พนัน',
      'ไม่รับรองความปลอดภัย',
    ],
  ),
  LexiconCategory(
    key: 'control',
    weight: 20,
    words: [
      'ห้ามวางสาย',
      'ห้ามตัดสาย',
      'ห้ามบอก',
      'ห้ามปิดกล้อง',
      'ห้ามแคปหน้าจอ',
      'ห้ามคุยกับใคร',
      'ห้ามปรึกษา',
      'เปลี่ยนเบอร์',
      'เช่าห้องรายวัน',
      'อพาร์ตเมนต์รายวัน',
      'ย้ายออกจากที่พัก',
      'วิดีโอคอลค้าง',
      'เปิดกล้องค้าง',
      'รหัสยืนยัน',
      'เปิดห้องพัก',
      'จ่ายค่าห้อง',
      'ตัดขาดการติดต่อ',
      'ห้ามติดต่อใคร',
    ],
  ),
  LexiconCategory(
    key: 'money',
    weight: 25,
    words: [
      'บัญชีกลาง',
      'โอนเงินตรวจสอบ',
      'เงินประกันตัว',
      'ทุนการศึกษา',
      'ทุนเรียนต่อ',
      'โอนยืนยัน',
      'พิสูจน์ความบริสุทธิ์',
      'ค่าไถ่รถ',
      'ไถ่รถคืน',
      'ค่าไถ่ของ',
      'ค่าตามของคืน',
      'โอนค่ามัดจำรับของ',
    ],
  ),
  LexiconCategory(
    key: 'handoff',
    weight: 20,
    words: [
      'ถอนเงินสด',
      'รับที่คอนโด',
      'รับที่โรงแรม',
      'รหัสลับ',
      'ม้าเร็ว',
      'ส่งเงินสด',
      'งัดตู้เซฟ',
      'ทุบตู้เซฟ',
      'ตู้เซฟ',
      'จำนำทอง',
      'ขนทอง',
    ],
  ),
  // งานเสริม/คริปโต/โรแมนซ์/ร้านค้า — น้ำหนักแยก ไม่ไปลดน้ำหนัก Telegram / OTP / ค่าไถ่
  LexiconCategory(
    key: 'job',
    weight: 18,
    words: [
      'งานเสริม',
      'กดไลก์',
      'ปลดล็อกระบบ',
      'ปลดล็อก',
      'เปิดระบบ',
      'ค่าภารกิจ',
      'เงินสำรอง',
      'โอนก่อนทำงาน',
      'ทำภารกิจ',
    ],
  ),
  LexiconCategory(
    key: 'crypto',
    weight: 18,
    words: [
      'คริปโต',
      'คริปโตเคอร์เรนซี',
      'สินทรัพย์ดิจิทัล',
      'กำไรการันตี',
      'การันตีกำไร',
      'ผลตอบแทนการันตี',
      'กำไรแน่นอน',
    ],
  ),
  LexiconCategory(
    key: 'romance',
    weight: 18,
    words: [
      'ด่านตรวจคนเข้าเมือง',
      'ติด ตม.',
      'ติดตม.',
      'ติดด่าน',
      'ค่าดำเนินการสนามบิน',
      'ค่าภาษีพัสดุ',
      'ค่าส่งพัสดุ',
      'ส่งของขวัญมาให้',
      'บินมาหา',
      'มาใช้ชีวิตด้วยกัน',
      'โอนค่าเดินทาง',
      'ทหารแพทย์',
      'ทหารอเมริกัน',
      'แพทย์ทหาร',
      'หมอทหาร',
      'ทหารต่างชาติ',
      'หมอทหาร UN',
      'ทหารเยเมน',
      'จดหมายลาพักร้อน',
    ],
  ),
  LexiconCategory(
    key: 'merchant',
    weight: 18,
    words: [
      'บัตรร้านค้า',
      'เปิดบัญชีร้านค้า',
      'สร้างเครดิต',
      'OpenChat',
      'โอเพนแชท',
      'ค่าปลดล็อกบัญชี',
    ],
  ),
  LexiconCategory(
    key: 'smishing',
    weight: 22,
    words: [
      'ค้างชำระค่าไฟ',
      'ค้างค่าไฟ',
      'ค้างค่าน้ำ',
      'ค่าทางด่วน',
      'M-Flow',
      'พัสดุตีกลับ',
      'พัสดุตกค้าง',
      'รับสิทธิ์เงินคืน',
      'เงินช่วยเหลือ',
      'บัญชีถูกระงับ',
      'ยืนยันตัวตนด่วน',
      'อัปเดตข้อมูล',
      'คะแนนกำลังหมดอายุ',
      'สินเชื่ออนุมัติ',
      'วงเงินอนุมัติ',
      'คลิกลิงก์',
      'กดลิงก์',
      'ดาวน์โหลดแอป',
      'ติดตั้งแอป',
      '.apk',
      'กฟน.',
      'กฟภ.',
      'คืนภาษี',
      'เงินดิจิทัล',
      'แลกพอยต์',
      'รับรางวัล',
      'แอดไลน์',
      'ลงทะเบียนรับสิทธิ์',
      'แจกของขวัญปีใหม่',
      'คูปองส่วนลดปีใหม่',
      'รับเงินฟรีส่งท้ายปี',
      'รหัสเปิดไฟล์',
      'แตกไฟล์',
    ],
  ),
  LexiconCategory(
    key: 'cyberattack',
    weight: 22,
    words: [
      'อนุญาตการเข้าถึง',
      'Accessibility',
      'แชร์หน้าจอ',
      'รีโมท',
      'TeamViewer',
      'AnyDesk',
      'RustDesk',
      'PIN 6 หลัก',
      'เลขหลังบัตร',
      'CVV',
      'รหัสผ่านธนาคาร',
      'รหัส OTP',
      'กรอกข้อมูลบัตร',
      'ยกเลิกบริการ',
      'บัญชีถูกล็อก',
      'ขอยืมโทรศัพท์',
      'ยืมโทรศัพท์',
      'ขอยืมมือถือ',
      'แอบเข้าแอปธนาคาร',
      'ปลดล็อกแอปธนาคาร',
    ],
  ),
  LexiconCategory(
    key: 'bec_phishing',
    weight: 18,
    words: [
      'ผู้บริหารสั่งโอนด่วน',
      'โอนด่วนเป็นความลับ',
      'เปลี่ยนเลขบัญชีคู่ค้า',
      'คุณได้รับรางวัล',
      'สแกน QR รับเงิน',
      'กู้คืนบัญชี',
      'ปลดล็อกถอนเงิน',
      'จ่ายภาษีก่อนถอน',
      'สแกน QR ยืนยันตัวตน',
      'สแกน QR ติดต่อเจ้าหน้าที่',
    ],
  ),
];

/// Same scoring/highlight rules as webapp `runScanOn`.
ScanResult scanMessage(String raw, {List<LexiconCategory> lexicon = kLexicon}) {
  if (raw.trim().isEmpty) {
    return const ScanResult(score: 0, hits: [], categoriesHit: {});
  }

  final spans = <ScanHit>[];
  final categoriesHit = <String>{};
  var score = 0;

  for (final cat in lexicon) {
    var catHit = false;
    for (final word in cat.words) {
      var idx = raw.indexOf(word);
      while (idx != -1) {
        spans.add(ScanHit(
          start: idx,
          end: idx + word.length,
          categoryKey: cat.key,
          word: word,
        ));
        catHit = true;
        idx = raw.indexOf(word, idx + 1);
      }
    }
    if (catHit) {
      score += cat.weight;
      categoriesHit.add(cat.key);
    }
  }
  if (score > 100) score = 100;

  // Longest-first, drop overlaps (same as webapp).
  spans.sort((a, b) => b.length.compareTo(a.length));
  final chosen = <ScanHit>[];
  for (final s in spans) {
    final overlaps = chosen.any((c) => s.start < c.end && c.start < s.end);
    if (!overlaps) chosen.add(s);
  }
  chosen.sort((a, b) => a.start.compareTo(b.start));

  return ScanResult(score: score, hits: chosen, categoriesHit: categoriesHit);
}
