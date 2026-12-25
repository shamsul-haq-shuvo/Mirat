import { useMemo, useState } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import { GeometricLattice, OrnamentalDivider } from './IslamicPattern';

/**
 * Landing view displaying all 114 Surahs as tactile, bubbly medallion icons
 * arranged in a responsive grid with instant search by name or number.
 */
export default function SurahCatalog({ surahs, loading, error, onRetry, onSelectSurah }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return surahs;

    return surahs.filter((s) => {
      return (
        String(s.number) === q ||
        String(s.number).includes(q) ||
        s.englishName?.toLowerCase().includes(q) ||
        s.englishNameTranslation?.toLowerCase().includes(q) ||
        s.name?.includes(query.trim()) ||
        s.revelationType?.toLowerCase().includes(q)
      );
    });
  }, [surahs, query]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[radial-gradient(ellipse_85%_60%_at_50%_0%,#14392C_0%,#0A241B_48%,#04120E_100%)]">
      <GeometricLattice opacity={0.055} />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* Hero Header */}
        <header className="mx-auto max-w-2xl text-center">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.32em] text-[#E3C567]/85">
            Ring Composition · Mirrored Reading
          </p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#F4ECD8] sm:text-5xl md:text-[54px]">
            Mirat
          </h1>
          <p
            dir="rtl"
            lang="ar"
            className="quran-arabic mt-1 text-2xl text-[#E3C567]/90 sm:text-3xl"
          >
            ٱلْقُرْآنُ ٱلْكَرِيمُ
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#DDD3BC]/75 sm:text-[15px]">
            Select any Surah to unfold its opening and closing verses together in a symmetric
            split-screen journey toward the center.
          </p>

          <OrnamentalDivider opacity={0.5} className="mx-auto mt-6 max-w-sm" />
        </header>

        {/* Search Bar */}
        <div className="mx-auto mt-7 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A84C]/80" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Surah by name, meaning, or number..."
              aria-label="Search Surahs"
              className="w-full rounded-full border border-[#C9A84C]/30 bg-[#051812]/80 py-3 pl-11 pr-10 text-sm text-[#F4ECD8] placeholder-[#A8B5A8]/65 shadow-[0_8px_24px_rgba(0,0,0,0.3)] backdrop-blur-md transition focus:border-[#E3C567]/75 focus:outline-none focus:ring-2 focus:ring-[#C9A84C]/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#A8B5A8] transition hover:text-[#F4ECD8]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {!loading && !error && (
            <p className="mt-2.5 text-center text-[11px] tracking-[0.14em] text-[#A8B5A8]/70 uppercase">
              {filtered.length} of {surahs.length} Surahs
            </p>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 18 }).map((_, idx) => (
              <div
                key={idx}
                className="mx-auto aspect-square w-full max-w-[168px] animate-pulse rounded-full border border-[#C9A84C]/15 bg-[#0D2B21]/60"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mx-auto mt-14 max-w-md rounded-2xl border border-[#C9A84C]/35 bg-[#071F18]/90 p-7 text-center shadow-xl">
            <p className="font-serif text-xl text-[#F4ECD8]">Unable to Load Surahs</p>
            <p className="mt-2 text-sm text-[#DDD3BC]/75">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C9A84C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#051611] transition hover:bg-[#E3C567]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* 114 Bubbly Medallion Grid */}
        {!loading && !error && filtered.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filtered.map((surah) => {
              const isMeccan = surah.revelationType === 'Meccan';
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => onSelectSurah(surah)}
                  className="medallion-card group relative mx-auto flex aspect-square w-full max-w-[172px] flex-col items-center justify-center rounded-full p-3.5 text-center"
                >
                  {/* Subtle inner filigree ring */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] rounded-full border border-dashed border-[#C9A84C]/18 transition-colors duration-300 group-hover:border-[#E3C567]/45"
                  />

                  {/* Top subtle number */}
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-[#E3C567]/90">
                    {surah.number}
                  </span>

                  {/* Arabic name */}
                  <span
                    dir="rtl"
                    lang="ar"
                    className="quran-arabic mt-0.5 text-[20px] font-normal leading-tight text-[#F4ECD8] transition-colors group-hover:text-[#FFF8E6] sm:text-[22px]"
                    style={{ lineHeight: 1.45 }}
                  >
                    {surah.name.replace(/^سُورَةُ\s*/u, '')}
                  </span>

                  {/* English transliteration */}
                  <span className="mt-1 line-clamp-1 max-w-[125px] font-serif text-[13px] font-semibold tracking-wide text-[#DDD3BC]">
                    {surah.englishName}
                  </span>

                  {/* Verse count & Makki/Madani subtle tag */}
                  <span className="mt-1.5 flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.14em] text-[#A8B5A8]/85">
                    <span>{surah.numberOfAyahs} v</span>
                    <span className="h-1 w-1 rounded-full bg-[#C9A84C]/55" />
                    <span className={isMeccan ? 'text-[#E3C567]/80' : 'text-[#6EE7B7]/80'}>
                      {isMeccan ? 'Makki' : 'Madani'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Empty Search State */}
        {!loading && !error && filtered.length === 0 && (
          <div className="mt-16 text-center">
            <p className="font-serif text-xl text-[#DDD3BC]/85">
              No Surah matches &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 text-xs uppercase tracking-[0.18em] text-[#E3C567] underline underline-offset-4 hover:text-[#F4ECD8]"
            >
              Show all 114 Surahs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
