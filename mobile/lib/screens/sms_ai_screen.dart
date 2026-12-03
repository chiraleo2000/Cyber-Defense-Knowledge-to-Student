import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/sms_scam_analyzer.dart';
import '../core/theme.dart';
import '../services/agent_service.dart';
import '../widgets/sos_bar.dart';

/// AI SMS Scam Detector (AI ตรวจ SMS มิจฉาชีพ) — 100% on-device heuristic +
/// optional Pathumma AI deep explanation. Never makes extracted links clickable.
class SmsAiScreen extends StatefulWidget {
  const SmsAiScreen({super.key, this.agentService});

  final AgentService? agentService;

  @override
  State<SmsAiScreen> createState() => _SmsAiScreenState();
}

class _SmsAiScreenState extends State<SmsAiScreen> {
  final _senderCtrl = TextEditingController();
  final _bodyCtrl = TextEditingController();
  late final AgentService _agent;

  SmsAnalysisResult? _result;
  String? _aiExplanation;
  bool _aiLoading = false;

  @override
  void initState() {
    super.initState();
    _agent = widget.agentService ?? AgentService();
    _agent.loadSavedUrl();
  }

  @override
  void dispose() {
    _senderCtrl.dispose();
    _bodyCtrl.dispose();
    super.dispose();
  }

  void _analyze() {
    final res = analyzeSmsMessage(
      body: _bodyCtrl.text,
      sender: _senderCtrl.text,
    );
    setState(() {
      _result = res;
      _aiExplanation = null;
    });
  }

  Future<void> _pasteFromClipboard() async {
    final data = await Clipboard.getData(Clipboard.kTextPlain);
    final text = data?.text?.trim();
    if (text == null || text.isEmpty) return;
    setState(() {
      _bodyCtrl.text = text;
    });
    _analyze();
  }

  void _applySample(SmsSample sample) {
    setState(() {
      _senderCtrl.text = sample.sender;
      _bodyCtrl.text = sample.body;
    });
    _analyze();
  }

  Future<void> _askAiDeepAnalysis() async {
    final res = _result;
    if (res == null || _aiLoading) return;
    setState(() => _aiLoading = true);

    await _agent.statusMessage();
    final prompt = 'ช่วยวิเคราะห์ SMS นี้ว่าเข้าข่ายมิจฉาชีพ (Smishing) หรือไม่ และควรทำอย่างไร:\n'
        'ผู้ส่ง: ${_senderCtrl.text.trim().isEmpty ? "(ไม่ระบุ)" : _senderCtrl.text.trim()}\n'
        'ข้อความ: ${_bodyCtrl.text.trim()}\n'
        'ผลคัดกรองเบื้องต้น: ${res.levelLabel} (คะแนน ${res.score}/100)';

    final reply = await _agent.reply(
      userText: prompt,
      history: [
        {'role': 'user', 'content': prompt},
      ],
    );

    if (!mounted) return;
    setState(() {
      _aiExplanation = reply;
      _aiLoading = false;
    });
  }

  Future<void> _dial(String tel) async {
    final uri = Uri.parse('tel:${Uri.encodeComponent(tel)}');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  Color _colorFor(SmsRiskLevel level) {
    switch (level) {
      case SmsRiskLevel.danger:
        return AppTheme.danger;
      case SmsRiskLevel.suspicious:
        return AppTheme.warn;
      case SmsRiskLevel.safe:
        return AppTheme.safe;
    }
  }

  Color _bgFor(SmsRiskLevel level) {
    switch (level) {
      case SmsRiskLevel.danger:
        return const Color(0xFFFFF5F5);
      case SmsRiskLevel.suspicious:
        return const Color(0xFFFFFBEB);
      case SmsRiskLevel.safe:
        return const Color(0xFFF0FDF4);
    }
  }

  @override
  Widget build(BuildContext context) {
    final res = _result;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
      children: [
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: const Color(0xFFF0F7FF),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppTheme.accent.withValues(alpha: 0.35)),
          ),
          child: const Text(
            'AI ตรวจ SMS มิจฉาชีพ • คัดกรองลิงก์ปลอม ไฟล์ .apk และข้อความหลอกลวงบนเครื่อง 100% '
            'ลิงก์ที่ตรวจพบจะแสดงเป็นข้อความธรรมดา กดไม่ได้เพื่อความปลอดภัย',
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
          ),
        ),
        const SizedBox(height: 14),
        Text(
          'AI ตรวจ SMS มิจฉาชีพ',
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: 4),
        Text(
          'คัดลอกข้อความ SMS ต้องสงสัยมาวางเพื่อตรวจความเสี่ยง 3 ระดับ (เขียว / ส้ม / แดง) '
          'หรือเปิดโหมดผู้พิทักษ์เพื่อเตือนอัตโนมัติทันทีที่มี SMS เข้า',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: AppTheme.inkSoft,
              ),
        ),
        const SizedBox(height: 12),

        // Sample chips
        Text('ตัวอย่าง SMS สำหรับทดลอง', style: Theme.of(context).textTheme.titleSmall),
        const SizedBox(height: 6),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final s in kSmsSamples)
              ActionChip(
                label: Text(s.label),
                onPressed: () => _applySample(s),
              ),
          ],
        ),
        const SizedBox(height: 14),

        // Input Card
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TextField(
                  key: const ValueKey('sms_sender_input'),
                  controller: _senderCtrl,
                  decoration: const InputDecoration(
                    labelText: 'ชื่อผู้ส่ง หรือ เบอร์โทรศัพท์ (ไม่บังคับ)',
                    hintText: 'เช่น 0981234567 หรือ EXPRESSTH',
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  key: const ValueKey('sms_body_input'),
                  controller: _bodyCtrl,
                  minLines: 3,
                  maxLines: 6,
                  decoration: const InputDecoration(
                    labelText: 'วางข้อความ SMS ที่ได้รับ',
                    hintText: 'คัดลอกข้อความ SMS มาวางที่นี่ (อย่ากดลิงก์ใน SMS เด็ดขาด)',
                  ),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton.icon(
                      key: const ValueKey('sms_analyze_btn'),
                      onPressed: _analyze,
                      icon: const Icon(Icons.security),
                      label: const Text('ตรวจ SMS ทันที'),
                    ),
                    OutlinedButton.icon(
                      onPressed: _pasteFromClipboard,
                      icon: const Icon(Icons.content_paste),
                      label: const Text('วางจากคลิปบอร์ด'),
                    ),
                    TextButton(
                      onPressed: () {
                        _senderCtrl.clear();
                        _bodyCtrl.clear();
                        setState(() {
                          _result = null;
                          _aiExplanation = null;
                        });
                      },
                      child: const Text('ล้างข้อความ'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),

        if (res != null) ...[
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: _bgFor(res.level),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: _colorFor(res.level), width: 1.6),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      res.level == SmsRiskLevel.danger
                          ? Icons.gpp_bad
                          : (res.level == SmsRiskLevel.suspicious
                              ? Icons.warning_amber_rounded
                              : Icons.verified_user),
                      color: _colorFor(res.level),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        res.levelLabel,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: _colorFor(res.level),
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: _colorFor(res.level),
                        borderRadius: BorderRadius.circular(100),
                      ),
                      child: Text(
                        '${res.score}/100',
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w800,
                          fontSize: 12,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(res.summary),

                if (res.extractedLinks.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  const Text(
                    'ลิงก์ที่ตรวจพบ (แสดงเพื่อเตือนเท่านั้น — ห้ามกด):',
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      color: AppTheme.danger,
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(height: 6),
                  for (final link in res.extractedLinks)
                    Container(
                      width: double.infinity,
                      margin: const EdgeInsets.only(bottom: 4),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: AppTheme.danger),
                      ),
                      child: Text(
                        link,
                        style: const TextStyle(
                          fontFamily: 'monospace',
                          fontSize: 12,
                          color: AppTheme.danger,
                        ),
                      ),
                    ),
                ],

                if (res.redFlags.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  const Text(
                    'สัญญาณผิดปกติที่ตรวจพบ:',
                    style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                  ),
                  const SizedBox(height: 4),
                  for (final f in res.redFlags)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Text('• $f', style: const TextStyle(fontSize: 13)),
                    ),
                ],

                if (res.reflectionQuestions.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  const Text(
                    'คำถามกระตุ้นสติก่อนทำต่อ:',
                    style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                  ),
                  const SizedBox(height: 4),
                  for (var i = 0; i < res.reflectionQuestions.length; i++)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Text(
                        '${i + 1}) ${res.reflectionQuestions[i]}',
                        style: const TextStyle(fontSize: 13),
                      ),
                    ),
                ],

                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton.icon(
                      key: const ValueKey('sms_ai_explain_btn'),
                      onPressed: _aiLoading ? null : _askAiDeepAnalysis,
                      icon: const Icon(Icons.smart_toy_outlined, size: 18),
                      label: Text(
                        _aiLoading
                            ? 'กำลังวิเคราะห์ด้วย AI…'
                            : 'วิเคราะห์เชิงลึกด้วย AI',
                      ),
                    ),
                    OutlinedButton.icon(
                      onPressed: () => context.go('/guardian'),
                      icon: const Icon(Icons.shield_outlined, size: 18),
                      label: const Text('เปิดเตือน SMS อัตโนมัติ'),
                    ),
                  ],
                ),

                if (_aiExplanation != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: AppTheme.line),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'คำอธิบายจากผู้ช่วย AI:',
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 13,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          _aiExplanation!,
                          style: const TextStyle(fontSize: 13),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],

        const SizedBox(height: 18),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'ช่องทางแจ้งบล็อก SMS มิจฉาชีพและเครื่องมือเสริม',
                  style: TextStyle(fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 6),
                const Text(
                  '• แอปภาครัฐ DE-fence (กัน-ก่อน-ลวง) โดย MDES เชื่อมฐานข้อมูล AOC 1441\n'
                  '• เว็บไซต์ AI ตรวจ SMS: CheckScam (มทร.ล้านนา)\n'
                  '• ลูกค้า AIS แจ้งเบอร์/SMS มิจฉาชีพฟรีผ่าน *1185# หรือแชทบอทอุ่นใจ',
                  style: TextStyle(fontSize: 13),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    ActionChip(
                      avatar: const Icon(Icons.call, size: 16, color: AppTheme.accent),
                      label: const Text('โทร *1185# (แจ้ง SMS AIS)'),
                      onPressed: () => _dial('*1185#'),
                    ),
                    const SosBar(),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
