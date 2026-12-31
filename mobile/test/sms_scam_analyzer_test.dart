import 'package:check_before_transfer/core/sms_scam_analyzer.dart';
import 'package:check_before_transfer/screens/sms_ai_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  group('Low-false-positive SMS & Email Analyzer (Police Blacklist + Links + .zip)', () {
    test('flags +697 NBTC VoIP prefix + shortener + M-Flow smishing', () {
      final res = analyzeSmsMessage(
        sender: '+6970981234',
        body:
            'แจ้งเตือนค้างชำระค่าไฟ กฟน. และค่าทางด่วน M-Flow กรุณาคลิกลิงก์ยืนยันตัวตนด่วน https://bit.ly/pay-elec-th',
      );
      expect(res.isPoliceBlacklisted, isTrue);
      expect(res.senderType, SenderType.nbtcVoipScamPrefix);
      expect(res.phoneScore, 35);
      expect(res.linkScore, greaterThanOrEqualTo(35));
      expect(res.wordScore, greaterThanOrEqualTo(20));
      expect(res.level, SmsRiskLevel.danger);
      expect(res.score, greaterThanOrEqualTo(80));
      expect(res.extractedLinks, contains('https://bit.ly/pay-elec-th'));
    });

    test('flags confirmed Police Blacklist sender even without suspicious link', () {
      final res = analyzeSmsMessage(
        sender: '+66998887766',
        policeBlacklist: const ['099-888-7766'],
        body: 'สวัสดีครับ รบกวนติดต่อกลับด้วยนะครับ',
      );
      expect(res.isPoliceBlacklisted, isTrue);
      expect(res.senderType, SenderType.policeBlacklisted);
      expect(res.level, SmsRiskLevel.danger);
      expect(res.score, greaterThanOrEqualTo(60));
    });

    test('flags phishing email with .pdf.zip double extension and password lure', () {
      final res = analyzeSmsMessage(
        sender: 'billing@kbank-notice-th.xyz',
        channel: 'email',
        attachments: const ['ใบแจ้งหนี้_2569.pdf.zip'],
        body:
            'แจ้งเตือนยอดค้างชำระด่วน กรุณาแตกไฟล์เอกสารที่แนบมา รหัสเปิดไฟล์: 2569 และยืนยันตัวตนภายในวันนี้',
      );
      expect(res.channel, 'email');
      expect(res.senderType, SenderType.emailSuspicious);
      expect(res.hasDangerousAttachment, isTrue);
      expect(res.attachmentAnalyses.first.hasDoubleExtension, isTrue);
      expect(res.level, SmsRiskLevel.danger);
      expect(res.score, greaterThanOrEqualTo(80));
    });

    test('flags brand-lookalike domain + .apk malware payload + Fake Base Station', () {
      final res = analyzeSmsMessage(
        sender: 'KBANK-ALERT',
        body:
            'บัญชีถูกล็อกชั่วคราว กรุณาดาวน์โหลดแอปยืนยันตัวตนที่ http://kbank-verify-th.xyz/app-security.apk',
      );
      expect(res.senderType, SenderType.alphanumericBrand);
      expect(res.phoneScore, 20);
      expect(res.linkScore, 45);
      expect(res.level, SmsRiskLevel.danger);
      expect(res.linkFlags.any((f) => f.contains('.apk')), isTrue);
      expect(res.linkFlags.any((f) => f.contains('ไม่ใช่เว็บไซต์ทางการ')), isTrue);
    });

    test('flags Punycode xn-- and @ host-masking phishing URLs', () {
      final res = analyzeSmsMessage(
        sender: 'THPOST',
        body: 'พัสดุตีกลับ ตรวจสอบที่ https://thaipost@xn--p3e-test.vip/claim',
      );
      expect(res.linkScore, 45);
      expect(res.linkFlags.any((f) => f.contains('Punycode')), isTrue);
    });

    test('flags embedded callback mobile + AnyDesk/Accessibility cyberattack', () {
      final res = analyzeSmsMessage(
        sender: '0987654321',
        body:
            'เจ้าหน้าที่ธนาคารแจ้งบัญชีมีปัญหาด่วน ให้ติดตั้ง AnyDesk แชร์หน้าจอ อนุญาตการเข้าถึง Accessibility และเตรียม PIN 6 หลัก กับรหัส OTP โทรกลับ 089-111-2222',
      );
      expect(res.senderType, SenderType.thaiMobile);
      expect(res.phoneScore, 35);
      expect(res.extractedPhones, contains('089-111-2222'));
      expect(res.detectedCategories, contains('cyberattack'));
      expect(res.level, SmsRiskLevel.danger);
      expect(res.reflectionQuestions.any((q) => q.contains('AnyDesk')), isTrue);
    });

    test('keeps realistic benign bank SMS, courier SMS, and university email safe', () {
      final bankSms = analyzeSmsMessage(
        sender: 'KBank',
        body:
            'บัญชี x-1234 รับโอน 1,500.00 บาท วันที่ 31/12/69 เวลา 09:15 น. ยอดคงเหลือ 12,450.00 บาท',
      );
      expect(bankSms.level, SmsRiskLevel.safe);
      expect(bankSms.phoneScore, 0);
      expect(bankSms.linkScore, 0);
      expect(bankSms.isPoliceBlacklisted, isFalse);

      final friendSms = analyzeSmsMessage(
        sender: '0812345678',
        body: 'ถึงบ้านแล้วนะ เดี๋ยวเย็นนี้เจอกันที่ร้านอาหารเดิม 6 โมงเย็น',
      );
      expect(friendSms.level, SmsRiskLevel.safe);
      expect(friendSms.phoneScore, 0);

      final uniEmail = analyzeSmsMessage(
        sender: 'registrar@ku.ac.th',
        channel: 'email',
        attachments: const ['ตารางสอบปลายภาค_2569.pdf'],
        body:
            'แจ้งนักศึกษาตรวจสอบตารางสอบปลายภาคตามไฟล์ PDF ที่แนบมา หรือดูรายละเอียดได้ที่ https://reg.ku.ac.th',
      );
      expect(uniEmail.level, SmsRiskLevel.safe);
      expect(uniEmail.phoneScore, 0);
      expect(uniEmail.hasDangerousAttachment, isFalse);
      expect(uniEmail.isPoliceBlacklisted, isFalse);
    });
  });

  testWidgets('SmsAiScreen renders 3-Factor Rule Breakdown and offline AI explanation',
      (tester) async {
    SharedPreferences.setMockInitialValues({});

    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: SmsAiScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.textContaining('Rule-Based'), findsWidgets);

    // Tap first sample chip (+697 + M-Flow + bit.ly)
    await tester.tap(find.text(kSmsSamples.first.label));
    await tester.pumpAndSettle();

    final mainScrollable = find.byType(Scrollable).first;
    final breakdownTitle = find.text('คะแนนแยกตาม 3 ปัจจัยหลัก (Rule-Based Breakdown)');
    await tester.scrollUntilVisible(breakdownTitle, 200, scrollable: mainScrollable);
    expect(breakdownTitle, findsOneWidget);
    expect(find.textContaining('1. เบอร์โทร / ผู้ส่ง'), findsOneWidget);
    expect(find.textContaining('2. ลิงก์ / โดเมนปลอม'), findsOneWidget);
    expect(find.textContaining('3. การใช้คำ / กลลวง'), findsOneWidget);
    expect(find.text('https://bit.ly/pay-elec-th'), findsOneWidget);

    // Tap AI deep analysis button
    final aiBtn = find.byKey(const ValueKey('sms_ai_explain_btn'));
    await tester.scrollUntilVisible(aiBtn, 200, scrollable: mainScrollable);
    await tester.ensureVisible(aiBtn);
    await tester.pumpAndSettle();
    await tester.tap(aiBtn);
    await tester.pumpAndSettle();

    final aiHeader = find.text('คำอธิบายเพิ่มเติมจากผู้ช่วย AI:');
    await tester.scrollUntilVisible(aiHeader, 200, scrollable: mainScrollable);
    expect(aiHeader, findsOneWidget);
    expect(find.textContaining('+697'), findsWidgets);
  });
}
