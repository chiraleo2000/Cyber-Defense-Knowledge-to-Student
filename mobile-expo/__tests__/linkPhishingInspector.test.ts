import {
  defangUrl,
  inspectAllPhishingLinks,
  inspectPhishingLink,
} from '@/core/linkPhishingInspector';

describe('Automatic Phishing Link Inspector', () => {
  test('flags brand lookalike + .apk payload over HTTP as fraud and defangs URL', () => {
    const res = inspectPhishingLink(
      'http://kbank-verify-th.xyz/app-security.apk'
    );
    expect(res.verdict).toBe('fraud');
    expect(res.score).toBeGreaterThanOrEqual(60);
    expect(res.hasMalwarePayload).toBe(true);
    expect(res.isOfficialDomain).toBe(false);
    expect(res.defangedUrl).toBe(
      'hxxp://kbank-verify-th[.]xyz/app-security.apk'
    );
    expect(res.tags).toEqual(
      expect.arrayContaining([
        'ไฟล์ติดตั้งอันตราย',
        'โดเมนเลียนแบบหน่วยงาน/ธนาคาร',
        'โดเมนเสี่ยงสูง',
      ])
    );
  });

  test('flags URL shortener with phishing path keywords', () => {
    const res = inspectPhishingLink('https://bit.ly/verify-otp-pay');
    expect(res.isShortener).toBe(true);
    expect(res.verdict).not.toBe('safe');
    expect(res.score).toBeGreaterThanOrEqual(30);
    expect(res.tags).toContain('ลิงก์ย่อซ่อนปลายทาง');
  });

  test.each([
    [
      'Punycode xn-- and @ host masking',
      'https://thaipost@xn--p3e-test.vip/claim',
      'ปลอมโดเมน Punycode/@',
    ],
    [
      'non-standard port + phishing path + risky TLD',
      'http://mflow-pay.online:8080/confirm-otp',
      'พอร์ตผิดปกติ',
    ],
    [
      'court lookalike domain',
      'http://court-verify-th.xyz/case',
      'โดเมนเลียนแบบหน่วยงาน/ธนาคาร',
    ],
  ])('flags %s as fraud', (_label, url, expectedTag) => {
    const res = inspectPhishingLink(url);
    expect(res.verdict).toBe('fraud');
    expect(res.score).toBeGreaterThanOrEqual(60);
    expect(res.tags).toContain(expectedTag);
  });

  test('flags direct IP URL with login path as fraud', () => {
    const res = inspectPhishingLink('http://198.51.100.24/login');
    expect(res.verdict).toBe('fraud');
    expect(res.tags).toContain('IP URL ตรง');
  });

  test('recognizes verified official HTTPS Thai bank domain as safe', () => {
    const res = inspectPhishingLink(
      'https://www.kasikornbank.com/th/personal'
    );
    expect(res.verdict).toBe('safe');
    expect(res.isOfficialDomain).toBe(true);
    expect(res.score).toBe(0);
  });

  test('inspectAllPhishingLinks sorts fraud links before safe links', () => {
    const list = inspectAllPhishingLinks([
      'https://www.kasikornbank.com/th/personal',
      'http://kbank-verify-th.xyz/app-security.apk',
    ]);
    expect(list[0].verdict).toBe('fraud');
    expect(list[1].verdict).toBe('safe');
  });

  test('defangUrl neutralizes bare domains safely', () => {
    expect(defangUrl('parcel-check.xyz/track')).toBe(
      'parcel-check[.]xyz/track'
    );
  });
});
