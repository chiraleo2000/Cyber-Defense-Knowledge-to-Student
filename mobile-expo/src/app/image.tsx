import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ChecklistPanel, EvalActions } from '@/components/checklist-panel';
import { RiskResultCard } from '@/components/risk-gauge';
import { IMAGE_ITEMS } from '@/core/checklists';
import {
  base64ToBytes,
  ExifSummary,
  hasEditSoftwareHint,
  parseJpegExif,
} from '@/core/exif';
import { scoreWeighted } from '@/core/scoring';
import { AppTheme } from '@/core/theme';

function ExifBox({ summary }: Readonly<{ summary: ExifSummary }>) {
  const flagged = hasEditSoftwareHint(summary);
  const deviceLabel = [summary.make, summary.model]
    .filter((v): v is string => Boolean(v?.trim()))
    .join(' ');
  const hasRows = Boolean(summary.software || deviceLabel);

  return (
    <View
      style={[
        styles.exifCard,
        {
          backgroundColor: flagged ? AppTheme.warnBg : AppTheme.surface,
          borderColor: flagged ? AppTheme.warn : AppTheme.line,
        },
      ]}>
      {summary.software ? (
        <View style={styles.exifRow}>
          <Text style={styles.exifKey}>โปรแกรมที่ใช้แก้ไข</Text>
          <Text style={styles.exifVal}>
            {summary.software}
            {flagged ? ' ⚠️' : ''}
          </Text>
        </View>
      ) : null}

      {deviceLabel ? (
        <View style={styles.exifRow}>
          <Text style={styles.exifKey}>กล้อง/อุปกรณ์</Text>
          <Text style={styles.exifVal}>{deviceLabel}</Text>
        </View>
      ) : null}

      {!hasRows ? (
        <View style={styles.exifRow}>
          <Text style={styles.exifKey}>ข้อมูล EXIF</Text>
          <Text style={styles.exifVal}>
            {summary.isJpeg
              ? 'ไม่พบข้อมูล (ปกติสำหรับภาพแคปหน้าจอ/PNG หรือไฟล์ที่ถูกลบข้อมูลออก)'
              : 'ไม่ใช่ JPEG หรืออ่านข้อมูลไม่ได้'}
          </Text>
        </View>
      ) : null}

      <Text style={styles.exifFootnote}>
        ข้อมูลนี้เป็นเพียงเบาะแสประกอบ ไม่ใช่การยืนยันขั้นสุดท้าย เนื่องจากสามารถถูกลบหรือปลอมแปลงได้
      </Text>
    </View>
  );
}

export default function ImageScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [exif, setExif] = useState<ExifSummary | null>(null);
  const [selected, setSelected] = useState<boolean[]>(() =>
    IMAGE_ITEMS.map(() => false)
  );
  const [score, setScore] = useState<number | null>(null);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      base64: true,
      quality: 1,
    });
    if (res.canceled || res.assets.length === 0) return;

    const asset = res.assets[0];
    setImageUri(asset.uri);
    if (asset.base64) {
      setExif(parseJpegExif(base64ToBytes(asset.base64)));
    } else {
      setExif({ isJpeg: false, parseFailed: true });
    }
    setScore(null);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.title}>ตรวจสอบภาพ/เอกสาร</Text>
      <Text style={styles.subtitle}>
        เลือกภาพหน้าจอหรือเอกสารที่ได้รับ ระบบอ่าน EXIF บนเครื่อง
        (ไม่ได้อัปโหลดออก) และให้ประเมินตามเกณฑ์เอกสารปลอม
      </Text>

      <Pressable onPress={pickImage} style={styles.pickBtn}>
        <Ionicons
          name="images-outline"
          size={18}
          color={AppTheme.accent}
        />
        <Text style={styles.pickBtnText}>เลือกภาพจากเครื่อง</Text>
      </Pressable>

      {imageUri ? (
        <View style={styles.previewWrap}>
          <Image
            source={{ uri: imageUri }}
            style={styles.previewImg}
            contentFit="contain"
          />
          <ExifBox
            summary={exif ?? { isJpeg: false, parseFailed: true }}
          />
        </View>
      ) : null}

      <ChecklistPanel
        items={IMAGE_ITEMS}
        selected={selected}
        onToggle={(idx, val) =>
          setSelected((prev) => {
            const next = [...prev];
            next[idx] = val;
            return next;
          })
        }
      />

      <EvalActions
        onEval={() =>
          setScore(
            scoreWeighted(
              IMAGE_ITEMS.map((i) => i.weight),
              selected
            )
          )
        }
        onReset={() => {
          setSelected(IMAGE_ITEMS.map(() => false));
          setScore(null);
          setImageUri(null);
          setExif(null);
        }}
      />

      {score !== null ? <RiskResultCard score={score} /> : null}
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
  pickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 12,
    paddingVertical: 13,
  },
  pickBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppTheme.accent,
  },
  previewWrap: {
    gap: 10,
  },
  previewImg: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: AppTheme.white,
  },
  exifCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  exifRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  exifKey: {
    fontSize: 12.5,
    color: AppTheme.inkFaint,
  },
  exifVal: {
    flex: 1,
    fontSize: 12.5,
    color: AppTheme.ink,
    textAlign: 'right',
    fontWeight: '600',
  },
  exifFootnote: {
    fontSize: 11.5,
    color: AppTheme.inkFaint,
    marginTop: 4,
  },
});
