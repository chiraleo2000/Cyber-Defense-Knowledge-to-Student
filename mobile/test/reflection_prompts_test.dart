import 'package:check_before_transfer/core/reflection_prompts.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('reflection prompt engine', () {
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

    test('detects lost-item recovery, phone-borrowing, and military doctor scams', () {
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

    test('detects romance AI airport customs scam', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'WhatsApp',
        text: 'ที่รัก พี่ติด ตม. ที่ด่านตรวจคนเข้าเมือง ขอค่าดำเนินการสนามบิน 7000',
      );
      expect(res.shouldAlert, isTrue);
      expect(res.scenario, GuardianScenario.romanceAi);
      expect(res.questions.length, 3);
      expect(res.questions.any((q) => q.contains('AI')), isTrue);
    });

    test('detects OpenChat merchant / job scam', () {
      final res = evaluateSocialPausePrompt(
        sourceLabel: 'LINE',
        text: 'เข้ากลุ่ม OpenChat ทำบัตรร้านค้าและโอนเงินสำรองปลดล็อกระบบ',
      );
      expect(res.shouldAlert, isTrue);
      expect(res.scenario, GuardianScenario.merchantOrJob);
      expect(res.questions.length, 3);
    });

    test('triggers gentle stranger nudge for unknown sender without keywords', () {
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

    test('incoming call alerts on unknown caller and stays quiet on known contact', () {
      final unknown = evaluateIncomingCallPrompt(isKnownContact: false);
      expect(unknown.shouldAlert, isTrue);
      expect(unknown.scenario, GuardianScenario.unknownCall);
      expect(unknown.questions.length, 3);

      final known = evaluateIncomingCallPrompt(isKnownContact: true);
      expect(known.shouldAlert, isFalse);
    });
  });
}
