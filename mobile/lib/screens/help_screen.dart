import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../core/theme.dart';
import '../widgets/sos_bar.dart';

class HelpScreen extends StatefulWidget {
  const HelpScreen({super.key});

  @override
  State<HelpScreen> createState() => _HelpScreenState();
}

class _HelpScreenState extends State<HelpScreen> {
  static const _kSafeWordKey = 'cko_family_safeword';
  static const _kContactKey = 'cko_family_contact';

  final _safeWordCtrl = TextEditingController();
  final _contactCtrl = TextEditingController();
  String _planStatus = '';

  @override
  void initState() {
    super.initState();
    _loadPlan();
  }

  @override
  void dispose() {
    _safeWordCtrl.dispose();
    _contactCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadPlan() async {
    final prefs = await SharedPreferences.getInstance();
    if (!mounted) return;
    setState(() {
      _safeWordCtrl.text = prefs.getString(_kSafeWordKey) ?? '';
      _contactCtrl.text = prefs.getString(_kContactKey) ?? '';
    });
  }

  Future<void> _savePlan() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kSafeWordKey, _safeWordCtrl.text.trim());
    await prefs.setString(_kContactKey, _contactCtrl.text.trim());
    if (!mounted) return;
    setState(() => _planStatus = 'บันทึกไว้บนเครื่องของคุณแล้ว (ไม่ส่งออกภายนอก)');
  }

  Future<void> _copyPlan() async {
    final word = _safeWordCtrl.text.trim().isEmpty
        ? '(ยังไม่ได้ตั้ง)'
        : _safeWordCtrl.text.trim();
    final contact = _contactCtrl.text.trim().isEmpty
        ? '(ยังไม่ได้ตั้ง)'
        : _contactCtrl.text.trim();
    final text = 'แผนป้องกันสายหลอกจับตัวเรียกค่าไถ่ (กักขังทิพย์)\n'
        '- รหัสลับครอบครัว: $word\n'
        '- เบอร์คนใกล้ตัวเช็กกลับ: $contact\n'
        'หากมีคนโทรขู่เรียกค่าไถ่: ห้ามโอนเงินเด็ดขาด > ถามรหัสลับ > โทรเช็กเบอร์เดิม > โทร 191 / 1441 (ดูแลใจ 1323)';
    await Clipboard.setData(ClipboardData(text: text));
    if (!mounted) return;
    setState(() => _planStatus = 'คัดลอกแผนครอบครัวแล้ว นำไปส่งให้ครอบครัวได้เลย');
  }

  @override
  Widget build(BuildContext context) {
    const steps = [
      ('01', 'วางสายทันที', 'ไม่ต้องกลัวผิดมารยาทหรือผิดกฎหมาย หน่วยงานจริงจะไม่ตำหนิที่คุณตรวจสอบก่อน'),
      ('02', 'ปรึกษาคนใกล้ตัวก่อนเสมอ', 'บอกพ่อแม่ เพื่อนร่วมห้อง หรืออาจารย์ที่ปรึกษา — คนร้ายกลัวที่สุดคือการถูกเปิดเผย'),
      ('03', 'ตรวจสอบผ่านช่องทางทางการเท่านั้น', 'โทรกลับเบอร์คอลเซ็นเตอร์ทางการของหน่วยงานเอง ไม่ใช่เบอร์หรือแอปที่ฝ่ายตรงข้ามส่งมาให้'),
      ('04', 'ห้ามโอนเงินหรือถอนเงินสดเด็ดขาด', 'จนกว่าจะตรวจสอบข้อเท็จจริงได้ครบถ้วนกับหน่วยงานหรือธนาคารโดยตรง'),
    ];
    const familySteps = [
      '1. ตั้งสติ ไม่โอนเงินเด็ดขาด — แก๊งมักใช้เบอร์ที่โทรกลับไม่ได้และเร่งกดดัน',
      '2. ถาม "รหัสลับครอบครัว" หรือโทรเช็กเพื่อนสนิท/หอพักผ่านเบอร์เดิม',
      '3. โทร 191 ทันที แจ้งช่วยตรวจโรงแรม/ที่พักใกล้มหาวิทยาลัย',
      '4. ดูแลใจหลังเหตุการณ์ — หากตกใจ/เครียด โทรสายด่วนสุขภาพจิต 1323 ฟรี 24 ชม.',
    ];

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        Text('ขอความช่วยเหลือ', style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 6),
        const Text(
          'ไม่ว่าผลประเมินจะออกมาระดับใด ขั้นตอนต่อไปนี้ปลอดภัยที่สุดเสมอเมื่อรู้สึกไม่มั่นใจ',
        ),
        const SizedBox(height: 12),
        Card(
          color: const Color(0xFFFFF5F5),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Text(
              'ข้อควรระวังเป็นพิเศษ: ห้ามไปถอนเงินสดหรือส่งมอบเงินให้คนแปลกหน้าตามลำพัง '
              'โดยเฉพาะเวลากลางคืน',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppTheme.danger,
                    fontWeight: FontWeight.w600,
                  ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        for (final s in steps)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CircleAvatar(
                  backgroundColor: AppTheme.accent,
                  foregroundColor: Colors.white,
                  radius: 18,
                  child: Text(s.$1, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(s.$2, style: const TextStyle(fontWeight: FontWeight.w700)),
                      const SizedBox(height: 4),
                      Text(s.$3),
                    ],
                  ),
                ),
              ],
            ),
          ),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'เกราะกันกักขังทิพย์: รหัสลับครอบครัว',
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 6),
                Text(
                  'บันทึกคำถาม/รหัสลับที่รู้เฉพาะครอบครัวไว้บนเครื่องนี้เท่านั้น '
                  'เพื่อใช้ยืนยันตัวตนทันทีหากมีคนโทรขู่เรียกค่าไถ่',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _safeWordCtrl,
                  decoration: const InputDecoration(
                    labelText: 'รหัสลับครอบครัว',
                    hintText: 'เช่น ชื่อสัตว์เลี้ยงตัวแรก / เมนูโปรดของยาย',
                  ),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: _contactCtrl,
                  decoration: const InputDecoration(
                    labelText: 'เบอร์คนใกล้ตัว / หอพัก / อาจารย์',
                    hintText: 'เบอร์ที่ต้องโทรเช็กกลับทันที',
                  ),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: FilledButton(
                        onPressed: _savePlan,
                        child: const Text('บันทึกบนเครื่อง'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton(
                        onPressed: _copyPlan,
                        child: const Text('คัดลอกส่งครอบครัว'),
                      ),
                    ),
                  ],
                ),
                if (_planStatus.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(_planStatus, style: Theme.of(context).textTheme.bodySmall),
                ],
                const SizedBox(height: 10),
                for (final line in familySteps)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Text(line, style: Theme.of(context).textTheme.bodySmall),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        const HotlineGrid(),
        const SizedBox(height: 8),
        Text(
          'หากมีการโอนเงินไปแล้ว ให้ติดต่อธนาคารเพื่อขออายัดบัญชีทันที '
          'พร้อมแจ้งความหรือโทร 1441 ควบคู่กัน ยิ่งแจ้งเร็ว โอกาสอายัดเงินคืนยิ่งสูง',
          style: Theme.of(context).textTheme.bodySmall,
        ),
      ],
    );
  }
}
