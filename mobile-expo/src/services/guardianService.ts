import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import {
  evaluateIncomingCallPrompt,
  evaluateSocialPausePrompt,
  MONITORED_SOCIAL_APPS,
} from '../core/reflectionPrompts';

const PREFS_KEY = 'cko-guardian-config-v1';

export interface GuardianConfig {
  enabled: boolean;
  socialGuardEnabled: boolean;
  callGuardEnabled: boolean;
  overlayPopupEnabled: boolean;
  strangerNudgeEnabled: boolean;
  watchedPackages: string[];
}

export interface GuardianAlertRecord {
  timestampMs: number;
  channel: 'social' | 'call';
  sourceLabel: string;
  score: number;
  tier: string;
  headline: string;
  matchedWords: string[];
  questions: readonly string[];
  actionTip: string;
}

export interface PlatformGuardCapabilities {
  platform: 'ios' | 'android' | 'web';
  isExpoGo: boolean;
  supportsInteractiveModal: boolean;
  supportsBackgroundNativeGuard: boolean;
  statusBanner: string;
}

export function defaultGuardianConfig(): GuardianConfig {
  return {
    enabled: false,
    socialGuardEnabled: true,
    callGuardEnabled: true,
    overlayPopupEnabled: true,
    strangerNudgeEnabled: false,
    watchedPackages: Object.keys(MONITORED_SOCIAL_APPS),
  };
}

function detectPlatform(): 'ios' | 'android' | 'web' {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'android') return 'android';
  return 'web';
}

export function getPlatformCapabilities(): PlatformGuardCapabilities {
  const isExpoGo =
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  const platform = detectPlatform();

  if (platform === 'ios') {
    return {
      platform,
      isExpoGo,
      supportsInteractiveModal: true,
      supportsBackgroundNativeGuard: false,
      statusBanner:
        'บน iOS / Expo Go: ระบบจำลอง Pop-up ตั้งคำถาม 3 ข้อและสแกนข้อความทำงานครบถ้วน 100% บนเครื่อง ' +
        '(หมายเหตุ: iOS ไม่อนุญาตให้แอปอ่านแจ้งเตือนแชทหรือเด้งทับหน้าจอแอปอื่นในพื้นหลัง)',
    };
  }

  if (platform === 'android') {
    return {
      platform,
      isExpoGo,
      supportsInteractiveModal: true,
      supportsBackgroundNativeGuard: !isExpoGo,
      statusBanner: isExpoGo
        ? 'กำลังรันผ่าน Expo Go (Android): ทดสอบ Pop-up กระตุ้นสติและการตั้งค่าได้ครบถ้วน — ' +
          'หากต้องการสิทธิ์ระบบพื้นหลัง (Overlay / Call Screening) ให้คอมไพล์ด้วย EAS Build (--profile preview)'
        : 'Android Development / Beta Build: รองรับสิทธิ์ระบบจาก withAndroidGuard Config Plugin และ Pop-up กระตุ้นสติในแอป',
    };
  }

  return {
    platform,
    isExpoGo,
    supportsInteractiveModal: true,
    supportsBackgroundNativeGuard: false,
    statusBanner:
      'กำลังรันบน Web — โหมดจำลอง Pop-up กระตุ้นสติทำงานครบถ้วนบนเบราว์เซอร์',
  };
}

class GuardianService {
  private localAlerts: GuardianAlertRecord[] = [];

  async getConfig(): Promise<GuardianConfig> {
    try {
      const raw = await AsyncStorage.getItem(PREFS_KEY);
      if (!raw) return defaultGuardianConfig();
      const parsed = JSON.parse(raw) as Partial<GuardianConfig>;
      const defaults = defaultGuardianConfig();
      return {
        enabled: parsed.enabled ?? defaults.enabled,
        socialGuardEnabled:
          parsed.socialGuardEnabled ?? defaults.socialGuardEnabled,
        callGuardEnabled: parsed.callGuardEnabled ?? defaults.callGuardEnabled,
        overlayPopupEnabled:
          parsed.overlayPopupEnabled ?? defaults.overlayPopupEnabled,
        strangerNudgeEnabled:
          parsed.strangerNudgeEnabled ?? defaults.strangerNudgeEnabled,
        watchedPackages: Array.isArray(parsed.watchedPackages)
          ? parsed.watchedPackages.filter((p): p is string => typeof p === 'string')
          : defaults.watchedPackages,
      };
    } catch {
      return defaultGuardianConfig();
    }
  }

  async updateConfig(next: GuardianConfig): Promise<GuardianConfig> {
    try {
      await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // Keep in-memory state if storage fails
    }
    return next;
  }

  simulateTrigger(params: {
    channelType: 'social' | 'call';
    appPackage: string;
    text: string;
    strangerNudgeEnabled?: boolean;
  }): GuardianAlertRecord {
    const sourceLabel =
      params.channelType === 'call'
        ? 'จำลองสายใน Blacklist ตำรวจ'
        : `จำลอง ${MONITORED_SOCIAL_APPS[params.appPackage] ?? 'แชทโซเชียล'}`;

    const result =
      params.channelType === 'call'
        ? evaluateIncomingCallPrompt({
            phoneNumber: params.text.trim() || '+6970981234',
            isKnownContact: false,
          })
        : evaluateSocialPausePrompt({
            sourceLabel,
            text: params.text,
            isKnownContact: false,
            strangerNudgeEnabled: params.strangerNudgeEnabled ?? false,
          });

    const record: GuardianAlertRecord = {
      timestampMs: Date.now(),
      channel: params.channelType,
      sourceLabel,
      score: result.score,
      tier: result.tierLabel,
      headline:
        result.headline || `${sourceLabel} — เตือนสติก่อนทำต่อ`,
      matchedWords: result.matchedWords,
      questions: result.questions,
      actionTip: result.actionTip,
    };

    this.localAlerts = [record, ...this.localAlerts].slice(0, 20);
    return record;
  }

  getRecentAlerts(): readonly GuardianAlertRecord[] {
    return this.localAlerts;
  }

  clearRecentAlerts(): void {
    this.localAlerts = [];
  }
}

export const guardianService = new GuardianService();
