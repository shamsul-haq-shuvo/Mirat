/**
 * Authentic Bismillah edge-case handling across all 114 Surahs:
 * 1. Surah 1 (Al-Fatiha): Bismillah IS Ayah 1. Show Bismillah curtain, keep inside Ayah 1.
 * 2. Surah 9 (At-Tawbah): No Bismillah at all. Show Surah title header on curtain, keep Ayah 1 untouched.
 * 3. Surahs 2–8 & 10–114: Show Bismillah curtain, strip leading Bismillah prefix from Ayah 1.
 */

export const BISMILLAH_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
export const TAWBAH_HEADER_ARABIC = 'سُورَةُ التَّوْبَةِ';

/**
 * Strips the leading Bismillah string returned by api.alquran.cloud `quran-uthmani`
 * edition inside Ayah 1 for Surahs other than 1 and 9.
 * Uses Unicode-aware matching so subtle harakat / alef-wasla variations are stripped cleanly.
 */
export function stripLeadingBismillah(surahNumber, ayahNumber, arabicText) {
  if (!arabicText) return { text: '', hadBismillah: false };

  // Surah 1: Bismillah IS Ayah 1 — never strip.
  // Surah 9: No Bismillah — never strip.
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) {
    return { text: arabicText, hadBismillah: false };
  }

  const trimmed = arabicText.trim();

  // Direct prefix match for standard Uthmani Bismillah variants returned by quran-uthmani
  const knownPrefixes = [
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ',
  ];

  for (const prefix of knownPrefixes) {
    if (trimmed.startsWith(prefix)) {
      const stripped = trimmed.slice(prefix.length).trim();
      return {
        text: stripped || trimmed,
        hadBismillah: Boolean(stripped),
      };
    }
  }

  // Fallback: normalize diacritics/codepoint order on the first 4 whitespace tokens
  const tokens = trimmed.split(/\s+/);
  if (tokens.length > 4) {
    const normalize = (str) =>
      str
        .normalize('NFKD')
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
        .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627');
    const firstFour = normalize(tokens.slice(0, 4).join(' '));
    if (firstFour === 'بسم الله الرحمن الرحيم') {
      return {
        text: tokens.slice(4).join(' ').trim(),
        hadBismillah: true,
      };
    }
  }

  return { text: arabicText, hadBismillah: false };
}

/**
 * Returns the curtain header configuration for a Surah.
 */
export function getCurtainMode(surah) {
  if (!surah) {
    return {
      isTawbah: false,
      arabicTitle: BISMILLAH_ARABIC,
      subtitle: 'In the name of Allah, the Entirely Merciful, the Especially Merciful',
    };
  }

  if (surah.number === 9) {
    return {
      isTawbah: true,
      arabicTitle: TAWBAH_HEADER_ARABIC,
      subtitle: 'At-Tawbah — The Repentance',
    };
  }

  return {
    isTawbah: false,
    arabicTitle: BISMILLAH_ARABIC,
    subtitle: 'In the name of Allah, the Entirely Merciful, the Especially Merciful',
  };
}
