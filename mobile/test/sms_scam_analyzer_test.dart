import 'package:check_before_transfer/core/sms_scam_analyzer.dart';
import 'package:check_before_transfer/screens/sms_ai_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  group('SMS AI scam analyzer', () {
    test('flags utility/M-Flow shortened-link SMS as danger', () {
      final res = analyzeSmsMessage(
        sender: '0981234567',
        body:
            'แจ้งเตือนค้างชำระค่าไฟและค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วน https://bit.ly/pay-elec-th',
      );
      expect(res.level, SmsRiskLevel.danger);
      expect(res.score, greaterThanOrEqualTo(60));
      expect(res.extractedLinks, contains('https://bit.ly/pay-elec-th'));
      expect(res.redFlags, isNotEmpty);
      expect(res.reflectionQuestions.length, 3);
    });

    test('flags .apk IP-address download link as high danger', () {
      final res = analyzeSmsMessage(
        sender: '+66899990000',
        body:
            'บัญชีถูกระงับชั่วคราว กรุณาดาวน์โหลดแอป http://198.51.100.24/bank-verify.apk',
      );
      expect(res.level, SmsRiskLevel.danger);
      expect(res.score, greaterThanOrEqualTo(80));
      expect(
        res.extractedLinks,
        contains('http://198.51.100.24/bank-verify.apk'),
      );
    });

    test('keeps normal personal SMS without links safe', () {
      final res = analyzeSmsMessage(
        sender: '0812345678',
        body: 'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
      );
      expect(res.level, SmsRiskLevel.safe);
      expect(res.score, lessThan(30));
      expect(res.extractedLinks, isEmpty);
    });
  });

  testWidgets('SmsAiScreen analyzes sample SMS and runs offline AI explanation',
      (tester) async {
    SharedPreferences.setMockInitialValues({});

    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: SmsAiScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('AI ตรวจ SMS มิจฉาชีพ'), findsOneWidget);

    // Tap first sample chip (M-Flow + bit.ly)
    await tester.tap(find.text(kSmsSamples.first.label));
    await tester.pumpAndSettle();

    final mainScrollable = find.byType(Scrollable).first;
    final dangerBadge = find.textContaining('อันตราย / เสี่ยงสูง');
    await tester.scrollUntilVisible(dangerBadge, 200, scrollable: mainScrollable);
    expect(dangerBadge, findsOneWidget);
    expect(find.text('https://bit.ly/pay-elec-th'), findsOneWidget);

    // Tap AI deep analysis button
    final aiBtn = find.byKey(const ValueKey('sms_ai_explain_btn'));
    await tester.scrollUntilVisible(aiBtn, 200, scrollable: mainScrollable);
    await tester.ensureVisible(aiBtn);
    await tester.pumpAndSettle();
    await tester.tap(aiBtn);
    await tester.pumpAndSettle();

    final aiHeader = find.text('คำอธิบายจากผู้ช่วย AI:');
    await tester.scrollUntilVisible(aiHeader, 200, scrollable: mainScrollable);
    expect(aiHeader, findsOneWidget);
    expect(find.textContaining('Smishing'), findsWidgets);
  });
}
