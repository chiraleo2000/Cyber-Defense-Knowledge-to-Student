import { ChecklistScreenBody } from '@/components/checklist-panel';
import { VIDEO_ITEMS } from '@/core/checklists';

export default function VideoScreen() {
  return (
    <ChecklistScreenBody
      title="ตรวจสอบวิดีโอคอล"
      subtitle="สังเกตสัญญาณวิดีโอคอลปลอมที่พบบ่อย แล้วประเมินความเสี่ยงก่อนโอนหรือให้ข้อมูล"
      items={VIDEO_ITEMS}
    />
  );
}
