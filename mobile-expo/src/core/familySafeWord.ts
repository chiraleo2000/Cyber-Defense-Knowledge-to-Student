import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FamilySafeWordPlan {
  safeWord: string;
  trustedContact: string;
  campusContact: string;
}

export const FAMILY_SAFEWORD_STORAGE_KEY = 'cko_family_safeword_v1';

export const FAMILY_VERIFY_STEPS: readonly string[] = [
  '1. ตั้งสติ ไม่โอนเงินเด็ดขาด — แก๊งมักใช้เบอร์ที่โทรกลับไม่ได้และเร่งกดดัน',
  '2. ถาม "รหัสลับครอบครัว" หรือโทรเช็กเพื่อนสนิท/หอพักผ่านเบอร์เดิมที่บันทึกไว้',
  '3. โทร 191 ทันที แจ้งช่วยตรวจโรงแรม/ที่พักใกล้มหาวิทยาลัย (กรณีเคสอุดรฯ 20 ธ.ค. 2569 ช่วยได้ทัน)',
  '4. ดูแลใจหลังเหตุการณ์ — หากตกใจ/เครียด/ร้องไห้ โทรสายด่วนสุขภาพจิต 1323 ฟรี 24 ชม.',
];

export const EMPTY_FAMILY_PLAN: FamilySafeWordPlan = {
  safeWord: '',
  trustedContact: '',
  campusContact: '',
};

export function formatFamilyPlanShareText(plan: FamilySafeWordPlan): string {
  const safeWord = plan.safeWord.trim() || '(ยังไม่ได้ตั้ง)';
  const trusted = plan.trustedContact.trim() || '(ยังไม่ได้ตั้ง)';
  const campus = plan.campusContact.trim() || '(ยังไม่ได้ตั้ง)';
  return [
    'แผนป้องกันสายหลอกจับตัวเรียกค่าไถ่ (กักขังทิพย์)',
    `- รหัสลับครอบครัว: ${safeWord}`,
    `- เบอร์คนใกล้ตัวเช็กกลับ: ${trusted}`,
    `- เบอร์หอพัก/อาจารย์/สภ.พื้นที่: ${campus}`,
    'หากมีคนโทรขู่เรียกค่าไถ่: ห้ามโอนเงินเด็ดขาด > ถามรหัสลับ > โทรเช็กเบอร์เดิม > โทร 191 / 1441 (ดูแลใจ 1323)',
  ].join('\n');
}

export async function loadFamilySafeWordPlan(): Promise<FamilySafeWordPlan> {
  try {
    const raw = await AsyncStorage.getItem(FAMILY_SAFEWORD_STORAGE_KEY);
    if (!raw) return EMPTY_FAMILY_PLAN;
    const parsed = JSON.parse(raw) as Partial<FamilySafeWordPlan>;
    return {
      safeWord: typeof parsed.safeWord === 'string' ? parsed.safeWord : '',
      trustedContact:
        typeof parsed.trustedContact === 'string' ? parsed.trustedContact : '',
      campusContact:
        typeof parsed.campusContact === 'string' ? parsed.campusContact : '',
    };
  } catch {
    return EMPTY_FAMILY_PLAN;
  }
}

export async function saveFamilySafeWordPlan(
  plan: FamilySafeWordPlan
): Promise<void> {
  const normalized: FamilySafeWordPlan = {
    safeWord: plan.safeWord.trim(),
    trustedContact: plan.trustedContact.trim(),
    campusContact: plan.campusContact.trim(),
  };
  await AsyncStorage.setItem(
    FAMILY_SAFEWORD_STORAGE_KEY,
    JSON.stringify(normalized)
  );
}
