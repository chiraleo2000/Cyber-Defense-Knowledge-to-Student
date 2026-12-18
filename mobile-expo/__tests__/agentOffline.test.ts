import { agentOfflineReply } from '@/core/agentOffline';

describe('agentOfflineReply', () => {
  test.each([
    [
      'authority/money-laundering scam query',
      'มีคนโทรมาอ้างเป็นตำรวจ บอกว่าฉันพัวพันคดีฟอกเงิน',
      ['1441', 'ตรวจสอบความบริสุทธิ์'],
    ],
    [
      'romance scam query',
      'แฟนออนไลน์ติด ตม. ขอยืมเงิน',
      ['Romance Scam'],
    ],
    [
      'American military doctor romance scam query',
      'ชายอ้างเป็นทหารแพทย์อเมริกันให้โอนเงินซ้ำ',
      ['ทหารแพทย์อเมริกัน', 'โอนซ้ำ'],
    ],
    [
      'crypto/investment scam query',
      'ชวนลงทุนคริปโต การันตีกำไรแน่นอน',
      ['ก.ล.ต.'],
    ],
    [
      'smishing +697 query',
      'ได้รับ SMS จาก +697 แนบลิงก์ .apk',
      ['Smishing'],
    ],
    [
      'court legal officer impersonation query in plain Thai',
      'มีคนโทรมาอ้างเป็นนิติกรศาล บอกว่าไม่ได้ไปตามนัดและจะให้คนมาหาที่บ้าน',
      ['นิติกรศาล', '1441'],
    ],
    [
      'lost-item police ransom query',
      'โพสต์ตามรถหายในโซเชียล แล้วมีคนอ้างตำรวจให้โอนค่าไถ่รถ',
      ['ช้ำซ้ำซ้อน', 'สถานีตำรวจใกล้บ้าน'],
    ],
    [
      'phone-borrowing bank transfer query',
      'มีคนตีสนิทขอยืมโทรศัพท์แล้วแอบเข้าแอปธนาคารโอนเงิน',
      ['ขอยืมโทรศัพท์', '1441'],
    ],
    [
      'benign fallback query',
      'สวัสดีครับ มีคำถามทั่วไป',
      ['1441/191'],
    ],
  ])('responds to %s', (_label, query, expectedSnippets) => {
    const reply = agentOfflineReply(query);
    for (const snippet of expectedSnippets) {
      expect(reply).toContain(snippet);
    }
  });
});
