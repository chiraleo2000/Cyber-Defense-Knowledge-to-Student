import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { RiskResultCard } from '@/components/risk-gauge';
import { scanMessage, ScanResult } from '@/core/lexicon';
import { AppTheme } from '@/core/theme';

export default function VoiceScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.title}>ถอดเสียงสนทนา</Text>
      <Text style={styles.subtitle}>
        แตะช่องข้อความด้านล่างแล้วกดปุ่มไมโครโฟนบนคีย์บอร์ด (iOS/Android)
        เพื่อถอดเสียงภาษาไทยบนเครื่อง หรือพิมพ์ข้อความที่ได้ยินแล้วสแกนด้วย LEXICON เดียวกับหน้าสแกนข้อความ
      </Text>

      <View style={styles.tipBox}>
        <Ionicons name="mic-outline" size={18} color={AppTheme.accent} />
        <Text style={styles.tipText}>
          เคล็ดลับ: แป้นพิมพ์ iOS และ Gboard บน Android รองรับปุ่มไมโครโฟนถอดเสียงภาษาไทยทันทีใน Expo Go โดยไม่ต้องอัปโหลดไฟล์เสียงขึ้นคลาวด์
        </Text>
      </View>

      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        numberOfLines={7}
        placeholder="กดปุ่มไมโครโฟนบนแป้นพิมพ์เพื่อพูด หรือพิมพ์ข้อความที่ได้ยิน…"
        placeholderTextColor={AppTheme.inkFaint}
        textAlignVertical="top"
        style={styles.input}
      />

      <View style={styles.btnRow}>
        <Pressable
          onPress={() => setResult(scanMessage(text))}
          style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>สแกนข้อความ</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setText('');
            setResult(null);
          }}
          style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>ล้าง</Text>
        </Pressable>
      </View>

      {result ? (
        <View style={styles.resultWrap}>
          <RiskResultCard
            score={result.score}
            title="ผลการสแกนจากเสียง/ข้อความ"
          />
          {result.score >= 60 ? (
            <Pressable
              onPress={() => router.push('/help')}
              style={styles.dangerBtn}>
              <Text style={styles.dangerBtnText}>เสี่ยงสูง — โทร 1441</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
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
    gap: 12,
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
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: AppTheme.infoBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: AppTheme.ink,
  },
  input: {
    minHeight: 150,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: AppTheme.ink,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: AppTheme.accent,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: AppTheme.white,
    fontSize: 14,
    fontWeight: '700',
  },
  outlineBtn: {
    flex: 1,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  outlineBtnText: {
    color: AppTheme.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  resultWrap: {
    gap: 12,
  },
  dangerBtn: {
    backgroundColor: AppTheme.danger,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerBtnText: {
    color: AppTheme.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
