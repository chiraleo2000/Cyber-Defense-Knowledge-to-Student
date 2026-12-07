import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DisclaimerBanner } from '@/components/disclaimer-banner';
import { AppTheme } from '@/core/theme';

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
          color={AppTheme.ink}
        />
      </Pressable>
      <Pressable
        onPress={() => router.push('/video')}
        accessibilityLabel="ตรวจสอบวิดีโอคอล"
        style={styles.iconBtn}>
        <Ionicons name="videocam-outline" size={22} color={AppTheme.ink} />
      </Pressable>
      <Pressable
        onPress={() => router.push('/voice')}
        accessibilityLabel="ถอดเสียงสนทนา"
        style={styles.iconBtn}>
        <Ionicons name="mic-outline" size={21} color={AppTheme.ink} />
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <View style={styles.root}>
      <Tabs
        screenLayout={({ children }) => (
          <View style={styles.screenWrap}>
            <DisclaimerBanner />
            <View style={styles.screenBody}>{children}</View>
          </View>
        )}
        screenOptions={{
          headerStyle: { backgroundColor: AppTheme.surface },
          headerTintColor: AppTheme.ink,
          headerTitleStyle: { fontWeight: '800', fontSize: 18 },
          headerTitle: 'เช็คก่อนโอน',
          headerRight: () => <HeaderQuickActions />,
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
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="scan"
          options={{
            title: 'สแกน',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="guardian"
          options={{
            title: 'ผู้พิทักษ์',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="shield-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="help"
          options={{
            title: 'SOS',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="warning-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="agent"
          options={{
            title: 'AI',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="sparkles-outline" size={size} color={color as string} />
            ),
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
