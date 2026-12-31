export type AttachmentVerdict = 'safe' | 'suspicious' | 'danger';

export interface AttachmentAnalysis {
  fileName: string;
  ext: string;
  score: number;
  verdict: AttachmentVerdict;
  verdictLabel: string;
  hasDoubleExtension: boolean;
  isPasswordProtectedLure: boolean;
  tags: string[];
  reasons: string[];
}

const ARCHIVE_EXTS = new Set(['zip', 'rar', '7z', 'tar', 'gz']);
const EXECUTABLE_EXTS = new Set([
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
]);
const ACTIVE_WEB_EXTS = new Set(['html', 'htm', 'svg', 'xhtml']);
const DECOY_DOC_EXTS = new Set([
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
]);

const KNOWN_EXTRACT_EXTS = [
  'pdf',
  'docx',
  'docm',
  'doc',
  'xlsx',
  'xlsm',
  'xls',
  'pptx',
  'pptm',
  'ppt',
  'jpg',
  'jpeg',
  'png',
  'txt',
  'csv',
  'zip',
  'rar',
  '7z',
  'tar',
  'gz',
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
  'iso',
  'img',
  'lnk',
  'mobileconfig',
  'ipa',
  'html',
  'htm',
  'svg',
  'xhtml',
];

const FILE_NAME_REGEX = new RegExp(
  String.raw`([^\s"'<>\\/|:*?@]+\.(?:${KNOWN_EXTRACT_EXTS.join('|')}))(?:\b|$)`,
  'gi'
);

const PASSWORD_LURE_REGEX =
  /รหัสเปิดไฟล์|รหัสผ่านไฟล์|รหัสแตกไฟล์|แตกไฟล์|ใส่รหัส|password\s*[:=]|pass\s*[:=]|pw\s*[:=]|unzip|extract/i;

const ACTIVE_WEB_PHISH_REGEX =
  /login|signin|verify|invoice|receipt|tax|bill|otp|kbank|scb|court|ใบแจ้งหนี้|ใบเสร็จ|ภาษี|ยืนยันตัวตน|หมาย|เข้าสู่ระบบ|ด่วน/i;

function getCleanFileParts(fileName: string): {
  clean: string;
  ext: string;
  prevExt: string;
} {
  const base = fileName.trim().split(/[\\/]/).pop() ?? fileName.trim();
  const clean = base.split(/[?#]/)[0];
  const segments = clean.toLowerCase().split('.');
  if (segments.length < 2) {
    return { clean, ext: '', prevExt: '' };
  }
  const ext = segments.at(-1) ?? '';
  const prevExt = segments.length >= 3 ? (segments.at(-2) ?? '') : '';
  return { clean, ext, prevExt };
}

export function hasPasswordArchiveLure(text: string): boolean {
  return PASSWORD_LURE_REGEX.test(text);
}

export function extractFileNamesFromText(text: string): string[] {
  const results = new Set<string>();
  FILE_NAME_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = FILE_NAME_REGEX.exec(text);
  while (match !== null) {
    const start = match.index;
    const prevChar = start > 0 ? text[start - 1] : '';
    const candidate = match[1].trim();
    const looksLikeUrlPath =
      prevChar === '/' ||
      prevChar === '@' ||
      text.slice(Math.max(0, start - 8), start).includes('://');
    if (
      !looksLikeUrlPath &&
      candidate.length >= 4 &&
      !candidate.startsWith('.')
    ) {
      results.add(candidate);
    }
    match = FILE_NAME_REGEX.exec(text);
  }
  return Array.from(results);
}

function buildResult(
  partial: Omit<AttachmentAnalysis, 'verdict' | 'verdictLabel'>
): AttachmentAnalysis {
  const score = Math.max(0, Math.min(100, partial.score));
  if (score >= 60) {
    return {
      ...partial,
      score,
      verdict: 'danger',
      verdictLabel: 'ไฟล์แนบอันตราย / เสี่ยงมัลแวร์หรือฟิชชิ่งสูง',
    };
  }
  if (score >= 20) {
    return {
      ...partial,
      score,
      verdict: 'suspicious',
      verdictLabel: 'ไฟล์แนบควรตรวจสอบก่อนเปิด',
    };
  }
  return {
    ...partial,
    score,
    verdict: 'safe',
    verdictLabel: 'ไฟล์เอกสารทั่วไป (ยังไม่พบสัญญาณเสี่ยงชัดเจน)',
  };
}

function inspectArchiveAttachment(params: {
  clean: string;
  ext: string;
  channel: 'sms' | 'email';
  hasScamWording: boolean;
  passwordLure: boolean;
}): AttachmentAnalysis {
  const { clean, ext, channel, hasScamWording, passwordLure } = params;
  if (!passwordLure && channel !== 'sms' && !hasScamWording) {
    return buildResult({
      fileName: clean,
      ext,
      score: 20,
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['ไฟล์บีบอัด (ตรวจสอบผู้ส่ง)', `.${ext}`],
      reasons: [
        `ไฟล์ .${ext} อาจซ่อนไฟล์อันตรายไว้ข้างใน — หากไม่รู้จักผู้ส่งหรือไม่ได้นัดหมายส่งงาน ห้ามแตกไฟล์`,
      ],
    });
  }

  const reasons: string[] = [];
  const tags = ['ไฟล์บีบอัดเสี่ยงสูง', `.${ext}`];
  let score = 80;
  if (passwordLure) {
    score = 85;
    tags.push('ล่อให้ใส่รหัสเปิดไฟล์');
    reasons.push(
      'พบการส่งไฟล์บีบอัดคู่กับรหัสเปิด/แตกไฟล์ ซึ่งมิจฉาชีพใช้หลบระบบสแกนไวรัส'
    );
  }
  if (channel === 'sms') {
    reasons.push('การแนบไฟล์ .zip/.rar มาทาง SMS เป็นสัญญาณหลอกลวงสูงมาก');
  } else if (hasScamWording) {
    reasons.push('ไฟล์บีบอัดแนบมากับข้อความที่มีคำเร่งรัดหรือแอบอ้างหน่วยงาน');
  }
  return buildResult({
    fileName: clean,
    ext,
    score,
    hasDoubleExtension: false,
    isPasswordProtectedLure: passwordLure,
    tags,
    reasons,
  });
}

function inspectActiveWebAttachment(params: {
  clean: string;
  ext: string;
  bodyText: string;
  hasScamWording: boolean;
}): AttachmentAnalysis {
  const { clean, ext, bodyText, hasScamWording } = params;
  const looksPhish =
    hasScamWording ||
    ACTIVE_WEB_PHISH_REGEX.test(clean) ||
    ACTIVE_WEB_PHISH_REGEX.test(bodyText);
  return buildResult({
    fileName: clean,
    ext,
    score: looksPhish ? 65 : 30,
    hasDoubleExtension: false,
    isPasswordProtectedLure: false,
    tags: ['ไฟล์หน้าเว็บ/SVG', `.${ext}`],
    reasons: [
      looksPhish
        ? `ไฟล์ .${ext} แนบมากับข้อความ/ชื่อไฟล์ชวนล็อกอินหรือเอกสารการเงิน เสี่ยงเป็นหน้าเว็บฟิชชิ่งปลอม`
        : `ไฟล์ .${ext} สามารถฝังโค้ดหรือหน้าฟอร์มปลอมได้ ควรตรวจแหล่งที่มาก่อนเปิด`,
    ],
  });
}

export function inspectAttachment(
  fileName: string,
  options?: {
    channel?: 'sms' | 'email';
    bodyText?: string;
    hasScamWording?: boolean;
  }
): AttachmentAnalysis {
  const channel = options?.channel ?? 'sms';
  const bodyText = options?.bodyText ?? '';
  const hasScamWording = options?.hasScamWording ?? false;
  const { clean, ext, prevExt } = getCleanFileParts(fileName);
  const passwordLure = hasPasswordArchiveLure(bodyText);

  const isDangerousFinal =
    EXECUTABLE_EXTS.has(ext) ||
    ARCHIVE_EXTS.has(ext) ||
    ACTIVE_WEB_EXTS.has(ext);
  if (DECOY_DOC_EXTS.has(prevExt) && isDangerousFinal) {
    return buildResult({
      fileName: clean,
      ext,
      score: 95,
      hasDoubleExtension: true,
      isPasswordProtectedLure: passwordLure && ARCHIVE_EXTS.has(ext),
      tags: ['นามสกุลซ้อนหลอกตา', `.${prevExt}.${ext}`],
      reasons: [
        `ไฟล์ "${clean}" ใช้นามสกุลซ้อน (.${prevExt}.${ext}) เพื่อหลอกให้ดูเหมือนเอกสารทั่วไปแต่จริงเป็นไฟล์อันตราย/ไฟล์บีบอัด`,
      ],
    });
  }

  if (EXECUTABLE_EXTS.has(ext)) {
    return buildResult({
      fileName: clean,
      ext,
      score: 90,
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['ไฟล์ติดตั้ง/สคริปต์/มาโคร', `.${ext}`],
      reasons: [
        `ไฟล์นามสกุล .${ext} สามารถติดตั้งมัลแวร์หรือรันคำสั่งอันตรายบนเครื่องได้ ห้ามเปิดเด็ดขาด`,
      ],
    });
  }

  if (ARCHIVE_EXTS.has(ext)) {
    return inspectArchiveAttachment({
      clean,
      ext,
      channel,
      hasScamWording,
      passwordLure,
    });
  }

  if (ACTIVE_WEB_EXTS.has(ext)) {
    return inspectActiveWebAttachment({
      clean,
      ext,
      bodyText,
      hasScamWording,
    });
  }

  if (DECOY_DOC_EXTS.has(ext)) {
    return buildResult({
      fileName: clean,
      ext,
      score: 0,
      hasDoubleExtension: false,
      isPasswordProtectedLure: false,
      tags: ['เอกสารทั่วไป', `.${ext}`],
      reasons: [
        `นามสกุล .${ext} เป็นเอกสารทั่วไป แต่ยังควรตรวจสอบชื่อผู้ส่งและหลีกเลี่ยงการเปิดมาโครหรือกดลิงก์ด้านใน`,
      ],
    });
  }

  return buildResult({
    fileName: clean,
    ext,
    score: 10,
    hasDoubleExtension: false,
    isPasswordProtectedLure: false,
    tags: ext ? [`.${ext}`] : [],
    reasons: [
      'นามสกุลไฟล์ไม่คุ้นเคย ควรยืนยันกับผู้ส่งผ่านช่องทางอื่นก่อนเปิดใช้งาน',
    ],
  });
}

const VERDICT_RANK: Record<AttachmentVerdict, number> = {
  danger: 2,
  suspicious: 1,
  safe: 0,
};

export function inspectAllAttachments(params: {
  explicitAttachments?: readonly string[];
  bodyText?: string;
  channel?: 'sms' | 'email';
  hasScamWording?: boolean;
}): AttachmentAnalysis[] {
  const dedup = new Map<string, string>();
  for (const name of params.explicitAttachments ?? []) {
    const trimmed = name.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!dedup.has(key)) dedup.set(key, trimmed);
  }
  for (const name of extractFileNamesFromText(params.bodyText ?? '')) {
    const key = name.toLowerCase();
    if (!dedup.has(key)) dedup.set(key, name);
  }

  return Array.from(dedup.values())
    .map((fileName) =>
      inspectAttachment(fileName, {
        channel: params.channel,
        bodyText: params.bodyText,
        hasScamWording: params.hasScamWording,
      })
    )
    .sort(
      (a, b) =>
        VERDICT_RANK[b.verdict] - VERDICT_RANK[a.verdict] || b.score - a.score
    );
}
