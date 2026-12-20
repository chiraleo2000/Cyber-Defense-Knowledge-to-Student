import 'lexicon.dart';

/// 3-level SMS & Phishing risk classification.
enum SmsRiskLevel {
  safe,
  suspicious,
  danger,
}

enum SenderType {
  none,
  officialHotline,
  nbtcVoipScamPrefix,
  foreignNumber,
  thaiMobile,
  alphanumericBrand,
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
    required this.phoneScore,
    required this.linkScore,
    required this.wordScore,
    required this.senderType,
    required this.senderTypeLabel,
    required this.level,
    required this.levelLabel,
    required this.summary,
    required this.extractedLinks,
    required this.extractedPhones,
    required this.phoneFlags,
    required this.linkFlags,
    required this.wordFlags,
    required this.redFlags,
    required this.matchedKeywords,
    required this.detectedCategories,
    required this.reflectionQuestions,
    required this.recommendedActions,
  });

  final int score;
  final int phoneScore; // max 35
  final int linkScore; // max 45
  final int wordScore; // max 45
  final SenderType senderType;
  final String senderTypeLabel;
  final SmsRiskLevel level;
  final String levelLabel;
  final String summary;
  final List<String> extractedLinks;
  final List<String> extractedPhones;
  final List<String> phoneFlags;
  final List<String> linkFlags;
  final List<String> wordFlags;
  final List<String> redFlags;
  final List<String> matchedKeywords;
  final List<String> detectedCategories;
  final List<String> reflectionQuestions;
  final List<String> recommendedActions;
}

const List<SmsSample> kSmsSamples = [
  SmsSample(
    label: '+697 ค้างค่าไฟ/M-Flow + ลิงก์ย่อ',
    sender: '+6970981234',
    body:
        'แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วนภายในวันนี้ https://bit.ly/pay-elec-th',
  ),
  SmsSample(
    label: 'Fake Base Station ธนาคาร + .apk',
    sender: 'KBANK-ALERT',
    body:
        'บัญชีถูกล็อกชั่วคราว กรุณาดาวน์โหลดแอปและติดตั้งแอปยืนยันตัวตนที่ http://kbank-verify-th.xyz/app-security.apk',
  ),
  SmsSample(
    label: 'หลอกรีโมท AnyDesk + PIN/OTP',
    sender: '0987654321',
    body:
        'เจ้าหน้าที่ธนาคารแจ้งบัญชีมีปัญหา ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และเตรียม PIN 6 หลัก กับรหัส OTP โทรกลับ 089-111-2222',
  ),
  SmsSample(
    label: 'พัสดุตีกลับ + เว็บ .xyz + เบอร์มือถือ',
    sender: 'EXPRESSTH',
    body:
        'พัสดุตกค้างไม่สามารถจัดส่งได้ กรุณาอัปเดตข้อมูลที่อยู่และชำระค่าส่งพัสดุที่ https://parcel-check-th.xyz/track หรือโทร 0912345678',
  ),
  SmsSample(
    label: 'ขู่คดี / แบล็กเมล์ + Telegram',
    sender: '+85512345678',
    body:
        'ตำรวจไซเบอร์แจ้งคุณเอี่ยวคดีฟอกเงินบัญชีม้า ห้ามบอกใคร เข้า Telegram ห้องสอบสวนด่วน มิฉะนั้นจะออกหมายจับและประจาน',
  ),
  SmsSample(
    label: 'มุกใหม่ปลอมเป็นนิติกรศาล + ลิงก์ปลอม',
    sender: '0912345678',
    body:
        'นิติกรศาลแจ้งคุณไม่มาตามนัดศาล หากไม่รีบยืนยันตัวตนและตรวจสอบสำนวนภายในวันนี้จะส่งสายตรวจไปตามตัวที่บ้าน คลิก https://court-verify-th.xyz/case',
  ),
  SmsSample(
    label: 'ช้ำซ้ำซ้อน! สวมรอยตำรวจอ้างเจอรถหาย เรียกค่าไถ่',
    sender: '0923456789',
    body:
        'สวัสดีครับ ตำรวจโทรแจ้งว่าเจอรถจักรยานยนต์ที่โพสต์ตามหาอยู่ร้านมือสอง ให้รีบโอนค่าไถ่รถและโอนค่ามัดจำรับของ 17,000 บาทภายในวันนี้',
  ),
  SmsSample(
    label: 'กักขังทิพย์! ขู่ญาติจับตัวหลานติดหนี้พนัน เรียกไถ่ตัว 1 แสน',
    sender: '+6970819999',
    body:
        'จับตัวประกันหลานสาวไว้แล้วเพราะติดหนี้พนัน สั่งเปิดห้องพักและตัดขาดการติดต่อ ต้องโอนไถ่ตัว 100,000 บาทภายในวันนี้ หากไม่โอนจะตัดนิ้วส่งขายต่างประเทศ ไม่รับรองความปลอดภัย',
  ),
  SmsSample(
    label: 'SMS ปกติ (ไม่มีลิงก์)',
    sender: '0812345678',
    body: 'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
  ),
];

// ===== FACTOR 1: PHONE NUMBER & SENDER PATTERNS =====
final _nbtcVoipScamRegex = RegExp(r'^(\+?697|\+?698|\+?699)');
final _thaiMobileSenderRegex = RegExp(r'^(0[689]\d{8}|\+66[689]\d{8})$');
final _foreignSenderRegex = RegExp(r'^\+(?!66)\d{5,15}$');
final _officialShortcodeRegex = RegExp(r'^(1441|191|1155|1599|1213|1185|1111)$');
final _embeddedPhoneRegex = RegExp(
  r'(\+69[789][\d\s-]{4,12}|\+\d{1,3}[\d\s-]{6,14}|0[689]\d[\s-]?\d{3}[\s-]?\d{4})',
);

// ===== FACTOR 2: LINK & CYBERATTACK PAYLOAD PATTERNS =====
final _urlRegex = RegExp(
  r'(?:https?|hxxps?)://[^\s]+|www\.[^\s]+|\b[a-zA-Z0-9-]+(?:\[\.\]|\.)(?:xyz|top|vip|cc|icu|site|online|click|shop|info|buzz|cfd|sbs|tk|ml|ga|cf|gq|pw|monster|loan|work|ly|gd|to|me)(?:/[^\s]*)?',
  caseSensitive: false,
);

final _shortenerRegex = RegExp(
  r'\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|shorturl\.at|is\.gd|rebrand\.ly|lin\.ee|line\.me/ti|s\.id|gg\.gg|ow\.ly|tiny\.cc|wa\.me|t\.me)\b',
  caseSensitive: false,
);

final _riskyTldRegex = RegExp(
  r'(\.(?:xyz|top|vip|cc|icu|click|loan|work|site|online|shop|buzz|cfd|sbs|tk|ml|ga|cf|gq|pw|monster)(?:/|\b|\?|$))',
  caseSensitive: false,
);

final _malwareExtRegex = RegExp(
  r'(\.(?:apk|exe|msi|scr|bat|vbs|zip)(?:\?|$|\s|\b))',
  caseSensitive: false,
);

final _ipUrlRegex = RegExp(
  r'(?:https?|hxxps?)://\d{1,3}(?:\.\d{1,3}){3}',
  caseSensitive: false,
);

final _punycodeOrAtRegex = RegExp(r'(xn--|[a-zA-Z0-9]@[a-zA-Z0-9.-]+)');

final _brandTokensRegex = RegExp(
  r'\b(kbank|kasikorn|scb|ktb|krungthai|bbl|bangkokbank|ttb|gsb|baac|truemoney|thaipost|kerry|flash|jnt|mflow|m-flow|mea|pea|rd|dsi|police|dbd|sso|dlt|ais|true|dtac|coj|court)\b',
  caseSensitive: false,
);

final _officialThaiDomainRegex = RegExp(
  r'^(?:[a-z0-9-]+\.)*(?:go\.th|or\.th|ac\.th|kasikornbank\.com|scb\.co\.th|krungthai\.com|bangkokbank\.com|ttbbank\.com|gsb\.or\.th|truemoney\.com|thailandpost\.co\.th|ais\.th|true\.th)$',
  caseSensitive: false,
);

// ===== FACTOR 3: WORDING, SOCIAL ENGINEERING & CYBERATTACKS =====
final _orgClaimRegex = RegExp(
  r'ธนาคาร|การไฟฟ้า|กฟน|กฟภ|ประปา|สรรพากร|ตำรวจ|ไปรษณีย์|ขนส่ง|พัสดุ|ทางด่วน|M-Flow|รัฐบาล|ดิจิทัลวอลเล็ต|กสทช|ศาล|นิติกร|ดีเอสไอ|DSI|ปปง',
  caseSensitive: false,
);

final _urgencyRegex = RegExp(
  r'ด่วน|ภายในวันนี้|ภายใน\s*\d+\s*(ชม|ชั่วโมง|นาที)|ถูกระงับ|ถูกล็อก|ถูกตัด|หมดอายุ|ดำเนินการทันที|มิฉะนั้น|อายัด|หมายจับ|ประจาน',
  caseSensitive: false,
);

const Map<String, String> kCategoryThaiLabels = {
  'smishing': 'SMS หลอกลวง (Smishing)',
  'cyberattack': 'โจมตีไซเบอร์ / รีโมท / ดูดข้อมูล',
  'authority': 'แอบอ้างเจ้าหน้าที่/หน่วยงาน',
  'threat': 'ข่มขู่คดี/อายัด/แบล็กเมล์',
  'control': 'บังคับควบคุม/ตัดขาด/ขอ OTP',
  'money': 'หลอกโอนบัญชีตรวจสอบ',
  'handoff': 'หลอกส่งเงินสด/งัดตู้เซฟ',
  'job': 'งานเสริมโอนก่อนทำงาน',
  'merchant': 'OpenChat บัตรร้านค้า',
  'crypto': 'หลอกลงทุน/คริปโตการันตีกำไร',
  'romance': 'Romance Scam / พัสดุทิพย์',
  'bec_phishing': 'BEC ปลอมผู้บริหาร/รางวัลปลอม',
};

String _extractHost(String url) {
  var cleaned = url
      .replaceAll(RegExp(r'^hxxps?://', caseSensitive: false), 'https://')
      .replaceAll('[.]', '.');
  if (!cleaned.contains('://')) cleaned = 'https://$cleaned';
  final uri = Uri.tryParse(cleaned);
  return (uri?.host ?? '').toLowerCase();
}

/// Comprehensive 3-Factor Rule-Based Analyzer (Phone/Sender + Link/Payload + Wording/Taxonomy).
/// Runs 100% on-device without uploading SMS content.
SmsAnalysisResult analyzeSmsMessage({
  required String body,
  String sender = '',
}) {
  final trimmedBody = body.trim();
  final trimmedSender = sender.trim();

  if (trimmedBody.isEmpty && trimmedSender.isEmpty) {
    return const SmsAnalysisResult(
      score: 0,
      phoneScore: 0,
      linkScore: 0,
      wordScore: 0,
      senderType: SenderType.none,
      senderTypeLabel: 'ยังไม่ระบุผู้ส่ง',
      level: SmsRiskLevel.safe,
      levelLabel: 'ยังไม่มีข้อความ',
      summary: 'กรุณาวางข้อความ SMS หรือเบอร์ผู้ส่งที่ต้องการตรวจสอบ',
      extractedLinks: [],
      extractedPhones: [],
      phoneFlags: [],
      linkFlags: [],
      wordFlags: [],
      redFlags: [],
      matchedKeywords: [],
      detectedCategories: [],
      reflectionQuestions: [],
      recommendedActions: [],
    );
  }

  final phoneFlags = <String>[];
  final linkFlags = <String>[];
  final wordFlags = <String>[];
  final matchedKeywords = <String>[];

  // ------------------------------------------------------------------
  // Pre-extract Links & Embedded Callback Phones
  // ------------------------------------------------------------------
  final links = _urlRegex
      .allMatches(trimmedBody)
      .map((m) => m.group(0)!)
      .toSet()
      .toList();

  final embeddedPhones = _embeddedPhoneRegex
      .allMatches(trimmedBody)
      .map((m) => m.group(0)!.trim())
      .toSet()
      .toList();

  final claimsOrg = _orgClaimRegex.hasMatch(trimmedBody);
  final hasUrgency = _urgencyRegex.hasMatch(trimmedBody);

  // ------------------------------------------------------------------
  // FACTOR 1: PHONE NUMBER & SENDER RULES (0–35)
  // ------------------------------------------------------------------
  var phoneScore = 0;
  var senderType = SenderType.none;
  var senderTypeLabel = 'ไม่ได้ระบุผู้ส่ง';

  final compactSender = trimmedSender.replaceAll(RegExp(r'[\s-]'), '');
  if (compactSender.isNotEmpty) {
    if (_nbtcVoipScamRegex.hasMatch(compactSender)) {
      senderType = SenderType.nbtcVoipScamPrefix;
      senderTypeLabel = 'เบอร์ VoIP ต่างประเทศเสี่ยงสูง (+697/+698/+699)';
      phoneScore += 35;
      phoneFlags.add(
        'ผู้ส่งขึ้นต้นด้วย +697 / +698 / +699 ซึ่งเป็นรหัสสายโทร/VoIP จากต่างประเทศที่ กสทช. ระบุให้เฝ้าระวังมิจฉาชีพสูงสุด',
      );
    } else if (_officialShortcodeRegex.hasMatch(compactSender) &&
        links.isEmpty) {
      senderType = SenderType.officialHotline;
      senderTypeLabel = 'เบอร์สายด่วนทางการ ($compactSender)';
    } else if (_foreignSenderRegex.hasMatch(compactSender)) {
      senderType = SenderType.foreignNumber;
      senderTypeLabel = 'เบอร์ต่างประเทศ ($trimmedSender)';
      phoneScore += (claimsOrg || links.isNotEmpty) ? 30 : 20;
      phoneFlags.add(
        'ผู้ส่งเป็นเบอร์ต่างประเทศ ($trimmedSender) แต่ส่งข้อความภาษาไทย/อ้างหน่วยงานหรือแนบลิงก์',
      );
    } else if (_thaiMobileSenderRegex.hasMatch(compactSender)) {
      senderType = SenderType.thaiMobile;
      senderTypeLabel = 'เบอร์มือถือส่วนตัว ($trimmedSender)';
      if (claimsOrg || links.isNotEmpty) {
        phoneScore += 25;
        phoneFlags.add(
          'ผู้ส่งเป็นเบอร์มือถือส่วนตัว ($trimmedSender) แต่แอบอ้างหน่วยงานหรือแนบลิงก์ (หน่วยงานจริงไม่ใช้เบอร์ส่วนตัวส่งแจ้งเตือน)',
        );
      } else {
        phoneFlags.add('ส่งจากเบอร์มือถือทั่วไป — หากไม่ใช่คนรู้จักในรายชื่อให้ระวังมิจฉาชีพ');
      }
    } else {
      senderType = SenderType.alphanumericBrand;
      senderTypeLabel = 'ชื่อผู้ส่งแบบตัวอักษร ($trimmedSender)';
      if (links.isNotEmpty) {
        phoneScore += 20;
        phoneFlags.add(
          'ชื่อผู้ส่ง "$trimmedSender" แนบลิงก์มาด้วย — มิจฉาชีพใช้เครื่องส่งสัญญาณปลอม (Fake Base Station) ปลอมชื่อธนาคาร/หน่วยงานได้',
        );
      }
    }
  }

  // Embedded phone rules in SMS body
  if (embeddedPhones.isNotEmpty) {
    final hasVoipInBody = embeddedPhones.any(
      (p) => _nbtcVoipScamRegex.hasMatch(p.replaceAll(RegExp(r'[\s-]'), '')),
    );
    if (hasVoipInBody) {
      phoneScore += 30;
      phoneFlags.add('พบเบอร์ VoIP ต่างประเทศ (+697/+698) อยู่ในเนื้อหาข้อความ');
    } else if (claimsOrg || hasUrgency) {
      phoneScore += 15;
      phoneFlags.add(
        'ข้อความอ้างหน่วยงานแต่ให้โทรกลับเบอร์มือถือ/เบอร์ส่วนตัว (${embeddedPhones.join(", ")}) แทนเบอร์ Call Center ทางการ',
      );
    }
  }
  if (phoneScore > 35) phoneScore = 35;

  // ------------------------------------------------------------------
  // FACTOR 2: LINK & CYBERATTACK PAYLOAD RULES (0–45)
  // ------------------------------------------------------------------
  var linkScore = 0;
  if (links.isNotEmpty) {
    linkScore += 25;
    linkFlags.add(
      'พบลิงก์แนบใน SMS (${links.length} ลิงก์) — ธนาคารและหน่วยงานรัฐจริงใช้กฎ Zero-Link SMS (ไม่ส่งลิงก์ให้กด)',
    );

    if (_shortenerRegex.hasMatch(trimmedBody)) {
      linkScore += 15;
      linkFlags.add('พบลิงก์ย่อหรือลิงก์พาออกแชท (bit.ly, lin.ee, wa.me, t.me) เพื่อซ่อนโดเมนปลายทางจริง');
    }
    if (_riskyTldRegex.hasMatch(trimmedBody)) {
      linkScore += 20;
      linkFlags.add('พบโดเมนความเสี่ยงสูง (.xyz, .top, .vip, .cc, .icu, .click, .tk ฯลฯ) ที่เว็บปลอมนิยมใช้');
    }
    if (_malwareExtRegex.hasMatch(trimmedBody)) {
      linkScore += 35;
      linkFlags.add('พบลิงก์ดาวน์โหลดไฟล์ติดตั้ง (.apk / .exe / .zip) — เสี่ยงมัลแวร์ดูดเงิน/ควบคุมเครื่องสูงสุด');
    }
    if (_ipUrlRegex.hasMatch(trimmedBody)) {
      linkScore += 25;
      linkFlags.add('ลิงก์ชี้ตรงไปยัง IP Address แทนชื่อโดเมนทางการ (สัญญาณ Phishing/Malware ชัดเจน)');
    }
    if (_punycodeOrAtRegex.hasMatch(trimmedBody)) {
      linkScore += 20;
      linkFlags.add('พบเทคนิคปลอมโดเมนแบบ Punycode (xn--) หรือซ่อนโฮสต์ด้วยเครื่องหมาย @');
    }

    // Check brand-lookalike / typosquatting hosts
    for (final link in links) {
      final host = _extractHost(link);
      if (host.isNotEmpty &&
          _brandTokensRegex.hasMatch(host) &&
          !_officialThaiDomainRegex.hasMatch(host)) {
        linkScore += 25;
        linkFlags.add('โดเมน "$host" แอบใส่ชื่อธนาคาร/หน่วยงานไทยโดยไม่ใช่เว็บไซต์ทางการ (Lookalike Domain)');
        break;
      }
    }
  }
  if (linkScore > 45) linkScore = 45;

  // ------------------------------------------------------------------
  // FACTOR 3: WORDING, SOCIAL ENGINEERING & CYBERATTACK RULES (0–45)
  // ------------------------------------------------------------------
  var wordScore = 0;
  final lex = scanMessage(trimmedBody);
  final detectedCategories = lex.categoriesHit.toList();

  if (lex.score > 0) {
    // Map lexicon score cleanly into 15..42 range so high-risk wording/cyberattack combos score properly.
    wordScore += (lex.score * 0.75).round().clamp(15, 42);
    if (detectedCategories.contains('cyberattack')) {
      wordScore += 8;
    }
    for (final h in lex.hits) {
      if (!matchedKeywords.contains(h.word)) {
        matchedKeywords.add(h.word);
      }
    }
    final catNames = detectedCategories
        .map((k) => kCategoryThaiLabels[k] ?? k)
        .join(', ');
    wordFlags.add('ตรงกับรูปแบบกลลวง/ภัยไซเบอร์: $catNames');
  }

  if (claimsOrg && hasUrgency) {
    wordScore += 15;
    wordFlags.add('ใช้คำแอบอ้างหน่วยงานร่วมกับจิตวิทยาเร่งรัดให้ตกใจหรือรีบตัดสินใจ');
  } else if (hasUrgency && links.isNotEmpty) {
    wordScore += 10;
    wordFlags.add('เร่งรัดให้รีบกดลิงก์ภายในเวลาจำกัด');
  }

  if (wordScore > 45) wordScore = 45;

  // ------------------------------------------------------------------
  // COMBINED RULE SCORE & GUIDANCE
  // ------------------------------------------------------------------
  final totalScore = (phoneScore + linkScore + wordScore).clamp(0, 100);
  final allFlags = [...phoneFlags, ...linkFlags, ...wordFlags];

  final SmsRiskLevel level;
  final String levelLabel;
  final String summary;

  if (totalScore >= 60) {
    level = SmsRiskLevel.danger;
    levelLabel = 'อันตราย / เสี่ยงสูง (ห้ามกดลิงก์และห้ามโทรกลับ)';
    summary =
        'กฎ 3 ปัจจัยตรวจพบสัญญาณอันตรายชัดเจน (เบอร์/ผู้ส่ง $phoneScore + ลิงก์ $linkScore + การใช้คำ $wordScore) '
        'ห้ามคลิกลิงก์ ห้ามติดตั้งไฟล์ .apk หรือแอปควบคุมหน้าจอ และห้ามบอกรหัส OTP/PIN เด็ดขาด';
  } else if (totalScore >= 30) {
    level = SmsRiskLevel.suspicious;
    levelLabel = 'เข้าข่ายหลอกลวง / ควรระวัง';
    summary =
        'พบสัญญาณเสี่ยงจากเบอร์ผู้ส่ง ลิงก์ หรือคำชวนเชื่อ อย่าเพิ่งทำรายการตามข้อความนี้ '
        'ให้เปิดแอปทางการหรือโทรเบอร์กลางของหน่วยงานด้วยตนเองก่อน';
  } else {
    level = SmsRiskLevel.safe;
    levelLabel = 'ยังไม่พบสัญญาณอันตรายชัดเจน (ปลอดภัยเบื้องต้น)';
    summary =
        'ไม่พบเบอร์เสี่ยง ลิงก์อันตราย หรือคำหลอกลวงเด่นชัด แต่หากเป็นคนแปลกหน้าควรใช้วิจารณญาณและไม่เปิดเผย OTP/PIN';
  }

  final isCyberattack = detectedCategories.contains('cyberattack') ||
      _malwareExtRegex.hasMatch(trimmedBody);

  final questions = isCyberattack
      ? const [
          'มีใครสั่งให้ดาวน์โหลดไฟล์ .apk ติดตั้ง AnyDesk/TeamViewer หรือเปิดสิทธิ์ Accessibility ใช่ไหม?',
          'มีคนขอให้แชร์หน้าจอ บอก PIN 6 หลัก เลขหลังบัตร CVV หรือรหัส OTP ใช่ไหม?',
          'ถ้าปิดเน็ต วางสาย แล้วโทรหาธนาคารด้วยเบอร์หลังบัตรหรือ AOC 1441 จะปลอดภัยกว่าไหม?',
        ]
      : const [
          'ฉันได้ทำธุรกรรม สั่งพัสดุ หรือมีคดีกับหน่วยงานที่อ้างในข้อความนี้จริงหรือไม่?',
          'ทำไมผู้ส่งจึงเป็นเบอร์แปลก/+697 หรือส่งลิงก์ให้กดแทนที่จะให้ตรวจสอบในแอปทางการ?',
          'หากลบข้อความนี้แล้วเปิดแอปทางการหรือโทรเบอร์ทางการที่หาเอง (หรือ 1441) จะปลอดภัยกว่าไหม?',
        ];

  final actions = isCyberattack
      ? const [
          'ห้ามติดตั้งไฟล์ .apk หรือแอปควบคุมหน้าจอ (AnyDesk / TeamViewer) และห้ามเปิดสิทธิ์ Accessibility',
          'หากเผลอติดตั้งหรือเปิดรีโมทแล้ว ให้เปิดโหมดเครื่องบิน/ปิด Wi-Fi ทันที แล้วรีบติดต่อธนาคารและโทร AOC 1441',
          'แจ้งบล็อกเบอร์/SMS มิจฉาชีพผ่านค่ายมือถือ (*1185#) หรือแอป DE-fence',
        ]
      : const [
          'ห้ามกดลิงก์ใน SMS และห้ามโทรกลับเบอร์มือถือที่แนบมาในข้อความ',
          'ตรวจสอบสถานะผ่านแอปทางการของธนาคาร/การไฟฟ้า/ขนส่งด้วยตนเอง',
          'แจ้งบล็อก SMS มิจฉาชีพผ่านค่ายมือถือ (เช่น AIS *1185#), แอป DE-fence หรือโทร AOC 1441',
        ];

  return SmsAnalysisResult(
    score: totalScore,
    phoneScore: phoneScore,
    linkScore: linkScore,
    wordScore: wordScore,
    senderType: senderType,
    senderTypeLabel: senderTypeLabel,
    level: level,
    levelLabel: levelLabel,
    summary: summary,
    extractedLinks: links,
    extractedPhones: embeddedPhones,
    phoneFlags: phoneFlags,
    linkFlags: linkFlags,
    wordFlags: wordFlags,
    redFlags: allFlags,
    matchedKeywords: matchedKeywords.take(10).toList(),
    detectedCategories: detectedCategories,
    reflectionQuestions: questions,
    recommendedActions: actions,
  );
}
