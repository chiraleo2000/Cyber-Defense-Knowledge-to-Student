import 'lexicon.dart';

/// 3-level SMS scam risk classification (aligned with Thai AI SMS tools like CheckScam / DE-fence).
enum SmsRiskLevel {
  safe,
  suspicious,
  danger,
}

class SmsSample {
  const SmsSample({
    required this.label,
    required this.sender,
    required this.body,
  });

  final String label;
  final String sender;
  final String body;
}

class SmsAnalysisResult {
  const SmsAnalysisResult({
    required this.score,
    required this.level,
    required this.levelLabel,
    required this.summary,
    required this.extractedLinks,
    required this.redFlags,
    required this.matchedKeywords,
    required this.reflectionQuestions,
    required this.recommendedActions,
  });

  final int score;
  final SmsRiskLevel level;
  final String levelLabel;
  final String summary;
  final List<String> extractedLinks;
  final List<String> redFlags;
  final List<String> matchedKeywords;
  final List<String> reflectionQuestions;
  final List<String> recommendedActions;
}

const List<SmsSample> kSmsSamples = [
  SmsSample(
    label: 'ค้างค่าไฟ/M-Flow + ลิงก์ย่อ',
    sender: '0981234567',
    body: 'แจ้งเตือนค้างชำระค่าไฟและค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วนภายในวันนี้ https://bit.ly/pay-elec-th',
  ),
  SmsSample(
    label: 'พัสดุตีกลับ + เว็บ .xyz',
    sender: 'EXPRESSTH',
    body: 'พัสดุตกค้างไม่สามารถจัดส่งได้ กรุณาอัปเดตข้อมูลที่อยู่และชำระค่าส่งพัสดุที่ https://parcel-check-th.xyz/track',
  ),
  SmsSample(
    label: 'บัญชีถูกระงับ + โหลด .apk',
    sender: '+66899990000',
    body: 'บัญชีถูกระงับชั่วคราว กรุณาดาวน์โหลดแอปและติดตั้งแอปยืนยันตัวตนที่ http://198.51.100.24/bank-verify.apk',
  ),
  SmsSample(
    label: 'SMS ปกติ (ไม่มีลิงก์)',
    sender: '0812345678',
    body: 'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
  ),
];

final _urlRegex = RegExp(
  r'(https?://[^\s]+|www\.[^\s]+|\b[a-zA-Z0-9-]+\.(?:xyz|top|vip|cc|icu|site|online|click|shop|info|ly|gd|to|me)/[^\s]*)',
  caseSensitive: false,
);

final _shortenerRegex = RegExp(
  r'\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|shorturl\.at|is\.gd|rebrand\.ly|lin\.ee|line\.me/ti)\b',
  caseSensitive: false,
);

final _riskyDomainOrApkRegex = RegExp(
  r'(\.apk\b|\.(xyz|top|vip|cc|icu|click|loan|work)(?:/|\b)|https?://\d{1,3}(?:\.\d{1,3}){3})',
  caseSensitive: false,
);

final _thaiMobileOrIntlRegex = RegExp(r'^(\+?\d[\d\s-]{7,15})$');

final _orgClaimRegex = RegExp(
  r'ธนาคาร|การไฟฟ้า|ประปา|สรรพากร|ตำรวจ|ไปรษณีย์|ขนส่ง|พัสดุ|ทางด่วน|M-Flow|กฟน|กฟภ|รัฐบาล|ดิจิทัลวอลเล็ต|กสทช',
  caseSensitive: false,
);

final _urgencyRegex = RegExp(
  r'ด่วน|ภายในวันนี้|ภายใน\s*\d+\s*(ชม|ชั่วโมง|นาที)|ถูกระงับ|ถูกตัด|หมดอายุ|ดำเนินการทันที|มิฉะนั้น|อายัด',
  caseSensitive: false,
);

const List<String> _smishingPhrases = [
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
  'รับรางวัล',
  'คลิกลิงก์',
  'กดลิงก์',
  'ดาวน์โหลดแอป',
  'ติดตั้งแอป',
  '.apk',
];

/// On-device AI/heuristic SMS scam analyzer (never uploads SMS content).
SmsAnalysisResult analyzeSmsMessage({
  required String body,
  String sender = '',
}) {
  final trimmedBody = body.trim();
  final trimmedSender = sender.trim();

  if (trimmedBody.isEmpty) {
    return const SmsAnalysisResult(
      score: 0,
      level: SmsRiskLevel.safe,
      levelLabel: 'ยังไม่มีข้อความ',
      summary: 'กรุณาวางข้อความ SMS ที่ต้องการตรวจสอบ',
      extractedLinks: [],
      redFlags: [],
      matchedKeywords: [],
      reflectionQuestions: [],
      recommendedActions: [],
    );
  }

  var score = 0;
  final redFlags = <String>[];
  final matchedKeywords = <String>[];

  // 1) Extract links safely (never clickable).
  final links = _urlRegex
      .allMatches(trimmedBody)
      .map((m) => m.group(0)!)
      .toSet()
      .toList();

  if (links.isNotEmpty) {
    score += 35;
    redFlags.add(
      'พบลิงก์แนบใน SMS (${links.length} ลิงก์) — ธนาคารและหน่วยงานรัฐจริงไม่มีนโยบายส่ง SMS แนบลิงก์ให้กด',
    );
    if (_shortenerRegex.hasMatch(trimmedBody)) {
      score += 20;
      redFlags.add('พบลิงก์ย่อ (เช่น bit.ly / lin.ee) ซึ่งมักใช้ซ่อนเว็บปลอม');
    }
    if (_riskyDomainOrApkRegex.hasMatch(trimmedBody)) {
      score += 35;
      redFlags.add(
        'พบโดเมนความเสี่ยงสูง IP ตรง หรือไฟล์ติดตั้ง .apk (เสี่ยงแอปดูดเงิน/มัลแวร์สูงสุด)',
      );
    }
  }

  // 2) Smishing phrase detection.
  final lower = trimmedBody.toLowerCase();
  var smishingHits = 0;
  for (final phrase in _smishingPhrases) {
    if (lower.contains(phrase.toLowerCase())) {
      smishingHits++;
      matchedKeywords.add(phrase);
    }
  }
  if (smishingHits > 0) {
    score += smishingHits >= 2 ? 30 : 20;
    redFlags.add(
      'พบคำเข้าข่าย SMS หลอกลวง (Smishing): ${matchedKeywords.take(4).join(", ")}',
    );
  }

  // 3) Existing shared LEXICON scan.
  final lex = scanMessage(trimmedBody);
  if (lex.score > 0) {
    score += (lex.score * 0.5).round();
    for (final h in lex.hits) {
      if (!matchedKeywords.contains(h.word)) {
        matchedKeywords.add(h.word);
      }
    }
    redFlags.add(
      'ตรงกับฐานคำเสี่ยงมิจฉาชีพ (${lex.categoriesHit.join(", ")})',
    );
  }

  // 4) Urgency + Organization impersonation.
  final claimsOrg = _orgClaimRegex.hasMatch(trimmedBody);
  final hasUrgency = _urgencyRegex.hasMatch(trimmedBody);
  if (claimsOrg && hasUrgency) {
    score += 15;
    redFlags.add('มีการแอบอ้างหน่วยงาน/ธนาคารร่วมกับคำเร่งรัดให้รีบดำเนินการ');
  }

  // 5) Sender anomaly checks.
  if (trimmedSender.isNotEmpty) {
    final isNumericPhone = _thaiMobileOrIntlRegex.hasMatch(trimmedSender);
    if (isNumericPhone && (claimsOrg || links.isNotEmpty)) {
      score += 20;
      redFlags.add(
        'ผู้ส่งเป็นเบอร์มือถือ/เบอร์ต่างประเทศ ($trimmedSender) แต่แอบอ้างหน่วยงานหรือแนบลิงก์',
      );
    } else if (!isNumericPhone && links.isNotEmpty) {
      redFlags.add(
        'ชื่อผู้ส่งตัวอักษร ($trimmedSender) สามารถถูกปลอมแปลงได้ผ่านเครื่องส่งสัญญาณปลอม (Fake Base Station)',
      );
    }
  }

  if (score > 100) score = 100;

  final SmsRiskLevel level;
  final String levelLabel;
  final String summary;

  if (score >= 60) {
    level = SmsRiskLevel.danger;
    levelLabel = 'อันตราย / เสี่ยงสูง (ห้ามกดลิงก์เด็ดขาด)';
    summary =
        'ข้อความนี้มีสัญญาณ SMS มิจฉาชีพ (Smishing) ชัดเจน ห้ามคลิกลิงก์ ห้ามกรอกข้อมูลส่วนตัว และห้ามติดตั้งแอปใดๆ';
  } else if (score >= 30) {
    level = SmsRiskLevel.suspicious;
    levelLabel = 'เข้าข่ายหลอกลวง / ควรระวัง';
    summary =
        'พบสัญญาณผิดปกติในข้อความนี้ อย่าเพิ่งกดลิงก์หรือโอนเงิน ให้ตรวจสอบผ่านแอปหรือเบอร์ทางการของหน่วยงานโดยตรงก่อน';
  } else {
    level = SmsRiskLevel.safe;
    levelLabel = 'ยังไม่พบสัญญาณอันตรายชัดเจน (ปลอดภัยเบื้องต้น)';
    summary =
        'ไม่พบลิงก์อันตรายหรือคำหลอกลวงเด่นชัด แต่หากไม่รู้จักผู้ส่งยังคงควรใช้วิจารณญาณและไม่เปิดเผยรหัส OTP';
  }

  return SmsAnalysisResult(
    score: score,
    level: level,
    levelLabel: levelLabel,
    summary: summary,
    extractedLinks: links,
    redFlags: redFlags,
    matchedKeywords: matchedKeywords.take(8).toList(),
    reflectionQuestions: const [
      'ฉันได้ทำธุรกรรม สั่งพัสดุ หรือขอสินเชื่อกับหน่วยงานนี้จริงหรือไม่?',
      'ทำไมข้อความนี้จึงส่งลิงก์ให้กดแทนที่จะให้ตรวจสอบในแอปทางการ?',
      'หากฉันลบข้อความนี้แล้วเปิดแอปทางการหรือโทรเบอร์ทางการเอง จะปลอดภัยกว่าใช่ไหม?',
    ],
    recommendedActions: const [
      'ห้ามกดลิงก์และห้ามติดตั้งไฟล์ .apk จาก SMS เด็ดขาด',
      'ตรวจสอบสถานะผ่านแอปทางการของธนาคาร/การไฟฟ้า/ขนส่งด้วยตนเอง',
      'แจ้งบล็อก SMS มิจฉาชีพผ่านค่ายมือถือ (เช่น AIS *1185#), แอป DE-fence หรือโทร AOC 1441',
    ],
  );
}
