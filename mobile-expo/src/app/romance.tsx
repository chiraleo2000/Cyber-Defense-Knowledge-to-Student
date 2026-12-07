import { ChecklistScreenBody } from '@/components/checklist-panel';
import { ROMANCE_ITEMS } from '@/core/checklists';

export default function RomanceScreen() {
  return (
    <ChecklistScreenBody
      title="Romance Scam"
      subtitle="เช็คสัญญาณหลอกลวงความรักออนไลน์ — โดยเฉพาะเมื่อถูกขอเงินหรือชวนลงทุน"
      items={ROMANCE_ITEMS}
    />
  );
}
