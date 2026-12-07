import { AppTheme } from './theme';

export type RiskTier = 'safe' | 'watch' | 'high' | 'critical';

export interface TierInfo {
  tier: RiskTier;
  label: string;
  color: string;
}

export function tierFor(score: number): TierInfo {
  if (score < 30) {
    return {
      tier: 'safe',
      label: 'ปลอดภัย',
      color: AppTheme.safe,
    };
  }
  if (score < 60) {
    return {
      tier: 'watch',
      label: 'เฝ้าระวัง',
      color: AppTheme.warn,
    };
  }
  if (score < 80) {
    return {
      tier: 'high',
      label: 'เสี่ยงสูง',
      color: '#C05621',
    };
  }
  return {
    tier: 'critical',
    label: 'อันตรายเฉียบพลัน',
    color: AppTheme.danger,
  };
}

export function adviceFor(score: number): readonly string[] {
  if (score < 30) {
    return [
      'ยังไม่พบสัญญาณอันตรายชัดเจน แต่ควรติดตามสถานการณ์ต่อไป',
      'ศึกษา 5 สัญญาณอันตรายไว้ล่วงหน้าเพื่อรู้ทันหากเกิดเหตุจริง',
    ];
  }
  if (score < 60) {
    return [
      'หยุดคิดสักครู่ อย่าเพิ่งดำเนินการใดๆ ต่อ',
      'โทรกลับหน่วยงานผ่านเบอร์ทางการเพื่อตรวจสอบ',
      'ปรึกษาคนใกล้ตัวก่อนตัดสินใจ',
    ];
  }
  if (score < 80) {
    return [
      'วางสายหรือหยุดการสนทนาทันที',
      'ห้ามโอนเงินหรือให้ข้อมูลส่วนตัวเพิ่มเติมเด็ดขาด',
      'แจ้งอาจารย์ที่ปรึกษาหรือครอบครัวทันที',
    ];
  }
  return [
    'วางสายทันทีและอย่ากลับไปคุยต่อ',
    'โทรแจ้งสายด่วน 1441 หรือ 191 ทันที',
    'หากโอนเงินไปแล้ว รีบติดต่อธนาคารเพื่อขออายัดบัญชี',
  ];
}

/**
 * Sum selected item weights and clamp to 0–100.
 */
export function scoreWeighted(
  weights: readonly number[],
  selected: readonly boolean[]
): number {
  if (weights.length !== selected.length) {
    throw new Error('weights and selected must have the same length');
  }
  let total = 0;
  for (let i = 0; i < weights.length; i++) {
    if (selected[i]) total += weights[i];
  }
  if (total < 0) return 0;
  if (total > 100) return 100;
  return total;
}
