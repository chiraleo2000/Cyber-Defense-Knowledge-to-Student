jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

import { formatFamilyPlanShareText } from '@/core/familySafeWord';
import { HOTLINES } from '@/core/hotlines';

describe('Family Safe-Word & Emergency Hotlines', () => {
  test('formats family safe-word share message with all fields', () => {
    const text = formatFamilyPlanShareText({
      safeWord: 'แกงไก่ใส่ฟัก',
      trustedContact: 'แม่ 081-234-5678',
      campusContact: 'สภ.เมืองอุดรธานี 042-221-100',
    });
    expect(text).toContain('แกงไก่ใส่ฟัก');
    expect(text).toContain('แม่ 081-234-5678');
    expect(text).toContain('สภ.เมืองอุดรธานี 042-221-100');
    expect(text).toContain('191');
    expect(text).toContain('1441');
    expect(text).toContain('1323');
  });

  test('uses placeholders when family plan fields are empty', () => {
    const text = formatFamilyPlanShareText({
      safeWord: '   ',
      trustedContact: '',
      campusContact: '',
    });
    expect(text).toContain('(ยังไม่ได้ตั้ง)');
  });

  test('includes 1323 mental health hotline alongside 1441, 191, and 1599', () => {
    const numbers = HOTLINES.map((h) => h.number);
    expect(numbers).toEqual(expect.arrayContaining(['1441', '191', '1599', '1323']));
  });
});
