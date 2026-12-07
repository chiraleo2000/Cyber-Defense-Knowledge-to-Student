import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ChecklistItem } from '@/core/checklists';
import { scoreWeighted } from '@/core/scoring';
import { AppTheme } from '@/core/theme';

import { RiskResultCard } from './risk-gauge';

export type ChecklistMode = 'checkbox' | 'yesNo';

export function ChecklistPanel({
  items,
  selected,
  onToggle,
  mode = 'checkbox',
}: Readonly<{
  items: readonly ChecklistItem[];
  selected: readonly boolean[];
  onToggle: (index: number, nextValue: boolean) => void;
  mode?: ChecklistMode;
}>) {
  return (
    <View style={styles.list}>
      {items.map((item, idx) => {
        const checked = selected[idx] ?? false;
        if (mode === 'yesNo') {
          return (
            <View key={item.question} style={styles.yesNoCard}>
              <Text style={styles.questionText}>{item.question}</Text>
              <View style={styles.yesNoRow}>
                <Pressable
                  onPress={() => onToggle(idx, true)}
                  style={[
                    styles.choiceBtn,
                    checked ? styles.yesActive : styles.choiceInactive,
                  ]}>
                  <Text
                    style={[
                      styles.choiceText,
                      checked && styles.yesActiveText,
                    ]}>
                    ใช่
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onToggle(idx, false)}
                  style={[
                    styles.choiceBtn,
                    !checked ? styles.noActive : styles.choiceInactive,
                  ]}>
                  <Text
                    style={[
                      styles.choiceText,
                      !checked && styles.noActiveText,
                    ]}>
                    ไม่ใช่
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        }

        return (
          <Pressable
            key={item.question}
            onPress={() => onToggle(idx, !checked)}
            style={styles.checkboxRow}>
            <Ionicons
              name={checked ? 'checkbox' : 'square-outline'}
              size={22}
              color={checked ? AppTheme.accent : AppTheme.inkFaint}
            />
            <View style={styles.checkboxTextWrap}>
              <Text style={styles.questionText}>{item.question}</Text>
              {item.hint ? (
                <Text style={styles.hintText}>{item.hint}</Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EvalActions({
  onEval,
  onReset,
}: Readonly<{
  onEval: () => void;
  onReset: () => void;
}>) {
  return (
    <View style={styles.actionRow}>
      <Pressable onPress={onEval} style={styles.primaryBtn}>
        <Text style={styles.primaryBtnText}>ประเมินผล</Text>
      </Pressable>
      <Pressable onPress={onReset} style={styles.outlineBtn}>
        <Text style={styles.outlineBtnText}>ล้างคำตอบ</Text>
      </Pressable>
    </View>
  );
}

export function ChecklistScreenBody({
  title,
  subtitle,
  items,
  mode = 'checkbox',
  leading,
}: Readonly<{
  title: string;
  subtitle: string;
  items: readonly ChecklistItem[];
  mode?: ChecklistMode;
  leading?: ReactNode;
}>) {
  const [selected, setSelected] = useState<boolean[]>(() =>
    items.map(() => false)
  );
  const [score, setScore] = useState<number | null>(null);

  const handleToggle = (idx: number, val: boolean) => {
    setSelected((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleEval = () => {
    const weights = items.map((i) => i.weight);
    setScore(scoreWeighted(weights, selected));
  };

  const handleReset = () => {
    setSelected(items.map(() => false));
    setScore(null);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {leading}
      <ChecklistPanel
        items={items}
        selected={selected}
        onToggle={handleToggle}
        mode={mode}
      />
      <EvalActions onEval={handleEval} onReset={handleReset} />
      {score !== null ? <RiskResultCard score={score} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppTheme.surface2,
  },
  screenContent: {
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
  list: {
    gap: 8,
  },
  yesNoCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
    gap: 10,
  },
  questionText: {
    fontSize: 14,
    lineHeight: 20,
    color: AppTheme.ink,
    flexShrink: 1,
  },
  hintText: {
    fontSize: 12,
    color: AppTheme.inkFaint,
  },
  yesNoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  choiceBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  choiceInactive: {
    backgroundColor: AppTheme.white,
    borderColor: AppTheme.line,
  },
  yesActive: {
    backgroundColor: AppTheme.danger,
    borderColor: AppTheme.danger,
  },
  noActive: {
    backgroundColor: '#EBF4FF',
    borderColor: AppTheme.accent,
  },
  choiceText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  yesActiveText: {
    color: AppTheme.white,
  },
  noActiveText: {
    color: AppTheme.accent,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: AppTheme.surface,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  checkboxTextWrap: {
    flex: 1,
    gap: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: AppTheme.accent,
    paddingVertical: 13,
    borderRadius: 12,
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
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  outlineBtnText: {
    color: AppTheme.ink,
    fontSize: 14,
    fontWeight: '700',
  },
});
