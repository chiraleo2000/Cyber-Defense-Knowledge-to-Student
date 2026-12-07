import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { HOTLINES } from '@/core/hotlines';
import { AppTheme } from '@/core/theme';

export function openTel(uri: string) {
  Linking.openURL(uri).catch(() => {});
}

export function SosBar() {
  return (
    <View style={styles.chipWrap}>
      {HOTLINES.map((h) => (
        <Pressable
          key={h.number}
          onPress={() => openTel(h.telUri)}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
          <Ionicons name="call" size={15} color={AppTheme.danger} />
          <Text style={styles.chipText}>{h.number}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function HotlineGrid() {
  return (
    <View style={styles.grid}>
      {HOTLINES.map((h) => (
        <Pressable
          key={h.number}
          onPress={() => openTel(h.telUri)}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <Text style={styles.numberText}>{h.number}</Text>
          <Text style={styles.nameText}>{h.name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  grid: {
    gap: 10,
  },
  card: {
    width: '100%',
    backgroundColor: AppTheme.white,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 18,
    alignItems: 'center',
    gap: 4,
  },
  numberText: {
    fontSize: 28,
    fontWeight: '800',
    color: AppTheme.danger,
    fontVariant: ['tabular-nums'],
  },
  nameText: {
    fontSize: 13,
    color: AppTheme.inkSoft,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
