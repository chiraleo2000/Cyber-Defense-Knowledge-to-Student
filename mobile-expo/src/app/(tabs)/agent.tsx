import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppTheme } from '@/core/theme';
import { AgentService, ChatMessage } from '@/services/agentService';

const SUGGESTIONS = [
  'มีคนโทรขู่ว่าจับตัวลูกหลานไปเพราะติดหนี้พนัน เรียกเงินไถ่ตัว 1 แสน ต้องทำยังไง',
  'โพสต์ตามรถหายในโซเชียล แล้วมีคนอ้างเป็นตำรวจโทรให้โอนค่าไถ่คืน เชื่อได้ไหม',
  'มีคนโทรมาอ้างเป็นนิติกรศาล บอกว่าไม่ได้ไปตามนัดและจะให้คนมาหาที่บ้าน ต้องทำยังไง',
  'มีคนโทรมาอ้างเป็นตำรวจ บอกว่าฉันพัวพันคดีฟอกเงิน ต้องทำยังไง',
  'แฟนออนไลน์ที่ไม่เคยเจอตัวขอยืมเงินด่วน เชื่อได้ไหม',
  'มีคนชวนลงทุนบอกว่าได้กำไรแน่นอน 20% ต่อเดือน น่าเชื่อถือไหม',
] as const;

interface ChatBubble extends ChatMessage {
  id: string;
}

export default function AgentScreen() {
  const serviceRef = useRef(new AgentService());
  const nextIdRef = useRef(0);
  const [urlInput, setUrlInput] = useState('');
  const [status, setStatus] = useState('กำลังโหลด…');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [log, setLog] = useState<ChatBubble[]>([]);

  useEffect(() => {
    let active = true;
    void (async () => {
      const saved = await serviceRef.current.loadSavedUrl();
      if (!active) return;
      setUrlInput(saved ?? '');
      const msg = await serviceRef.current.statusMessage();
      if (active) setStatus(msg);
    })();
    return () => {
      active = false;
    };
  }, []);

  const saveUrl = async () => {
    await serviceRef.current.setWorkerUrl(urlInput);
    const msg = await serviceRef.current.statusMessage();
    setStatus(msg);
  };

  const nextMsgId = () => {
    nextIdRef.current += 1;
    return `msg-${nextIdRef.current}`;
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatBubble = {
      id: nextMsgId(),
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...log, userMsg];
    setSending(true);
    setInput('');
    setLog([
      ...nextHistory,
      { id: nextMsgId(), role: 'assistant', content: 'กำลังพิมพ์…' },
    ]);

    const reply = await serviceRef.current.reply({
      userText: trimmed,
      history: nextHistory.slice(-10).map(({ role, content }) => ({
        role,
        content,
      })),
    });

    setLog([...nextHistory, { id: nextMsgId(), role: 'assistant', content: reply }]);
    setSending(false);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.title}>ผู้ช่วย AI</Text>
      <Text style={styles.subtitle}>
        พิมพ์อธิบายสถานการณ์ที่สงสัย — ไม่ใช่บริการฉุกเฉิน หากอันตรายให้โทร 1441/191
      </Text>

      <View style={styles.statusCard}>
        <Text style={styles.statusText}>{status}</Text>
      </View>

      <TextInput
        value={urlInput}
        onChangeText={setUrlInput}
        placeholder="Pathumma worker URL (ไม่บังคับ) เช่น https://…workers.dev/chat"
        placeholderTextColor={AppTheme.inkFaint}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.singleInput}
      />

      <Pressable onPress={saveUrl} style={styles.outlineBtn}>
        <Text style={styles.outlineBtnText}>
          บันทึก URL / ตรวจสอบการเชื่อมต่อ
        </Text>
      </Pressable>

      <Text style={styles.piiWarning}>
        ห้ามพิมพ์เลขบัตรประชาชน เลขบัญชี หรือ OTP ในแชทนี้
      </Text>

      <View style={styles.suggestList}>
        {SUGGESTIONS.map((q) => (
          <Pressable
            key={q}
            onPress={() => send(q)}
            style={styles.suggestBtn}>
            <Text style={styles.suggestText}>{q}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.chatLog}>
        {log.map((bubble) => {
          const isUser = bubble.role === 'user';
          return (
            <View
              key={bubble.id}
              style={[
                styles.bubble,
                isUser ? styles.userBubble : styles.botBubble,
              ]}>
              <Text
                selectable
                style={[
                  styles.bubbleText,
                  { color: isUser ? AppTheme.white : AppTheme.ink },
                ]}>
                {bubble.content}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.composerRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          multiline
          placeholder="พิมพ์คำถามหรืออธิบายสถานการณ์…"
          placeholderTextColor={AppTheme.inkFaint}
          style={styles.composerInput}
        />
        <Pressable
          onPress={() => send(input)}
          disabled={sending}
          style={[styles.sendBtn, sending && styles.disabledBtn]}>
          <Text style={styles.sendBtnText}>ส่ง</Text>
        </Pressable>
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
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: AppTheme.ink,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: AppTheme.inkSoft,
  },
  statusCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.line,
    padding: 12,
  },
  statusText: {
    fontSize: 12.5,
    color: AppTheme.inkSoft,
  },
  singleInput: {
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: AppTheme.ink,
  },
  outlineBtn: {
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  outlineBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppTheme.ink,
  },
  piiWarning: {
    fontSize: 12.5,
    color: AppTheme.danger,
    fontWeight: '700',
  },
  suggestList: {
    gap: 6,
  },
  suggestBtn: {
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 10,
    padding: 10,
  },
  suggestText: {
    fontSize: 13,
    color: AppTheme.ink,
  },
  chatLog: {
    gap: 8,
    marginVertical: 4,
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: AppTheme.accent,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.white,
    borderWidth: 1,
    borderColor: AppTheme.line,
  },
  bubbleText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  composerInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: AppTheme.ink,
  },
  sendBtn: {
    backgroundColor: AppTheme.accent,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  sendBtnText: {
    color: AppTheme.white,
    fontWeight: '700',
    fontSize: 14,
  },
  disabledBtn: {
    opacity: 0.6,
  },
});
