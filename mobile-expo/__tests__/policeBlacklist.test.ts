import {
  inspectEmailSender,
  isPoliceBlacklistedPhone,
  normalizePhoneNumber,
} from '@/core/policeBlacklist';

describe('policeBlacklist & email sender inspector', () => {
  test.each<[string, string]>([
    ['+697 098-1234', '+6970981234'],
    ['00698-12-3456', '+698123456'],
    ['081-234-5678', '0812345678'],
    ['+66 (81) 234-5678', '+66812345678'],
  ])('normalizes phone number %s -> %s', (input, expected) => {
    expect(normalizePhoneNumber(input)).toBe(expected);
  });

  test.each<[string]>([
    ['+6970981234'],
    ['+698 112 2334'],
    ['+6990001111'],
    ['006971234567'],
  ])('alerts on NBTC scam VoIP prefix %s', (phone) => {
    const res = isPoliceBlacklistedPhone(phone);
    expect(res.blacklisted).toBe(true);
    expect(res.matchedRule).toBe('voipPrefix');
  });

  test('alerts on confirmed Police/AOC 1441 blacklist number regardless of +66/0 format', () => {
    const blacklist = ['099-888-7766'];
    const localHit = isPoliceBlacklistedPhone('0998887766', blacklist);
    expect(localHit.blacklisted).toBe(true);
    expect(localHit.matchedRule).toBe('policeBlacklist');

    const intlHit = isPoliceBlacklistedPhone('+66998887766', blacklist);
    expect(intlHit.blacklisted).toBe(true);
    expect(intlHit.matchedRule).toBe('policeBlacklist');
  });

  test.each<[string, string]>([
    ['ordinary Thai mobile (delivery rider)', '0891234567'],
    ['unknown landline Bangkok', '021234567'],
    ['normal international contact', '+819012345678'],
    ['empty phone', ''],
  ])('does NOT false-alert on %s (%s)', (_label, phone) => {
    const res = isPoliceBlacklistedPhone(phone, ['0998887766']);
    expect(res.blacklisted).toBe(false);
    expect(res.matchedRule).toBe('none');
  });

  test.each<[string, string, number, boolean]>([
    ['registrar@ku.ac.th', 'emailOfficial', 0, false],
    ['somchai.d@gmail.com', 'emailNormal', 0, false],
    ['billing@kbank-notice-th.xyz', 'emailSuspicious', 25, false],
    ['ศาลแขวง <court.notice.th@gmail.com>', 'emailSuspicious', 20, false],
    ['alert@scam-domain.test', 'policeBlacklisted', 35, true],
  ])(
    'inspectEmailSender(%s) -> %s (score %d)',
    (sender, expectedType, expectedScore, expectedBlacklisted) => {
      const res = inspectEmailSender(sender, ['scam-domain.test']);
      expect(res.senderType).toBe(expectedType);
      expect(res.score).toBe(expectedScore);
      expect(res.isBlacklisted).toBe(expectedBlacklisted);
    }
  );
});
