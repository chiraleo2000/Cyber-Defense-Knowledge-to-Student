import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { DISCLAIMER_TEXT } from '@/core/hotlines';
import { AppTheme } from '@/core/theme';

export function DisclaimerBanner() {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel="คำเตือนความปลอดภัยและสายด่วน 1441">
        <Text
          style={styles.text}
          numberOfLines={expanded ? undefined : 2}>
          {DISCLAIMER_TEXT}
        </Text>
      </Pressable>
      <View style={styles.footerRow}>
        <Pressable onPress={() => setExpanded((v) => !v)}>
          <Text style={styles.toggleText}>
            {expanded ? 'ย่อข้อความ ▲' : 'อ่านทั้งหมด ▼'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => Linking.openURL('tel:1441')}
          style={styles.callChip}>
          <Text style={styles.callChipText}>โทรด่วน 1441</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: AppTheme.ribbonBg,
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.ribbonLine,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 4,
  },
  text: {
    fontSize: 12,
    lineHeight: 18,
    color: AppTheme.danger,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 11,
    color: AppTheme.inkSoft,
    fontWeight: '600',
  },
  callChip: {
    backgroundColor: AppTheme.danger,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  callChipText: {
    color: AppTheme.white,
    fontSize: 11,
    fontWeight: '700',
  },
});
