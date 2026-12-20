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

export type SmsRiskLevel = 'safe' | 'suspicious' | 'danger';

export type SenderType =
  | 'none'
  | 'officialHotline'
  | 'nbtcVoipScamPrefix'
  | 'foreignNumber'
  | 'thaiMobile'
  | 'alphanumericBrand';

export interface SmsSample {
  label: string;
  sender: string;
  body: string;
}

export interface SmsAnalysisResult {
  score: number;
  phoneScore: number; // max 35
  linkScore: number; // max 45
  wordScore: number; // max 45
  senderType: SenderType;
  senderTypeLabel: string;
  level: SmsRiskLevel;
  levelLabel: string;
  summary: string;
  extractedLinks: string[];
  linkAnalyses: LinkPhishingAnalysis[];
  highestLinkVerdict: LinkPhishingVerdict | 'none';
  hasPhishingFraudLink: boolean;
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
    body: 'แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วนภายในวันนี้ https://bit.ly/pay-elec-th',
  },
  {
    label: 'Fake Base Station ธนาคาร + .apk',
    sender: 'KBANK-ALERT',
    body: 'บัญชีถูกล็อกชั่วคราว กรุณาดาวน์โหลดแอปและติดตั้งแอปยืนยันตัวตนที่ http://kbank-verify-th.xyz/app-security.apk',
  },
  {
    label: 'หลอกรีโมท AnyDesk + PIN/OTP',
    sender: '0987654321',
    body: 'เจ้าหน้าที่ธนาคารแจ้งบัญชีมีปัญหา ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และเตรียม PIN 6 หลัก กับรหัส OTP โทรกลับ 089-111-2222',
  },
  {
    label: 'พัสดุตีกลับ + เว็บ .xyz + เบอร์มือถือ',
    sender: 'EXPRESSTH',
    body: 'พัสดุตกค้างไม่สามารถจัดส่งได้ กรุณาอัปเดตข้อมูลที่อยู่และชำระค่าส่งพัสดุที่ https://parcel-check-th.xyz/track หรือโทร 0912345678',
  },
  {
    label: 'ขู่คดี / แบล็กเมล์ + Telegram',
    sender: '+85512345678',
    body: 'ตำรวจไซเบอร์แจ้งคุณเอี่ยวคดีฟอกเงินบัญชีม้า ห้ามบอกใคร เข้า Telegram ห้องสอบสวนด่วน มิฉะนั้นจะออกหมายจับและประจาน',
  },
  {
    label: 'มุกใหม่ปลอมเป็นนิติกรศาล + ลิงก์ปลอม',
    sender: '0912345678',
    body: 'นิติกรศาลแจ้งคุณไม่มาตามนัดศาล หากไม่รีบยืนยันตัวตนและตรวจสอบสำนวนภายในวันนี้จะส่งสายตรวจไปตามตัวที่บ้าน คลิก https://court-verify-th.xyz/case',
  },
  {
    label: 'ช้ำซ้ำซ้อน! สวมรอยตำรวจอ้างเจอรถหาย เรียกค่าไถ่',
    sender: '0923456789',
    body: 'สวัสดีครับ ตำรวจโทรแจ้งว่าเจอรถจักรยานยนต์ที่โพสต์ตามหาอยู่ร้านมือสอง ให้รีบโอนค่าไถ่รถและโอนค่ามัดจำรับของ 17,000 บาทภายในวันนี้',
  },
  {
    label: 'กักขังทิพย์! ขู่ญาติจับตัวหลานติดหนี้พนัน เรียกไถ่ตัว 1 แสน',
    sender: '+6970819999',
    body: 'จับตัวประกันหลานสาวไว้แล้วเพราะติดหนี้พนัน สั่งเปิดห้องพักและตัดขาดการติดต่อ ต้องโอนไถ่ตัว 100,000 บาทภายในวันนี้ หากไม่โอนจะตัดนิ้วส่งขายต่างประเทศ ไม่รับรองความปลอดภัย',
  },
  {
    label: 'SMS ปกติ (ไม่มีลิงก์)',
    sender: '0812345678',
    body: 'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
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

const MALWARE_EXT_REGEX = /\.(?:apk|exe|msi|scr|bat|vbs|zip)(?:\?|$|\s|\b)/i;
const IP_URL_REGEX = /(?:https?|hxxps?):\/\/\d{1,3}(?:\.\d{1,3}){3}/i;
const PUNYCODE_OR_AT_REGEX = /(?:xn--|[a-z0-9]@[a-z0-9.-]+)/i;
const DOT_TLD_REGEX = /\.([a-z]{2,10})(?:[/?\s]|$)/gi;

// ===== FACTOR 3: WORDING, SOCIAL ENGINEERING & CYBERATTACKS =====
const ORG_CLAIM_REGEX =
  /ธนาคาร|การไฟฟ้า|กฟน|กฟภ|ประปา|สรรพากร|ตำรวจ|ไปรษณีย์|ขนส่ง|พัสดุ|ทางด่วน|M-Flow|รัฐบาล|ดิจิทัลวอลเล็ต|กสทช|ศาล|นิติกร|ดีเอสไอ|DSI|ปปง/i;

const URGENCY_REGEX =
  /ด่วน|ภายในวันนี้|ภายใน\s*\d+\s*(?:ชม|ชั่วโมง|นาที)|ถูกระงับ|ถูกล็อก|ถูกตัด|หมดอายุ|ดำเนินการทันที|มิฉะนั้น|อายัด|หมายจับ|ประจาน/i;

export const CATEGORY_THAI_LABELS: Record<string, string> = {
  smishing: 'SMS หลอกลวง (Smishing)',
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

function classifySender(
  trimmedSender: string,
  links: readonly string[],
  claimsOrg: boolean
): {
  phoneScore: number;
  senderType: SenderType;
  senderTypeLabel: string;
  phoneFlags: string[];
} {
  const phoneFlags: string[] = [];
  const compactSender = trimmedSender.replaceAll(/[\s-]/g, '');
  if (!compactSender) {
    return {
      phoneScore: 0,
      senderType: 'none',
      senderTypeLabel: 'ไม่ได้ระบุผู้ส่ง',
      phoneFlags,
    };
  }

  if (NBTC_VOIP_SCAM_REGEX.test(compactSender)) {
    phoneFlags.push(
      'ผู้ส่งขึ้นต้นด้วย +697 / +698 / +699 ซึ่งเป็นรหัสสายโทร/VoIP จากต่างประเทศที่ กสทช. ระบุให้เฝ้าระวังมิจฉาชีพสูงสุด'
    );
    return {
      phoneScore: 35,
      senderType: 'nbtcVoipScamPrefix',
      senderTypeLabel: 'เบอร์ VoIP ต่างประเทศเสี่ยงสูง (+697/+698/+699)',
      phoneFlags,
    };
  }

  if (OFFICIAL_SHORTCODE_REGEX.test(compactSender) && links.length === 0) {
    return {
      phoneScore: 0,
      senderType: 'officialHotline',
      senderTypeLabel: `เบอร์สายด่วนทางการ (${compactSender})`,
      phoneFlags,
    };
  }

  if (FOREIGN_SENDER_REGEX.test(compactSender)) {
    phoneFlags.push(
      `ผู้ส่งเป็นเบอร์ต่างประเทศ (${trimmedSender}) แต่ส่งข้อความภาษาไทย/อ้างหน่วยงานหรือแนบลิงก์`
    );
    return {
      phoneScore: claimsOrg || links.length > 0 ? 30 : 20,
      senderType: 'foreignNumber',
      senderTypeLabel: `เบอร์ต่างประเทศ (${trimmedSender})`,
      phoneFlags,
    };
  }

  if (THAI_MOBILE_SENDER_REGEX.test(compactSender)) {
    const suspicious = claimsOrg || links.length > 0;
    phoneFlags.push(
      suspicious
        ? `ผู้ส่งเป็นเบอร์มือถือส่วนตัว (${trimmedSender}) แต่แอบอ้างหน่วยงานหรือแนบลิงก์ (หน่วยงานจริงไม่ใช้เบอร์ส่วนตัวส่งแจ้งเตือน)`
        : 'ส่งจากเบอร์มือถือทั่วไป — หากไม่ใช่คนรู้จักในรายชื่อให้ระวังมิจฉาชีพ'
    );
    return {
      phoneScore: suspicious ? 25 : 0,
      senderType: 'thaiMobile',
      senderTypeLabel: `เบอร์มือถือส่วนตัว (${trimmedSender})`,
      phoneFlags,
    };
  }

  const hasLinks = links.length > 0;
  if (hasLinks) {
    phoneFlags.push(
      `ชื่อผู้ส่ง "${trimmedSender}" แนบลิงก์มาด้วย — มิจฉาชีพใช้เครื่องส่งสัญญาณปลอม (Fake Base Station) ปลอมชื่อธนาคาร/หน่วยงานได้`
    );
  }
  return {
    phoneScore: hasLinks ? 20 : 0,
    senderType: 'alphanumericBrand',
    senderTypeLabel: `ชื่อผู้ส่งแบบตัวอักษร (${trimmedSender})`,
    phoneFlags,
  };
}

function evaluatePhoneFactor(params: {
  trimmedSender: string;
  links: readonly string[];
  embeddedPhones: readonly string[];
  claimsOrg: boolean;
  hasUrgency: boolean;
}) {
  const { phoneScore: baseScore, senderType, senderTypeLabel, phoneFlags } =
    classifySender(params.trimmedSender, params.links, params.claimsOrg);
  let phoneScore = baseScore;

  if (params.embeddedPhones.length > 0) {
    const hasVoipInBody = params.embeddedPhones.some((p) =>
      NBTC_VOIP_SCAM_REGEX.test(p.replaceAll(/[\s-]/g, ''))
    );
    if (hasVoipInBody) {
      phoneScore += 30;
      phoneFlags.push(
        'พบเบอร์ VoIP ต่างประเทศ (+697/+698) อยู่ในเนื้อหาข้อความ'
      );
    } else if (params.claimsOrg || params.hasUrgency) {
      phoneScore += 15;
      phoneFlags.push(
        `ข้อความอ้างหน่วยงานแต่ให้โทรกลับเบอร์มือถือ/เบอร์ส่วนตัว (${params.embeddedPhones.join(', ')}) แทนเบอร์ Call Center ทางการ`
      );
    }
  }

  return {
    phoneScore: Math.min(35, phoneScore),
    senderType,
    senderTypeLabel,
    phoneFlags,
  };
}

function evaluateLinkFactor(
  trimmedBody: string,
  links: readonly string[]
): {
  linkScore: number;
  linkFlags: string[];
  linkAnalyses: LinkPhishingAnalysis[];
  highestLinkVerdict: LinkPhishingVerdict | 'none';
  hasPhishingFraudLink: boolean;
} {
  if (links.length === 0) {
    return {
      linkScore: 0,
      linkFlags: [],
      linkAnalyses: [],
      highestLinkVerdict: 'none',
      hasPhishingFraudLink: false,
    };
  }

  const linkAnalyses = inspectAllPhishingLinks(links);
  const highest = linkAnalyses[0];
  const hasPhishingFraudLink = linkAnalyses.some((a) => a.verdict === 'fraud');
  const allOfficialSafe = linkAnalyses.every(
    (a) => a.isOfficialDomain && a.verdict === 'safe'
  );

  const linkFlags: string[] = [];
  if (allOfficialSafe) {
    linkFlags.push(
      `พบลิงก์โดเมนทางการที่ยืนยันแล้ว (${highest.host}) — แต่เพื่อความปลอดภัยสูงสุดควรเปิดแอปทางการด้วยตนเอง`
    );
    return {
      linkScore: 5,
      linkFlags,
      linkAnalyses,
      highestLinkVerdict: highest.verdict,
      hasPhishingFraudLink: false,
    };
  }

  let linkScore = 25;
  linkFlags.push(
    `พบลิงก์แนบใน SMS (${links.length} ลิงก์) — ธนาคารและหน่วยงานรัฐจริงใช้กฎ Zero-Link SMS (ไม่ส่งลิงก์ให้กด)`
  );

  const hosts = links.map((l) => extractHostAndParts(l).host);
  if (links.some((l, idx) => isShortenerLink(l, hosts[idx]))) {
    linkScore += 15;
    linkFlags.push(
      'พบลิงก์ย่อหรือลิงก์พาออกแชท (bit.ly, lin.ee, wa.me, t.me) เพื่อซ่อนโดเมนปลายทางจริง'
    );
  }
  if (hasRiskyTld(trimmedBody, links)) {
    linkScore += 20;
    linkFlags.push(
      'พบโดเมนความเสี่ยงสูง (.xyz, .top, .vip, .cc, .icu, .click, .tk ฯลฯ) ที่เว็บปลอมนิยมใช้'
    );
  }
  if (MALWARE_EXT_REGEX.test(trimmedBody)) {
    linkScore += 35;
    linkFlags.push(
      'พบลิงก์ดาวน์โหลดไฟล์ติดตั้ง (.apk / .exe / .zip) — เสี่ยงมัลแวร์ดูดเงิน/ควบคุมเครื่องสูงสุด'
    );
  }
  if (IP_URL_REGEX.test(trimmedBody)) {
    linkScore += 25;
    linkFlags.push(
      'ลิงก์ชี้ตรงไปยัง IP Address แทนชื่อโดเมนทางการ (สัญญาณ Phishing/Malware ชัดเจน)'
    );
  }
  if (PUNYCODE_OR_AT_REGEX.test(trimmedBody)) {
    linkScore += 20;
    linkFlags.push(
      'พบเทคนิคปลอมโดเมนแบบ Punycode (xn--) หรือซ่อนโฮสต์ด้วยเครื่องหมาย @'
    );
  }

  const lookalike = hosts.find(
    (h) => h.length > 0 && hasThaiBrandToken(h) && !isOfficialThaiDomain(h)
  );
  if (lookalike) {
    linkScore += 25;
    linkFlags.push(
      `โดเมน "${lookalike}" แอบใส่ชื่อธนาคาร/หน่วยงานไทยโดยไม่ใช่เว็บไซต์ทางการ (Lookalike Domain)`
    );
  }

  if (hasPhishingFraudLink) {
    linkScore = Math.max(linkScore, 40);
    linkFlags.push(
      `ระบบกรองฟิชชิ่งอัตโนมัติระบุลิงก์ "${highest.host || highest.rawUrl}" เข้าข่ายฟิชชิ่ง/หลอกลวงฉ้อโกง (${highest.score}/100)`
    );
  }

  return {
    linkScore: Math.min(45, linkScore),
    linkFlags,
    linkAnalyses,
    highestLinkVerdict: highest.verdict,
    hasPhishingFraudLink,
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
  isCyberattack: boolean;
  hasPhishingFraudLink: boolean;
}) {
  const {
    totalScore,
    phoneScore,
    linkScore,
    wordScore,
    isCyberattack,
    hasPhishingFraudLink,
  } = params;

  let level: SmsRiskLevel = 'safe';
  let levelLabel = 'ยังไม่พบสัญญาณอันตรายชัดเจน (ปลอดภัยเบื้องต้น)';
  let summary =
    'ไม่พบเบอร์เสี่ยง ลิงก์อันตราย หรือคำหลอกลวงเด่นชัด แต่หากเป็นคนแปลกหน้าควรใช้วิจารณญาณและไม่เปิดเผย OTP/PIN';

  if (totalScore >= 60 || hasPhishingFraudLink) {
    level = 'danger';
    levelLabel = 'อันตราย / เสี่ยงฟิชชิ่งฉ้อโกง (ห้ามกดลิงก์และห้ามโทรกลับ)';
    summary =
      `ระบบกรองฟิชชิ่ง 3 ปัจจัยตรวจพบความเสี่ยงสูง (เบอร์/ผู้ส่ง ${phoneScore} + ลิงก์ ${linkScore} + การใช้คำ ${wordScore}) ` +
      'ห้ามคลิกลิงก์ ห้ามติดตั้งไฟล์ .apk หรือแอปควบคุมหน้าจอ และห้ามบอกรหัส OTP/PIN เด็ดขาด';
  } else if (totalScore >= 30) {
    level = 'suspicious';
    levelLabel = 'เข้าข่ายหลอกลวง / ควรระวัง';
    summary =
      'พบสัญญาณเสี่ยงจากเบอร์ผู้ส่ง ลิงก์ หรือคำชวนเชื่อ อย่าเพิ่งทำรายการตามข้อความนี้ ' +
      'ให้เปิดแอปทางการหรือโทรเบอร์กลางของหน่วยงานด้วยตนเองก่อน';
  }

  const reflectionQuestions = isCyberattack
    ? [
        'มีใครสั่งให้ดาวน์โหลดไฟล์ .apk ติดตั้ง AnyDesk/TeamViewer หรือเปิดสิทธิ์ Accessibility ใช่ไหม?',
        'มีคนขอให้แชร์หน้าจอ บอก PIN 6 หลัก เลขหลังบัตร CVV หรือรหัส OTP ใช่ไหม?',
        'ถ้าปิดเน็ต วางสาย แล้วโทรหาธนาคารด้วยเบอร์หลังบัตรหรือ AOC 1441 จะปลอดภัยกว่าไหม?',
      ]
    : [
        'ฉันได้ทำธุรกรรม สั่งพัสดุ หรือมีคดีกับหน่วยงานที่อ้างในข้อความนี้จริงหรือไม่?',
        'ทำไมผู้ส่งจึงเป็นเบอร์แปลก/+697 หรือส่งลิงก์ให้กดแทนที่จะให้ตรวจสอบในแอปทางการ?',
        'หากลบข้อความนี้แล้วเปิดแอปทางการหรือโทรเบอร์ทางการที่หาเอง (หรือ 1441) จะปลอดภัยกว่าไหม?',
      ];

  const recommendedActions = isCyberattack
    ? [
        'ห้ามติดตั้งไฟล์ .apk หรือแอปควบคุมหน้าจอ (AnyDesk / TeamViewer) และห้ามเปิดสิทธิ์ Accessibility',
        'หากเผลอติดตั้งหรือเปิดรีโมทแล้ว ให้เปิดโหมดเครื่องบิน/ปิด Wi-Fi ทันที แล้วรีบติดต่อธนาคารและโทร AOC 1441',
        'แจ้งบล็อกเบอร์/SMS มิจฉาชีพผ่านค่ายมือถือ (*1185#) หรือแอป DE-fence',
      ]
    : [
        'ห้ามกดลิงก์ใน SMS และห้ามโทรกลับเบอร์มือถือที่แนบมาในข้อความ',
        'ตรวจสอบสถานะผ่านแอปทางการของธนาคาร/การไฟฟ้า/ขนส่งด้วยตนเอง',
        'แจ้งบล็อก SMS มิจฉาชีพผ่านค่ายมือถือ (เช่น AIS *1185#), แอป DE-fence หรือโทร AOC 1441',
      ];

  return { level, levelLabel, summary, reflectionQuestions, recommendedActions };
}

/**
 * Comprehensive 3-Factor Rule-Based & Automatic Phishing Link Analyzer
 * (Phone/Sender + Per-Link Phishing Filter + Wording/Taxonomy).
 * Runs 100% on-device without uploading SMS content.
 */
export function analyzeSmsMessage(params: {
  body: string;
  sender?: string;
}): SmsAnalysisResult {
  const trimmedBody = params.body.trim();
  const trimmedSender = (params.sender ?? '').trim();

  if (!trimmedBody && !trimmedSender) {
    return {
      score: 0,
      phoneScore: 0,
      linkScore: 0,
      wordScore: 0,
      senderType: 'none',
      senderTypeLabel: 'ยังไม่ระบุผู้ส่ง',
      level: 'safe',
      levelLabel: 'ยังไม่มีข้อความ',
      summary:
        'ระบบจะกรองลิงก์ฟิชชิ่งและข้อความหลอกลวงให้อัตโนมัติทันทีที่วางหรือรับข้อความ/ลิงก์',
      extractedLinks: [],
      linkAnalyses: [],
      highestLinkVerdict: 'none',
      hasPhishingFraudLink: false,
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
  const embeddedPhones = extractEmbeddedPhones(trimmedBody);
  const claimsOrg = ORG_CLAIM_REGEX.test(trimmedBody);
  const hasUrgency = URGENCY_REGEX.test(trimmedBody);

  const phone = evaluatePhoneFactor({
    trimmedSender,
    links,
    embeddedPhones,
    claimsOrg,
    hasUrgency,
  });
  const link = evaluateLinkFactor(trimmedBody, links);
  const word = evaluateWordFactor({
    trimmedBody,
    links,
    claimsOrg,
    hasUrgency,
  });

  const baseTotal = phone.phoneScore + link.linkScore + word.wordScore;
  const totalScore = clamp(
    link.hasPhishingFraudLink ? Math.max(baseTotal, 60) : baseTotal,
    0,
    100
  );
  const isCyberattack =
    word.detectedCategories.includes('cyberattack') ||
    MALWARE_EXT_REGEX.test(trimmedBody);

  const verdict = buildRiskVerdict({
    totalScore,
    phoneScore: phone.phoneScore,
    linkScore: link.linkScore,
    wordScore: word.wordScore,
    isCyberattack,
    hasPhishingFraudLink: link.hasPhishingFraudLink,
  });

  return {
    score: totalScore,
    phoneScore: phone.phoneScore,
    linkScore: link.linkScore,
    wordScore: word.wordScore,
    senderType: phone.senderType,
    senderTypeLabel: phone.senderTypeLabel,
    level: verdict.level,
    levelLabel: verdict.levelLabel,
    summary: verdict.summary,
    extractedLinks: links,
    linkAnalyses: link.linkAnalyses,
    highestLinkVerdict: link.highestLinkVerdict,
    hasPhishingFraudLink: link.hasPhishingFraudLink,
    extractedPhones: embeddedPhones,
    phoneFlags: phone.phoneFlags,
    linkFlags: link.linkFlags,
    wordFlags: word.wordFlags,
    redFlags: [...phone.phoneFlags, ...link.linkFlags, ...word.wordFlags],
    matchedKeywords: word.matchedKeywords,
    detectedCategories: word.detectedCategories,
    reflectionQuestions: verdict.reflectionQuestions,
    recommendedActions: verdict.recommendedActions,
  };
}
