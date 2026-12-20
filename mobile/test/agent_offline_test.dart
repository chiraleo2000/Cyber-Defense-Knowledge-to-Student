import 'package:check_before_transfer/core/agent_offline.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('offline reply catches Telegram / OTP pattern', () {
    final reply = agentOfflineReply('ถูกชวนเข้า Telegram ห้องสอบสวน และขอรหัส LINE');
    expect(reply.contains('1441'), isTrue);
    expect(reply.contains('ออฟไลน์'), isTrue);
  });

  test('offline reply catches invest pressure', () {
    final reply = agentOfflineReply('ชวนลงทุนคริปโตกำไรการันตี');
    expect(reply.contains('ก.ล.ต.'), isTrue);
    expect(reply.contains('ปลดล็อก'), isTrue);
  });

  test('offline reply catches job scam and tells user not to transfer', () {
    final reply = agentOfflineReply('ชวนงานเสริมกดไลก์ ต้องโอนเงินสำรองเปิดระบบ');
    expect(reply.contains('1441'), isTrue);
    expect(reply.contains('โอนก่อน'), isTrue);
  });

  test('offline reply catches safe-breaking and romance airport scams', () {
    final safeReply = agentOfflineReply('ถูกสั่งให้งัดตู้เซฟเพราะอ้างคดีบัญชีม้า');
    expect(safeReply.contains('ตู้เซฟ'), isTrue);
    expect(safeReply.contains('1441'), isTrue);

    final romanceReply = agentOfflineReply('แฟนต่างชาติอ้างติด ตม. ที่สนามบินขอค่าดำเนินการ');
    expect(romanceReply.contains('Romance Scam'), isTrue);
    expect(romanceReply.contains('AI'), isTrue);

    final courtReply = agentOfflineReply('มีคนโทรมาอ้างเป็นนิติกรศาล บอกว่าไม่มาตามนัด');
    expect(courtReply.contains('นิติกรศาล'), isTrue);
    expect(courtReply.contains('1441'), isTrue);

    final recoveryReply = agentOfflineReply('โพสต์ตามรถหายแล้วตำรวจปลอมโทรให้โอนค่าไถ่รถ');
    expect(recoveryReply.contains('ช้ำซ้ำซ้อน'), isTrue);
    expect(recoveryReply.contains('1441'), isTrue);

    final borrowReply = agentOfflineReply('คนตีสนิทขอยืมโทรศัพท์แล้วแอบเข้าแอปธนาคาร');
    expect(borrowReply.contains('ขอยืมโทรศัพท์'), isTrue);
    expect(borrowReply.contains('1441'), isTrue);

    final doctorReply = agentOfflineReply('ชายอ้างเป็นทหารแพทย์อเมริกันให้โอนเงินซ้ำ');
    expect(doctorReply.contains('ทหารแพทย์อเมริกัน'), isTrue);
    expect(doctorReply.contains('โอนซ้ำ'), isTrue);

    final kidnapReply = agentOfflineReply('โทรขู่จับตัวประกันหลานสาวจะตัดนิ้วเรียกไถ่ตัว 1 แสน');
    expect(kidnapReply.contains('191'), isTrue);
    expect(kidnapReply.contains('1441'), isTrue);
    expect(kidnapReply.contains('1323'), isTrue);
  });
}
