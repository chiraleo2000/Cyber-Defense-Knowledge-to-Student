import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppTheme } from '@/core/theme';
import { GuardianAlertRecord } from '@/services/guardianService';

import { openTel } from './sos-bar';

export function PausePromptModal({
  record,
  visible,
  onClose,
  onOpenFullQuiz,
}: Readonly<{
  record: GuardianAlertRecord | null;
  visible: boolean;
  onClose: () => void;
  onOpenFullQuiz: () => void;
}>) {
  const [checked, setChecked] = useState<boolean[]>([]);

  useEffect(() => {
    if (record) {
      setChecked(record.questions.map(() => false));
    } else {
      setChecked([]);
    }
  }, [record]);

  if (!record) return null;

  const isHigh = record.score >= 60;
  const accent = isHigh ? AppTheme.danger : AppTheme.warn;
  const anyYes = checked.some(Boolean);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isHigh ? AppTheme.ribbonBg : AppTheme.warnBg,
                borderColor: accent,
              },
            ]}>
            <Text style={[styles.badgeText, { color: accent }]}>
              {record.headline}
            </Text>
          </View>

          <Text style={styles.heading}>
            หยุด 10 วินาที! ตั้งคำถามกับตัวเองก่อนทำต่อ
          </Text>

          <ScrollView style={styles.scrollBody}>
            {record.matchedWords.length > 0 ? (
              <Text style={[styles.matchedText, { color: accent }]}>
                พบคำเข้าข่าย: {record.matchedWords.join(', ')}
              </Text>
            ) : null}

            <View style={styles.qList}>
              {record.questions.map((q, i) => {
                const isChecked = checked[i] ?? false;
                return (
                  <Pressable
                    key={q}
                    onPress={() =>
                      setChecked((prev) => {
                        const next = [...prev];
                        next[i] = !isChecked;
                        return next;
                      })
                    }
                    style={styles.qRow}>
                    <Ionicons
                      name={isChecked ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={isChecked ? AppTheme.danger : AppTheme.inkFaint}
                    />
                    <Text style={styles.qText}>{q}</Text>
                  </Pressable>
                );
              })}
            </View>

            {anyYes ? (
              <View style={styles.dangerBox}>
                <Text style={styles.dangerBoxText}>
                  เข้าข่ายสัญญาณหลอกลวง! หยุดโอน ห้ามบอกรหัส วางสายแล้วโทร 1441 ทันที
                </Text>
              </View>
            ) : null}

            <Text style={styles.actionTip}>{record.actionTip}</Text>
          </ScrollView>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.textBtn}>
              <Text style={styles.textBtnLabel}>ฉันปลอดภัย (ปิด)</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onClose();
                onOpenFullQuiz();
              }}
              style={styles.outlineBtn}>
              <Text style={styles.outlineBtnLabel}>แบบประเมินเต็ม</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onClose();
                openTel('tel:1441');
              }}
              style={styles.callBtn}>
              <Ionicons name="call" size={15} color={AppTheme.white} />
              <Text style={styles.callBtnLabel}>โทร 1441</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 31, 46, 0.55)',
    justifyContent: 'center',
    padding: 18,
  },
  dialog: {
    backgroundColor: AppTheme.surface,
    borderRadius: 18,
    borderCurve: 'continuous',
    padding: 16,
    maxHeight: '85%',
    gap: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heading: {
    fontSize: 17,
    fontWeight: '800',
    color: AppTheme.ink,
  },
  scrollBody: {
    maxHeight: 320,
  },
  matchedText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  qList: {
    gap: 8,
  },
  qRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  qText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: AppTheme.ink,
  },
  dangerBox: {
    marginTop: 10,
    backgroundColor: AppTheme.danger,
    borderRadius: 10,
    padding: 10,
  },
  dangerBoxText: {
    color: AppTheme.white,
    fontWeight: '700',
    fontSize: 13,
  },
  actionTip: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 18,
    color: AppTheme.inkSoft,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 4,
  },
  textBtn: {
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  textBtnLabel: {
    fontSize: 13,
    color: AppTheme.inkSoft,
    fontWeight: '600',
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  outlineBtnLabel: {
    fontSize: 13,
    color: AppTheme.ink,
    fontWeight: '600',
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: AppTheme.danger,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  callBtnLabel: {
    fontSize: 13,
    color: AppTheme.white,
    fontWeight: '700',
  },
});
