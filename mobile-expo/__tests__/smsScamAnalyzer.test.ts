import { analyzeSmsMessage, SMS_SAMPLES } from '@/core/smsScamAnalyzer';

describe('3-Factor Rule-Based SMS & Cyberattack Analyzer', () => {
  test('Factor 1: flags +697 NBTC VoIP prefix + Factor 2 shortener + Factor 3 wording', () => {
    const res = analyzeSmsMessage({
      sender: '+6970981234',
      body: 'แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วน https://bit.ly/pay-elec-th',
    });
    expect(res.senderType).toBe('nbtcVoipScamPrefix');
    expect(res.phoneScore).toBe(35);
    expect(res.linkScore).toBeGreaterThanOrEqual(35);
    expect(res.wordScore).toBeGreaterThanOrEqual(20);
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(80);
    expect(res.extractedLinks).toContain('https://bit.ly/pay-elec-th');
  });

  test('Factor 2: flags brand-lookalike domain + .apk malware payload + Fake Base Station', () => {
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

  test('Factor 2: flags Punycode xn-- and @ host-masking phishing URLs', () => {
    const res = analyzeSmsMessage({
      sender: 'THPOST',
      body: 'พัสดุตีกลับ ตรวจสอบที่ https://thaipost@xn--p3e-test.vip/claim',
    });
    expect(res.linkScore).toBe(45);
    expect(res.linkFlags.some((f) => f.includes('Punycode'))).toBe(true);
  });

  test('Factor 1 & 3: flags embedded callback mobile + AnyDesk/Accessibility cyberattack', () => {
    const res = analyzeSmsMessage({
      sender: '0987654321',
      body: 'เจ้าหน้าที่ธนาคารแจ้งบัญชีมีปัญหา ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และเตรียม PIN 6 หลัก กับรหัส OTP โทรกลับ 089-111-2222',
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

  test('keeps normal personal SMS without links or scam words safe', () => {
    const res = analyzeSmsMessage({
      sender: '0812345678',
      body: 'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
    });
    expect(res.level).toBe('safe');
    expect(res.score).toBeLessThan(30);
    expect(res.linkScore).toBe(0);
    expect(res.wordScore).toBe(0);
    expect(res.extractedLinks).toHaveLength(0);
    expect(res.linkAnalyses).toHaveLength(0);
    expect(res.hasPhishingFraudLink).toBe(false);
    expect(res.highestLinkVerdict).toBe('none');
  });

  test('surfaces per-link fraud verdict automatically even from a bare phishing URL', () => {
    const res = analyzeSmsMessage({
      body: 'http://scb-confirm-kyc.xyz:8080/otp',
    });
    expect(res.hasPhishingFraudLink).toBe(true);
    expect(res.highestLinkVerdict).toBe('fraud');
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(60);
    expect(res.linkAnalyses).toHaveLength(1);
    expect(res.linkAnalyses[0].defangedUrl).toContain('scb-confirm-kyc[.]xyz');
  });

  test('does not duplicate bare URL inside full protocol URL', () => {
    const res = analyzeSmsMessage({
      sender: 'KBANK-ALERT',
      body: 'คลิก http://kbank-verify-th.xyz/app-security.apk',
    });
    expect(res.extractedLinks).toHaveLength(1);
    expect(res.linkAnalyses).toHaveLength(1);
    expect(res.hasPhishingFraudLink).toBe(true);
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

  test('detects lost-vehicle police impersonation ransom sample', () => {
    const sample = SMS_SAMPLES.find((s) => s.sender === '0923456789')!;
    const res = analyzeSmsMessage({
      sender: sample.sender,
      body: sample.body,
    });
    expect(res.level).not.toBe('safe');
    expect(res.matchedKeywords).toContain('ค่าไถ่รถ');
  });

  test('detects virtual kidnapping ransom SMS from +697 prefix', () => {
    const sample = SMS_SAMPLES.find((s) => s.sender === '+6970819999')!;
    const res = analyzeSmsMessage({
      sender: sample.sender,
      body: sample.body,
    });
    expect(res.level).toBe('danger');
    expect(res.score).toBeGreaterThanOrEqual(70);
    expect(res.detectedCategories).toContain('threat');
  });
});
