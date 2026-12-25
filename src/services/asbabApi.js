/**
 * Authentic Shan-e-Nuzool (Asbab al-Nuzul) & Bangla Tafsir context service.
 * Source: spa5k/tafsir_api static CDN.
 *
 * Strict authenticity policy:
 * - English mode: Al-Wahidi's Asbab al-Nuzul (`en-asbab-al-nuzul-by-al-wahidi`).
 * - Bangla mode: Authentic Bangla Tafsir (`bn-tafsir-abu-bakr-zakaria`, King Fahd Quran Printing Complex),
 *   since `spa5k/tafsir_api` does not carry a dedicated Bangla translation of Al-Wahidi.
 * - Never invent or generate fallback text. HTTP 404 or empty entries simply yield no badge.
 * - Cached per Surah and language in memory and localStorage.
 */

const BASE_CDN = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir';

const EDITIONS = {
  en: {
    slug: 'en-asbab-al-nuzul-by-al-wahidi',
    cachePrefix: 'qma_asbab_en_v1_',
    badgeLabel: 'Shan-e-Nuzool',
    modalHeader: 'Shan-e-Nuzool · Asbab al-Nuzul',
    attribution:
      'Asbab al-Nuzul by Ali ibn Ahmad al-Wahidi (d. 468 AH / 1075 CE), translated by Mokrane Guezzou — served via spa5k/tafsir_api',
    note: '',
  },
  bn: {
    slug: 'bn-tafsir-abu-bakr-zakaria',
    cachePrefix: 'qma_asbab_bn_v1_',
    badgeLabel: 'শানে নুযূল / তাফসীর',
    modalHeader: 'শানে নুযূল ও তাফসীর (বাংলা)',
    attribution:
      'তাফসীর আবু বকর যাকারিয়া — কিং ফাহাদ কুরআন প্রিন্টিং কমপ্লেক্স (served via spa5k/tafsir_api)',
    note: 'নোট: Al-Wahidi-এর স্বতন্ত্র বাংলা অনুবাদ এই API-তে নেই; তাই এখানে প্রামাণ্য বাংলা তাফসীর ও নাযিলের প্রেক্ষাপট দেখানো হচ্ছে।',
  },
};

const memoryCache = new Map();

function readStorage(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getAsbabMeta(mode) {
  return mode === 'bn' ? EDITIONS.bn : EDITIONS.en;
}

/**
 * Normalizes both `{ ayahs: [...] }` and direct `[...]` JSON shapes from spa5k/tafsir_api.
 */
function parseTafsirPayload(data) {
  const list = Array.isArray(data)
    ? data
    : data && Array.isArray(data.ayahs)
      ? data.ayahs
      : [];

  const map = {};
  for (const entry of list) {
    const ayahNum = Number(entry?.ayah);
    const text = typeof entry?.text === 'string' ? entry.text.trim() : '';
    if (Number.isFinite(ayahNum) && ayahNum > 0 && text.length > 0) {
      map[String(ayahNum)] = text;
    }
  }
  return map;
}

/**
 * Fetches verified revelation context / tafsir entries for a Surah in the active language.
 * Returns `{}` if unavailable (404 / empty / network error) without throwing.
 */
export async function fetchAsbabForSurah(surahNumber, mode = 'en') {
  const langKey = mode === 'bn' ? 'bn' : 'en';
  const edition = EDITIONS[langKey];
  const num = Number(surahNumber);
  const memKey = `${langKey}:${num}`;

  if (memoryCache.has(memKey)) {
    return memoryCache.get(memKey);
  }

  const stored = readStorage(`${edition.cachePrefix}${num}`);
  if (stored && typeof stored === 'object') {
    memoryCache.set(memKey, stored);
    return stored;
  }

  try {
    const res = await fetch(`${BASE_CDN}/${edition.slug}/${num}.json`);
    if (!res.ok) {
      const empty = {};
      memoryCache.set(memKey, empty);
      if (res.status === 404) {
        writeStorage(`${edition.cachePrefix}${num}`, empty);
      }
      return empty;
    }

    const data = await res.json();
    const map = parseTafsirPayload(data);

    memoryCache.set(memKey, map);
    writeStorage(`${edition.cachePrefix}${num}`, map);
    return map;
  } catch {
    // Graceful silence: never fabricate notes or block the reader
    return {};
  }
}

export const ASBAB_ATTRIBUTION = EDITIONS.en.attribution;
