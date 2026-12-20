import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { HotlineGrid } from '@/components/sos-bar';
import {
  FAMILY_VERIFY_STEPS,
  formatFamilyPlanShareText,
  loadFamilySafeWordPlan,
  saveFamilySafeWordPlan,
} from '@/core/familySafeWord';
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
  const [safeWord, setSafeWord] = useState('');
  const [trustedContact, setTrustedContact] = useState('');
  const [campusContact, setCampusContact] = useState('');
  const [planStatus, setPlanStatus] = useState('');

  useEffect(() => {
    let active = true;
    void (async () => {
      const saved = await loadFamilySafeWordPlan();
      if (!active) return;
      setSafeWord(saved.safeWord);
      setTrustedContact(saved.trustedContact);
      setCampusContact(saved.campusContact);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSavePlan = async () => {
    await saveFamilySafeWordPlan({ safeWord, trustedContact, campusContact });
    setPlanStatus('บันทึกไว้บนเครื่องของคุณแล้ว (ไม่ส่งข้อมูลออกภายนอก)');
  };

  const handleCopyPlan = async () => {
    const shareText = formatFamilyPlanShareText({
      safeWord,
      trustedContact,
      campusContact,
    });
    await Clipboard.setStringAsync(shareText);
    setPlanStatus('คัดลอกแผนครอบครัวแล้ว นำไปส่งให้พ่อแม่/ผู้ปกครองได้เลย');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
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

      <View style={styles.familyCard}>
        <Text style={styles.familyTitle}>
          เกราะกันกักขังทิพย์: รหัสลับครอบครัว
        </Text>
        <Text style={styles.familyHint}>
          บันทึกคำถาม/รหัสลับที่รู้เฉพาะคนในครอบครัวไว้บนเครื่องนี้เท่านั้น
          เพื่อใช้ถามยืนยันทันทีหากมีคนโทรขู่ว่าจับตัวลูกหลานหรือเรียกค่าไถ่
        </Text>
        <TextInput
          value={safeWord}
          onChangeText={setSafeWord}
          placeholder="รหัสลับครอบครัว เช่น ชื่อสัตว์เลี้ยงตัวแรก / เมนูโปรดของยาย"
          placeholderTextColor={AppTheme.inkFaint}
          style={styles.familyInput}
        />
        <TextInput
          value={trustedContact}
          onChangeText={setTrustedContact}
          placeholder="ชื่อ-เบอร์คนใกล้ตัวเช็กกลับทันที (เช่น แม่ / เพื่อนสนิท)"
          placeholderTextColor={AppTheme.inkFaint}
          style={styles.familyInput}
        />
        <TextInput
          value={campusContact}
          onChangeText={setCampusContact}
          placeholder="เบอร์หอพัก / อาจารย์ที่ปรึกษา / สภ.ใกล้สถานศึกษา"
          placeholderTextColor={AppTheme.inkFaint}
          style={styles.familyInput}
        />
        <View style={styles.btnRow}>
          <Pressable
            onPress={() => {
              void handleSavePlan();
            }}
            style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>บันทึกบนเครื่อง</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              void handleCopyPlan();
            }}
            style={styles.outlineBtn}>
            <Text style={styles.outlineBtnText}>คัดลอกส่งครอบครัว</Text>
          </Pressable>
        </View>
        {planStatus ? (
          <Text style={styles.familyStatus}>{planStatus}</Text>
        ) : null}
        <View style={styles.verifyList}>
          {FAMILY_VERIFY_STEPS.map((line) => (
            <Text key={line} style={styles.verifyLine}>
              {line}
            </Text>
          ))}
        </View>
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
  familyCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 14,
    gap: 10,
  },
  familyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppTheme.ink,
  },
  familyHint: {
    fontSize: 13,
    lineHeight: 19,
    color: AppTheme.inkSoft,
  },
  familyInput: {
    backgroundColor: AppTheme.surface2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppTheme.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: AppTheme.ink,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: AppTheme.accent,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: AppTheme.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  outlineBtn: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppTheme.accent,
    paddingVertical: 11,
    alignItems: 'center',
  },
  outlineBtnText: {
    color: AppTheme.accent,
    fontWeight: '700',
    fontSize: 13.5,
  },
  familyStatus: {
    fontSize: 12.5,
    color: AppTheme.inkSoft,
  },
  verifyList: {
    gap: 4,
    paddingTop: 4,
  },
  verifyLine: {
    fontSize: 12.5,
    lineHeight: 18,
    color: AppTheme.inkSoft,
  },
  footnote: {
    fontSize: 12.5,
    lineHeight: 18,
    color: AppTheme.inkSoft,
  },
});
