import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { openTel, SosBar } from '@/components/sos-bar';
import {
  AttachmentAnalysis,
  AttachmentVerdict,
} from '@/core/attachmentInspector';
import {
  LinkPhishingAnalysis,
  LinkPhishingVerdict,
} from '@/core/linkPhishingInspector';
import {
  analyzeSmsMessage,
  CATEGORY_THAI_LABELS,
  extractUrls,
  MessageChannel,
  SMS_SAMPLES,
  SmsAnalysisResult,
  SmsRiskLevel,
  SmsSample,
} from '@/core/smsScamAnalyzer';
import { AppTheme } from '@/core/theme';
import { AgentService } from '@/services/agentService';

function colorFor(level: SmsRiskLevel): string {
  if (level === 'danger') return AppTheme.danger;
  if (level === 'suspicious') return AppTheme.warn;
  return AppTheme.safe;
}

function bgFor(level: SmsRiskLevel): string {
  if (level === 'danger') return AppTheme.ribbonBg;
  if (level === 'suspicious') return AppTheme.warnBg;
  return AppTheme.safeBg;
}

function iconForLevel(level: SmsRiskLevel): keyof typeof Ionicons.glyphMap {
  if (level === 'danger') return 'shield-outline';
  if (level === 'suspicious') return 'warning-outline';
  return 'checkmark-circle-outline';
}

function factorBarColor(score: number, maxScore: number): string {
  if (score >= maxScore * 0.6) return AppTheme.danger;
  if (score > 0) return AppTheme.warn;
  return AppTheme.safe;
}

function verdictStyle(verdict: LinkPhishingVerdict): {
  color: string;
  bg: string;
  badgeText: string;
} {
  if (verdict === 'fraud') {
    return {
      color: AppTheme.danger,
      bg: AppTheme.ribbonBg,
      badgeText: '🚫 ลิงก์ฟิชชิ่ง / เข้าข่ายหลอกลวงฉ้อโกง',
    };
  }
  if (verdict === 'suspicious') {
    return {
      color: AppTheme.warn,
      bg: AppTheme.warnBg,
      badgeText: '⚠️ ลิงก์มีความเสี่ยง / ควรระวัง',
    };
  }
  return {
    color: AppTheme.safe,
    bg: AppTheme.safeBg,
    badgeText: '✅ โดเมนทางการ / ยังไม่พบสัญญาณฟิชชิ่ง',
  };
}

function FactorMeter({
  label,
  score,
  maxScore,
}: Readonly<{
  label: string;
  score: number;
  maxScore: number;
}>) {
  const pct = Math.max(0, Math.min(100, (score / maxScore) * 100));
  const barColor = factorBarColor(score, maxScore);

  return (
    <View style={styles.meterWrap}>
      <View style={styles.meterHeader}>
        <Text style={styles.meterLabel}>{label}</Text>
        <Text style={[styles.meterScore, { color: barColor }]}>
          {score}/{maxScore}
        </Text>
      </View>
      <View style={styles.meterTrack}>
        <View
          style={[
            styles.meterFill,
            { width: `${pct}%`, backgroundColor: barColor },
          ]}
        />
      </View>
    </View>
  );
}

function attachmentVerdictStyle(verdict: AttachmentVerdict): {
  color: string;
  bg: string;
  badgeText: string;
} {
  if (verdict === 'danger') {
    return {
      color: AppTheme.danger,
      bg: AppTheme.ribbonBg,
      badgeText: '🚫 ไฟล์แนบอันตราย / ห้ามเปิดหรือแตกไฟล์',
    };
  }
  if (verdict === 'suspicious') {
    return {
      color: AppTheme.warn,
      bg: AppTheme.warnBg,
      badgeText: '⚠️ ไฟล์แนบควรตรวจแหล่งที่มาก่อนเปิด',
    };
  }
  return {
    color: AppTheme.safe,
    bg: AppTheme.safeBg,
    badgeText: '✅ ไฟล์เอกสารทั่วไป',
  };
}

function parseAttachmentList(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function AttachmentRiskCard({
  item,
}: Readonly<{
  item: AttachmentAnalysis;
}>) {
  const vs = attachmentVerdictStyle(item.verdict);
  return (
    <View
      style={[
        styles.linkCard,
        { backgroundColor: vs.bg, borderColor: vs.color },
      ]}>
      <View style={styles.linkCardHeader}>
        <Text style={[styles.linkVerdictText, { color: vs.color }]}>
          {vs.badgeText}
        </Text>
        <View style={[styles.linkScorePill, { backgroundColor: vs.color }]}>
          <Text style={styles.linkScorePillText}>{item.score}/100</Text>
        </View>
      </View>

      <Text selectable style={[styles.nonClickableLinkText, { color: vs.color }]}>
        {item.fileName}
      </Text>

      {item.tags.length > 0 ? (
        <View style={styles.chipWrap}>
          {item.tags.map((tag) => (
            <View key={tag} style={[styles.tagChip, { borderColor: vs.color }]}>
              <Text style={[styles.tagChipText, { color: vs.color }]}>{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {item.reasons.length > 0 ? (
        <View style={styles.reasonList}>
          {item.reasons.map((reason) => (
            <Text key={reason} style={styles.reasonText}>
              • {reason}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function PhishingLinkCard({
  item,
}: Readonly<{
  item: LinkPhishingAnalysis;
}>) {
  const vs = verdictStyle(item.verdict);
  return (
    <View
      style={[
        styles.linkCard,
        { backgroundColor: vs.bg, borderColor: vs.color },
      ]}>
      <View style={styles.linkCardHeader}>
        <Text style={[styles.linkVerdictText, { color: vs.color }]}>
          {vs.badgeText}
        </Text>
        <View style={[styles.linkScorePill, { backgroundColor: vs.color }]}>
          <Text style={styles.linkScorePillText}>{item.score}/100</Text>
        </View>
      </View>

      <View style={[styles.nonClickableLinkBox, { borderColor: vs.color }]}>
        <Text selectable style={[styles.nonClickableLinkText, { color: vs.color }]}>
          {item.defangedUrl}
        </Text>
      </View>

      <Text style={styles.hostText}>
        โดเมนปลายทาง: {item.host || '-'} (ไม่สามารถกดเปิดลิงก์จากหน้านี้ได้)
      </Text>

      {item.tags.length > 0 ? (
        <View style={styles.chipWrap}>
          {item.tags.map((tag) => (
            <View key={tag} style={[styles.tagChip, { borderColor: vs.color }]}>
              <Text style={[styles.tagChipText, { color: vs.color }]}>{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {item.reasons.length > 0 ? (
        <View style={styles.reasonList}>
          {item.reasons.map((reason) => (
            <Text key={reason} style={styles.reasonText}>
              • {reason}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function SmsResultCard({
  result,
  aiLoading,
  aiExplanation,
  onAskAi,
  onOpenGuardian,
}: Readonly<{
  result: SmsAnalysisResult;
  aiLoading: boolean;
  aiExplanation: string | null;
  onAskAi: () => void;
  onOpenGuardian: () => void;
}>) {
  const levelColor = colorFor(result.level);
  return (
    <View
      style={[
        styles.resultCard,
        {
          backgroundColor: bgFor(result.level),
          borderColor: levelColor,
        },
      ]}>
      <View style={styles.resultHeader}>
        <Ionicons name={iconForLevel(result.level)} size={22} color={levelColor} />
        <Text style={[styles.resultLevelText, { color: levelColor }]}>
          {result.levelLabel}
        </Text>
        <View style={[styles.scoreBadge, { backgroundColor: levelColor }]}>
          <Text style={styles.scoreBadgeText}>{result.score}/100</Text>
        </View>
      </View>

      <Text style={styles.summaryText}>{result.summary}</Text>

      <View style={styles.breakdownCard}>
        <Text style={styles.breakdownTitle}>
          คะแนนแยกตาม 3 ปัจจัยหลัก (Rule-Based Breakdown)
        </Text>
        <FactorMeter
          label={`1. ผู้ส่ง / Blacklist ตำรวจ (${result.senderTypeLabel})`}
          score={result.phoneScore}
          maxScore={35}
        />
        <FactorMeter
          label="2. ลิงก์ฟิชชิ่ง / ไฟล์แนบ (.zip / .apk / นามสกุลซ้อน)"
          score={result.linkScore}
          maxScore={45}
        />
        <FactorMeter
          label="3. การใช้คำ / กลลวง / ภัยไซเบอร์"
          score={result.wordScore}
          maxScore={45}
        />
      </View>

      {result.detectedCategories.length > 0 ? (
        <View style={styles.chipWrap}>
          {result.detectedCategories.map((cat) => (
            <View key={cat} style={[styles.catChip, { borderColor: levelColor }]}>
              <Text style={styles.catChipText}>
                {CATEGORY_THAI_LABELS[cat] ?? cat}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {result.linkAnalyses.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.dangerHeading}>
            ผลกรองลิงก์ฟิชชิ่งอัตโนมัติ ({result.linkAnalyses.length} ลิงก์ — ตัดการกดลิงก์แล้ว):
          </Text>
          {result.linkAnalyses.map((item) => (
            <PhishingLinkCard key={item.rawUrl} item={item} />
          ))}
        </View>
      ) : null}

      {result.attachmentAnalyses.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.dangerHeading}>
            ผลตรวจไฟล์แนบ / .zip อัตโนมัติ ({result.attachmentAnalyses.length} ไฟล์):
          </Text>
          {result.attachmentAnalyses.map((item) => (
            <AttachmentRiskCard key={item.fileName} item={item} />
          ))}
        </View>
      ) : null}

      {result.extractedPhones.length > 0 ? (
        <Text style={styles.phoneWarn}>
          เบอร์โทรที่ฝังในข้อความ (อย่าเพิ่งโทรกลับ):{' '}
          {result.extractedPhones.join(', ')}
        </Text>
      ) : null}

      {result.redFlags.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.smallHeading}>กฎที่ตรวจพบความผิดปกติ:</Text>
          {result.redFlags.map((flag) => (
            <Text key={flag} style={styles.bulletText}>
              • {flag}
            </Text>
          ))}
        </View>
      ) : null}

      {result.reflectionQuestions.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.smallHeading}>คำถามกระตุ้นสติก่อนทำต่อ:</Text>
          {result.reflectionQuestions.map((q, i) => (
            <Text key={q} style={styles.bulletText}>
              {i + 1}) {q}
            </Text>
          ))}
        </View>
      ) : null}

      <View style={styles.actionWrap}>
        <Pressable
          onPress={onAskAi}
          disabled={aiLoading}
          style={styles.primaryBtn}>
          <Ionicons name="sparkles-outline" size={16} color={AppTheme.white} />
          <Text style={styles.primaryBtnText}>
            {aiLoading ? 'กำลังวิเคราะห์ด้วย AI…' : 'วิเคราะห์เชิงลึกด้วย AI'}
          </Text>
        </Pressable>
        <Pressable onPress={onOpenGuardian} style={styles.outlineBtn}>
          <Ionicons name="shield-outline" size={16} color={AppTheme.ink} />
          <Text style={styles.outlineBtnText}>เปิดเตือน SMS อัตโนมัติ</Text>
        </Pressable>
      </View>

      {aiExplanation ? (
        <View style={styles.aiBox}>
          <Text style={styles.smallHeading}>
            คำอธิบายเพิ่มเติมจากผู้ช่วย AI:
          </Text>
          <Text selectable style={styles.bulletText}>
            {aiExplanation}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function SmsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    text?: string;
    sender?: string;
    url?: string;
  }>();
  const agentRef = useRef(new AgentService());
  const lastAutoClipboardRef = useRef<string>('');
  const [channel, setChannel] = useState<MessageChannel>('sms');
  const [sender, setSender] = useState('');
  const [attachmentsText, setAttachmentsText] = useState('');
  const [body, setBody] = useState('');
  const [autoClipboardFilter, setAutoClipboardFilter] = useState(true);
  const [autoClipDetected, setAutoClipDetected] = useState(false);
  const [result, setResult] = useState<SmsAnalysisResult | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    void agentRef.current.loadSavedUrl();
  }, []);

  // Support automatic scanning when opened via deep link (e.g. ?text=... or ?url=...)
  useEffect(() => {
    const incomingBody = [params.text, params.url].filter(Boolean).join('\n').trim();
    const incomingSender = (params.sender ?? '').trim();
    if (incomingSender) setSender(incomingSender);
    if (incomingBody) {
      setBody(incomingBody);
      setAutoClipDetected(false);
    }
  }, [params.sender, params.text, params.url]);

  // Automatic real-time 3-Factor + Phishing + Attachment filter whenever inputs change
  useEffect(() => {
    const attachments = parseAttachmentList(attachmentsText);
    if (!sender.trim() && !body.trim() && attachments.length === 0) {
      setResult(null);
      setAiExplanation(null);
      return;
    }
    const timer = setTimeout(() => {
      setResult(analyzeSmsMessage({ body, sender, channel, attachments }));
      setAiExplanation(null);
    }, 200);
    return () => clearTimeout(timer);
  }, [attachmentsText, body, channel, sender]);

  const checkClipboardAutomatically = useCallback(async () => {
    if (!autoClipboardFilter) return;
    try {
      const hasStr = await Clipboard.hasStringAsync();
      if (!hasStr) return;
      const clip = (await Clipboard.getStringAsync()).trim();
      if (!clip || clip === lastAutoClipboardRef.current) return;

      const hasLink = extractUrls(clip).length > 0;
      const previewScore = analyzeSmsMessage({ body: clip }).score;
      if (hasLink || previewScore >= 25) {
        lastAutoClipboardRef.current = clip;
        setBody(clip);
        setAutoClipDetected(true);
      }
    } catch {
      // Ignore clipboard access restrictions cleanly
    }
  }, [autoClipboardFilter]);

  useEffect(() => {
    void checkClipboardAutomatically();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void checkClipboardAutomatically();
      }
    });
    return () => sub.remove();
  }, [checkClipboardAutomatically]);

  const applySample = (sample: SmsSample) => {
    const nextChannel: MessageChannel = sample.channel ?? 'sms';
    const nextAttachments = sample.attachments ?? [];
    setAutoClipDetected(false);
    setChannel(nextChannel);
    setSender(sample.sender);
    setAttachmentsText(nextAttachments.join(', '));
    setBody(sample.body);
    setResult(
      analyzeSmsMessage({
        body: sample.body,
        sender: sample.sender,
        channel: nextChannel,
        attachments: nextAttachments,
      })
    );
    setAiExplanation(null);
  };

  const pasteFromClipboard = async () => {
    const text = (await Clipboard.getStringAsync()).trim();
    if (!text) return;
    lastAutoClipboardRef.current = text;
    setAutoClipDetected(false);
    setBody(text);
    setResult(
      analyzeSmsMessage({
        body: text,
        sender,
        channel,
        attachments: parseAttachmentList(attachmentsText),
      })
    );
    setAiExplanation(null);
  };

  const askAiDeepAnalysis = async () => {
    if (!result || aiLoading) return;
    setAiLoading(true);
    await agentRef.current.statusMessage();
    const prompt =
      'ช่วยวิเคราะห์ SMS/ลิงก์นี้ว่าเข้าข่ายฟิชชิ่งหลอกลวงหรือฉ้อโกงหรือไม่:\n' +
      `ผู้ส่ง: ${sender.trim() || '(ไม่ระบุ)'} (${result.senderTypeLabel})\n` +
      `ข้อความ: ${body.trim()}\n` +
      `ผลกรองอัตโนมัติ: เบอร์โทร ${result.phoneScore}/35, ลิงก์ ${result.linkScore}/45, การใช้คำ ${result.wordScore}/45 ` +
      `(รวม ${result.score}/100 - ${result.levelLabel})`;

    const reply = await agentRef.current.reply({
      userText: prompt,
      history: [{ role: 'user', content: prompt }],
    });
    setAiExplanation(reply);
    setAiLoading(false);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic">
      <View style={styles.infoBanner}>
        <Text style={styles.infoBannerText}>
          🛡️ กรองป้องกันฟิชชิ่งและลิงก์ฉ้อโกงอัตโนมัติ (Rule-Based 3 ปัจจัย +
          ตรวจลิงก์บนเครื่อง 100%) — วิเคราะห์ทันทีที่พิมพ์ วาง หรือคัดลอกลิงก์จากแอปอื่น โดยไม่เปิดลิงก์จริง
        </Text>
      </View>

      <Text style={styles.title}>กรองฟิชชิ่ง ลิงก์ & ไฟล์แนบ (.zip)</Text>
      <Text style={styles.subtitle}>
        ตรวจทั้ง SMS และอีเมล: เบอร์ Blacklist ตำรวจ / +697/+698/+699 •
        ลิงก์ฟิชชิ่ง • ไฟล์แนบอันตราย (.pdf.zip, .apk, .exe, รหัสเปิดไฟล์) • ลดการเตือนมั่วกับข้อความปกติ
      </Text>

      <View style={styles.autoToggleCard}>
        <View style={styles.autoToggleTextWrap}>
          <Text style={styles.autoToggleTitle}>
            ตรวจจับลิงก์/SMS จากคลิปบอร์ดอัตโนมัติ
          </Text>
          <Text style={styles.autoToggleSub}>
            เมื่อคัดลอกลิงก์หรือ SMS แล้วกลับมาที่หน้านี้ ระบบจะกรองความเสี่ยงให้ทันทีโดยไม่ต้องกดปุ่ม
          </Text>
        </View>
        <Switch
          value={autoClipboardFilter}
          onValueChange={setAutoClipboardFilter}
          trackColor={{ true: AppTheme.accent, false: AppTheme.line }}
        />
      </View>

      {autoClipDetected ? (
        <View style={styles.autoBadge}>
          <Ionicons name="flash" size={15} color={AppTheme.accent} />
          <Text style={styles.autoBadgeText}>
            ⚡ ตรวจจับและกรองลิงก์/ข้อความจากคลิปบอร์ดอัตโนมัติแล้ว
          </Text>
        </View>
      ) : null}

      <Text style={styles.smallHeading}>ตัวอย่าง SMS / ฟิชชิ่งสำหรับทดลอง</Text>
      <View style={styles.chipWrap}>
        {SMS_SAMPLES.map((s) => (
          <Pressable
            key={s.label}
            onPress={() => applySample(s)}
            style={styles.sampleChip}>
            <Text style={styles.sampleChipText}>{s.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <View style={styles.liveRow}>
          <View style={styles.liveDot} />
          <Text style={styles.liveLabel}>
            โหมดกรองฟิชชิ่งอัตโนมัติทำงานอยู่ (พิมพ์หรือวางข้อความแล้วผลขึ้นทันที)
          </Text>
        </View>

        <View style={styles.channelRow}>
          <Pressable
            onPress={() => setChannel('sms')}
            style={[
              styles.channelChip,
              channel === 'sms' && styles.channelChipActive,
            ]}>
            <Text
              style={[
                styles.channelChipText,
                channel === 'sms' && styles.channelChipTextActive,
              ]}>
              SMS
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setChannel('email')}
            style={[
              styles.channelChip,
              channel === 'email' && styles.channelChipActive,
            ]}>
            <Text
              style={[
                styles.channelChipText,
                channel === 'email' && styles.channelChipTextActive,
              ]}>
              อีเมล (Mail)
            </Text>
          </Pressable>
        </View>

        <Text style={styles.inputLabel}>
          {channel === 'email'
            ? 'อีเมลผู้ส่ง (ปัจจัยที่ 1)'
            : 'เบอร์โทร หรือ ชื่อผู้ส่ง (ปัจจัยที่ 1)'}
        </Text>
        <TextInput
          value={sender}
          onChangeText={setSender}
          placeholder={
            channel === 'email'
              ? 'เช่น billing@kbank-notice-th.xyz หรือ registrar@ku.ac.th'
              : 'เช่น +6970981234, 0981234567 หรือ KBank'
          }
          placeholderTextColor={AppTheme.inkFaint}
          style={styles.input}
        />

        <Text style={styles.inputLabel}>
          ชื่อไฟล์แนบ (ถ้ามี — คั่นด้วยเครื่องหมายจุลภาค)
        </Text>
        <TextInput
          value={attachmentsText}
          onChangeText={setAttachmentsText}
          placeholder="เช่น ใบแจ้งหนี้.pdf.zip, statement.zip, report.pdf"
          placeholderTextColor={AppTheme.inkFaint}
          style={styles.input}
        />

        <Text style={styles.inputLabel}>
          ข้อความ SMS หรือ URL ที่ต้องการกรอง (ปัจจัยที่ 2 และ 3)
        </Text>
        <TextInput
          value={body}
          onChangeText={(next) => {
            setAutoClipDetected(false);
            setBody(next);
          }}
          multiline
          numberOfLines={4}
          placeholder="วางข้อความ SMS หรือลิงก์ที่น่าสงสัยที่นี่ ระบบจะตรวจให้ทันที (ห้ามกดลิงก์จริง)"
          placeholderTextColor={AppTheme.inkFaint}
          textAlignVertical="top"
          style={[styles.input, styles.bodyInput]}
        />

        <View style={styles.actionWrap}>
          <Pressable onPress={pasteFromClipboard} style={styles.outlineBtn}>
            <Ionicons name="clipboard-outline" size={16} color={AppTheme.ink} />
            <Text style={styles.outlineBtnText}>วางจากคลิปบอร์ด</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setSender('');
              setAttachmentsText('');
              setBody('');
              setAutoClipDetected(false);
              setResult(null);
              setAiExplanation(null);
            }}
            style={styles.textBtn}>
            <Text style={styles.textBtnLabel}>ล้างข้อความ</Text>
          </Pressable>
        </View>
      </View>

      {result ? (
        <SmsResultCard
          result={result}
          aiLoading={aiLoading}
          aiExplanation={aiExplanation}
          onAskAi={askAiDeepAnalysis}
          onOpenGuardian={() => router.push('/guardian')}
        />
      ) : null}

      <View style={styles.card}>
        <Text style={styles.smallHeading}>
          ช่องทางแจ้งบล็อก SMS มิจฉาชีพและเครื่องมือเสริม
        </Text>
        <Text style={styles.bulletText}>
          • แอปภาครัฐ DE-fence (กัน-ก่อน-ลวง) โดย MDES เชื่อมฐานข้อมูล AOC 1441{'\n'}
          • เว็บไซต์ AI ตรวจ SMS: CheckScam (มทร.ล้านนา){'\n'}
          • ลูกค้า AIS แจ้งเบอร์/SMS มิจฉาชีพฟรีผ่าน *1185# หรือแชทบอทอุ่นใจ
        </Text>
        <Pressable
          onPress={() => openTel(`tel:${encodeURIComponent('*1185#')}`)}
          style={styles.aisBtn}>
          <Ionicons name="call" size={15} color={AppTheme.accent} />
          <Text style={styles.aisBtnText}>โทร *1185# (แจ้ง SMS AIS)</Text>
        </Pressable>
        <SosBar />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppTheme.surface2,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  infoBanner: {
    backgroundColor: AppTheme.infoBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  infoBannerText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
    color: AppTheme.ink,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: AppTheme.ink,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: AppTheme.inkSoft,
  },
  autoToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: AppTheme.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  autoToggleTextWrap: {
    flex: 1,
    gap: 2,
  },
  autoToggleTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  autoToggleSub: {
    fontSize: 12,
    lineHeight: 17,
    color: AppTheme.inkSoft,
  },
  autoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.accentSoft,
    borderColor: AppTheme.accent,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  autoBadgeText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: AppTheme.accent,
  },
  smallHeading: {
    fontSize: 13.5,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sampleChip: {
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  sampleChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: AppTheme.ink,
  },
  card: {
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 14,
    gap: 10,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppTheme.safe,
  },
  liveLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: AppTheme.safe,
  },
  channelRow: {
    flexDirection: 'row',
    gap: 8,
  },
  channelChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AppTheme.line,
    backgroundColor: AppTheme.white,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  channelChipActive: {
    backgroundColor: AppTheme.accent,
    borderColor: AppTheme.accent,
  },
  channelChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AppTheme.inkSoft,
  },
  channelChipTextActive: {
    color: AppTheme.white,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AppTheme.inkSoft,
  },
  input: {
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: AppTheme.ink,
  },
  bodyInput: {
    minHeight: 96,
  },
  actionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.accent,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  primaryBtnText: {
    color: AppTheme.white,
    fontSize: 13.5,
    fontWeight: '700',
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  outlineBtnText: {
    color: AppTheme.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  textBtn: {
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  textBtnLabel: {
    color: AppTheme.inkSoft,
    fontSize: 13,
    fontWeight: '600',
  },
  resultCard: {
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultLevelText: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '800',
  },
  scoreBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreBadgeText: {
    color: AppTheme.white,
    fontSize: 12,
    fontWeight: '800',
  },
  summaryText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: AppTheme.ink,
  },
  breakdownCard: {
    backgroundColor: AppTheme.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
    gap: 8,
  },
  breakdownTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppTheme.ink,
  },
  meterWrap: {
    gap: 3,
  },
  meterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  meterLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: AppTheme.ink,
  },
  meterScore: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  meterTrack: {
    height: 6,
    borderRadius: 6,
    backgroundColor: AppTheme.surface2,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 6,
  },
  catChip: {
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  catChipText: {
    fontSize: 11.5,
    color: AppTheme.ink,
  },
  sectionBlock: {
    gap: 6,
  },
  dangerHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: AppTheme.danger,
  },
  linkCard: {
    borderRadius: 12,
    borderWidth: 1.2,
    padding: 10,
    gap: 6,
  },
  linkCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  linkVerdictText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '800',
  },
  linkScorePill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  linkScorePillText: {
    color: AppTheme.white,
    fontSize: 11,
    fontWeight: '800',
  },
  nonClickableLinkBox: {
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  nonClickableLinkText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  hostText: {
    fontSize: 11.5,
    color: AppTheme.inkSoft,
    fontWeight: '600',
  },
  tagChip: {
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  reasonList: {
    gap: 2,
  },
  reasonText: {
    fontSize: 12,
    lineHeight: 17,
    color: AppTheme.ink,
  },
  phoneWarn: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AppTheme.warn,
  },
  bulletText: {
    fontSize: 13,
    lineHeight: 19,
    color: AppTheme.ink,
  },
  aiBox: {
    backgroundColor: AppTheme.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
    gap: 6,
  },
  aisBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  aisBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AppTheme.ink,
  },
});
