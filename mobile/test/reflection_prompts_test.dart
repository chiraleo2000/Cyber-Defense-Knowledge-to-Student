import 'package:check_before_transfer/core/reflection_prompts.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('reflection prompt engine & Police-Blacklist-Only alerts', () {
    test('detects safe-breaking & authority scam with 3 reflective questions', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'ตำรวจ สภ.พิจิตร แจ้งคดีบัญชีม้า ห้ามวางสาย ให้เปิดตู้เซฟตรวจสอบ',
      );
      expect(res.shouldAlert, isTrue);
      expect(res.scenario, GuardianScenario.authoritySafe);
      expect(res.score, greaterThanOrEqualTo(75));
      expect(res.questions.length, 3);
      expect(res.questions.any((q) => q.contains('ตู้เซฟ')), isTrue);
    });

    test('detects court legal officer impersonation scenario', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'โทรจากนิติกรศาลแขวง แจ้งว่าไม่มาตามนัดศาล จะส่งสายตรวจไปตามตัวเพื่อเคลียร์คดี',
      );
      expect(res.shouldAlert, isTrue);
      expect(res.scenario, GuardianScenario.courtOfficer);
      expect(res.questions.length, 3);
      expect(res.questions.any((q) => q.contains('นิติกรศาล')), isTrue);
    });

    test('detects lost-item recovery, phone-borrowing, military doctor, and virtual kidnapping', () {
      final recovery = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'ตำรวจแจ้งเจอรถที่โพสต์ตามหา ให้โอนค่าไถ่รถและโอนค่ามัดจำรับของก่อน',
      );
      expect(recovery.shouldAlert, isTrue);
      expect(recovery.scenario, GuardianScenario.recoveryScam);

      final borrow = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'ตีสนิทขอยืมโทรศัพท์ไปกดแล้วแอบเข้าแอปธนาคารโอนเงินออก',
      );
      expect(borrow.shouldAlert, isTrue);
      expect(borrow.scenario, GuardianScenario.phoneBorrowScam);

      final doctor = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'ชายอ้างเป็นทหารแพทย์อเมริกันให้โอนเงินซ้ำ',
      );
      expect(doctor.shouldAlert, isTrue);
      expect(doctor.scenario, GuardianScenario.romanceAi);

      final kidnap = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'จับตัวประกันหลานสาวสั่งเปิดห้องพักและจ่ายค่าห้องขู่ตัดนิ้วส่งขายต่างประเทศ',
      );
      expect(kidnap.shouldAlert, isTrue);
      expect(kidnap.scenario, GuardianScenario.virtualKidnapping);
      expect(kidnap.actionTip, contains('1323'));
    });

    test('alerts on email with dangerous .pdf.zip attachment and password lure', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'อีเมล (Mail)',
        text: 'ส่งเอกสารแจ้งหนี้ กรุณาแตกไฟล์ รหัสเปิดไฟล์: 2569',
        attachments: const ['invoice.pdf.zip'],
      );
      expect(res.shouldAlert, isTrue);
      expect(res.score, greaterThanOrEqualTo(60));
      expect(res.matchedCategories, contains('cyberattack'));
    });

    test('does NOT nudge on benign unknown chat by default', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'สวัสดีครับ มาส่งพัสดุหน้าหอแล้วนะครับ',
        isKnownContact: false,
      );
      expect(res.shouldAlert, isFalse);
    });

    test('triggers gentle stranger nudge when user explicitly enables it', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'Messenger',
        text: 'สวัสดีครับ ขอปรึกษาเรื่องส่วนตัวหน่อยได้ไหมครับ',
        isKnownContact: false,
        strangerNudgeEnabled: true,
      );
      expect(res.shouldAlert, isTrue);
      expect(res.scenario, GuardianScenario.strangerSocial);
      expect(res.questions.length, 3);
    });

    test('does not alert for known contact benign message', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'เย็นนี้กินข้าวที่โรงอาหารกันไหม',
        isKnownContact: true,
        strangerNudgeEnabled: true,
      );
      expect(res.shouldAlert, isFalse);
    });

    test('incoming call alerts ONLY on Police Blacklist or +697/+698/+699', () {
      final voip = evaluateIncomingCallPrompt(
        phoneNumber: '+6970981234',
        isKnownContact: false,
      );
      expect(voip.shouldAlert, isTrue);
      expect(voip.scenario, GuardianScenario.policeBlacklistedCall);
      expect(voip.questions.length, 3);

      final blacklisted = evaluateIncomingCallPrompt(
        phoneNumber: '+66998887766',
        policeBlacklist: const ['099-888-7766'],
        isKnownContact: false,
      );
      expect(blacklisted.shouldAlert, isTrue);
      expect(blacklisted.scenario, GuardianScenario.policeBlacklistedCall);

      final deliveryRider = evaluateIncomingCallPrompt(
        phoneNumber: '0891234567',
        policeBlacklist: const ['099-888-7766'],
        isKnownContact: false,
      );
      expect(deliveryRider.shouldAlert, isFalse);

      final known = evaluateIncomingCallPrompt(
        phoneNumber: '0812345678',
        isKnownContact: true,
      );
      expect(known.shouldAlert, isFalse);
    });
  });
}
