import { useEffect, useRef } from 'react';
import { BookOpen } from 'lucide-react';
import { getAsbabMeta } from '../services/asbabApi';
import { VerseBadge } from './IslamicPattern';

/**
 * Renders one dead-center verse pane (Top, Bottom, or Merged Center).
 * - Fluid `clamp()` typography scales comfortably from mobile up to 1080p/1440p/4K displays.
 * - Sets RTL (`dir="rtl" lang="ar"`) on Arabic text with generous line-height so harakat never clip.
 * - Sets `lang="bn"` with Noto Serif Bengali for Bangla translations.
 * - Supports internal vertical scrolling when a long ayah (e.g. 2:282) exceeds half the viewport.
 */
export default function VersePane({
  ayah,
  totalVerses,
  translationMode,
  accentColor,
  isRingMatch,
  isMergedCenter,
  asbabText,
  onOpenAsbab,
  roleLabel,
  animationKey,
  showSubtleBismillahHeader = false,
}) {
  const scrollRef = useRef(null);

  // Reset internal scroll to top whenever the verse changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [ayah?.numberInSurah]);

  if (!ayah) return null;

  const textLength = ayah.arabic?.length || 0;
  const isBangla = translationMode === 'bn';
  const asbabMeta = getAsbabMeta(translationMode);

  // Fluid viewport-aware clamp() sizing (using vmin) so fonts adapt cleanly across
  // phones, portrait/landscape tablets, laptops, and 1440p/4K monitors without clipping.
  let arabicFontSize = 'clamp(1.65rem, 3.6vmin + 0.55rem, 3.6rem)';
  if (isMergedCenter) {
    arabicFontSize =
      textLength > 260
        ? 'clamp(1.45rem, 2.8vmin + 0.45rem, 2.85rem)'
        : 'clamp(1.95rem, 4.4vmin + 0.65rem, 4.4rem)';
  } else if (textLength > 550) {
    arabicFontSize = 'clamp(1.18rem, 1.7vmin + 0.55rem, 1.95rem)';
  } else if (textLength > 260) {
    arabicFontSize = 'clamp(1.38rem, 2.3vmin + 0.55rem, 2.45rem)';
  }

  // Translation scales cleanly across phones, tablets, and large screens
  const englishFontSize =
    textLength > 550
      ? 'clamp(0.98rem, 1.2vmin + 0.48rem, 1.45rem)'
      : isMergedCenter
        ? 'clamp(1.15rem, 2.1vmin + 0.45rem, 2.25rem)'
        : 'clamp(1.02rem, 1.65vmin + 0.45rem, 1.85rem)';

  const banglaFontSize =
    textLength > 550
      ? 'clamp(0.94rem, 1.15vmin + 0.45rem, 1.35rem)'
      : isMergedCenter
        ? 'clamp(1.1rem, 1.9vmin + 0.45rem, 2.05rem)'
        : 'clamp(0.98rem, 1.5vmin + 0.45rem, 1.7rem)';

  const effectiveAccent = isRingMatch ? accentColor : '#C9A84C';

  return (
    <section
      ref={scrollRef}
      data-verse-scroll="true"
      aria-label={`${roleLabel} — Ayah ${ayah.numberInSurah} of ${totalVerses}`}
      className="emerald-scroll relative flex h-full w-full flex-col overflow-y-auto px-5 sm:px-10 md:px-16 lg:px-20"
      style={{
        boxShadow: isRingMatch
          ? `inset 0 0 0 1px ${accentColor}40, inset 0 0 42px ${accentColor}10`
          : 'none',
        transition: 'box-shadow 450ms ease',
      }}
    >
      {/* Flex spacer pushes short verses dead-center while letting long verses scroll cleanly */}
      <div
        key={animationKey}
        className="verse-content-enter mx-auto my-auto flex w-full max-w-5xl flex-col items-center justify-center py-6 text-center sm:py-8 2xl:max-w-6xl"
      >
        {/* Top meta bar: Verse badge + optional verified Shan-e-Nuzool badge */}
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5 sm:mb-4 lg:mb-5">
          <VerseBadge
            ayahNumber={ayah.numberInSurah}
            totalVerses={totalVerses}
            accentColor={effectiveAccent}
            isCenter={isMergedCenter}
          />

          {asbabText && (
            <button
              type="button"
              onClick={() => onOpenAsbab(ayah.numberInSurah, asbabText)}
              lang={isBangla ? 'bn' : 'en'}
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#C9A84C]/40 bg-[#08241B]/78 px-3.5 py-1 text-[11px] font-medium text-[#E3C567] transition hover:border-[#E3C567] hover:bg-[#10382B] hover:text-[#FFF5DA] lg:text-xs ${
                isBangla ? 'font-bangla tracking-normal' : 'uppercase tracking-[0.11em]'
              }`}
              title={
                isBangla
                  ? 'প্রামাণ্য বাংলা তাফসীর ও শানে নুযূল পড়ুন'
                  : 'Read verified occasion of revelation (Asbab al-Nuzul)'
              }
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>{asbabMeta.badgeLabel}</span>
            </button>
          )}
        </div>

        {/* Subtle ornamental Bismillah header ONLY when stripped from Ayah 1 (Surahs 2-8, 10-114) */}
        {showSubtleBismillahHeader && (
          <p
            dir="rtl"
            lang="ar"
            className="quran-arabic mb-1 text-[#E3C567]/70"
            style={{
              fontSize: 'clamp(1.1rem, 1.15vw + 0.45rem, 1.75rem)',
              lineHeight: 1.7,
            }}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </p>
        )}

        {/* Authentic Uthmani Arabic text */}
        <p
          dir="rtl"
          lang="ar"
          className="quran-arabic w-full text-[#F4ECD8] drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]"
          style={{
            fontSize: arabicFontSize,
            lineHeight: textLength > 400 ? 2.0 : 2.18,
          }}
        >
          {ayah.arabic}
        </p>

        {/* Active Translation */}
        {translationMode === 'en' && ayah.english && (
          <p
            className="quran-english mt-3.5 max-w-4xl text-[#E5DCC5]/95 sm:mt-4 lg:mt-5 2xl:max-w-5xl"
            style={{ fontSize: englishFontSize, lineHeight: 1.55 }}
          >
            {ayah.english}
          </p>
        )}

        {translationMode === 'bn' && ayah.bangla && (
          <p
            lang="bn"
            className="quran-bangla mt-3.5 max-w-4xl text-[#E5DCC5]/95 sm:mt-4 lg:mt-5 2xl:max-w-5xl"
            style={{ fontSize: banglaFontSize, lineHeight: 1.8 }}
          >
            {ayah.bangla}
          </p>
        )}
      </div>
    </section>
  );
}
