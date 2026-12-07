import { StyleSheet, Text, View } from 'react-native';

import { adviceFor, tierFor, TierInfo } from '@/core/scoring';
import { AppTheme } from '@/core/theme';

export function TierPill({ info }: Readonly<{ info: TierInfo }>) {
  return (
    <View style={[styles.pill, { borderColor: info.color }]}>
      <View style={[styles.dot, { backgroundColor: info.color }]} />
      <Text style={[styles.pillText, { color: info.color }]}>{info.label}</Text>
    </View>
  );
}

export function RiskResultCard({
  score,
  title,
}: Readonly<{
  score: number;
  title?: string;
}>) {
  const info = tierFor(score);
  const advice = adviceFor(score);
  const pct = Math.max(0, Math.min(100, score));

  return (
    <View style={styles.card}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      <View style={styles.headerRow}>
        <View style={styles.scoreBox}>
          <Text style={[styles.scoreNumber, { color: info.color }]}>
            {score}
          </Text>
          <Text style={styles.scoreMax}>/100</Text>
        </View>
        <View style={styles.pillWrap}>
          <TierPill info={info} />
        </View>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${pct}%`, backgroundColor: info.color },
          ]}
        />
      </View>

      <View style={styles.adviceList}>
        {advice.map((line) => (
          <Text key={line} style={styles.adviceLine}>
            • {line}
          </Text>
        ))}
      </View>

      {score >= 60 ? (
        <Text style={styles.dangerNote}>
          อย่าโอนเงิน / อย่าให้ OTP / อย่าส่งเงินสด — โทร 1441 ได้ทันทีจากหน้าขอความช่วยเหลือ
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  scoreNumber: {
    fontSize: 32,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  scoreMax: {
    fontSize: 14,
    color: AppTheme.inkFaint,
    fontWeight: '600',
  },
  pillWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    backgroundColor: AppTheme.white,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  track: {
    height: 10,
    backgroundColor: AppTheme.surface2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  adviceList: {
    gap: 5,
  },
  adviceLine: {
    fontSize: 13.5,
    lineHeight: 20,
    color: AppTheme.ink,
  },
  dangerNote: {
    fontSize: 12.5,
    lineHeight: 18,
    color: AppTheme.danger,
    fontWeight: '700',
  },
});
