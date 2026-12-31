import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ColorValue, Pressable, StyleSheet, View } from 'react-native';

import { DisclaimerBanner } from '@/components/disclaimer-banner';
import { AppTheme } from '@/core/theme';

type TabIconProps = Readonly<{
  color: ColorValue;
  size: number;
}>;

function HeaderQuickActions() {
  const router = useRouter();
  return (
    <View style={styles.actionsRow}>
      <Pressable
        onPress={() => router.push('/sms')}
        accessibilityLabel="AI ตรวจ SMS มิจฉาชีพ"
        style={styles.iconBtn}>
        <Ionicons
          name="chatbox-ellipses-outline"
          size={21}
          color={AppTheme.heroInk}
        />
      </Pressable>
      <Pressable
        onPress={() => router.push('/video')}
        accessibilityLabel="ตรวจสอบวิดีโอคอล"
        style={styles.iconBtn}>
        <Ionicons name="videocam-outline" size={22} color={AppTheme.heroInk} />
      </Pressable>
      <Pressable
        onPress={() => router.push('/voice')}
        accessibilityLabel="ถอดเสียงสนทนา"
        style={styles.iconBtn}>
        <Ionicons name="mic-outline" size={21} color={AppTheme.heroInk} />
      </Pressable>
    </View>
  );
}

function renderHeaderRight() {
  return <HeaderQuickActions />;
}

function TabScreenLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <View style={styles.screenWrap}>
      <DisclaimerBanner />
      <View style={styles.screenBody}>{children}</View>
    </View>
  );
}

function renderHomeTabIcon({ color, size }: TabIconProps) {
  return <Ionicons name="home-outline" size={size} color={color as string} />;
}

function renderScanTabIcon({ color, size }: TabIconProps) {
  return <Ionicons name="search-outline" size={size} color={color as string} />;
}

function renderGuardianTabIcon({ color, size }: TabIconProps) {
  return <Ionicons name="shield-outline" size={size} color={color as string} />;
}

function renderSosTabIcon({ color, size }: TabIconProps) {
  return <Ionicons name="warning-outline" size={size} color={color as string} />;
}

function renderAiTabIcon({ color, size }: TabIconProps) {
  return <Ionicons name="sparkles-outline" size={size} color={color as string} />;
}

export default function TabsLayout() {
  return (
    <View style={styles.root}>
      <Tabs
        screenLayout={TabScreenLayout}
        screenOptions={{
          headerStyle: {
            backgroundColor: AppTheme.heroBg,
            borderBottomWidth: 2,
            borderBottomColor: AppTheme.gold,
          },
          headerTintColor: AppTheme.heroInk,
          headerTitleStyle: { fontWeight: '800', fontSize: 18 },
          headerTitle: 'เช็คก่อนโอน',
          headerRight: renderHeaderRight,
          tabBarActiveTintColor: AppTheme.accent,
          tabBarInactiveTintColor: AppTheme.inkFaint,
          tabBarStyle: {
            backgroundColor: AppTheme.surface,
            borderTopColor: AppTheme.line,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'หน้าแรก',
            tabBarIcon: renderHomeTabIcon,
          }}
        />
        <Tabs.Screen
          name="scan"
          options={{
            title: 'สแกน',
            tabBarIcon: renderScanTabIcon,
          }}
        />
        <Tabs.Screen
          name="guardian"
          options={{
            title: 'ผู้พิทักษ์',
            tabBarIcon: renderGuardianTabIcon,
          }}
        />
        <Tabs.Screen
          name="help"
          options={{
            title: 'SOS',
            tabBarIcon: renderSosTabIcon,
          }}
        />
        <Tabs.Screen
          name="agent"
          options={{
            title: 'AI',
            tabBarIcon: renderAiTabIcon,
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppTheme.surface2,
  },
  screenWrap: {
    flex: 1,
    backgroundColor: AppTheme.surface2,
  },
  screenBody: {
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
    gap: 2,
  },
  iconBtn: {
    padding: 8,
  },
});
