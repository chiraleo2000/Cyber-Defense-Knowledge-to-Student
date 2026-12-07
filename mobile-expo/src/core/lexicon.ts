import scamRules from '../../assets/scam-rules.json';

export interface LexiconCategory {
  key: string;
  weight: number;
  words: readonly string[];
}

export interface ScanHit {
  start: number;
  end: number;
  categoryKey: string;
  word: string;
  length: number;
}

export interface ScanResult {
  score: number;
  hits: ScanHit[];
  categoriesHit: Set<string>;
}

export const LEXICON: readonly LexiconCategory[] = scamRules.lexicon;
export const EDIT_SOFTWARE_HINTS: readonly string[] = scamRules.editSoftwareHints;

/**
 * Same scoring and longest-first overlap-dropping highlight rules as Flutter `scanMessage` and webapp `runScanOn`.
 */
export function scanMessage(
  raw: string,
  lexicon: readonly LexiconCategory[] = LEXICON
): ScanResult {
  if (!raw.trim()) {
    return { score: 0, hits: [], categoriesHit: new Set() };
  }

  const spans: ScanHit[] = [];
  const categoriesHit = new Set<string>();
  let score = 0;

  for (const cat of lexicon) {
    let catHit = false;
    for (const word of cat.words) {
      let idx = raw.indexOf(word);
      while (idx !== -1) {
        spans.push({
          start: idx,
          end: idx + word.length,
          categoryKey: cat.key,
          word,
          length: word.length,
        });
        catHit = true;
        idx = raw.indexOf(word, idx + 1);
      }
    }
    if (catHit) {
      score += cat.weight;
      categoriesHit.add(cat.key);
    }
  }

  if (score > 100) score = 100;

  spans.sort((a, b) => b.length - a.length);
  const chosen: ScanHit[] = [];
  for (const s of spans) {
    const overlaps = chosen.some((c) => s.start < c.end && c.start < s.end);
    if (!overlaps) chosen.push(s);
  }
  chosen.sort((a, b) => a.start - b.start);

  return { score, hits: chosen, categoriesHit };
}
