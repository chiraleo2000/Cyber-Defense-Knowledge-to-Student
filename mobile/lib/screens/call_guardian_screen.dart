import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/reflection_prompts.dart';
import '../core/theme.dart';
import '../services/android_guardian_service.dart';
import '../widgets/sos_bar.dart';

/// Real opt-in Android Anti-Scam Notification & Pop-up Pause Guard.
/// Runs 100% on-device, never uploads chats, and never auto hangs up calls.
class CallGuardianScreen extends StatefulWidget {
  const CallGuardianScreen({super.key, this.service});

  final AndroidGuardianService? service;

  @override
  State<CallGuardianScreen> createState() => _CallGuardianScreenState();
}

class _CallGuardianScreenState extends State<CallGuardianScreen>
    with WidgetsBindingObserver {
  late final AndroidGuardianService _service;
  GuardianPermissions _perms = GuardianPermissions.unsupported();
  GuardianConfigModel _config = GuardianConfigModel.defaults();
  List<GuardianAlertRecord> _alerts = const [];
  StreamSubscription<GuardianAlertRecord>? _sub;
  final _customTestController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _service = widget.service ?? AndroidGuardianService();
    WidgetsBinding.instance.addObserver(this);
    _loadAll();
    _sub = _service.alertStream().listen(
      (alert) {
        if (!mounted) return;
        setState(() {
          _alerts = [alert, ..._alerts].take(20).toList();
        });
      },
      onError: (_) {},
    );
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _sub?.cancel();
    _customTestController.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _refreshStatusOnly();
    }
  }

  Future<void> _refreshStatusOnly() async {
    final perms = await _service.getPermissions();
    final alerts = await _service.getRecentAlerts();
    if (!mounted) return;
    setState(() {
      _perms = perms;
      _alerts = alerts;
    });
  }

  Future<void> _loadAll() async {
    try {
      final results = await Future.wait([
        _service.getPermissions(),
        _service.getConfig(),
        _service.getRecentAlerts(),
      ]);
      if (!mounted) return;
      setState(() {
        _perms = results[0] as GuardianPermissions;
        _config = results[1] as GuardianConfigModel;
        _alerts = results[2] as List<GuardianAlertRecord>;
      });
    } catch (_) {
      // Keep default state safely if platform channels are unavailable.
    }
  }

  Future<void> _saveConfig(GuardianConfigModel next) async {
    setState(() => _config = next);
    final saved = await _service.updateConfig(next);
    if (!mounted) return;
    setState(() => _config = saved);
  }

  Future<void> _togglePackage(String pkg, bool selected) async {
    final next = List<String>.from(_config.watchedPackages);
    if (selected && !next.contains(pkg)) {
      next.add(pkg);
    } else if (!selected) {
      next.remove(pkg);
    }
    await _saveConfig(_config.copyWith(watchedPackages: next));
  }

  Future<void> _runSimulation({
    required String channelType,
    required String appPackage,
    required String text,
  }) async {
    final nativeOverlayShown =
        _perms.isAndroid && _config.overlayPopupEnabled && _perms.overlayPermission;
    final record = await _service.simulateTrigger(
      channelType: channelType,
      appPackage: appPackage,
      text: text,
      showNativeOverlay: nativeOverlayShown,
      showNativeNotification: _perms.postNotifications,
    );
    final refreshed = await _service.getRecentAlerts();
    if (!mounted) return;
    setState(() {
      _alerts = refreshed.isNotEmpty ? refreshed : [record, ..._alerts];
    });
    if (!nativeOverlayShown) {
      await _showPauseDialog(record);
    }
  }

  Future<void> _showPauseDialog(GuardianAlertRecord record) async {
    final checked = List<bool>.filled(record.questions.length, false);
    final isHigh = record.score >= 60;
    final accent = isHigh ? AppTheme.danger : AppTheme.warn;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) {
          final anyYes = checked.any((v) => v);
          return AlertDialog(
            titlePadding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
            contentPadding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: isHigh ? const Color(0xFFFFF5F5) : const Color(0xFFFFFBEB),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: accent),
                  ),
                  child: Text(
                    record.headline,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: accent,
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                const Text(
                  'หยุด 10 วินาที! ตั้งคำถามกับตัวเองก่อนทำต่อ',
                  style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                ),
              ],
            ),
            content: SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (record.matchedWords.isNotEmpty) ...[
                    Text(
                      'พบคำเข้าข่าย: ${record.matchedWords.join(", ")}',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: accent,
                      ),
                    ),
                    const SizedBox(height: 8),
                  ],
                  for (var i = 0; i < record.questions.length; i++)
                    CheckboxListTile(
                      value: checked[i],
                      onChanged: (v) =>
                          setDialogState(() => checked[i] = v ?? false),
                      dense: true,
                      contentPadding: EdgeInsets.zero,
                      controlAffinity: ListTileControlAffinity.leading,
                      title: Text(
                        record.questions[i],
                        style: const TextStyle(fontSize: 13),
                      ),
                    ),
                  if (anyYes)
                    Container(
                      margin: const EdgeInsets.only(top: 6),
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: AppTheme.danger,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Text(
                        'เข้าข่ายสัญญาณหลอกลวง! หยุดโอน ห้ามบอกรหัส วางสายแล้วโทร 1441 ทันที',
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                        ),
                      ),
                    ),
                  const SizedBox(height: 8),
                  Text(
                    record.actionTip,
                    style: Theme.of(ctx).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.of(ctx).pop(),
                child: const Text('ฉันปลอดภัย (ปิด)'),
              ),
              OutlinedButton(
                onPressed: () {
                  Navigator.of(ctx).pop();
                  context.go('/quiz');
                },
                child: const Text('แบบประเมินเต็ม'),
              ),
              FilledButton.icon(
                style: FilledButton.styleFrom(backgroundColor: AppTheme.danger),
                onPressed: () async {
                  Navigator.of(ctx).pop();
                  final uri = Uri.parse('tel:1441');
                  if (await canLaunchUrl(uri)) {
                    await launchUrl(uri);
                  }
                },
                icon: const Icon(Icons.call, size: 16),
                label: const Text('โทร 1441'),
              ),
            ],
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isAndroid = _perms.isAndroid;
    final statusColor = !_config.enabled
        ? AppTheme.inkSoft
        : (_perms.hasMinimumSetup || !isAndroid ? AppTheme.safe : AppTheme.warn);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
      children: [
        // Privacy & Safety Banner
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: const Color(0xFFF0F7FF),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppTheme.accent.withValues(alpha: 0.35)),
          ),
          child: const Text(
            'ผู้พิทักษ์แจ้งเตือนคนแปลกหน้า (Android Guard) • ประมวลผลบนเครื่อง 100% '
            'ไม่ส่งแชทขึ้นคลาวด์ ไม่บันทึกข้อความถาวร และไม่ตัดสายอัตโนมัติ (ผู้ใช้ควบคุมเองทั้งหมด)',
            style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
          ),
        ),
        const SizedBox(height: 14),

        Text(
          'เกราะแจ้งเตือนก่อนโดนหลอก',
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        const SizedBox(height: 4),
        Text(
          'เมื่อมีสายเบอร์แปลกโทรเข้า หรือมีข้อความโซเชียลมีเดียที่เข้าข่ายเสี่ยง '
          'ระบบจะเด้งแจ้งเตือนและ Pop-up ตั้งคำถาม 3 ข้อทันทีเพื่อเบรกความตกใจก่อนโอนเงิน',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: AppTheme.inkSoft,
              ),
        ),
        const SizedBox(height: 14),

        // Master Toggle Card
        Card(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Column(
              children: [
                SwitchListTile(
                  value: _config.enabled,
                  onChanged: (v) => _saveConfig(_config.copyWith(enabled: v)),
                  title: const Text(
                    'เปิดใช้งานผู้พิทักษ์แจ้งเตือน',
                    style: TextStyle(fontWeight: FontWeight.w700),
                  ),
                  subtitle: Text(
                    !_config.enabled
                        ? 'ปิดอยู่ — เปิดสวิตช์นี้และอนุญาตสิทธิ์ด้านล่างเพื่อเริ่มป้องกัน'
                        : (isAndroid
                            ? (_perms.hasMinimumSetup
                                ? 'กำลังทำงานบน Android — เฝ้าระวังบนเครื่อง'
                                : 'เปิดแล้ว แต่ยังขาดสิทธิ์ Android ด้านล่าง')
                            : 'เปิดโหมดจำลอง/ตั้งค่า (ฟังก์ชันพื้นหลังทำงานเต็มระบบบน Android)'),
                    style: TextStyle(color: statusColor),
                  ),
                ),
                const Divider(height: 1),
                SwitchListTile(
                  value: _config.socialGuardEnabled,
                  onChanged: _config.enabled
                      ? (v) => _saveConfig(_config.copyWith(socialGuardEnabled: v))
                      : null,
                  title: const Text('ตรวจจับแชทโซเชียลมีเดีย'),
                  subtitle: const Text(
                    'LINE, Messenger, WhatsApp, Telegram, IG, TikTok, SMS',
                  ),
                ),
                SwitchListTile(
                  value: _config.callGuardEnabled,
                  onChanged: _config.enabled
                      ? (v) => _saveConfig(_config.copyWith(callGuardEnabled: v))
                      : null,
                  title: const Text('เตือนเมื่อรับสายเบอร์แปลกหน้า'),
                  subtitle: const Text(
                    'แจ้งเตือนตั้งสติทันทีเมื่อเบอร์ไม่อยู่ในรายชื่อ (ไม่ตัดสาย)',
                  ),
                ),
                SwitchListTile(
                  value: _config.overlayPopupEnabled,
                  onChanged: _config.enabled
                      ? (v) => _saveConfig(_config.copyWith(overlayPopupEnabled: v))
                      : null,
                  title: const Text('เด้งการ์ด Pop-up คำถามทับหน้าจอ'),
                  subtitle: const Text(
                    'แสดงหน้าต่างคำถามให้หยุดคิด (ต้องเปิดสิทธิ์แสดงทับแอปอื่น)',
                  ),
                ),
                SwitchListTile(
                  value: _config.strangerNudgeEnabled,
                  onChanged: _config.enabled
                      ? (v) => _saveConfig(_config.copyWith(strangerNudgeEnabled: v))
                      : null,
                  title: const Text('โหมดเตือนคนแปลกหน้า (Nudge)'),
                  subtitle: const Text(
                    'เตือนเบาๆ เมื่อคนนอกรายชื่อทักมา แม้ยังไม่พบคำศัพท์มิจฉาชีพ',
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),

        // Permission Setup Checklist
        Text(
          'ตั้งค่าสิทธิ์บน Android',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 6),
        if (!isAndroid)
          const Padding(
            padding: EdgeInsets.only(bottom: 8),
            child: Text(
              'หมายเหตุ: อุปกรณ์นี้ไม่ได้รันบน Android จริง จึงแสดงรายการสิทธิ์เพื่อดูแนวทางตั้งค่า '
              'และคุณยังทดสอบ Pop-up จำลองด้านล่างได้ทันที',
              style: TextStyle(color: AppTheme.inkSoft, fontSize: 12),
            ),
          ),
        Card(
          child: Column(
            children: [
              _PermissionRow(
                title: '1. สิทธิ์แสดงแจ้งเตือนและสถานะสายโทร',
                subtitle: 'จำเป็นสำหรับเด้ง Heads-Up Notification และตรวจสายเข้า',
                granted: _perms.postNotifications && _perms.phoneState,
                actionLabel: 'ขอสิทธิ์',
                onPressed: isAndroid
                    ? () async {
                        final p = await _service.requestRuntimePermissions();
                        if (!mounted) return;
                        setState(() => _perms = p);
                      }
                    : null,
              ),
              const Divider(height: 1),
              _PermissionRow(
                title: '2. สิทธิ์อ่านแจ้งเตือนแอปแชท (Notification Access)',
                subtitle: 'จำเป็นสำหรับตรวจคำเสี่ยงจาก LINE / WhatsApp / Messenger / SMS',
                granted: _perms.notificationAccess,
                actionLabel: 'เปิดตั้งค่า',
                onPressed: isAndroid ? _service.openNotificationAccessSettings : null,
              ),
              const Divider(height: 1),
              _PermissionRow(
                title: '3. สิทธิ์แสดง Pop-up ทับหน้าจอ (Overlay)',
                subtitle: 'ช่วยให้การ์ดคำถามเด้งขึ้นมาได้ทันทีขณะกำลังคุยแชทหรือโทรศัพท์',
                granted: _perms.overlayPermission,
                actionLabel: 'เปิดตั้งค่า',
                onPressed: isAndroid ? _service.openOverlaySettings : null,
              ),
              const Divider(height: 1),
              _PermissionRow(
                title: '4. บทบาทคัดกรองสาย (Call Screening — Android 10+)',
                subtitle: 'ตรวจเบอร์แปลกได้แม่นยำขึ้นโดยไม่บันทึกประวัติโทร (ใช้ร่วมกับข้อ 1)',
                granted: _perms.callScreeningRole,
                actionLabel: 'เปิดบทบาท',
                onPressed: isAndroid
                    ? () async {
                        await _service.requestCallScreeningRole();
                        await _refreshStatusOnly();
                      }
                    : null,
              ),
              const Divider(height: 1),
              _PermissionRow(
                title: '5. (ทางเลือก) สิทธิ์ตรวจรายชื่อผู้ติดต่อ (Contacts)',
                subtitle: 'ใช้แยกคนรู้จักในเครื่องออกจากเบอร์/ชื่อแปลกหน้า (ไม่ส่งข้อมูลออก)',
                granted: _perms.contacts,
                actionLabel: 'อนุญาต',
                onPressed: isAndroid
                    ? () async {
                        final p = await _service.requestRuntimePermissions(
                          includeContacts: true,
                        );
                        if (!mounted) return;
                        setState(() => _perms = p);
                      }
                    : null,
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // Social Media App Selector
        Text(
          'แอปโซเชียลมีเดียที่ต้องการเฝ้าระวัง',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final entry in kMonitoredSocialApps.entries)
              FilterChip(
                label: Text(entry.value),
                selected: _config.watchedPackages.contains(entry.key),
                onSelected: (sel) => _togglePackage(entry.key, sel),
              ),
          ],
        ),
        const SizedBox(height: 20),

        // Interactive News-Based Simulator
        Text(
          'ทดลอง Pop-up กระตุ้นสติ (จากข่าวจริง พ.ย. 2569)',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 4),
        const Text(
          'กดเลือกสถานการณ์เพื่อทดสอบการแจ้งเตือนและหน้าต่างคำถามตั้งสติทันที',
          style: TextStyle(color: AppTheme.inkSoft, fontSize: 13),
        ),
        const SizedBox(height: 10),
        for (final s in kDemoGuardianScenarios)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Card(
              child: ListTile(
                leading: Icon(
                  s.channel == 'call'
                      ? Icons.phone_callback_outlined
                      : Icons.notifications_active_outlined,
                  color: AppTheme.danger,
                ),
                title: Text(
                  s.title,
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                ),
                subtitle: Text(s.subtitle, style: const TextStyle(fontSize: 12)),
                trailing: FilledButton(
                  key: ValueKey('sim_${s.id}'),
                  onPressed: () => _runSimulation(
                    channelType: s.channel,
                    appPackage: s.appPackage,
                    text: s.sampleText,
                  ),
                  child: const Text('จำลอง'),
                ),
              ),
            ),
          ),

        // Custom text simulation
        Card(
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'ทดสอบข้อความแชทของคุณเอง',
                  style: TextStyle(fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: _customTestController,
                  minLines: 2,
                  maxLines: 4,
                  decoration: const InputDecoration(
                    hintText:
                        'เช่น "พี่ติด ตม. ช่วยโอน 7,000 บาทก่อน" หรือ "เปิดตู้เซฟตรวจสอบทอง"',
                  ),
                ),
                const SizedBox(height: 8),
                FilledButton.icon(
                  onPressed: () {
                    final txt = _customTestController.text.trim();
                    if (txt.isEmpty) return;
                    _runSimulation(
                      channelType: 'social',
                      appPackage: 'jp.naver.line.android',
                      text: txt,
                    );
                  },
                  icon: const Icon(Icons.bolt),
                  label: const Text('ทดสอบเด้ง Pop-up คำถาม'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 18),

        // In-memory recent alerts
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'ประวัติการเตือนในรอบนี้ (${_alerts.length})',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            if (_alerts.isNotEmpty)
              TextButton(
                onPressed: () async {
                  await _service.clearRecentAlerts();
                  if (!mounted) return;
                  setState(() => _alerts = const []);
                },
                child: const Text('ล้างประวัติ'),
              ),
          ],
        ),
        if (_alerts.isEmpty)
          const Text(
            'ยังไม่มีการแจ้งเตือนในเซสชันนี้ (เก็บเฉพาะในหน่วยความจำชั่วคราว ไม่บันทึกลงดิสก์)',
            style: TextStyle(color: AppTheme.inkFaint, fontSize: 12),
          )
        else
          for (final a in _alerts)
            Card(
              child: ListTile(
                title: Text(a.headline, style: const TextStyle(fontSize: 13)),
                subtitle: Text(
                  a.matchedWords.isNotEmpty
                      ? 'คำเสี่ยง: ${a.matchedWords.join(", ")}'
                      : a.actionTip,
                  style: const TextStyle(fontSize: 12),
                ),
                trailing: TextButton(
                  onPressed: () => _showPauseDialog(a),
                  child: const Text('ดูคำถาม'),
                ),
              ),
            ),
        const SizedBox(height: 16),
        const SosBar(),
      ],
    );
  }
}

class _PermissionRow extends StatelessWidget {
  const _PermissionRow({
    required this.title,
    required this.subtitle,
    required this.granted,
    required this.actionLabel,
    required this.onPressed,
  });

  final String title;
  final String subtitle;
  final bool granted;
  final String actionLabel;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(
        granted ? Icons.check_circle : Icons.radio_button_unchecked,
        color: granted ? AppTheme.safe : AppTheme.warn,
      ),
      title: Text(title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
      subtitle: Text(subtitle, style: const TextStyle(fontSize: 12)),
      trailing: granted
          ? const Text(
              'พร้อมแล้ว',
              style: TextStyle(
                color: AppTheme.safe,
                fontWeight: FontWeight.w700,
                fontSize: 12,
              ),
            )
          : OutlinedButton(
              onPressed: onPressed,
              child: Text(actionLabel),
            ),
    );
  }
}
