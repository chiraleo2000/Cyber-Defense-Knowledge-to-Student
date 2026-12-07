import AsyncStorage from '@react-native-async-storage/async-storage';

import { agentOfflineReply } from '../core/agentOffline';

const PREFS_KEY = 'cko-agent-url';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class AgentService {
  private _workerUrl: string | null = null;
  public online = false;
  public checked = false;

  get workerUrl(): string | null {
    return this._workerUrl;
  }

  async loadSavedUrl(): Promise<string | null> {
    try {
      this._workerUrl = await AsyncStorage.getItem(PREFS_KEY);
    } catch {
      this._workerUrl = null;
    }
    return this._workerUrl;
  }

  async setWorkerUrl(url: string | null | undefined): Promise<void> {
    const trimmed = url?.trim();
    if (!trimmed) {
      await AsyncStorage.removeItem(PREFS_KEY);
      this._workerUrl = null;
      this.online = false;
      this.checked = false;
      return;
    }
    await AsyncStorage.setItem(PREFS_KEY, trimmed);
    this._workerUrl = trimmed;
    this.online = false;
    this.checked = false;
  }

  async statusMessage(): Promise<string> {
    if (this.checked) {
      if (!this._workerUrl) {
        return 'ยังไม่ได้ตั้งค่าผู้ช่วย AI ออนไลน์ — ระบบจะตอบด้วยคำแนะนำพื้นฐานแบบออฟไลน์แทน';
      }
      return this.online
        ? 'เชื่อมต่อผู้ช่วย AI (Pathumma) สำเร็จ — พร้อมตอบคำถาม'
        : 'ผู้ช่วย AI ออนไลน์ยังไม่พร้อม — ใช้โหมดออฟไลน์แทน';
    }

    this.checked = true;
    if (!this._workerUrl) {
      return (
        'ยังไม่ได้ตั้งค่าผู้ช่วย AI ออนไลน์ — ระบบจะตอบด้วยคำแนะนำพื้นฐานแบบออฟไลน์แทน ' +
        '(ดู worker/README.md)'
      );
    }

    try {
      const res = await fetch(this._workerUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'ping' }],
        }),
      });
      const data = (await res.json()) as Record<string, unknown>;
      if (res.ok && data?.reply != null) {
        this.online = true;
        return 'เชื่อมต่อผู้ช่วย AI (Pathumma) สำเร็จ — พร้อมตอบคำถาม';
      }
      this.online = false;
      const err = typeof data?.error === 'string' ? data.error : 'ไม่ทราบสาเหตุ';
      return `ผู้ช่วย AI ออนไลน์ยังไม่พร้อมใช้งาน (${err}) — ใช้โหมดออฟไลน์แทน`;
    } catch {
      this.online = false;
      return 'ไม่สามารถเชื่อมต่อผู้ช่วย AI ออนไลน์ได้ — ใช้โหมดออฟไลน์แทน';
    }
  }

  async reply(params: {
    userText: string;
    history: ChatMessage[];
  }): Promise<string> {
    if (this._workerUrl && this.online) {
      try {
        const res = await fetch(this._workerUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: params.history }),
        });
        const data = (await res.json()) as Record<string, unknown>;
        if (res.ok && typeof data?.reply === 'string') {
          return data.reply;
        }
      } catch {
        // Fall through to offline reply
      }
    }
    return agentOfflineReply(params.userText);
  }
}
