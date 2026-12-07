import { ChecklistScreenBody } from '@/components/checklist-panel';
import { INVEST_ITEMS } from '@/core/checklists';

export default function InvestScreen() {
  return (
    <ChecklistScreenBody
      title="หลอกลงทุน"
      subtitle="ตรวจสัญญาณการันตีกำไรสูง / แพลตฟอร์มไม่ได้รับอนุญาต / กดดันให้โอนเพิ่ม"
      items={INVEST_ITEMS}
    />
  );
}
