import {
  DEMO_GUARDIAN_SCENARIOS,
  evaluateIncomingCallPrompt,
  evaluateSocialPausePrompt,
  GuardianScenario,
} from '@/core/reflectionPrompts';

describe('reflectionPrompts & Guardian evaluation', () => {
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

  test('triggers gentle stranger nudge for unknown sender without scam keywords', () => {
    const res = evaluateSocialPausePrompt({
      sourceLabel: 'LINE',
      text: 'สวัสดีครับ ขอสอบถามเรื่องทั่วไปหน่อยครับ',
      isKnownContact: false,
      strangerNudgeEnabled: true,
    });
    expect(res.shouldAlert).toBe(true);
    expect(res.scenario).toBe('strangerSocial');
  });

  test('evaluates unknown incoming call without blocking', () => {
    const unknown = evaluateIncomingCallPrompt({ isKnownContact: false });
    expect(unknown.shouldAlert).toBe(true);
    expect(unknown.scenario).toBe('unknownCall');

    const known = evaluateIncomingCallPrompt({
      isKnownContact: true,
      isHiddenOrPrivate: false,
    });
    expect(known.shouldAlert).toBe(false);
  });
});
