import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import BismillahCurtain from './components/BismillahCurtain';
import SplitReader from './components/SplitReader';
import SurahCatalog from './components/SurahCatalog';
import TranslationToggle from './components/TranslationToggle';
import { fetchAsbabForSurah } from './services/asbabApi';
import { fetchSurahBundle, fetchSurahCatalog } from './services/quranApi';

const TRANSLATION_STORAGE_KEY = 'qma_translation_mode_v1';
const MIN_CURTAIN_MS = 950;
const SPLIT_ANIM_MS = 860;

function getInitialTranslationMode() {
  try {
    const saved = window.localStorage.getItem(TRANSLATION_STORAGE_KEY);
    if (saved === 'en' || saved === 'bn' || saved === 'none') {
      return saved;
    }
  } catch {
    // Ignore storage issues
  }
  return 'en';
}

export default function App() {
  const [surahs, setSurahs] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const [selectedSurahMeta, setSelectedSurahMeta] = useState(null);
  const [activeSurahData, setActiveSurahData] = useState(null);
  const [asbabMap, setAsbabMap] = useState({});
  const [surahError, setSurahError] = useState('');

  // Curtain transition phases: 'idle' | 'holding' | 'splitting'
  const [curtainPhase, setCurtainPhase] = useState('idle');
  const [translationMode, setTranslationMode] = useState(getInitialTranslationMode);

  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  // Load 114 Surah catalog on mount
  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const list = await fetchSurahCatalog();
      setSurahs(list);
    } catch (err) {
      setCatalogError(err?.message || 'Could not reach api.alquran.cloud. Please try again.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Persist translation toggle choice
  const handleTranslationChange = useCallback((mode) => {
    setTranslationMode(mode);
    try {
      window.localStorage.setItem(TRANSLATION_STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  // Load language-matched revelation context whenever translation mode or active Surah changes
  useEffect(() => {
    if (!activeSurahData) return;
    let cancelled = false;
    const contextLang = translationMode === 'bn' ? 'bn' : 'en';

    fetchAsbabForSurah(activeSurahData.number, contextLang).then((map) => {
      if (!cancelled) {
        setAsbabMap(map || {});
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeSurahData, translationMode]);

  // Select a Surah: show Bismillah (or At-Tawbah header) curtain while fetching
  const handleSelectSurah = useCallback(
    async (surahMeta) => {
      clearTimers();
      setSelectedSurahMeta(surahMeta);
      setSurahError('');
      setAsbabMap({});
      setCurtainPhase('holding');

      const startTime = Date.now();
      const contextLang = translationMode === 'bn' ? 'bn' : 'en';

      try {
        // Fetch Quran bundle and verified revelation context concurrently
        const [bundle, asbab] = await Promise.all([
          fetchSurahBundle(surahMeta.number),
          fetchAsbabForSurah(surahMeta.number, contextLang),
        ]);

        const elapsed = Date.now() - startTime;
        const waitMs = Math.max(0, MIN_CURTAIN_MS - elapsed);

        const t1 = window.setTimeout(() => {
          setActiveSurahData(bundle);
          setAsbabMap(asbab || {});
          setCurtainPhase('splitting');

          const t2 = window.setTimeout(() => {
            setCurtainPhase('idle');
          }, SPLIT_ANIM_MS);
          timersRef.current.push(t2);
        }, waitMs);

        timersRef.current.push(t1);
      } catch (err) {
        setCurtainPhase('idle');
        setSurahError(err?.message || 'Failed to load Surah verses. Please check your connection.');
      }
    },
    [translationMode]
  );

  const handleBackToCatalog = useCallback(() => {
    clearTimers();
    setCurtainPhase('idle');
    setActiveSurahData(null);
    setSelectedSurahMeta(null);
    setSurahError('');
    setAsbabMap({});
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#071F18] text-[#F4ECD8]">
      {/* Active Split-Screen Reader */}
      {activeSurahData ? (
        <SplitReader
          surahData={activeSurahData}
          asbabMap={asbabMap}
          translationMode={translationMode}
          onBack={handleBackToCatalog}
        />
      ) : (
        /* Landing Catalog View */
        <SurahCatalog
          surahs={surahs}
          loading={catalogLoading}
          error={catalogError}
          onRetry={loadCatalog}
          onSelectSurah={handleSelectSurah}
        />
      )}

      {/* Surah Fetch Error Banner (if a Surah fails to load) */}
      {surahError && !activeSurahData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020A07]/82 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[#C9A84C]/40 bg-[#071F18] p-6 text-center shadow-2xl">
            <h2 className="font-serif text-xl text-[#F4ECD8]">Could Not Open Surah</h2>
            <p className="mt-2 text-sm text-[#DDD3BC]/80">{surahError}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleBackToCatalog}
                className="rounded-full border border-[#C9A84C]/35 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#DDD3BC] transition hover:border-[#E3C567]"
              >
                Back
              </button>
              {selectedSurahMeta && (
                <button
                  type="button"
                  onClick={() => handleSelectSurah(selectedSurahMeta)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A84C] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#051611] transition hover:bg-[#E3C567]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Ornate Bismillah / At-Tawbah Curtain Overlay */}
      <BismillahCurtain surah={selectedSurahMeta} phase={curtainPhase} />

      {/* Persistent Bottom-Right Translation Toggle */}
      <TranslationToggle value={translationMode} onChange={handleTranslationChange} />
    </div>
  );
}
