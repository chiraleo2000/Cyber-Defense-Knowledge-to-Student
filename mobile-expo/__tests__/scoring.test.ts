import { adviceFor, scoreWeighted, tierFor } from '@/core/scoring';

describe('scoring utilities', () => {
  test('tierFor maps score ranges accurately', () => {
    expect(tierFor(0).tier).toBe('safe');
    expect(tierFor(29).tier).toBe('safe');
    expect(tierFor(30).tier).toBe('watch');
    expect(tierFor(59).tier).toBe('watch');
    expect(tierFor(60).tier).toBe('high');
    expect(tierFor(79).tier).toBe('high');
    expect(tierFor(80).tier).toBe('critical');
    expect(tierFor(100).tier).toBe('critical');
  });

  test('adviceFor returns non-empty guidance for each tier', () => {
    expect(adviceFor(10).length).toBeGreaterThan(0);
    expect(adviceFor(45).length).toBeGreaterThan(0);
    expect(adviceFor(70).length).toBeGreaterThan(0);
    expect(adviceFor(95).some((line) => line.includes('1441'))).toBe(true);
  });

  test('scoreWeighted sums selected weights and clamps 0..100', () => {
    expect(scoreWeighted([20, 30, 70], [true, false, false])).toBe(20);
    expect(scoreWeighted([20, 30, 70], [true, true, true])).toBe(100);
    expect(scoreWeighted([20, 30], [false, false])).toBe(0);
  });
});
