import {
  AttachmentAnalysis,
  inspectAllAttachments,
} from './attachmentInspector';
import { scanMessage } from './lexicon';
import {
  extractHostAndParts,
  hasThaiBrandToken,
  inspectAllPhishingLinks,
  isOfficialThaiDomain,
  isShortenerLink,
  LinkPhishingAnalysis,
  LinkPhishingVerdict,
  RISKY_TLDS,
} from './linkPhishingInspector';
import {
  inspectEmailSender,
  isPoliceBlacklistedPhone,
} from './policeBlacklist';

export type SmsRiskLevel = 'safe' | 'suspicious' | 'danger';
export type MessageChannel = 'sms' | 'email';

export type SenderType =
  | 'none'
  | 'officialHotline'
  | 'policeBlacklisted'
  | 'nbtcVoipScamPrefix'
  | 'foreignNumber'
  | 'thaiMobile'
  | 'alphanumericBrand'
  | 'emailOfficial'
  | 'emailNormal'
  | 'emailSuspicious';

export interface SmsSample {
  label: string;
  sender: string;
  body: string;
  channel?: MessageChannel;
  attachments?: readonly string[];
}

export interface SmsAnalysisResult {
  score: number;
  phoneScore: number; // max 35
  linkScore: number; // max 45
  wordScore: number; // max 45
  channel: MessageChannel;
  isPoliceBlacklisted: boolean;
  senderType: SenderType;
  senderTypeLabel: string;
  level: SmsRiskLevel;
  levelLabel: string;
  summary: string;
  extractedLinks: string[];
  linkAnalyses: LinkPhishingAnalysis[];
  highestLinkVerdict: LinkPhishingVerdict | 'none';
  hasPhishingFraudLink: boolean;
  attachmentAnalyses: AttachmentAnalysis[];
  hasDangerousAttachment: boolean;
  extractedPhones: string[];
  phoneFlags: string[];
  linkFlags: string[];
  wordFlags: string[];
  redFlags: string[];
  matchedKeywords: string[];
  detectedCategories: string[];
  reflectionQuestions: readonly string[];
  recommendedActions: readonly string[];
}

export const SMS_SAMPLES: readonly SmsSample[] = [
  {
    label: '+697 ค้างค่าไฟ/M-Flow + ลิงก์ย่อ',
    sender: '+6970981234',
    channel: 'sms',
    body: 'แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วนภายในวันนี้ https://bit.ly/pay-elec-th',
  },
  {
    label: 'ลิงก์ปลอมแจกของขวัญปีใหม่ / คูปอง',
    sender: '0987654321',
    channel: 'sms',
    body: 'ยินดีด้วย! คุณได้รับสิทธิ์แจกของขวัญปีใหม่และคูปองส่วนลดปีใหม่ 2,000 บาท กดรับเงินฟรีส่งท้ายปีภายในวันนี้ https://newyear-gift-th.vip/claim',
  },
  {
    label: 'อีเมลปลอมแนบไฟล์ .pdf.zip + รหัสเปิดไฟล์',
    sender: 'billing@kbank-notice-th.xyz',
    channel: 'email',
    attachments: ['ใบแจ้งหนี้_2569.pdf.zip'],
    body: 'แจ้งเตือนยอดค้างชำระด่วน กรุณาแตกไฟล์เอกสารที่แนบมา รหัสเปิดไฟล์: 2569 และยืนยันตัวตนภายในวันนี้',
  },
  {
    label: 'Fake Base Station ธนาคาร + .apk',
    sender: 'KBANK-ALERT',
    channel: 'sms',
    body: 'บัญชีถูกล็อกชั่วคราว กรุณาดาวน์โหลดแอปและติดตั้งแอปยืนยันตัวตนที่ http://kbank-verify-th.xyz/app-security.apk',
  },
  {
    label: 'หลอกรีโมท AnyDesk + PIN/OTP',
    sender: '0987654321',
    channel: 'sms',
    body: 'เจ้าหน้าที่ธนาคารแจ้งบัญชีมีปัญหา ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และเตรียม PIN 6 หลัก กับรหัส OTP โทรกลับ 089-111-2222',
  },
  {
    label: 'มุกใหม่ปลอมเป็นนิติกรศาล + ลิงก์ปลอม',
    sender: '0912345678',
    channel: 'sms',
    body: 'นิติกรศาลแจ้งคุณไม่มาตามนัดศาล หากไม่รีบยืนยันตัวตนและตรวจสอบสำนวนภายในวันนี้จะส่งสายตรวจไปตามตัวที่บ้าน คลิก https://court-verify-th.xyz/case',
  },
  {
    label: 'ช้ำซ้ำซ้อน! สวมรอยตำรวจอ้างเจอรถหาย เรียกค่าไถ่',
    sender: '0923456789',
    channel: 'sms',
    body: 'สวัสดีครับ ตำรวจโทรแจ้งว่าเจอรถจักรยานยนต์ที่โพสต์ตามหาอยู่ร้านมือสอง ให้รีบโอนค่าไถ่รถและโอนค่ามัดจำรับของ 17,000 บาทภายในวันนี้',
  },
  {
    label: 'กักขังทิพย์! ขู่ญาติจับตัวหลานติดหนี้พนัน',
    sender: '+6970819999',
    channel: 'sms',
    body: 'จับตัวประกันหลานสาวไว้แล้วเพราะติดหนี้พนัน สั่งเปิดห้องพักและตัดขาดการติดต่อ ต้องโอนไถ่ตัว 100,000 บาทภายในวันนี้ หากไม่โอนจะตัดนิ้วส่งขายต่างประเทศ ไม่รับรองความปลอดภัย',
  },
  {
    label: 'SMS ธนาคารจริง (แจ้งยอดปกติ ไม่มีลิงก์)',
    sender: 'KBank',
    channel: 'sms',
    body: 'บัญชี x-1234 รับโอน 1,500.00 บาท วันที่ 31/12/69 เวลา 09:15 น. ยอดคงเหลือ 12,450.00 บาท',
  },
  {
    label: 'อีเมลมหาวิทยาลัยจริง + ไฟล์ .pdf',
    sender: 'registrar@ku.ac.th',
    channel: 'email',
    attachments: ['ตารางสอบปลายภาค_2569.pdf'],
    body: 'แจ้งนักศึกษาตรวจสอบตารางสอบปลายภาคตามไฟล์ PDF ที่แนบมา หรือดูรายละเอียดได้ที่ https://reg.ku.ac.th',
  },
];

// ===== FACTOR 1: PHONE NUMBER & SENDER PATTERNS =====
const NBTC_VOIP_SCAM_REGEX = /^\+?69[789]/;
const THAI_MOBILE_SENDER_REGEX = /^(?:0[689]\d{8}|\+66[689]\d{8})$/;
const FOREIGN_SENDER_REGEX = /^\+(?!66)\d{5,15}$/;
const OFFICIAL_SHORTCODE_REGEX = /^(?:1441|191|1155|1599|1213|1185|1111)$/;
const INTL_PHONE_REGEX = /\+\d[\d\s-]{6,15}/g;
const THAI_PHONE_REGEX = /0[689]\d[\s-]?\d{3}[\s-]?\d{4}/g;

// ===== FACTOR 2: LINK & CYBERATTACK PAYLOAD PATTERNS =====
const PROTO_URL_REGEX = /(?:https?|hxxps?):\/\/\S+|www\.\S+/gi;
const BARE_URL_REGEX = /\b[a-z0-9-]+(?:\[\.\]|\.)([a-z]{2,10})(?:\/\S*)?/gi;
const BARE_URL_TLDS = new Set([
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
  'loan',
  'work',
  'ly',
  'gd',
  'to',
  'me',
  'live',
  'pro',
  'win',
]);

const MALWARE_EXT_REGEX = /\.(?:apk|exe|msi|scr|bat|vbs|zip|rar|7z)(?:\?|$|\s|\b)/i;
const IP_URL_REGEX = /(?:https?|hxxps?):\/\/\d{1,3}(?:\.\d{1,3}){3}/i;
const PUNYCODE_OR_AT_REGEX = /(?:xn--|[a-z0-9]@[a-z0-9.-]+)/i;
const DOT_TLD_REGEX = /\.([a-z]{2,10})(?:[/?\s]|$)/gi;

// ===== FACTOR 3: WORDING, SOCIAL ENGINEERING & CYBERATTACKS =====
const ORG_CLAIM_REGEX =
  /ธนาคาร|การไฟฟ้า|กฟน|กฟภ|ประปา|สรรพากร|ตำรวจ|ไปรษณีย์|ขนส่ง|พัสดุ|ทางด่วน|M-Flow|รัฐบาล|ดิจิทัลวอลเล็ต|กสทช|ศาล|นิติกร|ดีเอสไอ|DSI|ปปง/i;

const URGENCY_REGEX =
  /ด่วน|ภายในวันนี้|ภายใน\s*\d+\s*(?:ชม|ชั่วโมง|นาที)|ถูกระงับ|ถูกล็อก|ถูกตัด|หมดอายุ|ดำเนินการทันที|มิฉะนั้น|อายัด|หมายจับ|ประจาน/i;

export const CATEGORY_THAI_LABELS: Record<string, string> = {
  smishing: 'SMS/อีเมลหลอกลวง (Smishing/Phishing)',
  cyberattack: 'โจมตีไซเบอร์ / รีโมท / ดูดข้อมูล',
  authority: 'แอบอ้างเจ้าหน้าที่/หน่วยงาน',
  threat: 'ข่มขู่คดี/อายัด/แบล็กเมล์',
  control: 'บังคับควบคุม/ตัดขาด/ขอ OTP',
  money: 'หลอกโอนบัญชีตรวจสอบ',
  handoff: 'หลอกส่งเงินสด/งัดตู้เซฟ',
  job: 'งานเสริมโอนก่อนทำงาน',
  merchant: 'OpenChat บัตรร้านค้า',
  crypto: 'หลอกลงทุน/คริปโตการันตีกำไร',
  romance: 'Romance Scam / พัสดุทิพย์',
  bec_phishing: 'BEC ปลอมผู้บริหาร/รางวัลปลอม',
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function extractEmbeddedPhones(text: string): string[] {
  const intl = text.match(INTL_PHONE_REGEX) ?? [];
  const thai = text.match(THAI_PHONE_REGEX) ?? [];
  return Array.from(new Set([...intl, ...thai].map((p) => p.trim())));
}

export function extractUrls(text: string): string[] {
  const protoUrls = text.match(PROTO_URL_REGEX) ?? [];
  const found = new Set<string>(protoUrls);
  BARE_URL_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = BARE_URL_REGEX.exec(text);
  while (match !== null) {
    const bare = match[0];
    const tld = match[1].toLowerCase();
    const alreadyInProto = protoUrls.some((u) => u.includes(bare));
    if (!alreadyInProto && BARE_URL_TLDS.has(tld)) {
      found.add(bare);
    }
    match = BARE_URL_REGEX.exec(text);
  }
  return Array.from(found);
}

function hasRiskyTld(text: string, links: readonly string[]): boolean {
  for (const link of links) {
    const { tld } = extractHostAndParts(link);
    if (RISKY_TLDS.has(tld)) return true;
  }
  DOT_TLD_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = DOT_TLD_REGEX.exec(text);
  while (match !== null) {
    if (RISKY_TLDS.has(match[1].toLowerCase())) return true;
    match = DOT_TLD_REGEX.exec(text);
  }
  return false;
}

function classifyNonBlacklistPhoneSender(params: {
  trimmedSender: string;
  compactSender: string;
  hasNonOfficialLink: boolean;
  hasDangerousAttachment: boolean;
  hasHighRiskSignal: boolean;
}): {
  phoneScore: number;
  isPoliceBlacklisted: boolean;
  senderType: SenderType;
  senderTypeLabel: string;
  phoneFlags: string[];
} {
  const {
    trimmedSender,
    compactSender,
    hasNonOfficialLink,
    hasDangerousAttachment,
    hasHighRiskSignal,
  } = params;
  const phoneFlags: string[] = [];

  if (FOREIGN_SENDER_REGEX.test(compactSender)) {
    if (hasHighRiskSignal) {
      phoneFlags.push(
        `ผู้ส่งเป็นเบอร์ต่างประเทศ (${trimmedSender}) และมีสัญญาณลิงก์/ไฟล์แนบ/คำเร่งรัดที่น่าสงสัย`
      );
    }
    return {
      phoneScore: hasHighRiskSignal ? 25 : 0,
      isPoliceBlacklisted: false,
      senderType: 'foreignNumber',
      senderTypeLabel: `เบอร์ต่างประเทศ (${trimmedSender})`,
      phoneFlags,
    };
  }

  if (THAI_MOBILE_SENDER_REGEX.test(compactSender)) {
    if (hasHighRiskSignal) {
      phoneFlags.push(
        `ผู้ส่งเป็นเบอร์มือถือส่วนตัว (${trimmedSender}) แต่แนบลิงก์/ไฟล์อันตรายหรือแอบอ้างหน่วยงานแบบเร่งรัด`
      );
    }
    return {
      phoneScore: hasHighRiskSignal ? 20 : 0,
      isPoliceBlacklisted: false,
      senderType: 'thaiMobile',
      senderTypeLabel: `เบอร์มือถือทั่วไป (${trimmedSender})`,
      phoneFlags,
    };
  }

  const brandRisky = hasNonOfficialLink || hasDangerousAttachment;
  if (brandRisky) {
    phoneFlags.push(
      `ชื่อผู้ส่ง "${trimmedSender}" แนบลิงก์หรือไฟล์เสี่ยงมาด้วย — มิจฉาชีพปลอมชื่อธนาคาร/หน่วยงาน (Fake Base Station) ได้`
    );
  }
  return {
    phoneScore: brandRisky ? 20 : 0,
    isPoliceBlacklisted: false,
    senderType: 'alphanumericBrand',
    senderTypeLabel: `ชื่อผู้ส่งแบบตัวอักษร (${trimmedSender})`,
    phoneFlags,
  };
}

function classifySender(params: {
  trimmedSender: string;
  channel: MessageChannel;
  hasNonOfficialLink: boolean;
  hasDangerousAttachment: boolean;
  claimsOrg: boolean;
  hasUrgency: boolean;
  policeBlacklist?: readonly string[];
  emailDomainBlacklist?: readonly string[];
}): {
  phoneScore: number;
  isPoliceBlacklisted: boolean;
  senderType: SenderType;
  senderTypeLabel: string;
  phoneFlags: string[];
} {
  const { trimmedSender, channel, hasNonOfficialLink, hasDangerousAttachment } =
    params;
  if (!trimmedSender) {
    return {
      phoneScore: 0,
      isPoliceBlacklisted: false,
      senderType: 'none',
      senderTypeLabel: 'ไม่ได้ระบุผู้ส่ง',
      phoneFlags: [],
    };
  }

  if (channel === 'email' || trimmedSender.includes('@')) {
    const emailRes = inspectEmailSender(
      trimmedSender,
      params.emailDomainBlacklist
    );
    return {
      phoneScore: emailRes.score,
      isPoliceBlacklisted: emailRes.isBlacklisted,
      senderType: emailRes.senderType,
      senderTypeLabel: emailRes.label,
      phoneFlags: emailRes.flags,
    };
  }

  const compactSender = trimmedSender.replaceAll(/[\s-]/g, '');
  const blacklistCheck = isPoliceBlacklistedPhone(
    compactSender,
    params.policeBlacklist
  );
  if (blacklistCheck.blacklisted) {
    const isVoip = blacklistCheck.matchedRule === 'voipPrefix';
    return {
      phoneScore: 35,
      isPoliceBlacklisted: true,
      senderType: isVoip ? 'nbtcVoipScamPrefix' : 'policeBlacklisted',
      senderTypeLabel: isVoip
        ? 'เบอร์ VoIP ต่างประเทศเสี่ยงสูง (+697/+698/+699)'
        : 'เบอร์อยู่ใน Blacklist ตำรวจ / AOC 1441',
      phoneFlags: [blacklistCheck.reason],
    };
  }

  if (OFFICIAL_SHORTCODE_REGEX.test(compactSender) && !hasNonOfficialLink) {
    return {
      phoneScore: 0,
      isPoliceBlacklisted: false,
      senderType: 'officialHotline',
      senderTypeLabel: `เบอร์สายด่วนทางการ (${compactSender})`,
      phoneFlags: [],
    };
  }

  const hasHighRiskSignal =
    hasNonOfficialLink ||
    hasDangerousAttachment ||
    (params.claimsOrg && params.hasUrgency);

  return classifyNonBlacklistPhoneSender({
    trimmedSender,
    compactSender,
    hasNonOfficialLink,
    hasDangerousAttachment,
    hasHighRiskSignal,
  });
}

function evaluatePhoneFactor(params: {
  trimmedSender: string;
  channel: MessageChannel;
  hasNonOfficialLink: boolean;
  hasDangerousAttachment: boolean;
  embeddedPhones: readonly string[];
  claimsOrg: boolean;
  hasUrgency: boolean;
  policeBlacklist?: readonly string[];
  emailDomainBlacklist?: readonly string[];
}) {
  const senderRes = classifySender(params);
  let phoneScore = senderRes.phoneScore;
  let isPoliceBlacklisted = senderRes.isPoliceBlacklisted;
  const phoneFlags = [...senderRes.phoneFlags];

  if (params.embeddedPhones.length > 0) {
    const blacklistedBodyPhone = params.embeddedPhones.find(
      (p) => isPoliceBlacklistedPhone(p, params.policeBlacklist).blacklisted
    );
    if (blacklistedBodyPhone) {
      const hasVoip = NBTC_VOIP_SCAM_REGEX.test(
        blacklistedBodyPhone.replaceAll(/[\s-]/g, '')
      );
      phoneScore += 30;
      isPoliceBlacklisted = true;
      phoneFlags.push(
        hasVoip
          ? 'พบเบอร์ VoIP ต่างประเทศ (+697/+698/+699) อยู่ในเนื้อหาข้อความ'
          : `พบเบอร์ใน Blacklist ตำรวจ (${blacklistedBodyPhone}) อยู่ในเนื้อหาข้อความ`
      );
    } else if (params.claimsOrg && params.hasUrgency) {
      phoneScore += 15;
      phoneFlags.push(
        `ข้อความอ้างหน่วยงานแบบเร่งรัดและให้โทรกลับเบอร์ส่วนตัว (${params.embeddedPhones.join(', ')})`
      );
    }
  }

  return {
    phoneScore: Math.min(35, phoneScore),
    isPoliceBlacklisted,
    senderType: senderRes.senderType,
    senderTypeLabel: senderRes.senderTypeLabel,
    phoneFlags,
  };
}

function scoreExternalLinks(params: {
  trimmedBody: string;
  channel: MessageChannel;
  links: readonly string[];
  highest: LinkPhishingAnalysis;
  hasPhishingFraudLink: boolean;
  linkFlags: string[];
}): number {
  const {
    trimmedBody,
    channel,
    links,
    highest,
    hasPhishingFraudLink,
    linkFlags,
  } = params;
  let score = 25;
  linkFlags.push(
    channel === 'email'
      ? `พบลิงก์ภายนอกในอีเมล (${links.length} ลิงก์) — ตรวจสอบโดเมนปลายทางก่อนคลิกเสมอ`
      : `พบลิงก์แนบใน SMS (${links.length} ลิงก์) — ธนาคารและหน่วยงานรัฐจริงใช้กฎ Zero-Link SMS`
  );

  const hosts = links.map((l) => extractHostAndParts(l).host);
  if (links.some((l, idx) => isShortenerLink(l, hosts[idx]))) {
    score += 15;
    linkFlags.push(
      'พบลิงก์ย่อหรือลิงก์พาออกแชท (bit.ly, lin.ee, wa.me, t.me) เพื่อซ่อนโดเมนปลายทางจริง'
    );
  }
  if (hasRiskyTld(trimmedBody, links)) {
    score += 20;
    linkFlags.push(
      'พบโดเมนความเสี่ยงสูง (.xyz, .top, .vip, .cc, .icu, .click, .tk ฯลฯ) ที่เว็บปลอมนิยมใช้'
    );
  }
  if (MALWARE_EXT_REGEX.test(trimmedBody)) {
    score += 35;
    linkFlags.push(
      'พบลิงก์หรือคำชวนดาวน์โหลดไฟล์ติดตั้ง/ไฟล์บีบอัด (.apk / .exe / .zip) — เสี่ยงมัลแวร์สูง'
    );
  }
  if (IP_URL_REGEX.test(trimmedBody)) {
    score += 25;
    linkFlags.push(
      'ลิงก์ชี้ตรงไปยัง IP Address แทนชื่อโดเมนทางการ (สัญญาณ Phishing/Malware ชัดเจน)'
    );
  }
  if (PUNYCODE_OR_AT_REGEX.test(trimmedBody)) {
    score += 20;
    linkFlags.push(
      'พบเทคนิคปลอมโดเมนแบบ Punycode (xn--) หรือซ่อนโฮสต์ด้วยเครื่องหมาย @'
    );
  }

  const lookalike = hosts.find(
    (h) => h.length > 0 && hasThaiBrandToken(h) && !isOfficialThaiDomain(h)
  );
  if (lookalike) {
    score += 25;
    linkFlags.push(
      `โดเมน "${lookalike}" แอบใส่ชื่อธนาคาร/หน่วยงานไทยโดยไม่ใช่เว็บไซต์ทางการ (Lookalike Domain)`
    );
  }

  if (hasPhishingFraudLink) {
    score = Math.max(score, 40);
    linkFlags.push(
      `ระบบกรองฟิชชิ่งอัตโนมัติระบุลิงก์ "${highest.host || highest.rawUrl}" เข้าข่ายฟิชชิ่ง/หลอกลวงฉ้อโกง (${highest.score}/100)`
    );
  }
  return score;
}

function applyAttachmentFactor(params: {
  baseScore: number;
  attachmentAnalyses: readonly AttachmentAnalysis[];
  linkFlags: string[];
}): {
  linkScore: number;
  hasDangerousAttachment: boolean;
} {
  const { attachmentAnalyses, linkFlags } = params;
  const hasDangerousAttachment = attachmentAnalyses.some(
    (a) => a.verdict === 'danger'
  );
  const hasSuspiciousAttachment = attachmentAnalyses.some(
    (a) => a.verdict === 'suspicious'
  );

  for (const att of attachmentAnalyses) {
    if (att.verdict === 'danger') {
      linkFlags.push(
        `ไฟล์แนบอันตราย "${att.fileName}": ${att.reasons[0] ?? att.verdictLabel}`
      );
    } else if (att.verdict === 'suspicious') {
      linkFlags.push(
        `ไฟล์แนบควรระวัง "${att.fileName}": ${att.reasons[0] ?? att.verdictLabel}`
      );
    }
  }

  let linkScore = params.baseScore;
  if (hasDangerousAttachment) {
    linkScore = Math.max(linkScore, 40);
  } else if (hasSuspiciousAttachment) {
    linkScore = Math.max(linkScore, 20);
  }
  return { linkScore, hasDangerousAttachment };
}

function evaluateLinkAndAttachmentFactor(params: {
  trimmedBody: string;
  channel: MessageChannel;
  links: readonly string[];
  linkAnalyses: readonly LinkPhishingAnalysis[];
  attachmentAnalyses: readonly AttachmentAnalysis[];
}): {
  linkScore: number;
  linkFlags: string[];
  highestLinkVerdict: LinkPhishingVerdict | 'none';
  hasPhishingFraudLink: boolean;
  hasDangerousAttachment: boolean;
} {
  const { trimmedBody, channel, links, linkAnalyses, attachmentAnalyses } =
    params;
  const hasPhishingFraudLink = linkAnalyses.some((a) => a.verdict === 'fraud');
  const linkFlags: string[] = [];
  const highestLinkVerdict: LinkPhishingVerdict | 'none' =
    linkAnalyses.length > 0 ? linkAnalyses[0].verdict : 'none';

  let baseScore = 0;
  if (linkAnalyses.length > 0) {
    const highest = linkAnalyses[0];
    const allOfficialSafe = linkAnalyses.every(
      (a) => a.isOfficialDomain && a.verdict === 'safe'
    );
    if (allOfficialSafe) {
      linkFlags.push(
        `พบลิงก์โดเมนทางการที่ยืนยันแล้ว (${highest.host}) — แต่เพื่อความปลอดภัยสูงสุดควรเปิดแอป/เว็บทางการด้วยตนเอง`
      );
      baseScore = channel === 'email' ? 0 : 5;
    } else {
      baseScore = scoreExternalLinks({
        trimmedBody,
        channel,
        links,
        highest,
        hasPhishingFraudLink,
        linkFlags,
      });
    }
  }

  const att = applyAttachmentFactor({
    baseScore,
    attachmentAnalyses,
    linkFlags,
  });

  return {
    linkScore: Math.min(45, att.linkScore),
    linkFlags,
    highestLinkVerdict,
    hasPhishingFraudLink,
    hasDangerousAttachment: att.hasDangerousAttachment,
  };
}

function evaluateWordFactor(params: {
  trimmedBody: string;
  links: readonly string[];
  claimsOrg: boolean;
  hasUrgency: boolean;
}) {
  let wordScore = 0;
  const wordFlags: string[] = [];
  const matchedKeywords: string[] = [];
  const lex = scanMessage(params.trimmedBody);
  const detectedCategories = Array.from(lex.categoriesHit);

  if (lex.score > 0) {
    wordScore += clamp(Math.round(lex.score * 0.75), 15, 42);
    if (detectedCategories.includes('cyberattack')) {
      wordScore += 8;
    }
    if (
      detectedCategories.includes('threat') &&
      detectedCategories.includes('control')
    ) {
      wordScore += 10;
    }
    for (const h of lex.hits) {
      if (!matchedKeywords.includes(h.word)) {
        matchedKeywords.push(h.word);
      }
    }
    const catNames = detectedCategories
      .map((k) => CATEGORY_THAI_LABELS[k] ?? k)
      .join(', ');
    wordFlags.push(`ตรงกับรูปแบบกลลวง/ภัยไซเบอร์: ${catNames}`);
  }

  if (params.claimsOrg && params.hasUrgency) {
    wordScore += 15;
    wordFlags.push(
      'ใช้คำแอบอ้างหน่วยงานร่วมกับจิตวิทยาเร่งรัดให้ตกใจหรือรีบตัดสินใจ'
    );
  } else if (params.hasUrgency && params.links.length > 0) {
    wordScore += 10;
    wordFlags.push('เร่งรัดให้รีบกดลิงก์ภายในเวลาจำกัด');
  }

  return {
    wordScore: Math.min(45, wordScore),
    wordFlags,
    matchedKeywords: matchedKeywords.slice(0, 10),
    detectedCategories,
  };
}

function buildRiskVerdict(params: {
  totalScore: number;
  phoneScore: number;
  linkScore: number;
  wordScore: number;
  channel: MessageChannel;
  isCyberattack: boolean;
  hasPhishingFraudLink: boolean;
  hasDangerousAttachment: boolean;
  isPoliceBlacklisted: boolean;
}) {
  const {
    totalScore,
    phoneScore,
    linkScore,
    wordScore,
    channel,
    isCyberattack,
    hasPhishingFraudLink,
    hasDangerousAttachment,
    isPoliceBlacklisted,
  } = params;

  const isDanger =
    totalScore >= 60 ||
    hasPhishingFraudLink ||
    hasDangerousAttachment ||
    isPoliceBlacklisted;

  let level: SmsRiskLevel = 'safe';
  let levelLabel = 'ยังไม่พบสัญญาณอันตรายชัดเจน (ปลอดภัยเบื้องต้น)';
  let summary =
    'ไม่พบเบอร์ใน Blacklist ตำรวจ ลิงก์ฟิชชิ่ง ไฟล์แนบอันตราย หรือคำหลอกลวงเด่นชัด แต่ยังคงไม่ควรเปิดเผย OTP/PIN ให้ใคร';

  if (isDanger) {
    level = 'danger';
    levelLabel = 'อันตราย / เสี่ยงฟิชชิ่งฉ้อโกง (ห้ามกดลิงก์และห้ามเปิดไฟล์แนบ)';
    summary =
      `ระบบกรอง 3 ปัจจัยตรวจพบความเสี่ยงสูง (ผู้ส่ง/Blacklist ${phoneScore} + ลิงก์/ไฟล์แนบ ${linkScore} + การใช้คำ ${wordScore}) ` +
      'ห้ามคลิกลิงก์ ห้ามแตกไฟล์ .zip หรือเปิดไฟล์แนบต้องสงสัย และห้ามบอกรหัส OTP/PIN เด็ดขาด';
  } else if (totalScore >= 30) {
    level = 'suspicious';
    levelLabel = 'เข้าข่ายหลอกลวง / ควรระวัง';
    summary =
      'พบสัญญาณเสี่ยงจากผู้ส่ง ลิงก์/ไฟล์แนบ หรือคำชวนเชื่อ อย่าเพิ่งทำรายการตามข้อความนี้ ' +
      'ให้เปิดแอปทางการหรือติดต่อหน่วยงานด้วยตนเองก่อน';
  }

  const reflectionQuestions = isCyberattack || hasDangerousAttachment
    ? [
        'ไฟล์แนบมีนามสกุลซ้อน (เช่น .pdf.zip / .pdf.exe) หรือมีคนให้ใส่รหัสเปิดไฟล์ใช่ไหม?',
        'มีใครสั่งให้โหลดไฟล์ .apk ติดตั้ง AnyDesk/TeamViewer หรือเปิดสิทธิ์ Accessibility ใช่ไหม?',
        'ถ้าไม่เปิดไฟล์นี้แล้วเช็กผ่านแอป/เบอร์ทางการหรือ AOC 1441 จะปลอดภัยกว่าไหม?',
      ]
    : [
        'ฉันได้ทำธุรกรรม สั่งพัสดุ หรือติดต่อหน่วยงานที่อ้างในข้อความนี้จริงหรือไม่?',
        channel === 'email'
          ? 'โดเมนอีเมลผู้ส่งตรงกับเว็บไซต์ทางการจริงหรือไม่ และทำไมต้องรีบกดลิงก์/เปิดไฟล์?'
          : 'ทำไมผู้ส่งจึงส่งลิงก์ให้กดหรืออยู่ใน Blacklist แทนที่จะให้เช็กในแอปทางการ?',
        'หากลบข้อความนี้แล้วเปิดแอปทางการหรือโทร AOC 1441 จะปลอดภัยกว่าไหม?',
      ];

  const recommendedActions = isCyberattack || hasDangerousAttachment
    ? [
        'ห้ามแตกไฟล์ .zip/.rar ที่ส่งพร้อมรหัสเปิดไฟล์ และห้ามเปิดไฟล์นามสกุลซ้อนหรือไฟล์ติดตั้ง (.apk/.exe/.docm)',
        'หากเผลอติดตั้งหรือเปิดรีโมทแล้ว ให้เปิดโหมดเครื่องบิน/ปิด Wi-Fi ทันที แล้วรีบติดต่อธนาคารและโทร AOC 1441',
        'แจ้งบล็อกเบอร์/ข้อความมิจฉาชีพผ่านค่ายมือถือ (*1185#) หรือแอป DE-fence',
      ]
    : [
        'ห้ามกดลิงก์ใน SMS/อีเมล และห้ามโทรกลับเบอร์มือถือหรือเบอร์ใน Blacklist ที่แนบมา',
        'ตรวจสอบสถานะผ่านแอปทางการของธนาคาร/การไฟฟ้า/ขนส่งด้วยตนเอง',
        'แจ้งบล็อก SMS มิจฉาชีพผ่านค่ายมือถือ (เช่น AIS *1185#), แอป DE-fence หรือโทร AOC 1441',
      ];

  return { level, levelLabel, summary, reflectionQuestions, recommendedActions };
}

/**
 * Low-false-positive 3-Factor Rule-Based Analyzer for SMS & Email
 * (Police Blacklist/Sender + Automatic Phishing Link & Attachment/ZIP Filter + Wording).
 * Runs 100% on-device without uploading content.
 */
export function analyzeSmsMessage(params: {
  body: string;
  sender?: string;
  channel?: MessageChannel;
  attachments?: readonly string[];
  policeBlacklist?: readonly string[];
  emailDomainBlacklist?: readonly string[];
}): SmsAnalysisResult {
  const trimmedBody = params.body.trim();
  const trimmedSender = (params.sender ?? '').trim();
  const channel: MessageChannel =
    params.channel ?? (trimmedSender.includes('@') ? 'email' : 'sms');

  if (
    !trimmedBody &&
    !trimmedSender &&
    (params.attachments?.length ?? 0) === 0
  ) {
    return {
      score: 0,
      phoneScore: 0,
      linkScore: 0,
      wordScore: 0,
      channel,
      isPoliceBlacklisted: false,
      senderType: 'none',
      senderTypeLabel: 'ยังไม่ระบุผู้ส่ง',
      level: 'safe',
      levelLabel: 'ยังไม่มีข้อความ',
      summary:
        'ระบบจะกรองเบอร์ใน Blacklist ตำรวจ ลิงก์ฟิชชิ่ง และไฟล์แนบ/.zip ให้อัตโนมัติทันทีที่วางข้อความ',
      extractedLinks: [],
      linkAnalyses: [],
      highestLinkVerdict: 'none',
      hasPhishingFraudLink: false,
      attachmentAnalyses: [],
      hasDangerousAttachment: false,
      extractedPhones: [],
      phoneFlags: [],
      linkFlags: [],
      wordFlags: [],
      redFlags: [],
      matchedKeywords: [],
      detectedCategories: [],
      reflectionQuestions: [],
      recommendedActions: [],
    };
  }

  const links = extractUrls(trimmedBody);
  const linkAnalyses = inspectAllPhishingLinks(links);
  const hasNonOfficialLink = linkAnalyses.some(
    (a) => !(a.isOfficialDomain && a.verdict === 'safe')
  );
  const embeddedPhones = extractEmbeddedPhones(trimmedBody);
  const claimsOrg = ORG_CLAIM_REGEX.test(trimmedBody);
  const hasUrgency = URGENCY_REGEX.test(trimmedBody);

  const word = evaluateWordFactor({
    trimmedBody,
    links,
    claimsOrg,
    hasUrgency,
  });

  const attachmentAnalyses = inspectAllAttachments({
    explicitAttachments: params.attachments,
    bodyText: trimmedBody,
    channel,
    hasScamWording: word.wordScore > 0 || (claimsOrg && hasUrgency),
  });

  const linkAndAtt = evaluateLinkAndAttachmentFactor({
    trimmedBody,
    channel,
    links,
    linkAnalyses,
    attachmentAnalyses,
  });

  const phone = evaluatePhoneFactor({
    trimmedSender,
    channel,
    hasNonOfficialLink,
    hasDangerousAttachment: linkAndAtt.hasDangerousAttachment,
    embeddedPhones,
    claimsOrg,
    hasUrgency,
    policeBlacklist: params.policeBlacklist,
    emailDomainBlacklist: params.emailDomainBlacklist,
  });

  const baseTotal = phone.phoneScore + linkAndAtt.linkScore + word.wordScore;
  const forceDanger =
    linkAndAtt.hasPhishingFraudLink ||
    linkAndAtt.hasDangerousAttachment ||
    phone.isPoliceBlacklisted;
  const totalScore = clamp(
    forceDanger ? Math.max(baseTotal, 60) : baseTotal,
    0,
    100
  );
  const isCyberattack =
    word.detectedCategories.includes('cyberattack') ||
    linkAndAtt.hasDangerousAttachment ||
    MALWARE_EXT_REGEX.test(trimmedBody);

  const verdict = buildRiskVerdict({
    totalScore,
    phoneScore: phone.phoneScore,
    linkScore: linkAndAtt.linkScore,
    wordScore: word.wordScore,
    channel,
    isCyberattack,
    hasPhishingFraudLink: linkAndAtt.hasPhishingFraudLink,
    hasDangerousAttachment: linkAndAtt.hasDangerousAttachment,
    isPoliceBlacklisted: phone.isPoliceBlacklisted,
  });

  return {
    score: totalScore,
    phoneScore: phone.phoneScore,
    linkScore: linkAndAtt.linkScore,
    wordScore: word.wordScore,
    channel,
    isPoliceBlacklisted: phone.isPoliceBlacklisted,
    senderType: phone.senderType,
    senderTypeLabel: phone.senderTypeLabel,
    level: verdict.level,
    levelLabel: verdict.levelLabel,
    summary: verdict.summary,
    extractedLinks: links,
    linkAnalyses,
    highestLinkVerdict: linkAndAtt.highestLinkVerdict,
    hasPhishingFraudLink: linkAndAtt.hasPhishingFraudLink,
    attachmentAnalyses,
    hasDangerousAttachment: linkAndAtt.hasDangerousAttachment,
    extractedPhones: embeddedPhones,
    phoneFlags: phone.phoneFlags,
    linkFlags: linkAndAtt.linkFlags,
    wordFlags: word.wordFlags,
    redFlags: [...phone.phoneFlags, ...linkAndAtt.linkFlags, ...word.wordFlags],
    matchedKeywords: word.matchedKeywords,
    detectedCategories: word.detectedCategories,
    reflectionQuestions: verdict.reflectionQuestions,
    recommendedActions: verdict.recommendedActions,
  };
}
