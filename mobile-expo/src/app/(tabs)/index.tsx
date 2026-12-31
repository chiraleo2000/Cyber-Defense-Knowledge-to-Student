import Ionicons from '@expo/vector-icons/Ionicons';
import { Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  ChecklistPanel,
  EvalActions,
} from '@/components/checklist-panel';
import { RiskResultCard } from '@/components/risk-gauge';
import { SosBar } from '@/components/sos-bar';
import {
  PAGE_LABELS,
  QUIZ_ITEMS,
  TRIAGE_TILES,
} from '@/core/checklists';
import { PRIVACY_BASELINE } from '@/core/hotlines';
import { scoreWeighted } from '@/core/scoring';
import { AppTheme, Radius, Spacing } from '@/core/theme';

function iconFor(key: string): keyof typeof Ionicons.glyphMap {
  switch (key) {
    case 'video':
      return 'videocam-outline';
    case 'doc':
      return 'document-text-outline';
    case 'mic':
      return 'mic-outline';
    case 'heart':
      return 'heart-outline';
    case 'chart':
      return 'trending-up-outline';
    case 'help':
      return 'call-outline';
    case 'shield':
      return 'shield-checkmark-outline';
    case 'sms':
      return 'chatbox-ellipses-outline';
    default:
      return 'chatbubble-ellipses-outline';
  }
}

function routeForKey(key: string): Href {
  switch (key) {
    case 'quiz':
      return '/';
    case 'scan':
      return '/scan';
    case 'guardian':
      return '/guardian';
    case 'help':
      return '/help';
    case 'agent':
      return '/agent';
    case 'sms':
      return '/sms';
    case 'video':
      return '/video';
    case 'image':
      return '/image';
    case 'voice':
      return '/voice';
    case 'romance':
      return '/romance';
    case 'invest':
      return '/invest';
    default:
      return '/';
  }
}

export default function HomeQuizScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<boolean[]>(() =>
    QUIZ_ITEMS.map(() => false)
  );
  const [score, setScore] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleToggle = (idx: number, val: boolean) => {
    setSelected((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleEvaluate = () => {
    const nextScore = scoreWeighted(
      QUIZ_ITEMS.map((i) => i.weight),
      selected
    );
    const routes = new Set<string>();
    selected.forEach((isYes, i) => {
      if (isYes) {
        for (const r of QUIZ_ITEMS[i].gotoRoutes ?? []) {
          routes.add(r);
        }
      }
    });
    setScore(nextScore);
    setSuggestions(Array.from(routes));
  };

  const handleReset = () => {
    setSelected(QUIZ_ITEMS.map(() => false));
    setScore(null);
    setSuggestions([]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      <View style={styles.heroCard}>
        <View style={styles.yearBadge}>
          <Ionicons name="shield-checkmark" size={13} color={AppTheme.goldBorder} />
          <Text style={styles.yearBadgeText}>2027 • ปีมะแม Cyber-Resilient</Text>
        </View>
        <Text style={styles.heading}>เช็คก่อนโอน</Text>
        <Text style={styles.subheading}>
          มั่นคง มีสติ รู้ทันทุกกลลวง — ประเมินความเสี่ยงบนเครื่อง 100%
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.privacyText}>{PRIVACY_BASELINE}</Text>
        <SosBar />
      </View>

      <Text style={styles.sectionTitle}>สถานการณ์ตอนนี้</Text>
      <View style={styles.tileList}>
        {TRIAGE_TILES.map((tile) => (
          <Pressable
            key={tile.route}
            onPress={() => router.push(routeForKey(tile.route))}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
            <View style={styles.tileIconWrap}>
              <Ionicons
                name={iconFor(tile.icon)}
                size={20}
                color={AppTheme.accent}
              />
            </View>
            <View style={styles.tileBody}>
              <Text style={styles.tileLabel}>{tile.label}</Text>
              <Text style={styles.tileHint}>{tile.hint}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={AppTheme.inkFaint}
            />
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>แบบประเมินด่วน</Text>
      <Text style={styles.caption}>ตอบตามสถานการณ์จริง แล้วกดประเมินผล</Text>

      <ChecklistPanel
        items={QUIZ_ITEMS}
        selected={selected}
        onToggle={handleToggle}
        mode="yesNo"
      />
      <EvalActions onEval={handleEvaluate} onReset={handleReset} />

      {score !== null ? (
        <View style={styles.resultWrap}>
          <RiskResultCard score={score} />
          {suggestions.length > 0 ? (
            <View style={styles.suggestWrap}>
              <Text style={styles.suggestTitle}>แนะนำเครื่องมือต่อ</Text>
              <View style={styles.suggestRow}>
                {suggestions.map((k) => (
                  <Pressable
                    key={k}
                    onPress={() => router.push(routeForKey(k))}
                    style={styles.suggestBtn}>
                    <Text style={styles.suggestBtnText}>
                      {PAGE_LABELS[k] ?? k}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {score >= 60 ? (
            <Pressable
              onPress={() => router.push('/help')}
              style={styles.sosBtn}>
              <Ionicons name="warning" size={18} color={AppTheme.white} />
              <Text style={styles.sosBtnText}>
                ไปหน้าขอความช่วยเหลือ / โทร 1441
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <Pressable
        onPress={() => router.push('/guardian')}
        style={styles.footerLink}>
        <Text style={styles.footerLinkText}>
          ผู้พิทักษ์แจ้งเตือน (Guardian) — ทดสอบ Pop-up เตือนสติแชท/สายแปลกหน้า
        </Text>
      </Pressable>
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
  heroCard: {
    backgroundColor: AppTheme.heroBg,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.gold,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    gap: 6,
  },
  yearBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.heroSurface,
    borderWidth: 1,
    borderColor: AppTheme.goldBorder,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  yearBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: AppTheme.goldSoft,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: AppTheme.heroInk,
  },
  subheading: {
    fontSize: 13.5,
    lineHeight: 19,
    color: AppTheme.heroMuted,
  },
  infoCard: {
    backgroundColor: AppTheme.infoBg,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
    gap: 10,
  },
  privacyText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: AppTheme.ink,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: AppTheme.ink,
    marginTop: 6,
  },
  caption: {
    fontSize: 13,
    color: AppTheme.inkSoft,
  },
  tileList: {
    gap: 8,
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppTheme.white,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  tileIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: AppTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBody: {
    flex: 1,
    gap: 2,
  },
  tileLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  tileHint: {
    fontSize: 12,
    color: AppTheme.inkSoft,
  },
  pressed: {
    opacity: 0.78,
  },
  resultWrap: {
    gap: 12,
    marginTop: 4,
  },
  suggestWrap: {
    gap: 8,
  },
  suggestTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  suggestRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestBtn: {
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  suggestBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppTheme.ink,
  },
  sosBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: AppTheme.danger,
    borderRadius: 12,
    paddingVertical: 14,
  },
  sosBtnText: {
    color: AppTheme.white,
    fontSize: 14,
    fontWeight: '700',
  },
  footerLink: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  footerLinkText: {
    color: AppTheme.accent,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
