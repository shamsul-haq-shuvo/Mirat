import { stripLeadingBismillah } from '../utils/bismillah';

const API_BASE = 'https://api.alquran.cloud/v1';
const CATALOG_CACHE_KEY = 'qma_surah_catalog_v1';
const SURAH_CACHE_PREFIX = 'qma_surah_data_v1_';

const memorySurahCache = new Map();
let memoryCatalogCache = null;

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

/**
 * Fetches the authentic metadata list of all 114 Surahs.
 * Cached in memory and localStorage for instant repeat loads.
 */
export async function fetchSurahCatalog() {
  if (memoryCatalogCache) return memoryCatalogCache;

  const stored = readStorage(CATALOG_CACHE_KEY);
  if (Array.isArray(stored) && stored.length === 114) {
    memoryCatalogCache = stored;
    return stored;
  }

  const res = await fetch(`${API_BASE}/surah`);
  if (!res.ok) {
    throw new Error(`Failed to fetch Surah catalog (HTTP ${res.status})`);
  }

  const json = await res.json();
  if (!json || json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error('Unexpected response format from api.alquran.cloud');
  }

  memoryCatalogCache = json.data;
  writeStorage(CATALOG_CACHE_KEY, json.data);
  return json.data;
}

/**
 * Fetches authentic Arabic (quran-uthmani), English (en.sahih), and Bangla (bn.bengali)
 * in a SINGLE API call per Surah and caches the normalized result.
 */
export async function fetchSurahBundle(surahNumber) {
  const num = Number(surahNumber);
  if (memorySurahCache.has(num)) {
    return memorySurahCache.get(num);
  }

  const stored = readStorage(`${SURAH_CACHE_PREFIX}${num}`);
  if (stored && Array.isArray(stored.ayahs) && stored.ayahs.length > 0) {
    memorySurahCache.set(num, stored);
    return stored;
  }

  const res = await fetch(
    `${API_BASE}/surah/${num}/editions/quran-uthmani,en.sahih,bn.bengali`
  );
  if (!res.ok) {
    throw new Error(`Failed to load Surah ${num} (HTTP ${res.status})`);
  }

  const json = await res.json();
  if (!json || json.code !== 200 || !Array.isArray(json.data) || json.data.length < 3) {
    throw new Error(`Incomplete edition data returned for Surah ${num}`);
  }

  const [arabicEdition, englishEdition, banglaEdition] = json.data;

  const ayahs = arabicEdition.ayahs.map((ayah, idx) => {
    const { text: cleanArabic, hadBismillah } = stripLeadingBismillah(
      num,
      ayah.numberInSurah,
      ayah.text
    );

    return {
      numberInSurah: ayah.numberInSurah,
      globalNumber: ayah.number,
      arabic: cleanArabic,
      rawArabic: ayah.text,
      hadStrippedBismillah: hadBismillah,
      english: englishEdition.ayahs[idx]?.text ?? '',
      bangla: banglaEdition.ayahs[idx]?.text ?? '',
      juz: ayah.juz,
      page: ayah.page,
      sajda: Boolean(ayah.sajda),
    };
  });

  const bundle = {
    number: arabicEdition.number,
    name: arabicEdition.name,
    englishName: arabicEdition.englishName,
    englishNameTranslation: arabicEdition.englishNameTranslation,
    revelationType: arabicEdition.revelationType,
    numberOfAyahs: arabicEdition.numberOfAyahs,
    ayahs,
  };

  memorySurahCache.set(num, bundle);
  writeStorage(`${SURAH_CACHE_PREFIX}${num}`, bundle);
  return bundle;
}
