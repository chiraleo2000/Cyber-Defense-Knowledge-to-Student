import 'lexicon.dart';

/// 3-level SMS & Email phishing risk classification.
enum SmsRiskLevel {
  safe,
  suspicious,
  danger,
}

enum AttachmentVerdict {
  safe,
  suspicious,
  danger,
}

enum SenderType {
  none,
  officialHotline,
  policeBlacklisted,
  nbtcVoipScamPrefix,
  foreignNumber,
  thaiMobile,
  alphanumericBrand,
  emailOfficial,
  emailNormal,
  emailSuspicious,
}

class AttachmentAnalysis {
  const AttachmentAnalysis({
    required this.fileName,
    required this.ext,
    required this.score,
    required this.verdict,
    required this.verdictLabel,
    required this.hasDoubleExtension,
    required this.isPasswordProtectedLure,
    required this.tags,
    required this.reasons,
  });

  final String fileName;
  final String ext;
  final int score;
  final AttachmentVerdict verdict;
  final String verdictLabel;
  final bool hasDoubleExtension;
  final bool isPasswordProtectedLure;
  final List<String> tags;
  final List<String> reasons;
}

class SmsSample {
  const SmsSample({
    required this.label,
    required this.sender,
    required this.body,
    this.channel = 'sms',
    this.attachments = const [],
  });

  final String label;
  final String sender;
  final String body;
  final String channel;
  final List<String> attachments;
}

class SmsAnalysisResult {
  const SmsAnalysisResult({
    required this.score,
    required this.phoneScore,
    required this.linkScore,
    required this.wordScore,
    required this.channel,
    required this.isPoliceBlacklisted,
    required this.senderType,
    required this.senderTypeLabel,
    required this.level,
    required this.levelLabel,
    required this.summary,
    required this.extractedLinks,
    required this.attachmentAnalyses,
    required this.hasDangerousAttachment,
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
  final String channel; // 'sms' | 'email'
  final bool isPoliceBlacklisted;
  final SenderType senderType;
  final String senderTypeLabel;
  final SmsRiskLevel level;
  final String levelLabel;
  final String summary;
  final List<String> extractedLinks;
  final List<AttachmentAnalysis> attachmentAnalyses;
  final bool hasDangerousAttachment;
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
    label: 'ลิงก์ปลอมแจกของขวัญปีใหม่ / คูปอง',
    sender: '0987654321',
    body:
        'ยินดีด้วย! คุณได้รับสิทธิ์แจกของขวัญปีใหม่และคูปองส่วนลดปีใหม่ 2,000 บาท กดรับเงินฟรีส่งท้ายปีภายในวันนี้ https://newyear-gift-th.vip/claim',
  ),
  SmsSample(
    label: 'อีเมลปลอมแนบไฟล์ .pdf.zip + รหัสเปิดไฟล์',
    sender: 'billing@kbank-notice-th.xyz',
    channel: 'email',
    attachments: ['ใบแจ้งหนี้_2569.pdf.zip'],
    body:
        'แจ้งเตือนยอดค้างชำระด่วน กรุณาแตกไฟล์เอกสารที่แนบมา รหัสเปิดไฟล์: 2569 และยืนยันตัวตนภายในวันนี้',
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
    label: 'กักขังทิพย์! ขู่ญาติจับตัวหลานติดหนี้พนัน',
    sender: '+6970819999',
    body:
        'จับตัวประกันหลานสาวไว้แล้วเพราะติดหนี้พนัน สั่งเปิดห้องพักและตัดขาดการติดต่อ ต้องโอนไถ่ตัว 100,000 บาทภายในวันนี้ หากไม่โอนจะตัดนิ้วส่งขายต่างประเทศ ไม่รับรองความปลอดภัย',
  ),
  SmsSample(
    label: 'SMS ธนาคารจริง (แจ้งยอดปกติ ไม่มีลิงก์)',
    sender: 'KBank',
    body:
        'บัญชี x-1234 รับโอน 1,500.00 บาท วันที่ 31/12/69 เวลา 09:15 น. ยอดคงเหลือ 12,450.00 บาท',
  ),
  SmsSample(
    label: 'อีเมลมหาวิทยาลัยจริง + ไฟล์ .pdf',
    sender: 'registrar@ku.ac.th',
    channel: 'email',
    attachments: ['ตารางสอบปลายภาค_2569.pdf'],
    body:
        'แจ้งนักศึกษาตรวจสอบตารางสอบปลายภาคตามไฟล์ PDF ที่แนบมา หรือดูรายละเอียดได้ที่ https://reg.ku.ac.th',
  ),
];

// ===== FACTOR 1: PHONE NUMBER, BLACKLIST & EMAIL SENDER PATTERNS =====
final _nbtcVoipScamRegex = RegExp(r'^(?:\+?697|\+?698|\+?699|69[789]\d{4,})');
final _thaiMobileSenderRegex = RegExp(r'^(0[689]\d{8}|\+66[689]\d{8})$');
final _foreignSenderRegex = RegExp(r'^\+(?!66)\d{5,15}$');
final _officialShortcodeRegex = RegExp(r'^(1441|191|1155|1599|1213|1185|1111)$');
final _embeddedPhoneRegex = RegExp(
  r'(\+69[789][\d\s-]{4,12}|\+\d{1,3}[\d\s-]{6,14}|0[689]\d[\s-]?\d{3}[\s-]?\d{4})',
);

const _kFreeEmailDomains = {
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'yahoo.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
};

final _orgImpersonationEmailRegex = RegExp(
  r'kbank|kasikorn|scb|ktb|krungthai|bbl|bangkokbank|ttb|gsb|baac|truemoney|thaipost|mflow|mea|pea|police|dsi|court|coj|rd\.go|ศาล|นิติกร|ตำรวจ|สรรพากร|การไฟฟ้า|ธนาคาร|ปปง',
  caseSensitive: false,
);

// ===== FACTOR 2: LINK & ATTACHMENT PATTERNS =====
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
  r'(\.(?:apk|exe|msi|scr|bat|vbs|zip|rar|7z)(?:\?|$|\s|\b))',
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

final _fileNameRegex = RegExp(
  r'([^\s"' "'" r'<>\\/|:*?@]+\.(?:pdf|docx|docm|doc|xlsx|xlsm|xls|pptx|pptm|ppt|jpg|jpeg|png|txt|csv|zip|rar|7z|tar|gz|apk|exe|msi|scr|bat|cmd|vbs|js|jse|ps1|hta|jar|iso|img|lnk|mobileconfig|ipa|html|htm|svg|xhtml))(?:\b|$)',
  caseSensitive: false,
);

final _passwordLureRegex = RegExp(
  r'รหัสเปิดไฟล์|รหัสผ่านไฟล์|รหัสแตกไฟล์|แตกไฟล์|ใส่รหัส|password\s*[:=]|pass\s*[:=]|pw\s*[:=]|unzip|extract',
  caseSensitive: false,
);

const _kArchiveExts = {'zip', 'rar', '7z', 'tar', 'gz'};
const _kExecExts = {
  'apk',
  'exe',
  'msi',
  'scr',
  'bat',
  'cmd',
  'vbs',
  'js',
  'jse',
  'ps1',
  'hta',
  'jar',
  'docm',
  'xlsm',
  'pptm',
  'iso',
  'img',
  'lnk',
  'mobileconfig',
  'ipa',
};
const _kActiveWebExts = {'html', 'htm', 'svg', 'xhtml'};
const _kDecoyDocExts = {
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'jpg',
  'jpeg',
  'png',
  'txt',
  'csv',
};
const _kRiskyTldSet = {
  'xyz',
  'top',
  'vip',
  'cc',
  'icu',
  'click',
  'loan',
  'work',
  'site',
  'online',
  'shop',
  'buzz',
  'cfd',
  'sbs',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'pw',
  'monster',
};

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
  'smishing': 'SMS/อีเมลหลอกลวง (Smishing/Phishing)',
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

String _normalizePhone(String raw) {
  final cleaned = raw.trim().replaceAll(RegExp(r'[\s\-()]'), '');
  if (cleaned.startsWith('00')) return '+${cleaned.substring(2)}';
  return cleaned;
}

bool _isInPoliceBlacklist(String rawPhone, List<String> blacklist) {
  final normalized = _normalizePhone(rawPhone);
  if (normalized.isEmpty) return false;
  if (_nbtcVoipScamRegex.hasMatch(normalized)) return true;
  if (blacklist.isEmpty) return false;
  final variants = <String>{normalized};
  if (normalized.startsWith('+66') && normalized.length >= 11) {
    variants.add('0${normalized.substring(3)}');
  } else if (RegExp(r'^0\d{8,9}$').hasMatch(normalized)) {
    variants.add('+66${normalized.substring(1)}');
  }
  for (final entry in blacklist) {
    final normEntry = _normalizePhone(entry);
    if (normEntry.isNotEmpty && variants.contains(normEntry)) return true;
  }
  return false;
}

String _extractHost(String url) {
  var cleaned = url
      .replaceAll(RegExp(r'^hxxps?://', caseSensitive: false), 'https://')
      .replaceAll('[.]', '.');
  if (!cleaned.contains('://')) cleaned = 'https://$cleaned';
  final uri = Uri.tryParse(cleaned);
  return (uri?.host ?? '').toLowerCase();
}

List<String> _extractFileNames(String text) {
  final found = <String>{};
  for (final match in _fileNameRegex.allMatches(text)) {
    final start = match.start;
    final prev = start > 0 ? text[start - 1] : '';
    final candidate = match.group(1)!.trim();
    final prefix = text.substring(start > 8 ? start - 8 : 0, start);
    final isUrlPath = prev == '/' || prev == '@' || prefix.contains('://');
    if (!isUrlPath && candidate.length >= 4 && !candidate.startsWith('.')) {
      found.add(candidate);
    }
  }
  return found.toList();
}

AttachmentAnalysis _inspectAttachment(
  String fileName, {
  required String channel,
  required String bodyText,
  required bool hasScamWording,
}) {
  final base = fileName.trim().split(RegExp(r'[\\/]')).last;
  final clean = base.split(RegExp(r'[?#]')).first;
  final segments = clean.toLowerCase().split('.');
  final ext = segments.length >= 2 ? segments.last : '';
  final prevExt = segments.length >= 3 ? segments[segments.length - 2] : '';
  final pwdLure = _passwordLureRegex.hasMatch(bodyText);

  final isDangerousFinal = _kExecExts.contains(ext) ||
      _kArchiveExts.contains(ext) ||
      _kActiveWebExts.contains(ext);
  final hasDoubleExt = _kDecoyDocExts.contains(prevExt) && isDangerousFinal;

  if (hasDoubleExt) {
    return AttachmentAnalysis(
      fileName: clean,
      ext: ext,
      score: 95,
      verdict: AttachmentVerdict.danger,
      verdictLabel: 'ไฟล์แนบอันตราย / เสี่ยงมัลแวร์หรือฟิชชิ่งสูง',
      hasDoubleExtension: true,
      isPasswordProtectedLure: pwdLure && _kArchiveExts.contains(ext),
      tags: ['นามสกุลซ้อนหลอกตา', '.$prevExt.$ext'],
      reasons: [
        'ไฟล์ "$clean" ใช้นามสกุลซ้อน (.$prevExt.$ext) เพื่อหลอกตาว่าเป็นเอกสารทั่วไป',
      ],
    );
  }
  if (_kExecExts.contains(ext)) {
    return AttachmentAnalysis(
      fileName: clean,
      ext: ext,
      score: 90,
      verdict: AttachmentVerdict.danger,
      verdictLabel: 'ไฟล์แนบอันตราย / เสี่ยงมัลแวร์หรือฟิชชิ่งสูง',
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['ไฟล์ติดตั้ง/สคริปต์/มาโคร', '.$ext'],
      reasons: [
        'ไฟล์นามสกุล .$ext สามารถติดตั้งมัลแวร์หรือรันคำสั่งอันตรายได้ ห้ามเปิดเด็ดขาด',
      ],
    );
  }
  if (_kArchiveExts.contains(ext)) {
    if (pwdLure || channel == 'sms' || hasScamWording) {
      return AttachmentAnalysis(
        fileName: clean,
        ext: ext,
        score: pwdLure ? 85 : 80,
        verdict: AttachmentVerdict.danger,
        verdictLabel: 'ไฟล์แนบอันตราย / เสี่ยงมัลแวร์หรือฟิชชิ่งสูง',
        hasDoubleExtension: false,
        isPasswordProtectedLure: pwdLure,
        tags: [
          'ไฟล์บีบอัดเสี่ยงสูง',
          '.$ext',
          if (pwdLure) 'ล่อให้ใส่รหัสเปิดไฟล์',
        ],
        reasons: [
          pwdLure
              ? 'พบการส่งไฟล์บีบอัดคู่กับรหัสเปิด/แตกไฟล์ ซึ่งมิจฉาชีพใช้หลบระบบสแกนไวรัส'
              : 'ไฟล์บีบอัด .$ext แนบมากับ SMS หรือข้อความที่มีสัญญาณหลอกลวง',
        ],
      );
    }
    return AttachmentAnalysis(
      fileName: clean,
      ext: ext,
      score: 20,
      verdict: AttachmentVerdict.suspicious,
      verdictLabel: 'ไฟล์แนบควรตรวจสอบก่อนเปิด',
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['ไฟล์บีบอัด (ตรวจสอบผู้ส่ง)', '.$ext'],
      reasons: [
        'ไฟล์ .$ext อาจซ่อนไฟล์อันตรายไว้ข้างใน — หากไม่รู้จักผู้ส่งห้ามแตกไฟล์',
      ],
    );
  }
  if (_kActiveWebExts.contains(ext)) {
    final looksPhish = hasScamWording ||
        RegExp(
          r'login|signin|verify|invoice|tax|otp|kbank|scb|court|ใบแจ้งหนี้|ภาษี|ยืนยันตัวตน',
          caseSensitive: false,
        ).hasMatch('$clean $bodyText');
    return AttachmentAnalysis(
      fileName: clean,
      ext: ext,
      score: looksPhish ? 65 : 30,
      verdict:
          looksPhish ? AttachmentVerdict.danger : AttachmentVerdict.suspicious,
      verdictLabel: looksPhish
          ? 'ไฟล์แนบอันตราย / เสี่ยงหน้าเว็บฟิชชิ่งปลอม'
          : 'ไฟล์แนบควรตรวจสอบก่อนเปิด',
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['ไฟล์หน้าเว็บ/SVG', '.$ext'],
      reasons: [
        'ไฟล์ .$ext สามารถฝังหน้าฟอร์มลวงกรอกรหัสผ่านได้ ควรตรวจสอบแหล่งที่มาก่อนเปิด',
      ],
    );
  }
  if (_kDecoyDocExts.contains(ext)) {
    return AttachmentAnalysis(
      fileName: clean,
      ext: ext,
      score: 0,
      verdict: AttachmentVerdict.safe,
      verdictLabel: 'ไฟล์เอกสารทั่วไป (ยังไม่พบสัญญาณเสี่ยงชัดเจน)',
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['เอกสารทั่วไป', '.$ext'],
      reasons: ['นามสกุล .$ext เป็นเอกสารทั่วไป'],
    );
  }
  return AttachmentAnalysis(
    fileName: clean,
    ext: ext,
    score: 10,
    verdict: AttachmentVerdict.safe,
    verdictLabel: 'ไฟล์ทั่วไป',
    hasDoubleExtension: false,
    isPasswordProtectedLure: false,
    tags: ext.isNotEmpty ? ['.$ext'] : const [],
    reasons: const ['นามสกุลไฟล์ไม่คุ้นเคย ควรยืนยันกับผู้ส่งก่อนเปิด'],
  );
}

/// Low-false-positive 3-Factor Rule-Based Analyzer for SMS & Email
/// (Police Blacklist/Sender + Link/Attachment(.zip) + Wording).
/// Runs 100% on-device without uploading content.
SmsAnalysisResult analyzeSmsMessage({
  required String body,
  String sender = '',
  String? channel,
  List<String> attachments = const [],
  List<String> policeBlacklist = const [],
  List<String> emailDomainBlacklist = const [],
}) {
  final trimmedBody = body.trim();
  final trimmedSender = sender.trim();
  final resolvedChannel =
      channel ?? (trimmedSender.contains('@') ? 'email' : 'sms');

  if (trimmedBody.isEmpty && trimmedSender.isEmpty && attachments.isEmpty) {
    return SmsAnalysisResult(
      score: 0,
      phoneScore: 0,
      linkScore: 0,
      wordScore: 0,
      channel: resolvedChannel,
      isPoliceBlacklisted: false,
      senderType: SenderType.none,
      senderTypeLabel: 'ยังไม่ระบุผู้ส่ง',
      level: SmsRiskLevel.safe,
      levelLabel: 'ยังไม่มีข้อความ',
      summary: 'กรุณาวางข้อความ SMS/อีเมล หรือผู้ส่งที่ต้องการตรวจสอบ',
      extractedLinks: const [],
      attachmentAnalyses: const [],
      hasDangerousAttachment: false,
      extractedPhones: const [],
      phoneFlags: const [],
      linkFlags: const [],
      wordFlags: const [],
      redFlags: const [],
      matchedKeywords: const [],
      detectedCategories: const [],
      reflectionQuestions: const [],
      recommendedActions: const [],
    );
  }

  final phoneFlags = <String>[];
  final linkFlags = <String>[];
  final wordFlags = <String>[];
  final matchedKeywords = <String>[];

  final links = _urlRegex
      .allMatches(trimmedBody)
      .map((m) => m.group(0)!)
      .toSet()
      .toList();

  final allOfficialLinks = links.isNotEmpty &&
      links.every((l) {
        final host = _extractHost(l);
        return _officialThaiDomainRegex.hasMatch(host) &&
            !l.toLowerCase().startsWith('http://') &&
            !_malwareExtRegex.hasMatch(l);
      });
  final hasNonOfficialLink = links.isNotEmpty && !allOfficialLinks;

  final embeddedPhones = _embeddedPhoneRegex
      .allMatches(trimmedBody)
      .map((m) => m.group(0)!.trim())
      .toSet()
      .toList();

  final claimsOrg = _orgClaimRegex.hasMatch(trimmedBody);
  final hasUrgency = _urgencyRegex.hasMatch(trimmedBody);

  // FACTOR 3 first so attachment heuristics know if wording looks scammy.
  var wordScore = 0;
  final lex = scanMessage(trimmedBody);
  final detectedCategories = lex.categoriesHit.toList();
  if (lex.score > 0) {
    wordScore += (lex.score * 0.75).round().clamp(15, 42);
    if (detectedCategories.contains('cyberattack')) {
      wordScore += 8;
    }
    for (final h in lex.hits) {
      if (!matchedKeywords.contains(h.word)) matchedKeywords.add(h.word);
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

  // Attachments (.zip, double extension, executables, password lures)
  final dedupFiles = <String, String>{};
  for (final name in [...attachments, ..._extractFileNames(trimmedBody)]) {
    final trimmed = name.trim();
    if (trimmed.isEmpty) continue;
    dedupFiles.putIfAbsent(trimmed.toLowerCase(), () => trimmed);
  }
  final attachmentAnalyses = dedupFiles.values
      .map(
        (name) => _inspectAttachment(
          name,
          channel: resolvedChannel,
          bodyText: trimmedBody,
          hasScamWording: wordScore > 0 || (claimsOrg && hasUrgency),
        ),
      )
      .toList()
    ..sort((a, b) => b.score.compareTo(a.score));
  final hasDangerousAttachment =
      attachmentAnalyses.any((a) => a.verdict == AttachmentVerdict.danger);
  final hasSuspiciousAttachment =
      attachmentAnalyses.any((a) => a.verdict == AttachmentVerdict.suspicious);

  // FACTOR 2: LINKS & ATTACHMENTS (0–45)
  var linkScore = 0;
  if (links.isNotEmpty) {
    if (allOfficialLinks) {
      linkScore = resolvedChannel == 'email' ? 0 : 5;
      linkFlags.add('พบลิงก์โดเมนทางการที่ยืนยันแล้ว — แต่ควรเปิดแอป/เว็บทางการด้วยตนเอง');
    } else {
      linkScore += 25;
      linkFlags.add(
        resolvedChannel == 'email'
            ? 'พบลิงก์ภายนอกในอีเมล (${links.length} ลิงก์) — ตรวจสอบโดเมนก่อนคลิกเสมอ'
            : 'พบลิงก์แนบใน SMS (${links.length} ลิงก์) — ธนาคารและหน่วยงานรัฐจริงใช้กฎ Zero-Link SMS',
      );
      if (_shortenerRegex.hasMatch(trimmedBody)) {
        linkScore += 15;
        linkFlags.add('พบลิงก์ย่อหรือลิงก์พาออกแชทเพื่อซ่อนโดเมนปลายทางจริง');
      }
      if (_riskyTldRegex.hasMatch(trimmedBody)) {
        linkScore += 20;
        linkFlags.add('พบโดเมนความเสี่ยงสูง (.xyz, .top, .vip, .cc, .icu, .click ฯลฯ)');
      }
      if (_malwareExtRegex.hasMatch(trimmedBody)) {
        linkScore += 35;
        linkFlags.add('พบลิงก์ดาวน์โหลดไฟล์ติดตั้ง/บีบอัด (.apk / .exe / .zip)');
      }
      if (_ipUrlRegex.hasMatch(trimmedBody)) {
        linkScore += 25;
        linkFlags.add('ลิงก์ชี้ตรงไปยัง IP Address แทนชื่อโดเมนทางการ');
      }
      if (_punycodeOrAtRegex.hasMatch(trimmedBody)) {
        linkScore += 20;
        linkFlags.add('พบเทคนิคปลอมโดเมน Punycode (xn--) หรือเครื่องหมาย @');
      }
      for (final link in links) {
        final host = _extractHost(link);
        if (host.isNotEmpty &&
            _brandTokensRegex.hasMatch(host) &&
            !_officialThaiDomainRegex.hasMatch(host)) {
          linkScore += 25;
          linkFlags.add('โดเมน "$host" แอบใส่ชื่อธนาคาร/หน่วยงานไทยโดยไม่ใช่เว็บไซต์ทางการ');
          break;
        }
      }
    }
  }
  for (final att in attachmentAnalyses) {
    if (att.verdict == AttachmentVerdict.danger) {
      linkFlags.add('ไฟล์แนบอันตราย "${att.fileName}": ${att.reasons.first}');
    } else if (att.verdict == AttachmentVerdict.suspicious) {
      linkFlags.add('ไฟล์แนบควรระวัง "${att.fileName}": ${att.reasons.first}');
    }
  }
  if (hasDangerousAttachment && linkScore < 40) linkScore = 40;
  if (!hasDangerousAttachment && hasSuspiciousAttachment && linkScore < 20) {
    linkScore = 20;
  }
  if (linkScore > 45) linkScore = 45;

  // FACTOR 1: POLICE BLACKLIST / EMAIL SENDER (low false-positive, 0–35)
  var phoneScore = 0;
  var isPoliceBlacklisted = false;
  var senderType = SenderType.none;
  var senderTypeLabel = 'ไม่ได้ระบุผู้ส่ง';

  if (trimmedSender.isNotEmpty) {
    if (resolvedChannel == 'email' || trimmedSender.contains('@')) {
      final angle = RegExp(r'<([^<>@\s]+@[^<>@\s]+)>').firstMatch(trimmedSender);
      final addr = (angle?.group(1) ?? trimmedSender).trim().toLowerCase();
      final displayName =
          angle != null ? trimmedSender.substring(0, angle.start).trim() : '';
      final atIdx = addr.lastIndexOf('@');
      final local = atIdx == -1 ? '' : addr.substring(0, atIdx);
      final domain = atIdx == -1 ? '' : addr.substring(atIdx + 1);
      final tld = domain.split('.').last;
      final isEmailBlacklisted = emailDomainBlacklist.any((d) {
        final clean = d.trim().toLowerCase();
        return clean.isNotEmpty &&
            (domain == clean || domain.endsWith('.$clean'));
      });
      if (isEmailBlacklisted) {
        senderType = SenderType.policeBlacklisted;
        senderTypeLabel = 'โดเมนอีเมลอยู่ใน Blacklist ตำรวจ ($domain)';
        phoneScore = 35;
        isPoliceBlacklisted = true;
        phoneFlags.add('โดเมน "$domain" ตรงกับรายการ Blacklist หลอกลวง');
      } else if (_officialThaiDomainRegex.hasMatch(domain)) {
        senderType = SenderType.emailOfficial;
        senderTypeLabel = 'อีเมลโดเมนทางการ ($domain)';
      } else if (_kRiskyTldSet.contains(tld)) {
        senderType = SenderType.emailSuspicious;
        senderTypeLabel = 'อีเมลจากโดเมนเสี่ยงสูง ($domain)';
        phoneScore = 25;
        phoneFlags.add('ผู้ส่งอีเมลใช้โดเมน .$tld ซึ่งมักใช้ส่งฟิชชิ่ง');
      } else if (_brandTokensRegex.hasMatch(domain)) {
        senderType = SenderType.emailSuspicious;
        senderTypeLabel = 'อีเมลเลียนแบบองค์กรไทย ($domain)';
        phoneScore = 25;
        phoneFlags.add('โดเมน "$domain" ใส่ชื่อหน่วยงาน/ธนาคารไทยแต่ไม่ใช่โดเมนทางการ');
      } else if (_kFreeEmailDomains.contains(domain) &&
          (_orgImpersonationEmailRegex.hasMatch(displayName) ||
              _orgImpersonationEmailRegex.hasMatch(local))) {
        senderType = SenderType.emailSuspicious;
        senderTypeLabel = 'อีเมลฟรีแอบอ้างหน่วยงาน ($domain)';
        phoneScore = 20;
        phoneFlags.add('ผู้ส่งใช้ฟรีเมล ($domain) แต่ตั้งชื่อคล้ายหน่วยงานรัฐ/ธนาคาร');
      } else {
        senderType = SenderType.emailNormal;
        senderTypeLabel = 'อีเมลทั่วไป ($domain)';
      }
    } else {
      final compactSender = _normalizePhone(trimmedSender);
      final hasRiskSignal = hasNonOfficialLink ||
          hasDangerousAttachment ||
          (claimsOrg && hasUrgency);
      if (_nbtcVoipScamRegex.hasMatch(compactSender)) {
        senderType = SenderType.nbtcVoipScamPrefix;
        senderTypeLabel = 'เบอร์ VoIP ต่างประเทศเสี่ยงสูง (+697/+698/+699)';
        phoneScore = 35;
        isPoliceBlacklisted = true;
        phoneFlags.add(
          'ผู้ส่งขึ้นต้นด้วย +697 / +698 / +699 รหัสสายโทรต่างประเทศที่ กสทช. และตำรวจเตือน',
        );
      } else if (_isInPoliceBlacklist(compactSender, policeBlacklist)) {
        senderType = SenderType.policeBlacklisted;
        senderTypeLabel = 'เบอร์อยู่ใน Blacklist ตำรวจ / AOC 1441';
        phoneScore = 35;
        isPoliceBlacklisted = true;
        phoneFlags.add(
          'เบอร์ $trimmedSender ตรงกับฐานข้อมูล Blacklist ตำรวจ / AOC 1441 / DE-fence',
        );
      } else if (_officialShortcodeRegex.hasMatch(compactSender) &&
          !hasNonOfficialLink) {
        senderType = SenderType.officialHotline;
        senderTypeLabel = 'เบอร์สายด่วนทางการ ($compactSender)';
      } else if (_foreignSenderRegex.hasMatch(compactSender)) {
        senderType = SenderType.foreignNumber;
        senderTypeLabel = 'เบอร์ต่างประเทศ ($trimmedSender)';
        if (hasRiskSignal) {
          phoneScore = 25;
          phoneFlags.add('ผู้ส่งเป็นเบอร์ต่างประเทศและแนบลิงก์/ไฟล์เสี่ยงหรือคำเร่งรัด');
        }
      } else if (_thaiMobileSenderRegex.hasMatch(compactSender)) {
        senderType = SenderType.thaiMobile;
        senderTypeLabel = 'เบอร์มือถือทั่วไป ($trimmedSender)';
        if (hasRiskSignal) {
          phoneScore = 20;
          phoneFlags.add('เบอร์มือถือส่วนตัวแนบลิงก์/ไฟล์อันตรายหรือแอบอ้างหน่วยงานแบบเร่งรัด');
        }
      } else {
        senderType = SenderType.alphanumericBrand;
        senderTypeLabel = 'ชื่อผู้ส่งแบบตัวอักษร ($trimmedSender)';
        if (hasNonOfficialLink || hasDangerousAttachment) {
          phoneScore = 20;
          phoneFlags.add(
            'ชื่อผู้ส่ง "$trimmedSender" แนบลิงก์หรือไฟล์เสี่ยง (เสี่ยง Fake Base Station)',
          );
        }
      }
    }
  }

  if (embeddedPhones.isNotEmpty) {
    final hasBlacklistInBody = embeddedPhones.any(
      (p) => _isInPoliceBlacklist(p, policeBlacklist),
    );
    if (hasBlacklistInBody) {
      phoneScore += 30;
      isPoliceBlacklisted = true;
      phoneFlags.add('พบเบอร์ใน Blacklist ตำรวจ หรือ +697/+698 อยู่ในเนื้อหาข้อความ');
    } else if (claimsOrg && hasUrgency) {
      phoneScore += 15;
      phoneFlags.add(
        'ข้อความอ้างหน่วยงานแบบเร่งรัดและให้โทรกลับเบอร์ส่วนตัว (${embeddedPhones.join(", ")})',
      );
    }
  }
  if (phoneScore > 35) phoneScore = 35;

  // COMBINED RULE SCORE & VERDICT
  final baseTotal = phoneScore + linkScore + wordScore;
  final forceDanger = isPoliceBlacklisted || hasDangerousAttachment;
  final totalScore =
      (forceDanger && baseTotal < 60 ? 60 : baseTotal).clamp(0, 100);
  final allFlags = [...phoneFlags, ...linkFlags, ...wordFlags];

  final SmsRiskLevel level;
  final String levelLabel;
  final String summary;

  if (totalScore >= 60 || forceDanger) {
    level = SmsRiskLevel.danger;
    levelLabel = 'อันตราย / เสี่ยงสูง (ห้ามกดลิงก์และห้ามเปิดไฟล์แนบ)';
    summary =
        'กฎ 3 ปัจจัยตรวจพบความเสี่ยงสูง (ผู้ส่ง/Blacklist $phoneScore + ลิงก์/ไฟล์แนบ $linkScore + การใช้คำ $wordScore) '
        'ห้ามคลิกลิงก์ ห้ามแตกไฟล์ .zip หรือเปิดไฟล์แนบต้องสงสัย และห้ามบอกรหัส OTP/PIN เด็ดขาด';
  } else if (totalScore >= 30) {
    level = SmsRiskLevel.suspicious;
    levelLabel = 'เข้าข่ายหลอกลวง / ควรระวัง';
    summary =
        'พบสัญญาณเสี่ยงจากผู้ส่ง ลิงก์/ไฟล์แนบ หรือคำชวนเชื่อ ให้เปิดแอปทางการหรือติดต่อหน่วยงานด้วยตนเองก่อน';
  } else {
    level = SmsRiskLevel.safe;
    levelLabel = 'ยังไม่พบสัญญาณอันตรายชัดเจน (ปลอดภัยเบื้องต้น)';
    summary =
        'ไม่พบเบอร์ใน Blacklist ตำรวจ ลิงก์ฟิชชิ่ง ไฟล์แนบอันตราย หรือคำหลอกลวงเด่นชัด';
  }

  final isCyberattack = detectedCategories.contains('cyberattack') ||
      hasDangerousAttachment ||
      _malwareExtRegex.hasMatch(trimmedBody);

  final questions = isCyberattack
      ? const [
          'ไฟล์แนบมีนามสกุลซ้อน (เช่น .pdf.zip / .pdf.exe) หรือมีคนให้ใส่รหัสเปิดไฟล์ใช่ไหม?',
          'มีใครสั่งให้ดาวน์โหลดไฟล์ .apk ติดตั้ง AnyDesk/TeamViewer หรือเปิดสิทธิ์ Accessibility ใช่ไหม?',
          'ถ้าไม่เปิดไฟล์นี้แล้วเช็กผ่านแอป/เบอร์ทางการหรือ AOC 1441 จะปลอดภัยกว่าไหม?',
        ]
      : const [
          'ฉันได้ทำธุรกรรม สั่งพัสดุ หรือติดต่อหน่วยงานที่อ้างในข้อความนี้จริงหรือไม่?',
          'ทำไมผู้ส่งจึงอยู่ใน Blacklist หรือแนบลิงก์ให้กดแทนที่จะให้เช็กในแอปทางการ?',
          'หากลบข้อความนี้แล้วเปิดแอปทางการหรือโทร AOC 1441 จะปลอดภัยกว่าไหม?',
        ];

  final actions = isCyberattack
      ? const [
          'ห้ามแตกไฟล์ .zip/.rar ที่ส่งพร้อมรหัสเปิดไฟล์ และห้ามเปิดไฟล์นามสกุลซ้อนหรือไฟล์ติดตั้ง (.apk/.exe/.docm)',
          'หากเผลอติดตั้งหรือเปิดรีโมทแล้ว ให้เปิดโหมดเครื่องบิน/ปิด Wi-Fi ทันที แล้วรีบติดต่อธนาคารและโทร AOC 1441',
          'แจ้งบล็อกเบอร์/ข้อความมิจฉาชีพผ่านค่ายมือถือ (*1185#) หรือแอป DE-fence',
        ]
      : const [
          'ห้ามกดลิงก์ใน SMS/อีเมล และห้ามโทรกลับเบอร์ใน Blacklist ที่แนบมา',
          'ตรวจสอบสถานะผ่านแอปทางการของธนาคาร/การไฟฟ้า/ขนส่งด้วยตนเอง',
          'แจ้งบล็อก SMS มิจฉาชีพผ่านค่ายมือถือ (เช่น AIS *1185#), แอป DE-fence หรือโทร AOC 1441',
        ];

  return SmsAnalysisResult(
    score: totalScore,
    phoneScore: phoneScore,
    linkScore: linkScore,
    wordScore: wordScore,
    channel: resolvedChannel,
    isPoliceBlacklisted: isPoliceBlacklisted,
    senderType: senderType,
    senderTypeLabel: senderTypeLabel,
    level: level,
    levelLabel: levelLabel,
    summary: summary,
    extractedLinks: links,
    attachmentAnalyses: attachmentAnalyses,
    hasDangerousAttachment: hasDangerousAttachment,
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
