import ringData from '../data/ringStructures.json';

/**
 * Finds a verified scholarly ring-structure pairing for the currently displayed
 * mirror pair (topVerse, bottomVerse) in a given Surah.
 * Returns null if no verified scholarly entry exists.
 */
export function getRingPairInfo(surahNumber, topVerse, bottomVerse) {
  const entry = ringData[String(surahNumber)];
  if (!entry || !Array.isArray(entry.pairs)) return null;

  const minV = Math.min(topVerse, bottomVerse);
  const maxV = Math.max(topVerse, bottomVerse);

  const match = entry.pairs.find((pair) => {
    if (!Array.isArray(pair.verses) || pair.verses.length !== 2) return false;
    const [a, b] = pair.verses;
    return Math.min(a, b) === minV && Math.max(a, b) === maxV;
  });

  if (!match) return null;

  return {
    ...match,
    source: entry.source || '',
  };
}

/**
 * Returns the list of steps (0..N-1) in a Surah that have documented ring annotations.
 */
export function getAnnotatedSteps(surahNumber, totalVerses) {
  const entry = ringData[String(surahNumber)];
  if (!entry || !Array.isArray(entry.pairs)) return [];

  const steps = new Set();
  for (const pair of entry.pairs) {
    if (!Array.isArray(pair.verses) || pair.verses.length !== 2) continue;
    const [a, b] = pair.verses;
    if (a + b === totalVerses + 1) {
      steps.add(a - 1);
      steps.add(b - 1);
    }
  }
  return Array.from(steps).sort((x, y) => x - y);
}
