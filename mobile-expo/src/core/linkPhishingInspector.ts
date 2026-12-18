export type LinkPhishingVerdict = 'safe' | 'suspicious' | 'fraud';

export interface LinkPhishingAnalysis {
  rawUrl: string;
  defangedUrl: string;
  host: string;
  tld: string;
  score: number;
  verdict: LinkPhishingVerdict;
  verdictLabel: string;
  isOfficialDomain: boolean;
  isShortener: boolean;
  hasMalwarePayload: boolean;
  tags: string[];
  reasons: string[];
}

export const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'is.gd',
  'rebrand.ly',
  'lin.ee',
  's.id',
  'gg.gg',
  'ow.ly',
  'tiny.cc',
  'wa.me',
  't.me',
]);

export const RISKY_TLDS = new Set([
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
  'live',
  'pro',
  'win',
]);

const BRAND_TOKENS = new Set([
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
  'kerry',
  'flash',
  'jnt',
  'mflow',
  'mea',
  'pea',
  'rd',
  'dsi',
  'police',
  'dbd',
  'sso',
  'dlt',
  'ais',
  'true',
  'dtac',
  'coj',
  'court',
]);

const OFFICIAL_THAI_EXACT_DOMAINS = new Set([
  'kasikornbank.com',
  'scb.co.th',
  'krungthai.com',
  'bangkokbank.com',
  'ttbbank.com',
  'gsb.or.th',
  'truemoney.com',
  'thailandpost.co.th',
  'ais.th',
  'true.th',
  'bot.or.th',
  'sec.or.th',
]);

const PHISHING_PATH_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'confirm',
  'update',
  'kyc',
  'otp',
  'pin',
  'password',
  'wallet',
  'claim',
  'refund',
  'parcel',
  'track',
  'tax',
  'bill',
  'unlock',
  'suspend',
  'bonus',
  'reward',
  'loan',
  'approve',
  'pay',
  'mflow',
  'elec',
];

const MALWARE_EXTENSIONS = [
  '.apk',
  '.exe',
  '.msi',
  '.scr',
  '.bat',
  '.vbs',
  '.zip',
  '.mobileconfig',
  '.ipa',
];

const IPV4_REGEX = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const HOST_FALLBACK_REGEX = /^[a-z]+:\/\/(?:[^@/?#]+@)?([^/:?#]+)/i;
const PUNYCODE_OR_AT_REGEX = /(?:xn--|[a-z0-9]@[a-z0-9.-]+)/i;

export function isOfficialThaiDomain(host: string): boolean {
  if (!host) return false;
  if (
    host.endsWith('.go.th') ||
    host.endsWith('.or.th') ||
    host.endsWith('.ac.th')
  ) {
    return true;
  }
  for (const domain of OFFICIAL_THAI_EXACT_DOMAINS) {
    if (host === domain || host.endsWith(`.${domain}`)) return true;
  }
  return false;
}

export function hasThaiBrandToken(host: string): boolean {
  if (host.includes('m-flow')) return true;
  return host.split(/[^a-z0-9]+/).some((tok) => BRAND_TOKENS.has(tok));
}

export function isShortenerLink(rawUrl: string, host: string): boolean {
  if (SHORTENER_HOSTS.has(host)) return true;
  return rawUrl.toLowerCase().includes('line.me/ti');
}

export function hasMalwareExtension(rawUrl: string): boolean {
  const cleanPath = rawUrl.toLowerCase().split(/[?#]/)[0];
  return MALWARE_EXTENSIONS.some((ext) => cleanPath.endsWith(ext));
}

export function hasPhishingPathKeywords(pathAndQuery: string): boolean {
  const lower = pathAndQuery.toLowerCase();
  return PHISHING_PATH_KEYWORDS.some((kw) => lower.includes(kw));
}

export function defangUrl(rawUrl: string): string {
  const normalized = rawUrl
    .replace(/^https:\/\//i, 'hxxps://')
    .replace(/^http:\/\//i, 'hxxp://');
  const schemeIdx = normalized.indexOf('://');
  if (schemeIdx === -1) {
    const slashIdx = normalized.indexOf('/');
    if (slashIdx === -1) return normalized.replaceAll('.', '[.]');
    const hostPart = normalized.slice(0, slashIdx).replaceAll('.', '[.]');
    return `${hostPart}${normalized.slice(slashIdx)}`;
  }
  const afterScheme = schemeIdx + 3;
  const slashIdx = normalized.indexOf('/', afterScheme);
  if (slashIdx === -1) {
    return `${normalized.slice(0, afterScheme)}${normalized.slice(afterScheme).replaceAll('.', '[.]')}`;
  }
  const hostPart = normalized.slice(afterScheme, slashIdx).replaceAll('.', '[.]');
  return `${normalized.slice(0, afterScheme)}${hostPart}${normalized.slice(slashIdx)}`;
}

export function extractHostAndParts(rawUrl: string): {
  host: string;
  tld: string;
  pathAndQuery: string;
  isHttp: boolean;
  hasNonStandardPort: boolean;
} {
  const isHttp = /^hxxp:\/\//i.test(rawUrl) || /^http:\/\//i.test(rawUrl);
  let cleaned = rawUrl
    .replace(/^hxxps?:\/\//i, 'https://')
    .replaceAll('[.]', '.');
  if (!cleaned.includes('://')) {
    cleaned = `https://${cleaned}`;
  }
  try {
    const parsed = new URL(cleaned);
    const host = parsed.hostname.toLowerCase();
    const tld = host.split('.').pop() ?? '';
    const port = parsed.port;
    const hasNonStandardPort =
      port.length > 0 && port !== '80' && port !== '443';
    return {
      host,
      tld,
      pathAndQuery: `${parsed.pathname}${parsed.search}`,
      isHttp,
      hasNonStandardPort,
    };
  } catch {
    const match = HOST_FALLBACK_REGEX.exec(cleaned);
    const host = (match?.[1] ?? '').toLowerCase();
    return {
      host,
      tld: host.split('.').pop() ?? '',
      pathAndQuery: '',
      isHttp,
      hasNonStandardPort: false,
    };
  }
}

function addLinkSignal(
  signals: { score: number; tags: string[]; reasons: string[] },
  points: number,
  tag: string,
  reason: string
): void {
  signals.score += points;
  if (!signals.tags.includes(tag)) signals.tags.push(tag);
  signals.reasons.push(reason);
}

function evaluateCoreHostSignals(
  rawUrl: string,
  parts: ReturnType<typeof extractHostAndParts>,
  official: boolean,
  signals: { score: number; tags: string[]; reasons: string[] }
): { isShortener: boolean; hasMalwarePayload: boolean } {
  const hasMalwarePayload = hasMalwareExtension(rawUrl);
  const shortener = isShortenerLink(rawUrl, parts.host);

  if (hasMalwarePayload) {
    addLinkSignal(
      signals,
      45,
      'ไฟล์ติดตั้งอันตราย',
      'ลิงก์ชี้ไปยังไฟล์ติดตั้ง (.apk / .exe / .zip) ซึ่งเสี่ยงมัลแวร์ดูดเงินและควบคุมเครื่อง'
    );
  }
  if (IPV4_REGEX.test(parts.host)) {
    addLinkSignal(
      signals,
      35,
      'IP URL ตรง',
      'ใช้เลข IP Address แทนชื่อโดเมนทางการ (พฤติกรรมเว็บฟิชชิ่ง/มัลแวร์)'
    );
  }
  if (PUNYCODE_OR_AT_REGEX.test(rawUrl)) {
    addLinkSignal(
      signals,
      35,
      'ปลอมโดเมน Punycode/@',
      'พบการใช้ Punycode (xn--) หรือเครื่องหมาย @ เพื่ออำพรางโดเมนปลายทางจริง'
    );
  }
  if (parts.host && !official && hasThaiBrandToken(parts.host)) {
    addLinkSignal(
      signals,
      35,
      'โดเมนเลียนแบบหน่วยงาน/ธนาคาร',
      `โดเมน "${parts.host}" แอบอ้างชื่อธนาคารหรือหน่วยงานไทยโดยไม่ใช่เว็บไซต์ทางการ`
    );
  }
  if (shortener) {
    addLinkSignal(
      signals,
      25,
      'ลิงก์ย่อซ่อนปลายทาง',
      'ใช้ลิงก์ย่อหรือลิงก์พาออกแชทเพื่อซ่อนเว็บไซต์ปลายทางจริง'
    );
  }
  if (RISKY_TLDS.has(parts.tld)) {
    addLinkSignal(
      signals,
      25,
      'โดเมนเสี่ยงสูง',
      `นามสกุลโดเมน .${parts.tld} มักถูกมิจฉาชีพใช้จดเว็บปลอมราคาถูก`
    );
  }

  return { isShortener: shortener, hasMalwarePayload };
}

function evaluateSecondarySignals(
  parts: ReturnType<typeof extractHostAndParts>,
  official: boolean,
  signals: { score: number; tags: string[]; reasons: string[] }
): void {
  if (official) return;

  if (parts.hasNonStandardPort) {
    addLinkSignal(
      signals,
      20,
      'พอร์ตผิดปกติ',
      'URL ระบุหมายเลขพอร์ตที่ไม่ใช่มาตรฐานเว็บทั่วไป (เสี่ยงเซิร์ฟเวอร์ปลอม)'
    );
  }
  const dotCount = parts.host.split('.').length - 1;
  const hyphenCount = parts.host.split('-').length - 1;
  if (dotCount >= 3 || hyphenCount >= 3) {
    addLinkSignal(
      signals,
      15,
      'โดเมนย่อยซับซ้อน',
      'โครงสร้างชื่อโดเมนมีขีดหรือซับโดเมนซ้อนหลายชั้นเพื่อหลอกตาผู้ใช้'
    );
  }
  if (hasPhishingPathKeywords(parts.pathAndQuery)) {
    addLinkSignal(
      signals,
      15,
      'หน้าลวงกรอกข้อมูล/OTP',
      'พาธ URL มีคำล่อให้ล็อกอิน ยืนยันตัวตน กรอก OTP หรือชำระบิล/รับเงิน'
    );
  }
  if (parts.isHttp) {
    addLinkSignal(
      signals,
      15,
      'ไม่เข้ารหัส HTTP',
      'ลิงก์ไม่ใช้ HTTPS ที่ปลอดภัย (ธนาคาร/หน่วยงานรัฐจริงไม่ให้กรอกข้อมูลผ่าน HTTP)'
    );
  }
}

function verdictForLinkScore(score: number): {
  verdict: LinkPhishingVerdict;
  verdictLabel: string;
} {
  if (score >= 60) {
    return {
      verdict: 'fraud',
      verdictLabel: 'ฟิชชิ่ง / เข้าข่ายหลอกลวง-ฉ้อโกง',
    };
  }
  if (score >= 30) {
    return {
      verdict: 'suspicious',
      verdictLabel: 'ลิงก์มีความเสี่ยง / ควรระวัง',
    };
  }
  return {
    verdict: 'safe',
    verdictLabel: 'ยังไม่พบสัญญาณฟิชชิ่งชัดเจน',
  };
}

export function inspectPhishingLink(rawUrl: string): LinkPhishingAnalysis {
  const parts = extractHostAndParts(rawUrl);
  const official = isOfficialThaiDomain(parts.host);
  const hasMasking = PUNYCODE_OR_AT_REGEX.test(rawUrl);
  const hasMalware = hasMalwareExtension(rawUrl);

  if (official && !parts.isHttp && !hasMasking && !hasMalware) {
    return {
      rawUrl,
      defangedUrl: defangUrl(rawUrl),
      host: parts.host,
      tld: parts.tld,
      score: 0,
      verdict: 'safe',
      verdictLabel: 'โดเมนทางการที่ยืนยันแล้ว',
      isOfficialDomain: true,
      isShortener: false,
      hasMalwarePayload: false,
      tags: ['โดเมนทางการที่ยืนยันแล้ว'],
      reasons: [
        `โดเมน "${parts.host}" ตรงกับโดเมนทางการในรายการตรวจสอบ และใช้การเชื่อมต่อ HTTPS`,
      ],
    };
  }

  const signals = { score: 0, tags: [] as string[], reasons: [] as string[] };
  const core = evaluateCoreHostSignals(rawUrl, parts, official, signals);
  evaluateSecondarySignals(parts, official, signals);

  const score = Math.min(100, signals.score);
  const { verdict, verdictLabel } = verdictForLinkScore(score);

  if (signals.reasons.length === 0) {
    signals.reasons.push(
      'ยังไม่พบลักษณะเฉพาะของลิงก์ฟิชชิ่ง แต่ควรตรวจสอบชื่อโดเมนก่อนกรอกข้อมูลทุกครั้ง'
    );
  }

  return {
    rawUrl,
    defangedUrl: defangUrl(rawUrl),
    host: parts.host,
    tld: parts.tld,
    score,
    verdict,
    verdictLabel,
    isOfficialDomain: official,
    isShortener: core.isShortener,
    hasMalwarePayload: core.hasMalwarePayload,
    tags: signals.tags,
    reasons: signals.reasons,
  };
}

const VERDICT_RANK: Record<LinkPhishingVerdict, number> = {
  fraud: 2,
  suspicious: 1,
  safe: 0,
};

export function inspectAllPhishingLinks(
  urls: readonly string[]
): LinkPhishingAnalysis[] {
  return urls
    .map(inspectPhishingLink)
    .sort(
      (a, b) =>
        VERDICT_RANK[b.verdict] - VERDICT_RANK[a.verdict] || b.score - a.score
    );
}
