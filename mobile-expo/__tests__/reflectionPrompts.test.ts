import {
  DEMO_GUARDIAN_SCENARIOS,
  evaluateIncomingCallPrompt,
  evaluateSocialPausePrompt,
  GuardianScenario,
} from '@/core/reflectionPrompts';

describe('reflectionPrompts & Police-Blacklist-Only Guardian evaluation', () => {
  test('detects authority safe-cracking scam scenario', () => {
    const s = DEMO_GUARDIAN_SCENARIOS.find((x) => x.id === 'authority_safe')!;
    const res = evaluateSocialPausePrompt({
      sourceLabel: 'LINE',
      text: s.sampleText,
    });
    expect(res.shouldAlert).toBe(true);
    expect(res.scenario).toBe('authoritySafe');
    expect(res.score).toBeGreaterThanOrEqual(60);
    expect(res.questions).toHaveLength(3);
  });

  test.each<[string, string, GuardianScenario]>([
    ['virtual_kidnapping_udon', 'LINE', 'virtualKidnapping'],
    ['recovery_lost_item_scam', 'LINE', 'recoveryScam'],
    ['phone_borrow_bank_scam', 'LINE', 'phoneBorrowScam'],
    ['court_officer_impersonation', 'LINE', 'courtOfficer'],
    ['romance_ai', 'WhatsApp', 'romanceAi'],
    ['job_openchat', 'LINE', 'merchantOrJob'],
    ['sms_phishing', 'SMS (Messages)', 'smsPhishing'],
    ['cyberattack_remote', 'LINE', 'cyberattackRemote'],
  ])(
    'detects %s scenario from %s',
    (scenarioId, sourceLabel, expectedScenario) => {
      const s = DEMO_GUARDIAN_SCENARIOS.find((x) => x.id === scenarioId)!;
      const res = evaluateSocialPausePrompt({
        sourceLabel,
        text: s.sampleText,
      });
      expect(res.shouldAlert).toBe(true);
      expect(res.scenario).toBe(expectedScenario);
    }
  );

  test('alerts on email with dangerous .pdf.zip attachment and password lure', () => {
    const res = evaluateSocialPausePrompt({
      sourceLabel: 'อีเมล (Mail)',
      text: 'ส่งเอกสารแจ้งหนี้ กรุณาแตกไฟล์ รหัสเปิดไฟล์: 2569',
      attachments: ['invoice.pdf.zip'],
    });
    expect(res.shouldAlert).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(60);
    expect(res.matchedCategories).toContain('cyberattack');
  });

  test('does NOT nudge on benign unknown chat by default (strangerNudgeEnabled defaults to false)', () => {
    const res = evaluateSocialPausePrompt({
      sourceLabel: 'LINE',
      text: 'สวัสดีครับ มาส่งพัสดุหน้าหอแล้วนะครับ',
      isKnownContact: false,
    });
    expect(res.shouldAlert).toBe(false);
  });

  test('allows explicit opt-in gentle stranger nudge when user turns it on', () => {
    const res = evaluateSocialPausePrompt({
      sourceLabel: 'LINE',
      text: 'สวัสดีครับ ขอสอบถามเรื่องทั่วไปหน่อยครับ',
      isKnownContact: false,
      strangerNudgeEnabled: true,
    });
    expect(res.shouldAlert).toBe(true);
    expect(res.scenario).toBe('strangerSocial');
  });

  test('incoming call alerts ONLY on Police Blacklist or +697/+698/+699 (not every unknown call)', () => {
    const voip = evaluateIncomingCallPrompt({
      phoneNumber: '+6970981234',
      isKnownContact: false,
    });
    expect(voip.shouldAlert).toBe(true);
    expect(voip.scenario).toBe('policeBlacklistedCall');
    expect(voip.score).toBeGreaterThanOrEqual(80);

    const blacklisted = evaluateIncomingCallPrompt({
      phoneNumber: '+66998887766',
      policeBlacklist: ['099-888-7766'],
      isKnownContact: false,
    });
    expect(blacklisted.shouldAlert).toBe(true);
    expect(blacklisted.scenario).toBe('policeBlacklistedCall');

    // Realistic benign delivery rider / unknown Thai mobile — must stay quiet!
    const rider = evaluateIncomingCallPrompt({
      phoneNumber: '0891234567',
      policeBlacklist: ['099-888-7766'],
      isKnownContact: false,
    });
    expect(rider.shouldAlert).toBe(false);

    // Known contact always quiet
    const known = evaluateIncomingCallPrompt({
      phoneNumber: '0812345678',
      isKnownContact: true,
      isHiddenOrPrivate: false,
    });
    expect(known.shouldAlert).toBe(false);
  });
});
