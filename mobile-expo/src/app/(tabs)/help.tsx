import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { HotlineGrid } from '@/components/sos-bar';
import { AppTheme } from '@/core/theme';

const STEPS = [
  [
    '01',
    'วางสายทันที',
    'ไม่ต้องกลัวผิดมารยาทหรือผิดกฎหมาย หน่วยงานจริงจะไม่ตำหนิที่คุณตรวจสอบก่อน',
  ],
  [
    '02',
    'ปรึกษาคนใกล้ตัวก่อนเสมอ',
    'บอกพ่อแม่ เพื่อนร่วมห้อง หรืออาจารย์ที่ปรึกษา — คนร้ายกลัวที่สุดคือการถูกเปิดเผย',
  ],
  [
    '03',
    'ตรวจสอบผ่านช่องทางทางการเท่านั้น',
    'โทรกลับเบอร์คอลเซ็นเตอร์ทางการของหน่วยงานเอง ไม่ใช่เบอร์หรือแอปที่ฝ่ายตรงข้ามส่งมาให้',
  ],
  [
    '04',
    'ห้ามโอนเงินหรือถอนเงินสดเด็ดขาด',
    'จนกว่าจะตรวจสอบข้อเท็จจริงได้ครบถ้วนกับหน่วยงานหรือธนาคารโดยตรง',
  ],
] as const;

export default function HelpScreen() {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.title}>ขอความช่วยเหลือ</Text>
      <Text style={styles.subtitle}>
        ไม่ว่าผลประเมินจะออกมาระดับใด ขั้นตอนต่อไปนี้ปลอดภัยที่สุดเสมอเมื่อรู้สึกไม่มั่นใจ
      </Text>

      <View style={styles.warningCard}>
        <Text style={styles.warningText}>
          ข้อควรระวังเป็นพิเศษ: ห้ามไปถอนเงินสดหรือส่งมอบเงินให้คนแปลกหน้าตามลำพัง
          โดยเฉพาะเวลากลางคืน
        </Text>
      </View>

      <View style={styles.stepsList}>
        {STEPS.map(([num, head, body]) => (
          <View key={num} style={styles.stepRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{num}</Text>
            </View>
            <View style={styles.stepBody}>
              <Text style={styles.stepHead}>{head}</Text>
              <Text style={styles.stepDesc}>{body}</Text>
            </View>
          </View>
        ))}
      </View>

      <HotlineGrid />

      <Text style={styles.footnote}>
        หากมีการโอนเงินไปแล้ว ให้ติดต่อธนาคารเพื่อขออายัดบัญชีทันที พร้อมแจ้งความหรือโทร 1441 ควบคู่กัน
        ยิ่งแจ้งเร็ว โอกาสอายัดเงินคืนยิ่งสูง
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppTheme.surface2,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: AppTheme.ink,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: AppTheme.inkSoft,
  },
  warningCard: {
    backgroundColor: AppTheme.ribbonBg,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.ribbonLine,
    padding: 14,
  },
  warningText: {
    color: AppTheme.danger,
    fontWeight: '700',
    fontSize: 13.5,
    lineHeight: 20,
  },
  stepsList: {
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: AppTheme.white,
    fontSize: 12,
    fontWeight: '800',
  },
  stepBody: {
    flex: 1,
    gap: 3,
  },
  stepHead: {
    fontSize: 15,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  stepDesc: {
    fontSize: 13.5,
    lineHeight: 20,
    color: AppTheme.inkSoft,
  },
  footnote: {
    fontSize: 12.5,
    lineHeight: 18,
    color: AppTheme.inkSoft,
  },
});
