import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../core/reflection_prompts.dart';

class GuardianPermissions {
  const GuardianPermissions({
    required this.isAndroid,
    required this.sdkInt,
    required this.notificationAccess,
    required this.overlayPermission,
    required this.postNotifications,
    required this.phoneState,
    required this.contacts,
    required this.callScreeningRole,
  });

  factory GuardianPermissions.unsupported() => const GuardianPermissions(
        isAndroid: false,
        sdkInt: 0,
        notificationAccess: false,
        overlayPermission: false,
        postNotifications: false,
        phoneState: false,
        contacts: false,
        callScreeningRole: false,
      );

  factory GuardianPermissions.fromMap(Map<Object?, Object?> map) {
    return GuardianPermissions(
      isAndroid: map['isAndroid'] == true,
      sdkInt: (map['sdkInt'] as num?)?.toInt() ?? 0,
      notificationAccess: map['notificationAccess'] == true,
      overlayPermission: map['overlayPermission'] == true,
      postNotifications: map['postNotifications'] == true,
      phoneState: map['phoneState'] == true,
      contacts: map['contacts'] == true,
      callScreeningRole: map['callScreeningRole'] == true,
    );
  }

  final bool isAndroid;
  final int sdkInt;
  final bool notificationAccess;
  final bool overlayPermission;
  final bool postNotifications;
  final bool phoneState;
  final bool contacts;
  final bool callScreeningRole;

  bool get callGuardReady => callScreeningRole || phoneState;
  bool get hasMinimumSetup => postNotifications && (notificationAccess || callGuardReady);
}

class GuardianConfigModel {
  const GuardianConfigModel({
    required this.enabled,
    required this.socialGuardEnabled,
    required this.callGuardEnabled,
    required this.overlayPopupEnabled,
    required this.strangerNudgeEnabled,
    required this.watchedPackages,
  });

  factory GuardianConfigModel.defaults() => GuardianConfigModel(
        enabled: false,
        socialGuardEnabled: true,
        callGuardEnabled: true,
        overlayPopupEnabled: true,
        strangerNudgeEnabled: false,
        watchedPackages: kMonitoredSocialApps.keys.toList(),
      );

  factory GuardianConfigModel.fromMap(Map<Object?, Object?> map) {
    final rawPkgs = map['watchedPackages'];
    final pkgs = rawPkgs is List
        ? rawPkgs.whereType<String>().toList()
        : kMonitoredSocialApps.keys.toList();
    return GuardianConfigModel(
      enabled: map['enabled'] == true,
      socialGuardEnabled: map['socialGuardEnabled'] != false,
      callGuardEnabled: map['callGuardEnabled'] != false,
      overlayPopupEnabled: map['overlayPopupEnabled'] != false,
      strangerNudgeEnabled: map['strangerNudgeEnabled'] != false,
      watchedPackages: pkgs,
    );
  }

  final bool enabled;
  final bool socialGuardEnabled;
  final bool callGuardEnabled;
  final bool overlayPopupEnabled;
  final bool strangerNudgeEnabled;
  final List<String> watchedPackages;

  GuardianConfigModel copyWith({
    bool? enabled,
    bool? socialGuardEnabled,
    bool? callGuardEnabled,
    bool? overlayPopupEnabled,
    bool? strangerNudgeEnabled,
    List<String>? watchedPackages,
  }) {
    return GuardianConfigModel(
      enabled: enabled ?? this.enabled,
      socialGuardEnabled: socialGuardEnabled ?? this.socialGuardEnabled,
      callGuardEnabled: callGuardEnabled ?? this.callGuardEnabled,
      overlayPopupEnabled: overlayPopupEnabled ?? this.overlayPopupEnabled,
      strangerNudgeEnabled: strangerNudgeEnabled ?? this.strangerNudgeEnabled,
      watchedPackages: watchedPackages ?? this.watchedPackages,
    );
  }

  Map<String, dynamic> toMap() => {
        'enabled': enabled,
        'socialGuardEnabled': socialGuardEnabled,
        'callGuardEnabled': callGuardEnabled,
        'overlayPopupEnabled': overlayPopupEnabled,
        'strangerNudgeEnabled': strangerNudgeEnabled,
        'watchedPackages': watchedPackages,
      };
}

class GuardianAlertRecord {
  const GuardianAlertRecord({
    required this.timestampMs,
    required this.channel,
    required this.sourceLabel,
    required this.score,
    required this.tier,
    required this.headline,
    required this.matchedWords,
    required this.questions,
    required this.actionTip,
  });

  factory GuardianAlertRecord.fromMap(Map<Object?, Object?> map) {
    return GuardianAlertRecord(
      timestampMs: (map['timestampMs'] as num?)?.toInt() ??
          DateTime.now().millisecondsSinceEpoch,
      channel: (map['channel'] as String?) ?? 'social',
      sourceLabel: (map['sourceLabel'] as String?) ?? 'ไม่ระบุแหล่งที่มา',
      score: (map['score'] as num?)?.toInt() ?? 0,
      tier: (map['tier'] as String?) ?? 'เฝ้าระวัง',
      headline: (map['headline'] as String?) ?? '',
      matchedWords: (map['matchedWords'] as List?)
              ?.whereType<String>()
              .toList() ??
          const [],
      questions: (map['questions'] as List?)
              ?.whereType<String>()
              .toList() ??
          const [],
      actionTip: (map['actionTip'] as String?) ?? '',
    );
  }

  final int timestampMs;
  final String channel;
  final String sourceLabel;
  final int score;
  final String tier;
  final String headline;
  final List<String> matchedWords;
  final List<String> questions;
  final String actionTip;
}

class AndroidGuardianService {
  static const _channel =
      MethodChannel('com.cyberdefense.check_before_transfer/guardian');
  static const _eventChannel =
      EventChannel('com.cyberdefense.check_before_transfer/guardian_events');

  static const _prefEnabled = 'guardian_fallback_enabled';
  static const _prefSocial = 'guardian_fallback_social';
  static const _prefCall = 'guardian_fallback_call';
  static const _prefOverlay = 'guardian_fallback_overlay';
  static const _prefStranger = 'guardian_fallback_stranger';
  static const _prefPackages = 'guardian_fallback_packages';

  final List<GuardianAlertRecord> _localAlerts = [];

  bool get _isAndroidRuntime =>
      !kIsWeb && defaultTargetPlatform == TargetPlatform.android;

  Stream<GuardianAlertRecord> alertStream() {
    if (!_isAndroidRuntime) return const Stream.empty();
    return _eventChannel.receiveBroadcastStream().map((event) {
      if (event is Map) {
        return GuardianAlertRecord.fromMap(event);
      }
      return GuardianAlertRecord.fromMap(const {});
    }).handleError((_) {});
  }

  Future<GuardianPermissions> getPermissions() async {
    if (!_isAndroidRuntime) return GuardianPermissions.unsupported();
    try {
      final res = await _channel.invokeMapMethod<Object?, Object?>(
        'getPermissionStatus',
      );
      if (res == null) return GuardianPermissions.unsupported();
      return GuardianPermissions.fromMap(res);
    } on MissingPluginException {
      return GuardianPermissions.unsupported();
    } on PlatformException {
      return GuardianPermissions.unsupported();
    }
  }

  Future<GuardianConfigModel> getConfig() async {
    if (_isAndroidRuntime) {
      try {
        final res = await _channel.invokeMapMethod<Object?, Object?>('getConfig');
        if (res != null) return GuardianConfigModel.fromMap(res);
      } on MissingPluginException {
        // Fallback to SharedPreferences below.
      } on PlatformException {
        // Fallback to SharedPreferences below.
      }
    }
    final prefs = await SharedPreferences.getInstance();
    return GuardianConfigModel(
      enabled: prefs.getBool(_prefEnabled) ?? false,
      socialGuardEnabled: prefs.getBool(_prefSocial) ?? true,
      callGuardEnabled: prefs.getBool(_prefCall) ?? true,
      overlayPopupEnabled: prefs.getBool(_prefOverlay) ?? true,
      strangerNudgeEnabled: prefs.getBool(_prefStranger) ?? false,
      watchedPackages:
          prefs.getStringList(_prefPackages) ?? kMonitoredSocialApps.keys.toList(),
    );
  }

  Future<GuardianConfigModel> updateConfig(GuardianConfigModel config) async {
    if (_isAndroidRuntime) {
      try {
        final res = await _channel.invokeMapMethod<Object?, Object?>(
          'updateConfig',
          config.toMap(),
        );
        if (res != null) return GuardianConfigModel.fromMap(res);
      } on MissingPluginException {
        // Fallback to SharedPreferences below.
      } on PlatformException {
        // Fallback to SharedPreferences below.
      }
    }
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_prefEnabled, config.enabled);
    await prefs.setBool(_prefSocial, config.socialGuardEnabled);
    await prefs.setBool(_prefCall, config.callGuardEnabled);
    await prefs.setBool(_prefOverlay, config.overlayPopupEnabled);
    await prefs.setBool(_prefStranger, config.strangerNudgeEnabled);
    await prefs.setStringList(_prefPackages, config.watchedPackages);
    return config;
  }

  Future<void> openNotificationAccessSettings() async {
    if (!_isAndroidRuntime) return;
    try {
      await _channel.invokeMethod('openNotificationAccessSettings');
    } on MissingPluginException {
      // Ignore in non-plugin environments.
    }
  }

  Future<void> openOverlaySettings() async {
    if (!_isAndroidRuntime) return;
    try {
      await _channel.invokeMethod('openOverlaySettings');
    } on MissingPluginException {
      // Ignore in non-plugin environments.
    }
  }

  Future<GuardianPermissions> requestRuntimePermissions({
    bool includeContacts = false,
  }) async {
    if (!_isAndroidRuntime) return GuardianPermissions.unsupported();
    try {
      final res = await _channel.invokeMapMethod<Object?, Object?>(
        'requestRuntimePermissions',
        {'includeContacts': includeContacts},
      );
      if (res != null) return GuardianPermissions.fromMap(res);
    } on MissingPluginException {
      // Ignore.
    } on PlatformException {
      // Ignore.
    }
    return getPermissions();
  }

  Future<bool> requestCallScreeningRole() async {
    if (!_isAndroidRuntime) return false;
    try {
      final ok = await _channel.invokeMethod<bool>('requestCallScreeningRole');
      return ok == true;
    } on MissingPluginException {
      return false;
    } on PlatformException {
      return false;
    }
  }

  Future<GuardianAlertRecord> simulateTrigger({
    required String channelType,
    required String appPackage,
    required String text,
    bool showNativeOverlay = true,
    bool showNativeNotification = true,
  }) async {
    if (_isAndroidRuntime) {
      try {
        final res = await _channel.invokeMapMethod<Object?, Object?>(
          'simulateTrigger',
          {
            'type': channelType,
            'appPackage': appPackage,
            'text': text,
            'showOverlay': showNativeOverlay,
            'showNotification': showNativeNotification,
          },
        );
        if (res != null) return GuardianAlertRecord.fromMap(res);
      } on MissingPluginException {
        // Fallback below.
      } on PlatformException {
        // Fallback below.
      }
    }

    final sourceLabel = channelType == 'call'
        ? 'จำลองสายใน Blacklist ตำรวจ'
        : 'จำลอง ${kMonitoredSocialApps[appPackage] ?? 'แชทโซเชียล'}';
    final result = channelType == 'call'
        ? evaluateIncomingCallPrompt(
            phoneNumber: text.trim().isEmpty ? '+6970981234' : text.trim(),
            isKnownContact: false,
          )
        : evaluateSocialPausePrompt(
            sourceLabel: sourceLabel,
            text: text,
            isKnownContact: false,
            strangerNudgeEnabled: false,
          );

    final record = GuardianAlertRecord(
      timestampMs: DateTime.now().millisecondsSinceEpoch,
      channel: channelType,
      sourceLabel: sourceLabel,
      score: result.score,
      tier: result.tierLabel,
      headline: result.headline.isEmpty
          ? '$sourceLabel — เตือนสติก่อนทำต่อ'
          : result.headline,
      matchedWords: result.matchedWords,
      questions: result.questions,
      actionTip: result.actionTip,
    );
    _localAlerts.insert(0, record);
    if (_localAlerts.length > 20) _localAlerts.removeLast();
    return record;
  }

  Future<List<GuardianAlertRecord>> getRecentAlerts() async {
    if (_isAndroidRuntime) {
      try {
        final list = await _channel.invokeListMethod<Object?>('getRecentAlerts');
        if (list != null) {
          return list
              .whereType<Map<Object?, Object?>>()
              .map(GuardianAlertRecord.fromMap)
              .toList();
        }
      } on MissingPluginException {
        // Fallback below.
      } on PlatformException {
        // Fallback below.
      }
    }
    return List.unmodifiable(_localAlerts);
  }

  Future<void> clearRecentAlerts() async {
    _localAlerts.clear();
    if (!_isAndroidRuntime) return;
    try {
      await _channel.invokeMethod('clearRecentAlerts');
    } on MissingPluginException {
      // Ignore.
    }
  }
}
