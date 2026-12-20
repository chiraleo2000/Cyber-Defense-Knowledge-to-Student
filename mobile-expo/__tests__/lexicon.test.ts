import { LEXICON, scanMessage } from '@/core/lexicon';

describe('LEXICON & scanMessage', () => {
  test('contains all 12 categories synced from shared/scam-rules.json', () => {
    const keys = LEXICON.map((c) => c.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        'authority',
        'threat',
        'control',
        'money',
        'handoff',
        'job',
        'crypto',
        'romance',
        'merchant',
        'smishing',
        'cyberattack',
        'bec_phishing',
      ])
    );
    expect(LEXICON).toHaveLength(12);
  });

  test('returns 0 score and empty hits for blank text', () => {
    const res = scanMessage('   ');
    expect(res.score).toBe(0);
    expect(res.hits).toHaveLength(0);
    expect(res.categoriesHit.size).toBe(0);
  });

  test('scores multi-category authority scam and drops overlapping shorter spans', () => {
    const res = scanMessage(
      'ตำรวจไซเบอร์แจ้งคดีฟอกเงิน ห้ามวางสาย ให้โอนเงินตรวจสอบเข้าบัญชีกลาง'
    );
    expect(res.categoriesHit.has('authority')).toBe(true);
    expect(res.categoriesHit.has('threat')).toBe(true);
    expect(res.categoriesHit.has('control')).toBe(true);
    expect(res.categoriesHit.has('money')).toBe(true);
    expect(res.score).toBe(80);
    // 'คดีฟอกเงิน' should win over 'ฟอกเงิน' without overlap
    const words = res.hits.map((h) => h.word);
    expect(words).toContain('คดีฟอกเงิน');
    expect(words).not.toContain('ฟอกเงิน');
  });

  test('clamps score at 100 when many categories match', () => {
    const res = scanMessage(
      'ปปง. คดีฟอกเงิน ห้ามวางสาย บัญชีกลาง ถอนเงินสด งานเสริม คริปโต ติด ตม. บัตรร้านค้า ค้างค่าไฟ AnyDesk ผู้บริหารสั่งโอนด่วน'
    );
    expect(res.score).toBe(100);
  });

  test('detects court legal officer impersonation keywords under authority', () => {
    const res = scanMessage(
      'นิติกรศาลแขวงแจ้งไม่มาตามนัดศาล จะส่งสายตรวจไปตามตัวเพื่อเคลียร์คดี'
    );
    expect(res.categoriesHit.has('authority')).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(15);
    expect(res.hits.map((h) => h.word)).toEqual(
      expect.arrayContaining([
        'นิติกรศาล',
        'ไม่มาตามนัดศาล',
        'ส่งสายตรวจ',
        'เคลียร์คดี',
      ])
    );
  });

  test('detects lost-item ransom, military doctor romance, and phone-borrowing keywords', () => {
    const res = scanMessage(
      'ทหารแพทย์อเมริกันหลอกโอนค่าไถ่รถและตีสนิทขอยืมโทรศัพท์แอบเข้าแอปธนาคาร'
    );
    expect(res.categoriesHit.has('money')).toBe(true);
    expect(res.categoriesHit.has('romance')).toBe(true);
    expect(res.categoriesHit.has('cyberattack')).toBe(true);
    expect(res.hits.map((h) => h.word)).toEqual(
      expect.arrayContaining([
        'ค่าไถ่รถ',
        'ทหารแพทย์',
        'ขอยืมโทรศัพท์',
        'แอบเข้าแอปธนาคาร',
      ])
    );
  });

  test('detects virtual kidnapping, UN military doctor, and fake QR keywords', () => {
    const res = scanMessage(
      'จับตัวประกันสั่งเปิดห้องพักและจ่ายค่าห้องขู่ตัดนิ้วขายต่างประเทศ พร้อมหมอทหาร UN ให้สแกน QR ยืนยันตัวตน'
    );
    expect(res.categoriesHit.has('threat')).toBe(true);
    expect(res.categoriesHit.has('control')).toBe(true);
    expect(res.categoriesHit.has('romance')).toBe(true);
    expect(res.categoriesHit.has('bec_phishing')).toBe(true);
    expect(res.hits.map((h) => h.word)).toEqual(
      expect.arrayContaining([
        'จับตัวประกัน',
        'เปิดห้องพัก',
        'จ่ายค่าห้อง',
        'ตัดนิ้ว',
        'ขายต่างประเทศ',
        'หมอทหาร UN',
        'สแกน QR ยืนยันตัวตน',
      ])
    );
  });
});
