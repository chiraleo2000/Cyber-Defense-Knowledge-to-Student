import { agentOfflineReply } from '@/core/agentOffline';

describe('agentOfflineReply', () => {
  test('responds to authority/money-laundering scam query', () => {
    const reply = agentOfflineReply(
      'มีคนโทรมาอ้างเป็นตำรวจ บอกว่าฉันพัวพันคดีฟอกเงิน'
    );
    expect(reply).toContain('1441');
    expect(reply).toContain('ตรวจสอบความบริสุทธิ์');
  });

  test('responds to romance scam query', () => {
    const reply = agentOfflineReply('แฟนออนไลน์ติด ตม. ขอยืมเงิน');
    expect(reply).toContain('Romance Scam');
  });

  test('responds to crypto/investment scam query', () => {
    const reply = agentOfflineReply('ชวนลงทุนคริปโต การันตีกำไรแน่นอน');
    expect(reply).toContain('ก.ล.ต.');
  });

  test('responds to smishing +697 query', () => {
    const reply = agentOfflineReply('ได้รับ SMS จาก +697 แนบลิงก์ .apk');
    expect(reply).toContain('Smishing');
  });

  test('responds to court legal officer impersonation query in plain Thai', () => {
    const reply = agentOfflineReply(
      'มีคนโทรมาอ้างเป็นนิติกรศาล บอกว่าไม่ได้ไปตามนัดและจะให้คนมาหาที่บ้าน'
    );
    expect(reply).toContain('นิติกรศาล');
    expect(reply).toContain('1441');
  });

  test('returns helpful fallback when no specific scam keyword matches', () => {
    const reply = agentOfflineReply('สวัสดีครับ มีคำถามทั่วไป');
    expect(reply).toContain('1441/191');
  });
});
