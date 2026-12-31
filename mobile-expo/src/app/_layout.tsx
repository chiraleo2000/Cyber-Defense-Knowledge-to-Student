import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppTheme } from '@/core/theme';

SplashScreen.preventAutoHideAsync().catch(() => { });

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => { });
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: AppTheme.heroBg },
          headerTintColor: AppTheme.heroInk,
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: AppTheme.surface2 },
          headerBackTitle: 'กลับ',
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="sms"
          options={{ title: 'กรองฟิชชิ่ง & ตรวจลิงก์อัตโนมัติ' }}
        />
        <Stack.Screen name="video" options={{ title: 'ตรวจสอบวิดีโอคอล' }} />
        <Stack.Screen name="image" options={{ title: 'ตรวจสอบภาพ/เอกสาร' }} />
        <Stack.Screen name="voice" options={{ title: 'ถอดเสียงสนทนา' }} />
        <Stack.Screen name="romance" options={{ title: 'Romance Scam' }} />
        <Stack.Screen name="invest" options={{ title: 'หลอกลงทุน' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
