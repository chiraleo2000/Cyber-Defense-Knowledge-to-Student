import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PausePromptModal } from '@/components/pause-prompt-modal';
import { SosBar } from '@/components/sos-bar';
import {
  DEMO_GUARDIAN_SCENARIOS,
  MONITORED_SOCIAL_APPS,
} from '@/core/reflectionPrompts';
import { AppTheme } from '@/core/theme';
import {
  defaultGuardianConfig,
  getPlatformCapabilities,
  GuardianAlertRecord,
  GuardianConfig,
  guardianService,
} from '@/services/guardianService';

export default function GuardianScreen() {
  const router = useRouter();
  const caps = getPlatformCapabilities();
  const [config, setConfig] = useState<GuardianConfig>(defaultGuardianConfig);
  const [alerts, setAlerts] = useState<readonly GuardianAlertRecord[]>([]);
  const [customText, setCustomText] = useState('');
  const [activeModalRecord, setActiveModalRecord] =
    useState<GuardianAlertRecord | null>(null);

  useEffect(() => {
    void guardianService.getConfig().then(setConfig);
    setAlerts(guardianService.getRecentAlerts());
  }, []);

  const saveConfig = async (next: GuardianConfig) => {
    setConfig(next);
    const saved = await guardianService.updateConfig(next);
    setConfig(saved);
  };

  const togglePackage = async (pkg: string) => {
    const exists = config.watchedPackages.includes(pkg);
    const watchedPackages = exists
      ? config.watchedPackages.filter((p) => p !== pkg)
      : [...config.watchedPackages, pkg];
    await saveConfig({ ...config, watchedPackages });
  };

  const runSimulation = (params: {
    channelType: 'social' | 'call';
    appPackage: string;
    text: string;
  }) => {
    const record = guardianService.simulateTrigger({
      ...params,
      strangerNudgeEnabled: config.strangerNudgeEnabled,
    });
    setAlerts([...guardianService.getRecentAlerts()]);
    setActiveModalRecord(record);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic">
      <View style={styles.privacyBanner}>
        <Text style={styles.privacyBannerText}>
          ผู้พิทักษ์แจ้งเตือนคนแปลกหน้า (Guard) • ประมวลผลบนเครื่อง 100%
          ไม่ส่งแชทขึ้นคลาวด์ ไม่บันทึกข้อความถาวร และไม่ตัดสายอัตโนมัติ
        </Text>
      </View>

      <Text style={styles.title}>เกราะแจ้งเตือนก่อนโดนหลอก</Text>
      <Text style={styles.subtitle}>
        แจ้งเตือนสายเรียกเข้าเฉพาะเบอร์ใน Blacklist ตำรวจ / AOC 1441 / DE-fence
        และรหัส +697/+698/+699 (ไม่เตือนทุกเบอร์แปลกเพื่อลดการรบกวน)
        พร้อมตรวจ SMS อีเมล ลิงก์ และไฟล์แนบ .zip/.apk แบบไม่เพิ่มภาระ
      </Text>

      <View style={styles.capBanner}>
        <Text style={styles.capText}>{caps.statusBanner}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchLabelWrap}>
            <Text style={styles.switchTitle}>เปิดใช้งานผู้พิทักษ์แจ้งเตือน</Text>
            <Text
              style={[
                styles.switchSub,
                { color: config.enabled ? AppTheme.safe : AppTheme.inkSoft },
              ]}>
              {config.enabled
                ? 'เปิดโหมดจำลองและกฎแจ้งเตือนบนเครื่องแล้ว'
                : 'ปิดอยู่ — เปิดสวิตช์เพื่อจำลองและตั้งค่าการป้องกัน'}
            </Text>
          </View>
          <Switch
            value={config.enabled}
            onValueChange={(enabled) => saveConfig({ ...config, enabled })}
            trackColor={{ true: AppTheme.accent, false: AppTheme.line }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchLabelWrap}>
            <Text style={styles.switchItem}>ตรวจจับแชทโซเชียลมีเดีย</Text>
            <Text style={styles.switchSub}>
              LINE, Messenger, WhatsApp, Telegram, IG, TikTok, SMS
            </Text>
          </View>
          <Switch
            value={config.socialGuardEnabled}
            disabled={!config.enabled}
            onValueChange={(socialGuardEnabled) =>
              saveConfig({ ...config, socialGuardEnabled })
            }
            trackColor={{ true: AppTheme.accent, false: AppTheme.line }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchLabelWrap}>
            <Text style={styles.switchItem}>เตือนเฉพาะสาย Blacklist ตำรวจ</Text>
            <Text style={styles.switchSub}>
              เตือนเฉพาะเบอร์ใน Blacklist ตำรวจ / AOC 1441 และรหัส +697/+698/+699 (ไม่เตือนเบอร์ทั่วไป)
            </Text>
          </View>
          <Switch
            value={config.callGuardEnabled}
            disabled={!config.enabled}
            onValueChange={(callGuardEnabled) =>
              saveConfig({ ...config, callGuardEnabled })
            }
            trackColor={{ true: AppTheme.accent, false: AppTheme.line }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchLabelWrap}>
            <Text style={styles.switchItem}>
              โหมดเตือนคนแปลกหน้า (Nudge — ปิดเป็นค่าเริ่มต้น)
            </Text>
            <Text style={styles.switchSub}>
              เปิดเฉพาะเมื่อต้องการเตือนทุกแชทจากคนนอกรายชื่อ (อาจมีแจ้งเตือนถี่ขึ้น)
            </Text>
          </View>
          <Switch
            value={config.strangerNudgeEnabled}
            disabled={!config.enabled}
            onValueChange={(strangerNudgeEnabled) =>
              saveConfig({ ...config, strangerNudgeEnabled })
            }
            trackColor={{ true: AppTheme.accent, false: AppTheme.line }}
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        แอปโซเชียลมีเดียที่ต้องการเฝ้าระวัง
      </Text>
      <View style={styles.chipWrap}>
        {Object.entries(MONITORED_SOCIAL_APPS).map(([pkg, label]) => {
          const active = config.watchedPackages.includes(pkg);
          return (
            <Pressable
              key={pkg}
              onPress={() => togglePackage(pkg)}
              style={[styles.filterChip, active && styles.filterChipActive]}>
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}>
                {active ? '✓ ' : ''}
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>
        ทดลอง Pop-up กระตุ้นสติ (จากข่าวจริง พ.ย. 2569)
      </Text>
      <Text style={styles.caption}>
        กดเลือกสถานการณ์เพื่อทดสอบหน้าต่างคำถามตั้งสติทันทีบน iOS และ Android
      </Text>

      <View style={styles.scenarioList}>
        {DEMO_GUARDIAN_SCENARIOS.map((s) => (
          <View key={s.id} style={styles.scenarioCard}>
            <Ionicons
              name={
                s.channel === 'call'
                  ? 'call-outline'
                  : 'notifications-outline'
              }
              size={22}
              color={AppTheme.danger}
            />
            <View style={styles.scenarioBody}>
              <Text style={styles.scenarioTitle}>{s.title}</Text>
              <Text style={styles.scenarioSub}>{s.subtitle}</Text>
            </View>
            <Pressable
              onPress={() =>
                runSimulation({
                  channelType: s.channel,
                  appPackage: s.appPackage,
                  text: s.sampleText,
                })
              }
              style={styles.simBtn}>
              <Text style={styles.simBtnText}>จำลอง</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.switchTitle}>ทดสอบข้อความแชทของคุณเอง</Text>
        <TextInput
          value={customText}
          onChangeText={setCustomText}
          multiline
          numberOfLines={3}
          placeholder='เช่น "พี่ติด ตม. ช่วยโอน 7,000 บาทก่อน" หรือ "เปิดตู้เซฟตรวจสอบทอง"'
          placeholderTextColor={AppTheme.inkFaint}
          textAlignVertical="top"
          style={styles.customInput}
        />
        <Pressable
          onPress={() => {
            const txt = customText.trim();
            if (!txt) return;
            runSimulation({
              channelType: 'social',
              appPackage: 'jp.naver.line.android',
              text: txt,
            });
          }}
          style={styles.primaryBtn}>
          <Ionicons name="flash" size={16} color={AppTheme.white} />
          <Text style={styles.primaryBtnText}>ทดสอบเด้ง Pop-up คำถาม</Text>
        </Pressable>
      </View>

      <View style={styles.historyHeader}>
        <Text style={styles.sectionTitle}>
          ประวัติการเตือนในรอบนี้ ({alerts.length})
        </Text>
        {alerts.length > 0 ? (
          <Pressable
            onPress={() => {
              guardianService.clearRecentAlerts();
              setAlerts([]);
            }}>
            <Text style={styles.clearText}>ล้างประวัติ</Text>
          </Pressable>
        ) : null}
      </View>

      {alerts.length === 0 ? (
        <Text style={styles.emptyHistory}>
          ยังไม่มีการแจ้งเตือนในเซสชันนี้ (เก็บเฉพาะในหน่วยความจำชั่วคราว ไม่บันทึกลงดิสก์)
        </Text>
      ) : (
        <View style={styles.scenarioList}>
          {alerts.map((a, idx) => (
            <View key={`${a.timestampMs}-${idx}`} style={styles.scenarioCard}>
              <View style={styles.scenarioBody}>
                <Text style={styles.scenarioTitle}>{a.headline}</Text>
                <Text style={styles.scenarioSub}>
                  {a.matchedWords.length > 0
                    ? `คำเสี่ยง: ${a.matchedWords.join(', ')}`
                    : a.actionTip}
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveModalRecord(a)}
                style={styles.outlineSmallBtn}>
                <Text style={styles.outlineSmallBtnText}>ดูคำถาม</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <SosBar />

      <PausePromptModal
        record={activeModalRecord}
        visible={activeModalRecord !== null}
        onClose={() => setActiveModalRecord(null)}
        onOpenFullQuiz={() => router.push('/')}
      />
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
  privacyBanner: {
    backgroundColor: AppTheme.infoBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  privacyBannerText: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
    color: AppTheme.ink,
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
  capBanner: {
    backgroundColor: AppTheme.warnBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.goldBorder,
    padding: 10,
  },
  capText: {
    fontSize: 12,
    lineHeight: 18,
    color: AppTheme.ink,
  },
  card: {
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  switchLabelWrap: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  switchItem: {
    fontSize: 14,
    fontWeight: '600',
    color: AppTheme.ink,
  },
  switchSub: {
    fontSize: 12,
    color: AppTheme.inkSoft,
  },
  divider: {
    height: 1,
    backgroundColor: AppTheme.line,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppTheme.ink,
    marginTop: 4,
  },
  caption: {
    fontSize: 12.5,
    color: AppTheme.inkSoft,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AppTheme.line,
    backgroundColor: AppTheme.white,
  },
  filterChipActive: {
    backgroundColor: AppTheme.accentSoft,
    borderColor: AppTheme.accent,
  },
  filterChipText: {
    fontSize: 12.5,
    color: AppTheme.inkSoft,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: AppTheme.accent,
    fontWeight: '700',
  },
  scenarioList: {
    gap: 8,
  },
  scenarioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  scenarioBody: {
    flex: 1,
    gap: 2,
  },
  scenarioTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  scenarioSub: {
    fontSize: 12,
    color: AppTheme.inkSoft,
  },
  simBtn: {
    backgroundColor: AppTheme.accent,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  simBtnText: {
    color: AppTheme.white,
    fontSize: 13,
    fontWeight: '700',
  },
  customInput: {
    minHeight: 74,
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    padding: 10,
    fontSize: 13.5,
    color: AppTheme.ink,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: AppTheme.accent,
    borderRadius: 10,
    paddingVertical: 11,
  },
  primaryBtnText: {
    color: AppTheme.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearText: {
    color: AppTheme.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyHistory: {
    fontSize: 12,
    color: AppTheme.inkFaint,
  },
  outlineSmallBtn: {
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  outlineSmallBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: AppTheme.accent,
  },
});
