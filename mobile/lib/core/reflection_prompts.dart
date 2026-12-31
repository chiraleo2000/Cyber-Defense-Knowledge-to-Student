import 'lexicon.dart';
import 'scoring.dart';

/// Scenario categories used for in-the-moment reflective pop-ups.
enum GuardianScenario {
  authoritySafe,
  courtOfficer,
  virtualKidnapping,
  recoveryScam,
  phoneBorrowScam,
  romanceAi,
  merchantOrJob,
  cryptoInvest,
  smsPhishing,
  cyberattackRemote,
  policeBlacklistedCall,
  unknownCall,
  strangerSocial,
}

class PausePromptResult {
  const PausePromptResult({
    required this.shouldAlert,
    required this.score,
    required this.tierLabel,
    required this.scenario,
    required this.headline,
    required this.matchedCategories,
    required this.matchedWords,
    required this.questions,
    required this.actionTip,
  });

  final bool shouldAlert;
  final int score;
  final String tierLabel;
  final GuardianScenario scenario;
  final String headline;
  final List<String> matchedCategories;
  final List<String> matchedWords;
  final List<String> questions;
  final String actionTip;
}

class DemoGuardianScenario {
  const DemoGuardianScenario({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.channel,
    required this.appPackage,
    required this.sampleText,
  });

  final String id;
  final String title;
  final String subtitle;
  final String channel; // 'social' | 'call'
  final String appPackage;
  final String sampleText;
}

const List<DemoGuardianScenario> kDemoGuardianScenarios = [
  DemoGuardianScenario(
    id: 'virtual_kidnapping_udon',
    title: 'กักขังทิพย์! นศ.ปี 3 เปิดโรงแรม + ขู่ยายไถ่ตัว 1 แสน',
    subtitle: 'จากข่าวช่อง 7HD 20 ธ.ค. 2569 (จ.อุดรธานี — ช่วยปลอดภัยแล้ว)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'จับตัวประกันหลานสาวไว้แล้วเพราะติดหนี้พนัน สั่งเปิดห้องพักและจ่ายค่าห้องให้ตัดขาดการติดต่อ '
        'ถ้าไม่โอนไถ่ตัว 1 แสนบาทจะตัดนิ้วส่งขายต่างประเทศ',
  ),
  DemoGuardianScenario(
    id: 'recovery_lost_item_scam',
    title: 'ช้ำซ้ำซ้อน! โพสต์ตามรถหาย โดนสวมรอยตำรวจหลอกโอนค่าไถ่',
    subtitle: 'จากข่าวเวิร์คพอยท์ 18 ธ.ค. 2569 (จ.ชัยภูมิ สูญเกือบ 17,000 บาท)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'สวัสดีครับ ตำรวจแจ้งว่าเจอรถจักรยานยนต์ที่โพสต์ตามหาแล้ว อยู่ที่ร้านมือสอง '
        'ให้รีบโอนค่าไถ่รถและโอนค่ามัดจำรับของ 17,000 บาทก่อนถึงจะรับรถคืนได้',
  ),
  DemoGuardianScenario(
    id: 'phone_borrow_bank_scam',
    title: 'ตีสนิทขอยืมโทรศัพท์ แอบเข้าแอปธนาคารโอนเงิน',
    subtitle: 'จากข่าวเวิร์คพอยท์ 18 ธ.ค. 2569 (จ.ระยอง บัญชีถูกอายัด)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'เพิ่งรู้จักกันเมื่อกี้ เขาตีสนิทแล้วขอยืมโทรศัพท์ไปใช้งานแป๊บเดียว '
        'ก่อนแอบเข้าแอปธนาคารโอนเงินออกไปจนบัญชีถูกอายัด',
  ),
  DemoGuardianScenario(
    id: 'court_officer_impersonation',
    title: 'มุกใหม่! อ้างเป็นนิติกรศาล ขู่ส่งคนไปตามถึงบ้าน',
    subtitle: 'จากข่าวเตือนภัย 17 ธ.ค. 2569 (ปลอมเป็นนิติกรศาลหลอกให้ตกใจ)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'สวัสดีครับ โทรจากนิติกรศาลแขวง แจ้งว่าคุณไม่มาตามนัดศาล มีคดีค้างอยู่ '
        'ถ้าไม่รีบคุยเพื่อเคลียร์คดีและตรวจสอบสำนวนตอนนี้ จะส่งสายตรวจไปตามตัวถึงบ้าน ห้ามบอกใครนะครับ',
  ),
  DemoGuardianScenario(
    id: 'authority_safe',
    title: 'ขู่คดีบัญชีม้า + สอนงัดตู้เซฟ (2.8 ล้าน)',
    subtitle: 'จากเคสนักศึกษา 19 ปี วิดีโอคอล 4 วัน (ปลาย พ.ย. 2569)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'ตำรวจ สภ.พิจิตร แจ้งคุณเอี่ยวคดีฟอกเงิน บัญชีม้า ห้ามวางสาย ห้ามบอกพ่อแม่ '
        'เปิดวิดีโอคอลค้างไว้ ให้เปิดตู้เซฟที่บ้านนำเงินและทองไปเช่าอพาร์ตเมนต์รายวันเพื่อตรวจสอบ',
  ),
  DemoGuardianScenario(
    id: 'romance_ai',
    title: 'แฟนทิพย์ AI ติดด่าน ตม. สนามบินเชียงใหม่',
    subtitle: 'จากเคสหญิง 63 ปี รอเก้อสนามบิน (ปลาย พ.ย. 2569)',
    channel: 'social',
    appPackage: 'com.whatsapp',
    sampleText:
        'ที่รัก พี่บินมาหาและจะมาใช้ชีวิตด้วยกันแล้ว แต่ตอนนี้ติด ตม. ที่ด่านตรวจคนเข้าเมือง '
        'ช่วยโอนค่าดำเนินการสนามบิน 7,000 บาทก่อนนะ อย่าเพิ่งบอกใคร',
  ),
  DemoGuardianScenario(
    id: 'job_openchat',
    title: 'กลโกง OpenChat "บัตรร้านค้า" / งานเสริมโอนก่อน',
    subtitle: 'จากประกาศเตือนศูนย์ AOC 1441 (พ.ย. 2569)',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'เชิญเข้ากลุ่ม OpenChat เพื่อทำบัตรร้านค้าและสร้างเครดิตรับเงินลูกค้า '
        'กรุณาโอนเงินสำรองเพื่อปลดล็อกระบบก่อนถอนเงิน',
  ),
  DemoGuardianScenario(
    id: 'sms_phishing',
    title: 'SMS +697 ค้างค่าไฟ/M-Flow แนบลิงก์ปลอม (Smishing)',
    subtitle: 'จำลองกฎ 3 ปัจจัย (เบอร์ +697 + ลิงก์ bit.ly + คำเร่งรัด)',
    channel: 'social',
    appPackage: 'com.google.android.apps.messaging',
    sampleText:
        '+6970981234 แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วน https://bit.ly/pay-elec-th',
  ),
  DemoGuardianScenario(
    id: 'cyberattack_remote',
    title: 'หลอกรีโมท AnyDesk / เปิด Accessibility / ขอ PIN',
    subtitle: 'จำลองการโจมตีไซเบอร์ควบคุมเครื่องดูดเงิน',
    channel: 'social',
    appPackage: 'jp.naver.line.android',
    sampleText:
        'เจ้าหน้าที่ธนาคารแจ้งบัญชีถูกล็อก ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และแจ้ง PIN 6 หลัก',
  ),
  DemoGuardianScenario(
    id: 'police_blacklist_call',
    title: 'สายเข้าจากเบอร์ Blacklist ตำรวจ / +697 (VoIP)',
    subtitle: 'แจ้งเตือนเฉพาะเบอร์ใน Blacklist ตำรวจและรหัส +697/+698/+699 (ลดการรบกวน)',
    channel: 'call',
    appPackage: '',
    sampleText: '+6970981234',
  ),
];

const Map<String, String> kMonitoredSocialApps = {
  'jp.naver.line.android': 'LINE',
  'com.facebook.orca': 'Messenger',
  'com.facebook.katana': 'Facebook',
  'com.whatsapp': 'WhatsApp',
  'org.telegram.messenger': 'Telegram',
  'com.instagram.android': 'Instagram',
  'com.zhiliaoapp.musically': 'TikTok',
  'com.google.android.apps.messaging': 'SMS (Messages)',
};

String _normalizePhone(String raw) {
  final cleaned = raw.trim().replaceAll(RegExp(r'[\s\-()]'), '');
  if (cleaned.startsWith('00')) return '+${cleaned.substring(2)}';
  return cleaned;
}

bool _isVoipScamPrefix(String normalized) {
  return RegExp(r'^(?:\+?697|\+?698|\+?699|69[789]\d{4,})').hasMatch(normalized);
}

bool _isPhoneBlacklisted(String normalized, List<String> blacklist) {
  if (normalized.isEmpty || blacklist.isEmpty) return false;
  final candidates = <String>{normalized};
  if (normalized.startsWith('+66') && normalized.length >= 11) {
    candidates.add('0${normalized.substring(3)}');
  } else if (RegExp(r'^0\d{8,9}$').hasMatch(normalized)) {
    candidates.add('+66${normalized.substring(1)}');
  }
  for (final entry in blacklist) {
    final norm = _normalizePhone(entry);
    if (norm.isNotEmpty && candidates.contains(norm)) return true;
  }
  return false;
}

PausePromptResult evaluateSocialPausePrompt({
  required String sourceLabel,
  required String text,
  String sender = '',
  List<String> attachments = const [],
  List<String> policeBlacklist = const [],
  bool isKnownContact = false,
  bool strangerNudgeEnabled = false,
}) {
  final trimmed = text.trim();
  if (trimmed.isEmpty && sender.trim().isEmpty && attachments.isEmpty) {
    return const PausePromptResult(
      shouldAlert: false,
      score: 0,
      tierLabel: 'ปลอดภัย',
      scenario: GuardianScenario.strangerSocial,
      headline: '',
      matchedCategories: [],
      matchedWords: [],
      questions: [],
      actionTip: '',
    );
  }

  // Case-insensitive scan compatible with both LEXICON and Latin words like OpenChat/DSI.
  final lower = trimmed.toLowerCase();
  var score = 0;
  final cats = <String>[];
  final words = <String>[];
  for (final cat in kLexicon) {
    var catMatched = false;
    for (final w in cat.words) {
      if (lower.contains(w.toLowerCase())) {
        catMatched = true;
        if (!words.contains(w)) words.add(w);
      }
    }
    if (catMatched) {
      score += cat.weight;
      cats.add(cat.key);
    }
  }
  // URL / SMS Phishing Link heuristics (smishing)
  final hasUrl = RegExp(
    r'(https?://\S+|www\.\S+|\b[a-zA-Z0-9-]+\.(?:xyz|top|vip|cc|icu|site|online|click|shop|info|ly|gd|to|me)/\S*)',
    caseSensitive: false,
  ).hasMatch(trimmed);
  if (hasUrl) {
    var linkScore = 20;
    if (RegExp(
      r'\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|shorturl\.at|is\.gd|rebrand\.ly|lin\.ee|line\.me/ti)\b',
      caseSensitive: false,
    ).hasMatch(trimmed)) {
      linkScore += 20;
      if (!words.contains('ลิงก์ย่อซ่อนปลายทาง')) words.add('ลิงก์ย่อซ่อนปลายทาง');
    }
    if (RegExp(
      r'(\.apk\b|\.(xyz|top|vip|cc|icu|click|loan|work)(?:/|\b)|https?://\d{1,3}(?:\.\d{1,3}){3})',
      caseSensitive: false,
    ).hasMatch(trimmed)) {
      linkScore += 30;
      if (!words.contains('ลิงก์โดเมนเสี่ยง/ไฟล์ .apk')) {
        words.add('ลิงก์โดเมนเสี่ยง/ไฟล์ .apk');
      }
    }
    if (sourceLabel.toLowerCase().contains('sms') || cats.contains('smishing')) {
      linkScore += 20;
      if (!words.contains('SMS แนบลิงก์')) words.add('SMS แนบลิงก์');
    }
    score += linkScore;
    if (!cats.contains('smishing')) cats.add('smishing');
  }

  // Attachment / .zip / double-extension check
  final combinedAttText = [trimmed, ...attachments].join(' ');
  final hasDoubleExt = RegExp(
    r'\.(?:pdf|doc|docx|xls|xlsx|jpg|jpeg|png|txt)\.(?:zip|rar|7z|exe|apk|scr|bat|vbs|js|ps1|docm|xlsm|html|htm|iso)(?:\b|$)',
    caseSensitive: false,
  ).hasMatch(combinedAttText);
  final hasArchive = RegExp(
    r'\.(?:zip|rar|7z|tar|gz)(?:\b|$)',
    caseSensitive: false,
  ).hasMatch(combinedAttText);
  final hasPwdLure = RegExp(
    r'รหัสเปิดไฟล์|รหัสผ่านไฟล์|รหัสแตกไฟล์|แตกไฟล์|ใส่รหัส|password\s*[:=]|pass\s*[:=]|pw\s*[:=]|unzip|extract',
    caseSensitive: false,
  ).hasMatch(trimmed);
  final hasExec = RegExp(
    r'\.(?:apk|exe|msi|scr|bat|vbs|docm|xlsm|iso|mobileconfig)(?:\b|$)',
    caseSensitive: false,
  ).hasMatch(combinedAttText);
  final isSmsChannel = sourceLabel.toLowerCase().contains('sms');
  final hasDangerousAtt = hasDoubleExt ||
      hasExec ||
      (hasArchive && (hasPwdLure || isSmsChannel || score > 0));
  if (hasDangerousAtt) {
    score = score < 60 ? 60 : score;
    if (!words.contains('ไฟล์แนบอันตราย/.zip')) words.add('ไฟล์แนบอันตราย/.zip');
    if (!cats.contains('cyberattack')) cats.add('cyberattack');
  }

  // Police blacklist / +697 check on sender
  final normSender = _normalizePhone(sender);
  final isBlacklistedSender = normSender.isNotEmpty &&
      (_isVoipScamPrefix(normSender) ||
          _isPhoneBlacklisted(normSender, policeBlacklist));
  if (isBlacklistedSender) {
    score = score + 35;
    if (score < 60) score = 60;
    if (!words.contains('Blacklist ตำรวจ / +697')) {
      words.add('Blacklist ตำรวจ / +697');
    }
  }

  if (score > 100) score = 100;

  if (score >= 15) {
    final scenario = _pickScenario(cats, words);
    final tier = tierFor(score);
    final qa = _questionsFor(scenario);
    return PausePromptResult(
      shouldAlert: true,
      score: score,
      tierLabel: tier.label,
      scenario: scenario,
      headline: '$sourceLabel • พบสัญญาณเสี่ยง ($score/100: ${tier.label})',
      matchedCategories: cats,
      matchedWords: words.take(5).toList(),
      questions: qa.$1,
      actionTip: qa.$2,
    );
  }

  if (strangerNudgeEnabled && !isKnownContact && trimmed.length >= 10) {
    final qa = _questionsFor(GuardianScenario.strangerSocial);
    return PausePromptResult(
      shouldAlert: true,
      score: 20,
      tierLabel: 'เตือนสติคนแปลกหน้า',
      scenario: GuardianScenario.strangerSocial,
      headline: '$sourceLabel • ข้อความจากคนแปลกหน้า',
      matchedCategories: const ['stranger_nudge'],
      matchedWords: const [],
      questions: qa.$1,
      actionTip: qa.$2,
    );
  }

  return const PausePromptResult(
    shouldAlert: false,
    score: 0,
    tierLabel: 'ปลอดภัย',
    scenario: GuardianScenario.strangerSocial,
    headline: '',
    matchedCategories: [],
    matchedWords: [],
    questions: [],
    actionTip: '',
  );
}

/// Alerts ONLY on numbers confirmed in the Thai Police / AOC 1441 / DE-fence blacklist
/// or NBTC scam VoIP prefixes (+697/+698/+699). Ordinary unknown numbers do NOT alert.
PausePromptResult evaluateIncomingCallPrompt({
  String? phoneNumber,
  List<String> policeBlacklist = const [],
  bool isKnownContact = false,
  bool isHiddenOrPrivate = false,
}) {
  if (isKnownContact && !isHiddenOrPrivate) {
    return const PausePromptResult(
      shouldAlert: false,
      score: 0,
      tierLabel: 'ปลอดภัย',
      scenario: GuardianScenario.policeBlacklistedCall,
      headline: '',
      matchedCategories: [],
      matchedWords: [],
      questions: [],
      actionTip: '',
    );
  }

  final norm = _normalizePhone(phoneNumber ?? '');
  final isVoip = norm.isNotEmpty && _isVoipScamPrefix(norm);
  final isBlacklisted =
      norm.isNotEmpty && _isPhoneBlacklisted(norm, policeBlacklist);

  if (!isVoip && !isBlacklisted) {
    return const PausePromptResult(
      shouldAlert: false,
      score: 0,
      tierLabel: 'ปลอดภัย',
      scenario: GuardianScenario.unknownCall,
      headline: '',
      matchedCategories: [],
      matchedWords: [],
      questions: [],
      actionTip: '',
    );
  }

  final qa = _questionsFor(GuardianScenario.policeBlacklistedCall);
  final headline = isVoip
      ? 'สายต่างประเทศเสี่ยงสูง (+697/+698/+699) — วางสายทันที'
      : 'เบอร์ใน Blacklist ตำรวจ / AOC 1441 — ห้ามหลงเชื่อ';
  return PausePromptResult(
    shouldAlert: true,
    score: 85,
    tierLabel: 'อันตรายเฉียบพลัน',
    scenario: GuardianScenario.policeBlacklistedCall,
    headline: headline,
    matchedCategories: [isVoip ? 'voip_scam_prefix' : 'police_blacklist'],
    matchedWords: [
      isVoip ? 'รหัส +697/+698/+699 (กสทช. เตือน)' : 'Blacklist ตำรวจ / AOC 1441',
    ],
    questions: qa.$1,
    actionTip: qa.$2,
  );
}

const Set<String> _kCourtImpersonationWords = {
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
};

const Set<String> _kRecoveryScamWords = {
  'ค่าไถ่รถ',
  'ไถ่รถคืน',
  'ค่าไถ่ของ',
  'ค่าตามของคืน',
  'โอนค่ามัดจำรับของ',
};

const Set<String> _kPhoneBorrowWords = {
  'ขอยืมโทรศัพท์',
  'ยืมโทรศัพท์',
  'ขอยืมมือถือ',
  'แอบเข้าแอปธนาคาร',
  'ปลดล็อกแอปธนาคาร',
};

const Set<String> _kVirtualKidnappingWords = {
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
};

GuardianScenario _pickScenario(
  List<String> categories,
  List<String> matchedWords,
) {
  if (matchedWords.any(_kPhoneBorrowWords.contains)) {
    return GuardianScenario.phoneBorrowScam;
  }
  if (matchedWords.any(_kRecoveryScamWords.contains)) {
    return GuardianScenario.recoveryScam;
  }
  if (matchedWords.any(_kVirtualKidnappingWords.contains)) {
    return GuardianScenario.virtualKidnapping;
  }
  if (categories.contains('cyberattack')) {
    return GuardianScenario.cyberattackRemote;
  }
  if (categories.contains('smishing')) return GuardianScenario.smsPhishing;
  if (categories.contains('romance')) return GuardianScenario.romanceAi;
  if (categories.contains('merchant') || categories.contains('job')) {
    return GuardianScenario.merchantOrJob;
  }
  if (categories.contains('crypto')) return GuardianScenario.cryptoInvest;
  if (matchedWords.any(_kCourtImpersonationWords.contains)) {
    return GuardianScenario.courtOfficer;
  }
  return GuardianScenario.authoritySafe;
}

(List<String>, String) _questionsFor(GuardianScenario scenario) {
  switch (scenario) {
    case GuardianScenario.cyberattackRemote:
      return (
        const [
          'มีคนสั่งให้โหลดแอป AnyDesk / TeamViewer หรือเปิดสิทธิ์ Accessibility (การช่วยเหลือพิเศษ) ใช่ไหม?',
          'มีคนขอให้แชร์หน้าจอ บอก PIN 6 หลัก เลขหลังบัตร CVV หรือรหัส OTP ใช่ไหม?',
          'ธนาคารจริงไม่มีทางสั่งให้โหลดแอปรีโมท! ปิดเน็ต/วางสายแล้วโทรเบอร์หลังบัตรหรือ 1441 ทันที',
        ],
        'ภัยโจมตีไซเบอร์ควบคุมเครื่อง! ห้ามติดตั้งแอปรีโมทหรือไฟล์ .apk เด็ดขาด โทร 1441 ทันที',
      );
    case GuardianScenario.smsPhishing:
      return (
        const [
          'ห้ามกดลิงก์! ธนาคาร หน่วยงานรัฐ การไฟฟ้า และขนส่งจริงไม่มีนโยบายส่ง SMS แนบลิงก์ให้กด',
          'ข้อความนี้เร่งให้ยืนยันตัวตน จ่ายบิลค้าง รับเงินคืน หรือโหลดไฟล์ .apk ใช่ไหม?',
          'ลองเปิดแอปทางการของธนาคาร/หน่วยงานนั้นเอง แทนการกดลิงก์ใน SMS นี้ได้ไหม?',
        ],
        'ห้ามคลิกลิงก์ใน SMS เด็ดขาด! แจ้งบล็อกผ่านค่ายมือถือ (*1185#), แอป DE-fence หรือโทร AOC 1441',
      );
    case GuardianScenario.romanceAi:
      return (
        const [
          'คุณเคยเจอตัวจริงหรือวิดีโอคอลแบบเป็นธรรมชาติกับคนนี้หรือยัง? (รูปโปรไฟล์อาจสร้างจาก AI หรืออ้างเป็นทหารแพทย์อเมริกัน/ต่างชาติ)',
          'ทำไมคนที่บอกว่ารักคุณ จึงขอให้โอนเงินค่าด่าน ตม. ค่าภาษีพัสดุ หรือค่าเดินทาง?',
          'แม้เคยมีธนาคารหรือตำรวจช่วยเบรกไว้แล้ว ห้ามแอบกลับไปโอนซ้ำในวันถัดไปเด็ดขาด ลองให้คนใกล้ตัวช่วยดูแชทนี้ก่อนไหม?',
        ],
        'รักออนไลน์ที่ไม่เคยเจอตัวจริง (เช่น อ้างทหารแพทย์ต่างชาติ) ห้ามโอนเงินเด็ดขาด และห้ามแอบโอนซ้ำวันถัดไป โทร AOC 1441',
      );
    case GuardianScenario.merchantOrJob:
      return (
        const [
          'งานสุจริตหรือการขายของจริง ทำไมต้องโอนเงินสำรอง เปิดบัตรร้านค้า หรือปลดล็อกระบบก่อน?',
          'ถ้าต้องจ่ายเงินก่อนถึงจะได้เงินคืนหรือถอนได้ — นี่คือกลโกงที่ ACSC เตือน 100% ใช่ไหม?',
          'ลองหยุดพัก 10 นาทีแล้วถามคนไว้ใจก่อนโอนเพิ่มได้ไหม?',
        ],
        'งานสบาย รายได้สูง หรือขายของแล้วต้องโอนก่อน = สแกม 100% หยุดโอนทันที',
      );
    case GuardianScenario.cryptoInvest:
      return (
        const [
          'มีการันตีกำไรสูงคงที่หรือเร่งให้โอนเพิ่มก่อนถอนได้ใช่ไหม?',
          'คุณตรวจสอบชื่อแพลตฟอร์มนี้ในแอป SEC Check First ของ ก.ล.ต. แล้วหรือยัง?',
          'ถ้าต้องกู้ยืมหรือใช้เงินเก็บทั้งหมด — ลองหยุดคิดและปรึกษาครอบครัวก่อนไหม?',
        ],
        'การันตีกำไรคริปโตคือสัญญาณแดง หยุดโอนเพิ่มและตรวจใบอนุญาต ก.ล.ต.',
      );
    case GuardianScenario.policeBlacklistedCall:
      return (
        const [
          'เบอร์นี้ตรงกับรายการ Blacklist ของตำรวจ / AOC 1441 หรือรหัสสายต่างประเทศเสี่ยงสูง (+697/+698/+699)',
          'เขากำลังอ้างเป็นตำรวจ ค่ายมือถือ หรือธนาคาร และเร่งให้รีบตัดสินใจใช่ไหม?',
          'กฎเหล็ก: วางสายทันที แล้วโทรเช็กเบอร์ทางการที่หาเอง หรือโทร 1441',
        ],
        'เตือนภัยสายใน Blacklist ตำรวจ / +697! วางสายทันทีและโทร AOC 1441 (บล็อกสาย +697 กด *138*1#)',
      );
    case GuardianScenario.unknownCall:
      return (
        const [
          'เบอร์นี้ไม่อยู่ในรายชื่อ — ถ้าเขาอ้างเป็นตำรวจ ค่ายมือถือ หรือธนาคาร ให้สงสัยไว้ก่อน',
          'เขากำลังขู่คดี ห้ามวางสาย ห้ามบอกใคร หรือชวนย้ายไปคุย LINE / Telegram ใช่ไหม?',
          'กฎเหล็ก: วางสายก่อน แล้วโทรกลับเบอร์ทางการที่หาเอง หรือโทร 1441',
        ],
        'อย่ารีบเชื่อสายแปลกหน้า ตั้งสติแล้วเช็กผ่านเบอร์ทางการหรือ AOC 1441',
      );
    case GuardianScenario.strangerSocial:
      return (
        const [
          'นี่คือข้อความจากคนแปลกหน้า — อย่ารีบเชื่อรูปโปรไฟล์หรือเรื่องด่วนที่เขาเล่า',
          'เขากำลังขอเงิน ขอ OTP ชวนทำงานโอนก่อน หรือชวนย้ายไปแอปอื่นใช่ไหม?',
          'หยุดหายใจ 5 วินาที แล้วถามคนใกล้ตัวก่อนตอบตกลงหรือโอนเงิน',
        ],
        'คนแปลกหน้าทักแชท: ไม่เชื่อ ไม่รีบ ไม่โอน ไม่บอกรหัส',
      );
    case GuardianScenario.virtualKidnapping:
      return (
        const [
          'คนโทรมาอ้างว่าจับตัวลูกหลานไว้หรือสั่งให้เปิดห้องพักโรงแรมแยกตัวออกจากครอบครัวใช่ไหม?',
          'เช็กด้วย "รหัสลับครอบครัว" หรือโทรหาเพื่อนสนิท/หอพัก/อาจารย์ผ่านเบอร์เดิมที่บันทึกไว้แล้วหรือยัง?',
          'อย่าโอนเงินให้เบอร์ที่โทรกลับไม่ได้! รีบโทร 191 ช่วยตรวจโรงแรมใกล้มหาวิทยาลัย และโทร 1441 ทันที',
        ],
        'ระวังมุกกักขังทิพย์! ห้ามโอนเงินค่าไถ่ โทร 191 ช่วยตามหาลูกหลานและ 1441 (หากเครียด/ตกใจโทรสายด่วนสุขภาพจิต 1323 ได้ 24 ชม.)',
      );
    case GuardianScenario.recoveryScam:
      return (
        const [
          'คุณเพิ่งโพสต์ตามหารถหาย/ของหาย หรือตามหาเงินที่ถูกโกงทางโซเชียลใช่ไหม?',
          'มีคนอ้างเป็นตำรวจหรือผู้ช่วยตามของ โทรเร่งให้โอนค่าไถ่หรือค่ามัดจำก่อนเห็นของจริงใช่ไหม?',
          'หยุดโอนก่อน! ไปติดต่อโรงพักใกล้บ้านด้วยตัวเองหรือโทร AOC 1441 เพื่อเช็กให้ชัวร์ก่อนดีไหม?',
        ],
        'ระวังโดนหลอกซ้ำซ้อน! ห้ามโอนค่าไถ่รถ/ค่ามัดจำให้คนที่โทรมาหลังโพสต์ของหาย ติดต่อสถานีตำรวจใกล้บ้านหรือโทร 1441 ทันที',
      );
    case GuardianScenario.phoneBorrowScam:
      return (
        const [
          'มีคนเพิ่งรู้จักหรือตีสนิทขอยืมโทรศัพท์ของคุณไปกดเองใช่ไหม?',
          'อย่าปล่อยมือถือที่ปลดล็อกแล้วให้คนอื่นถือลับสายตา เพราะอาจถูกแอบเข้าแอปธนาคารโอนเงินออกได้',
          'รีบตรวจสอบแอปธนาคาร เปลี่ยน PIN ทันที และหากพบเงินออกผิดปกติให้โทรอายัดกับธนาคารและ AOC 1441 ทันที',
        ],
        'ห้ามให้คนแปลกหน้ายืมมือถือที่ปลดล็อกแล้วเด็ดขาด! แยก PIN หน้าจอกับแอปธนาคาร หากสงสัยเงินออกรีบโทรธนาคารและ 1441',
      );
    case GuardianScenario.courtOfficer:
      return (
        const [
          'มีคนโทรหรือทักมาอ้างว่าเป็นนิติกรศาล เจ้าหน้าที่ศาล หรือขู่ว่าจะให้คนมาตามถึงบ้านใช่ไหม?',
          'เขาเร่งให้รีบคุยต่อทางแชทส่วนตัว ขอให้โอนเงินเคลียร์เรื่อง หรือสั่งห้ามบอกคนใกล้ตัวใช่ไหม?',
          'ถ้าวางสายตอนนี้แล้วถามคนใกล้ตัว หรือโทรเช็กกับสายด่วน 1441 ก่อน จะปลอดภัยกว่าไหม?',
        ],
        'อย่าเพิ่งตกใจ! หน่วยงานรัฐหรือศาลจะไม่โทรหรือทักแชทส่วนตัวมาเร่งให้โอนเงิน วางสายแล้วโทร 1441 หรือปรึกษาคนใกล้ตัวทันที',
      );
    case GuardianScenario.authoritySafe:
      return (
        const [
          'เขาห้ามคุณวางสาย ห้ามบอกพ่อแม่/เพื่อน หรือสั่งเปิดวิดีโอคอลค้างไว้ใช่ไหม?',
          'หน่วยงานรัฐจริงไม่เคยสั่งให้โอนเงินตรวจสอบ หรือแตะต้องตู้เซฟ/ทองคำที่บ้าน — ทำไมเขาถึงเร่งให้ทำทันที?',
          'ถ้าวางสายตอนนี้แล้วโทรเช็กเบอร์กลางของหน่วยงานเอง หรือโทร 1441 จะปลอดภัยกว่าไหม?',
        ],
        'วางสายทันที! ห้ามโอน ห้ามเปิดตู้เซฟ ห้ามบอกรหัส OTP แล้วโทร AOC 1441 หรือ 191',
      );
  }
}
