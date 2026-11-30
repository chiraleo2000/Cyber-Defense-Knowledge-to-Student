import 'package:check_before_transfer/core/reflection_prompts.dart';
import 'package:check_before_transfer/screens/call_guardian_screen.dart';
import 'package:check_before_transfer/services/android_guardian_service.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

class _FakeGuardianService extends AndroidGuardianService {
  GuardianConfigModel _cfg = GuardianConfigModel.defaults();
  final List<GuardianAlertRecord> _alerts = [];

  @override
  Stream<GuardianAlertRecord> alertStream() => const Stream.empty();

  @override
  Future<GuardianPermissions> getPermissions() async =>
      GuardianPermissions.unsupported();

  @override
  Future<GuardianConfigModel> getConfig() async => _cfg;

  @override
  Future<GuardianConfigModel> updateConfig(GuardianConfigModel config) async {
    _cfg = config;
    return _cfg;
  }

  @override
  Future<List<GuardianAlertRecord>> getRecentAlerts() async =>
      List.unmodifiable(_alerts);

  @override
  Future<void> clearRecentAlerts() async => _alerts.clear();

  @override
  Future<GuardianAlertRecord> simulateTrigger({
    required String channelType,
    required String appPackage,
    required String text,
    bool showNativeOverlay = true,
    bool showNativeNotification = true,
  }) async {
    final res = channelType == 'call'
        ? evaluateIncomingCallPrompt(isKnownContact: false)
        : evaluateSocialPausePrompt(
            sourceLabel: 'จำลอง ${kMonitoredSocialApps[appPackage] ?? 'แชท'}',
            text: text,
            isKnownContact: false,
            strangerNudgeEnabled: true,
          );
    final record = GuardianAlertRecord(
      timestampMs: 1,
      channel: channelType,
      sourceLabel: 'จำลอง LINE',
      score: res.score,
      tier: res.tierLabel,
      headline: res.headline,
      matchedWords: res.matchedWords,
      questions: res.questions,
      actionTip: res.actionTip,
    );
    _alerts.insert(0, record);
    return record;
  }
}

void main() {
  testWidgets('guardian screen renders controls, app chips, and simulation popup',
      (tester) async {
    final fakeService = _FakeGuardianService();

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: CallGuardianScreen(service: fakeService)),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.textContaining('เกราะแจ้งเตือนก่อนโดนหลอก'), findsOneWidget);

    final mainScrollable = find.byType(Scrollable).first;

    await tester.scrollUntilVisible(
      find.text('LINE'),
      250,
      scrollable: mainScrollable,
    );
    expect(find.text('LINE'), findsOneWidget);
    expect(find.text('WhatsApp'), findsOneWidget);

    final simBtn = find.byKey(ValueKey('sim_${kDemoGuardianScenarios.first.id}'));
    await tester.scrollUntilVisible(
      simBtn,
      200,
      scrollable: mainScrollable,
    );
    await tester.ensureVisible(simBtn);
    await tester.pumpAndSettle();
    await tester.tap(simBtn);
    await tester.pumpAndSettle();

    // Reflective pop-up dialog should appear with pause prompt & 1441 button.
    expect(
      find.text('หยุด 10 วินาที! ตั้งคำถามกับตัวเองก่อนทำต่อ'),
      findsOneWidget,
    );
    expect(find.text('โทร 1441'), findsOneWidget);

    // Checking one reflection checkbox shows the warning banner inside the dialog.
    final firstCheckbox = find.byType(CheckboxListTile).first;
    await tester.tap(firstCheckbox);
    await tester.pumpAndSettle();
    expect(find.textContaining('เข้าข่ายสัญญาณหลอกลวง'), findsOneWidget);
  });
}
