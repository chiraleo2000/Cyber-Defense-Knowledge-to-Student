import scamRules from '../../assets/scam-rules.json';
import {
  hasThaiBrandToken,
  isOfficialThaiDomain,
  RISKY_TLDS,
} from './linkPhishingInspector';

export type BlacklistMatchRule = 'none' | 'voipPrefix' | 'policeBlacklist';

export interface PolicePhoneCheckResult {
  blacklisted: boolean;
  reason: string;
  matchedRule: BlacklistMatchRule;
  normalized: string;
}

export type EmailSenderType =
  | 'emailOfficial'
  | 'emailNormal'
  | 'emailSuspicious'
  | 'policeBlacklisted';

export interface EmailSenderInspection {
  senderType: EmailSenderType;
  score: number;
  isBlacklisted: boolean;
  label: string;
  flags: string[];
  domain: string;
}

interface ScamRulesWithBlacklist {
  policeBlacklist?: {
    voipScamPrefixes?: readonly string[];
    numbers?: readonly string[];
    emailDomains?: readonly string[];
  };
}

const rulesConfig = (scamRules as ScamRulesWithBlacklist).policeBlacklist;

export const DEFAULT_POLICE_VOIP_PREFIXES: readonly string[] =
  rulesConfig?.voipScamPrefixes ?? ['+697', '+698', '+699'];

export const DEFAULT_POLICE_BLACKLIST_NUMBERS: readonly string[] =
  rulesConfig?.numbers ?? [];

export const DEFAULT_POLICE_BLACKLIST_EMAIL_DOMAINS: readonly string[] =
  rulesConfig?.emailDomains ?? [];

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'yahoo.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

const ORG_IMPERSONATION_TOKENS: readonly string[] = [
  'kbank',
  'kasikorn',
  'scb',
  'ktb',
  'krungthai',
  'bbl',
  'bangkokbank',
  'ttb',
  'gsb',
  'baac',
  'truemoney',
  'thaipost',
  'mflow',
  'mea',
  'pea',
  'police',
  'dsi',
  'court',
  'coj',
  'rd.go',
  'ศาล',
  'นิติกร',
  'ตำรวจ',
  'สรรพากร',
  'การไฟฟ้า',
  'ธนาคาร',
  'ปปง',
];

const BARE_VOIP_REGEX = /^69[789]\d{4,}$/;
const EMAIL_ANGLE_REGEX = /<([^<>@\s]+@[^<>@\s]+)>/;

function hasOrgImpersonationToken(text: string): boolean {
  const lower = text.toLowerCase();
  return ORG_IMPERSONATION_TOKENS.some((token) => lower.includes(token));
}

const LEADING_TOKEN_PUNCT = new Set(['(', '[', '{', '"', "'", '`']);
const TRAILING_TOKEN_PUNCT = new Set([
  ')',
  ']',
  '}',
  '"',
  "'",
  '`',
  ',',
  ';',
  ':',
  '.',
]);

function trimTokenPunctuation(token: string): string {
  let start = 0;
  let end = token.length;
  while (start < end && LEADING_TOKEN_PUNCT.has(token[start])) {
    start += 1;
  }
  while (end > start && TRAILING_TOKEN_PUNCT.has(token[end - 1])) {
    end -= 1;
  }
  return token.slice(start, end);
}

function extractPlainEmail(raw: string): string {
  for (const token of raw.split(/\s+/)) {
    const cleaned = trimTokenPunctuation(token);
    const firstAt = cleaned.indexOf('@');
    if (firstAt <= 0 || firstAt !== cleaned.lastIndexOf('@')) continue;
    const domain = cleaned.slice(firstAt + 1);
    if (domain.length >= 3 && domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.')) {
      return cleaned;
    }
  }
  return raw;
}

export function normalizePhoneNumber(raw: string): string {
  const cleaned = raw.trim().replaceAll(/[\s\-()]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('00')) {
    return `+${cleaned.slice(2)}`;
  }
  return cleaned;
}

function phoneMatchVariants(normalized: string): Set<string> {
  const variants = new Set<string>([normalized]);
  if (normalized.startsWith('+66') && normalized.length >= 11) {
    variants.add(`0${normalized.slice(3)}`);
  } else if (/^0\d{8,9}$/.test(normalized)) {
    variants.add(`+66${normalized.slice(1)}`);
  }
  return variants;
}

function hasVoipScamPrefix(normalized: string): boolean {
  for (const prefix of DEFAULT_POLICE_VOIP_PREFIXES) {
    if (normalized.startsWith(prefix)) return true;
  }
  return BARE_VOIP_REGEX.test(normalized);
}

/**
 * Checks strictly whether a phone number is on the verified Thai Police / AOC 1441 / DE-fence
 * blacklist or uses NBTC-flagged scam VoIP prefixes (+697/+698/+699).
 * Ordinary unknown phone numbers return blacklisted: false to prevent alert fatigue.
 */
export function isPoliceBlacklistedPhone(
  rawPhone?: string,
  customBlacklist: readonly string[] = []
): PolicePhoneCheckResult {
  const normalized = normalizePhoneNumber(rawPhone ?? '');
  if (!normalized) {
    return {
      blacklisted: false,
      reason: '',
      matchedRule: 'none',
      normalized: '',
    };
  }

  if (hasVoipScamPrefix(normalized)) {
    return {
      blacklisted: true,
      reason:
        'เบอร์ขึ้นต้นด้วย +697 / +698 / +699 ซึ่งเป็นรหัสสายโทรผ่านอินเทอร์เน็ตจากต่างประเทศที่ กสทช. และตำรวจเตือนว่าเสี่ยงมิจฉาชีพสูง',
      matchedRule: 'voipPrefix',
      normalized,
    };
  }

  const candidateVariants = phoneMatchVariants(normalized);
  const combinedList = [
    ...DEFAULT_POLICE_BLACKLIST_NUMBERS,
    ...customBlacklist,
  ];
  for (const entry of combinedList) {
    const normEntry = normalizePhoneNumber(entry);
    if (!normEntry) continue;
    const entryVariants = phoneMatchVariants(normEntry);
    for (const v of entryVariants) {
      if (candidateVariants.has(v)) {
        return {
          blacklisted: true,
          reason: `เบอร์ ${rawPhone?.trim() ?? normalized} ตรงกับฐานข้อมูล Blacklist ของตำรวจ / AOC 1441 / DE-fence`,
          matchedRule: 'policeBlacklist',
          normalized,
        };
      }
    }
  }

  return {
    blacklisted: false,
    reason: '',
    matchedRule: 'none',
    normalized,
  };
}

function parseEmailHeader(rawSender: string): {
  displayName: string;
  localPart: string;
  domain: string;
} {
  const trimmed = rawSender.trim();
  const angleMatch = EMAIL_ANGLE_REGEX.exec(trimmed);
  const address = (
    angleMatch?.[1] ?? extractPlainEmail(trimmed)
  ).toLowerCase();
  const displayName = angleMatch
    ? trimmed.slice(0, angleMatch.index).trim()
    : '';
  const atIdx = address.lastIndexOf('@');
  if (atIdx === -1) {
    return { displayName, localPart: '', domain: '' };
  }
  return {
    displayName,
    localPart: address.slice(0, atIdx),
    domain: address.slice(atIdx + 1),
  };
}

function isDomainBlacklisted(
  domain: string,
  customBlacklist: readonly string[]
): boolean {
  const all = [
    ...DEFAULT_POLICE_BLACKLIST_EMAIL_DOMAINS,
    ...customBlacklist,
  ];
  for (const entry of all) {
    const clean = entry.trim().toLowerCase();
    if (!clean) continue;
    if (domain === clean || domain.endsWith(`.${clean}`)) return true;
  }
  return false;
}

/**
 * Inspects an email sender address using a low-false-positive policy:
 * official domains and ordinary personal/corporate emails score 0; only blacklisted domains,
 * risky TLDs, or Thai-org spoofing raise warnings.
 */
export function inspectEmailSender(
  rawSender: string,
  customEmailDomainBlacklist: readonly string[] = []
): EmailSenderInspection {
  const { displayName, localPart, domain } = parseEmailHeader(rawSender);
  if (!domain) {
    return {
      senderType: 'emailNormal',
      score: 0,
      isBlacklisted: false,
      label: 'ไม่พบรูปแบบอีเมลที่สมบูรณ์',
      flags: [],
      domain: '',
    };
  }

  if (isDomainBlacklisted(domain, customEmailDomainBlacklist)) {
    return {
      senderType: 'policeBlacklisted',
      score: 35,
      isBlacklisted: true,
      label: `โดเมนอีเมลอยู่ใน Blacklist ตำรวจ (${domain})`,
      flags: [
        `โดเมนผู้ส่ง "${domain}" ตรงกับรายการ Blacklist หลอกลวงที่ยืนยันแล้ว`,
      ],
      domain,
    };
  }

  if (isOfficialThaiDomain(domain)) {
    return {
      senderType: 'emailOfficial',
      score: 0,
      isBlacklisted: false,
      label: `อีเมลโดเมนทางการ (${domain})`,
      flags: [],
      domain,
    };
  }

  const tld = domain.split('.').pop() ?? '';
  if (RISKY_TLDS.has(tld)) {
    return {
      senderType: 'emailSuspicious',
      score: 25,
      isBlacklisted: false,
      label: `อีเมลจากโดเมนเสี่ยงสูง (${domain})`,
      flags: [
        `ผู้ส่งอีเมลใช้โดเมน .${tld} ซึ่งมักถูกใช้ส่งอีเมลฟิชชิ่งหรือแนบไฟล์อันตราย`,
      ],
      domain,
    };
  }

  if (hasThaiBrandToken(domain)) {
    return {
      senderType: 'emailSuspicious',
      score: 25,
      isBlacklisted: false,
      label: `อีเมลเลียนแบบองค์กรไทย (${domain})`,
      flags: [
        `โดเมน "${domain}" ใส่ชื่อธนาคารหรือหน่วยงานไทยแต่ไม่ใช่โดเมนทางการ`,
      ],
      domain,
    };
  }

  if (
    FREE_EMAIL_DOMAINS.has(domain) &&
    (hasOrgImpersonationToken(displayName) ||
      hasOrgImpersonationToken(localPart))
  ) {
    return {
      senderType: 'emailSuspicious',
      score: 20,
      isBlacklisted: false,
      label: `อีเมลฟรีแอบอ้างหน่วยงาน (${domain})`,
      flags: [
        `ผู้ส่งใช้ฟรีเมล (${domain}) แต่ตั้งชื่อผู้ส่งคล้ายหน่วยงานรัฐ/ธนาคาร`,
      ],
      domain,
    };
  }

  return {
    senderType: 'emailNormal',
    score: 0,
    isBlacklisted: false,
    label: `อีเมลทั่วไป (${domain})`,
    flags: [],
    domain,
  };
}
