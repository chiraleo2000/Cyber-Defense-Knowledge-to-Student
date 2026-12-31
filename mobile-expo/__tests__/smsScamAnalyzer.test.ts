import { analyzeSmsMessage, SMS_SAMPLES } from '@/core/smsScamAnalyzer';

describe('Low-false-positive SMS & Email Analyzer (Police Blacklist + Links + .zip)', () => {
  test('flags +697 NBTC VoIP prefix + shortener + M-Flow smishing', () => {
    const res = analyzeSmsMessage({
      sender: '+6970981234',
      channel: 'sms',
      body: 'แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วน https://bit.ly/pay-elec-th',
    });
    expect(res.isPoliceBlacklisted).toBe(true);
    expect(res.senderType).toBe('nbtcVoipScamPrefix');
    expect(res.phoneScore).toBe(35);
    expect(res.linkScore).toBeGreaterThanOrEqual(35);
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(80);
    expect(res.extractedLinks).toContain('https://bit.ly/pay-elec-th');
  });

  test('flags confirmed Police Blacklist number even without suspicious links', () => {
    const res = analyzeSmsMessage({
      sender: '099-888-7766',
      policeBlacklist: ['0998887766'],
      body: 'สวัสดีครับ รบกวนติดต่อกลับด้วยนะครับ',
    });
    expect(res.isPoliceBlacklisted).toBe(true);
    expect(res.senderType).toBe('policeBlacklisted');
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(60);
  });

  test('flags New Year gift/coupon phishing SMS (Dec 29-31, 2569)', () => {
    const sample = SMS_SAMPLES.find((s) =>
      s.body.includes('แจกของขวัญปีใหม่')
    )!;
    const res = analyzeSmsMessage({
      sender: sample.sender,
      channel: 'sms',
      body: sample.body,
    });
    expect(res.level).toBe('danger');
    expect(res.highestLinkVerdict).toBe('suspicious');
    expect(res.matchedKeywords).toContain('แจกของขวัญปีใหม่');
  });

  test('flags phishing email with .pdf.zip double extension and password lure', () => {
    const res = analyzeSmsMessage({
      sender: 'billing@kbank-notice-th.xyz',
      channel: 'email',
      attachments: ['ใบแจ้งหนี้_2569.pdf.zip'],
      body: 'แจ้งเตือนยอดค้างชำระด่วน กรุณาแตกไฟล์เอกสารที่แนบมา รหัสเปิดไฟล์: 2569 และยืนยันตัวตนภายในวันนี้',
    });
    expect(res.channel).toBe('email');
    expect(res.senderType).toBe('emailSuspicious');
    expect(res.hasDangerousAttachment).toBe(true);
    expect(res.attachmentAnalyses[0].hasDoubleExtension).toBe(true);
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(80);
  });

  test('flags Fake Base Station bank SMS with .apk malware payload', () => {
    const res = analyzeSmsMessage({
      sender: 'KBANK-ALERT',
      body: 'บัญชีถูกล็อกชั่วคราว กรุณาดาวน์โหลดแอปยืนยันตัวตนที่ http://kbank-verify-th.xyz/app-security.apk',
    });
    expect(res.senderType).toBe('alphanumericBrand');
    expect(res.phoneScore).toBe(20);
    expect(res.linkScore).toBe(45);
    expect(res.level).toBe('danger');
    expect(res.linkFlags.some((f) => f.includes('.apk'))).toBe(true);
    expect(res.linkFlags.some((f) => f.includes('Lookalike'))).toBe(true);
  });

  test('flags Punycode xn-- and @ host-masking phishing URLs', () => {
    const res = analyzeSmsMessage({
      sender: 'THPOST',
      body: 'พัสดุตีกลับ ตรวจสอบที่ https://thaipost@xn--p3e-test.vip/claim',
    });
    expect(res.linkScore).toBe(45);
    expect(res.linkFlags.some((f) => f.includes('Punycode'))).toBe(true);
  });

  test('flags AnyDesk/Accessibility remote-control SMS with callback phone', () => {
    const res = analyzeSmsMessage({
      sender: '0987654321',
      body: 'เจ้าหน้าที่ธนาคารแจ้งบัญชีมีปัญหาด่วน ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และเตรียม PIN 6 หลัก กับรหัส OTP โทรกลับ 089-111-2222',
    });
    expect(res.senderType).toBe('thaiMobile');
    expect(res.phoneScore).toBe(35);
    expect(res.extractedPhones).toContain('089-111-2222');
    expect(res.detectedCategories).toContain('cyberattack');
    expect(res.level).toBe('danger');
    expect(res.reflectionQuestions.some((q) => q.includes('AnyDesk'))).toBe(
      true
    );
  });

  // === Realistic false-positive regression tests ===
  test.each<[string, string, 'sms' | 'email', readonly string[], string]>([
    [
      'real KBank balance alert SMS (no link)',
      'KBank',
      'sms',
      [],
      'บัญชี x-1234 รับโอน 1,500.00 บาท วันที่ 31/12/69 เวลา 09:15 น. ยอดคงเหลือ 12,450.00 บาท',
    ],
    [
      'real Thai courier arrival SMS (no link)',
      'FlashExpr',
      'sms',
      [],
      'พัสดุหมายเลข TH0123456789 ถึงสาขาปลายทางแล้ว พนักงานจะจัดส่งภายในวันนี้ ขอบคุณที่ใช้บริการ',
    ],
    [
      'ordinary friend SMS from unknown Thai mobile',
      '0812345678',
      'sms',
      [],
      'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
    ],
    [
      'real university email with official link and .pdf',
      'registrar@ku.ac.th',
      'email',
      ['ตารางสอบปลายภาค_2569.pdf'],
      'แจ้งนักศึกษาตรวจสอบตารางสอบปลายภาคตามไฟล์ PDF ที่แนบมา หรือดูรายละเอียดได้ที่ https://reg.ku.ac.th',
    ],
    [
      'normal personal email with .jpg',
      'somchai.d@gmail.com',
      'email',
      ['group_photo.jpg'],
      'ส่งรูปงานกีฬาสีเมื่อวานให้แล้วนะครับ ขอบคุณทุกคนมากครับ',
    ],
  ])('keeps benign %s safe (zero false positive)', (_label, sender, channel, attachments, body) => {
    const res = analyzeSmsMessage({
      sender,
      channel,
      attachments,
      body,
    });
    expect(res.level).toBe('safe');
    expect(res.score).toBeLessThan(30);
    expect(res.phoneScore).toBe(0);
    expect(res.hasPhishingFraudLink).toBe(false);
    expect(res.hasDangerousAttachment).toBe(false);
    expect(res.isPoliceBlacklisted).toBe(false);
  });

  test('detects court legal officer impersonation SMS with lookalike link', () => {
    const res = analyzeSmsMessage({
      sender: '0912345678',
      body: 'นิติกรศาลแจ้งคุณไม่มาตามนัดศาล หากไม่รีบยืนยันตัวตนและตรวจสอบสำนวนภายในวันนี้จะส่งสายตรวจไปตามตัวที่บ้าน คลิก https://court-verify-th.xyz/case',
    });
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(70);
    expect(res.detectedCategories).toContain('authority');
    expect(res.hasPhishingFraudLink).toBe(true);
  });

  test('detects lost-vehicle police impersonation ransom and virtual kidnapping samples', () => {
    const recovery = SMS_SAMPLES.find((s) => s.sender === '0923456789')!;
    const recRes = analyzeSmsMessage({
      sender: recovery.sender,
      body: recovery.body,
    });
    expect(recRes.level).not.toBe('safe');
    expect(recRes.matchedKeywords).toContain('ค่าไถ่รถ');

    const kidnap = SMS_SAMPLES.find((s) => s.sender === '+6970819999')!;
    const kidRes = analyzeSmsMessage({
      sender: kidnap.sender,
      body: kidnap.body,
    });
    expect(kidRes.level).toBe('danger');
    expect(kidRes.score).toBeGreaterThanOrEqual(70);
    expect(kidRes.detectedCategories).toContain('threat');
  });
});
