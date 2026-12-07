import * as Clipboard from 'expo-clipboard';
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
import { scanMessage, ScanHit, ScanResult } from '@/core/lexicon';
import { AppTheme } from '@/core/theme';

function colorForCategory(key: string): string {
  switch (key) {
    case 'authority':
      return '#2B6CB0';
    case 'threat':
      return '#C53030';
    case 'control':
      return '#805AD5';
    case 'money':
      return '#B7791F';
    case 'handoff':
      return '#DD6B20';
    default:
      return AppTheme.accent;
  }
}

function HighlightedText({
  raw,
  hits,
}: Readonly<{
  raw: string;
  hits: readonly ScanHit[];
}>) {
  if (hits.length === 0) {
    return <Text style={styles.highlightPlain}>{raw}</Text>;
  }

  const segments: { id: string; text: string; color?: string }[] = [];
  let pos = 0;
  for (const h of hits) {
    if (h.start > pos) {
      segments.push({
        id: `plain-${pos}-${h.start}`,
        text: raw.slice(pos, h.start),
      });
    }
    segments.push({
      id: `hit-${h.start}-${h.end}`,
      text: raw.slice(h.start, h.end),
      color: colorForCategory(h.categoryKey),
    });
    pos = h.end;
  }
  if (pos < raw.length) {
    segments.push({ id: `tail-${pos}`, text: raw.slice(pos) });
  }

  return (
    <Text style={styles.highlightPlain} selectable>
      {segments.map((seg) =>
        seg.color ? (
          <Text
            key={seg.id}
            style={{
              backgroundColor: `${seg.color}28`,
              color: seg.color,
              fontWeight: '700',
            }}>
            {seg.text}
          </Text>
        ) : (
          <Text key={seg.id}>{seg.text}</Text>
        )
      )}
    </Text>
  );
}

export default function ScanScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);

  const handleScan = () => {
    setResult(scanMessage(text));
  };

  const handlePaste = async () => {
    const clip = await Clipboard.getStringAsync();
    if (clip) {
      setText(clip);
      setResult(scanMessage(clip));
    }
  };

  const handleClear = () => {
    setText('');
    setResult(null);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.title}>สแกนข้อความ</Text>
      <Text style={styles.subtitle}>
        วางข้อความแชท/SMS ที่ได้รับ ระบบจะไฮไลต์คำเสี่ยงและให้คะแนน
        (ประมวลผลบนเครื่อง ไม่ส่งข้อความออก)
      </Text>

      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        numberOfLines={6}
        placeholder="วางข้อความที่นี่…"
        placeholderTextColor={AppTheme.inkFaint}
        textAlignVertical="top"
        style={styles.input}
      />

      <View style={styles.btnRow}>
        <Pressable onPress={handleScan} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>สแกน</Text>
        </Pressable>
        <Pressable onPress={handlePaste} style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>วางจากคลิปบอร์ด</Text>
        </Pressable>
        <Pressable onPress={handleClear} style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>ล้าง</Text>
        </Pressable>
      </View>

      {result ? (
        <View style={styles.resultWrap}>
          <RiskResultCard score={result.score} title="ผลการสแกน" />
          <View style={styles.highlightCard}>
            <HighlightedText raw={text} hits={result.hits} />
          </View>
          {result.hits.length === 0 ? (
            <Text style={styles.noHitsText}>
              ไม่พบคำเข้าข่ายที่รู้จักในข้อความนี้ — แต่การไม่พบคำเข้าข่ายไม่ได้แปลว่าปลอดภัย 100%
            </Text>
          ) : null}
          {result.score >= 60 ? (
            <Pressable
              onPress={() => router.push('/help')}
              style={styles.dangerBtn}>
              <Text style={styles.dangerBtnText}>
                เสี่ยงสูง — ไปขอความช่วยเหลือ / โทร 1441
              </Text>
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
    paddingBottom: 36,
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
  input: {
    minHeight: 130,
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
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: AppTheme.accent,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: AppTheme.white,
    fontWeight: '700',
    fontSize: 14,
  },
  outlineBtn: {
    flex: 1,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  outlineBtnText: {
    color: AppTheme.ink,
    fontWeight: '600',
    fontSize: 13,
  },
  resultWrap: {
    gap: 12,
  },
  highlightCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 14,
  },
  highlightPlain: {
    fontSize: 14,
    lineHeight: 22,
    color: AppTheme.ink,
  },
  noHitsText: {
    fontSize: 13,
    color: AppTheme.inkFaint,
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
