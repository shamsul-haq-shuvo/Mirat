import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Diamond } from 'lucide-react';
import { getDepthTheme, getStepState } from '../utils/mirrorMath';
import { getAnnotatedSteps, getRingPairInfo } from '../utils/ringHelper';
import AsbabModal from './AsbabModal';
import { CornerFlourish, GeometricLattice, OrnamentalDivider } from './IslamicPattern';
import ProgressRail from './ProgressRail';
import VersePane from './VersePane';

/**
 * Core symmetric split-screen ("Ring Composition") reading view.
 * Handles:
 * - Odd N: merges seamlessly into one unified full-screen focal window at the exact center.
 * - Even N: keeps both panes visible at the center without collapsing.
 * - Background depth progression from calm olive-emerald edges to abyssal emerald climax.
 * - Verified ring-structure accent highlights and single-line connecting label.
 * - Wheel/trackpad smart step throttling, mobile vertical touch-swipe, and keyboard shortcuts.
 */
export default function SplitReader({
  surahData,
  asbabMap,
  translationMode,
  onBack,
}) {
  const totalVerses = surahData.ayahs.length;
  const [step, setStep] = useState(0);
  const [modalState, setModalState] = useState({ open: false, ayahNumber: null, text: '' });

  const wheelLockRef = useRef(0);
  const touchStartYRef = useRef(null);
  const touchStartScrollTargetRef = useRef(null);

  // Reset to step 0 when Surah changes
  useEffect(() => {
    setStep(0);
    setModalState({ open: false, ayahNumber: null, text: '' });
  }, [surahData.number]);

  const state = useMemo(() => getStepState(step, totalVerses), [step, totalVerses]);
  const depth = useMemo(() => getDepthTheme(state.easedDepth), [state.easedDepth]);
  const ringMatch = useMemo(
    () => getRingPairInfo(surahData.number, state.topVerse, state.bottomVerse),
    [surahData.number, state.topVerse, state.bottomVerse]
  );
  const annotatedSteps = useMemo(
    () => getAnnotatedSteps(surahData.number, totalVerses),
    [surahData.number, totalVerses]
  );

  const topAyah = surahData.ayahs[state.topVerse - 1];
  const bottomAyah = surahData.ayahs[state.bottomVerse - 1];
  const activeAccent = ringMatch?.colorTheme || '#C9A84C';

  const goToStep = useCallback(
    (next) => {
      setStep(Math.max(0, Math.min(totalVerses - 1, next)));
    },
    [totalVerses]
  );

  const stepForward = useCallback(() => {
    setStep((prev) => Math.min(totalVerses - 1, prev + 1));
  }, [totalVerses]);

  const stepBackward = useCallback(() => {
    setStep((prev) => Math.max(0, prev - 1));
  }, []);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (modalState.open) return; // Modal handles Escape itself
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault();
          stepForward();
          break;
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          stepBackward();
          break;
        case 'Home':
          e.preventDefault();
          goToStep(0);
          break;
        case 'End':
          e.preventDefault();
          goToStep(totalVerses - 1);
          break;
        case 'c':
        case 'C':
          e.preventDefault();
          goToStep(state.centerStep);
          break;
        case 'Escape':
          e.preventDefault();
          onBack();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToStep, modalState.open, onBack, state.centerStep, stepBackward, stepForward, totalVerses]);

  /**
   * Checks whether an element inside a verse pane can still scroll internally
   * in the given wheel/swipe direction so long ayahs (like 2:282) remain readable.
   */
  const canScrollInternally = (target, deltaY) => {
    const pane = target?.closest?.('[data-verse-scroll="true"]');
    if (!pane) return false;
    const isScrollable = pane.scrollHeight > pane.clientHeight + 2;
    if (!isScrollable) return false;
    if (deltaY > 0) {
      return pane.scrollTop + pane.clientHeight < pane.scrollHeight - 2;
    }
    if (deltaY < 0) {
      return pane.scrollTop > 2;
    }
    return false;
  };

  // Throttled wheel/trackpad step navigation (one gesture = one clean step)
  const handleWheel = (e) => {
    if (modalState.open) return;
    if (Math.abs(e.deltaY) < 12) return;
    if (canScrollInternally(e.target, e.deltaY)) return;

    const now = Date.now();
    if (now - wheelLockRef.current < 320) return;
    wheelLockRef.current = now;

    if (e.deltaY > 0) {
      stepForward();
    } else {
      stepBackward();
    }
  };

  // Mobile vertical touch-swipe support
  const handleTouchStart = (e) => {
    if (modalState.open) return;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartScrollTargetRef.current = e.target;
  };

  const handleTouchEnd = (e) => {
    if (modalState.open || touchStartYRef.current === null) return;
    const endY = e.changedTouches[0].clientY;
    const diff = touchStartYRef.current - endY; // positive = swipe up (next)
    const startTarget = touchStartScrollTargetRef.current;
    touchStartYRef.current = null;
    touchStartScrollTargetRef.current = null;

    if (Math.abs(diff) < 42) return;
    if (canScrollInternally(startTarget, diff)) return;

    if (diff > 0) {
      stepForward();
    } else {
      stepBackward();
    }
  };

  const handleOpenAsbab = useCallback((ayahNumber, text) => {
    setModalState({ open: true, ayahNumber, text });
  }, []);

  const showTopBismillahHeader =
    surahData.number !== 1 &&
    surahData.number !== 9 &&
    topAyah?.numberInSurah === 1 &&
    topAyah?.hadStrippedBismillah;

  const showBottomBismillahHeader =
    surahData.number !== 1 &&
    surahData.number !== 9 &&
    bottomAyah?.numberInSurah === 1 &&
    bottomAyah?.hadStrippedBismillah;

  return (
    <main
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-screen w-full overflow-hidden select-none sm:select-auto"
      style={{
        background: depth.background,
        transition: 'background 550ms ease',
      }}
    >
      {/* Dynamic Islamic Geometric Lattice */}
      <GeometricLattice opacity={depth.patternOpacity} />

      {/* Center Radial Gold Luminescence Halo (peaks at progressToCenter = 1) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 68% 48% at 50% 50%, ${activeAccent}${Math.round(
            depth.goldHaloOpacity * 255
          )
            .toString(16)
            .padStart(2, '0')} 0%, transparent 72%)`,
          transform: `scale(${depth.glowScale})`,
          transition: 'background 550ms ease, transform 550ms ease',
        }}
      />

      {/* Ambient Depth Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: `inset 0 0 180px rgba(0, 0, 0, ${depth.vignetteOpacity})`,
          transition: 'box-shadow 550ms ease',
        }}
      />

      {/* Subtle Manuscript Corner Flourishes */}
      <CornerFlourish position="tl" color={activeAccent} className="opacity-55" />
      <CornerFlourish position="tr" color={activeAccent} className="opacity-55" />
      <CornerFlourish position="bl" color={activeAccent} className="opacity-55" />
      <CornerFlourish position="br" color={activeAccent} className="opacity-55" />

      {/* Top Floating Navigation Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-3.5 py-3.5 sm:px-6 sm:py-4">
        {/* Top-left: Back to Surahs */}
        <button
          type="button"
          onClick={onBack}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#C9A84C]/35 bg-[#051611]/78 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#F4ECD8] shadow-[0_6px_22px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:border-[#E3C567] hover:bg-[#0D2E23]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#E3C567]" />
          <span>Surahs</span>
        </button>

        {/* Center subtle Surah label */}
        <div className="hidden items-center gap-2 rounded-full border border-[#C9A84C]/22 bg-[#051611]/65 px-4 py-1 text-center backdrop-blur-md md:flex">
          <span className="text-[11px] font-medium tracking-[0.16em] text-[#E3C567] uppercase">
            {surahData.number}. {surahData.englishName}
          </span>
          <span className="h-1 w-1 rounded-full bg-[#C9A84C]/55" />
          <span dir="rtl" lang="ar" className="quran-arabic text-base leading-none text-[#F4ECD8]">
            {surahData.name.replace(/^سُورَةُ\s*/u, '')}
          </span>
        </div>

        {/* Top-right: Jump to Center */}
        <button
          type="button"
          onClick={() => goToStep(state.centerStep)}
          disabled={state.step === state.centerStep}
          title="Jump to center climax (shortcut: C)"
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-wide shadow-[0_6px_22px_rgba(0,0,0,0.35)] backdrop-blur-md transition ${
            state.step === state.centerStep
              ? 'cursor-default border-[#E3C567]/60 bg-[#C9A84C]/20 text-[#E3C567]'
              : 'border-[#C9A84C]/35 bg-[#051611]/78 text-[#F4ECD8] hover:border-[#E3C567] hover:bg-[#0D2E23]'
          }`}
        >
          <Diamond className="h-3 w-3 text-[#E3C567]" />
          <span>{state.step === state.centerStep ? 'At Center' : 'Center'}</span>
        </button>
      </header>

      {/* CORE SPLIT-SCREEN / MERGED CENTER LAYOUT */}
      <div className="relative z-10 flex h-full w-full flex-col pt-12 sm:pt-14">
        {state.isMergedCenter ? (
          /* ODD N EXACT CENTER: Unified Full-Screen Focal Climax */
          <div className="flex h-full w-full flex-col items-center justify-center transition-all duration-500 ease-out">
            <VersePane
              ayah={topAyah}
              totalVerses={totalVerses}
              translationMode={translationMode}
              accentColor={activeAccent}
              isRingMatch={Boolean(ringMatch)}
              isMergedCenter
              asbabText={asbabMap[String(topAyah?.numberInSurah)]}
              onOpenAsbab={handleOpenAsbab}
              roleLabel="Center focal verse"
              animationKey={`center-${topAyah?.numberInSurah}`}
              showSubtleBismillahHeader={showTopBismillahHeader}
            />

            {ringMatch && (
              <div className="pointer-events-none fixed bottom-16 left-1/2 z-20 max-w-[90vw] -translate-x-1/2 sm:bottom-6">
                <div
                  className="rounded-full border bg-[#051611]/88 px-4 py-1.5 text-center text-[11px] tracking-wide text-[#F4ECD8] shadow-lg backdrop-blur-md"
                  style={{ borderColor: `${activeAccent}66` }}
                >
                  <span className="font-semibold" style={{ color: activeAccent }}>
                    {ringMatch.title}:
                  </span>{' '}
                  <span className="text-[#DDD3BC]/90">{ringMatch.summary}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* DUAL MIRRORED SPLIT-SCREEN PANES */
          <>
            {/* Top Pane */}
            <div className="min-h-0 flex-1 overflow-hidden pr-8 sm:pr-12">
              <VersePane
                ayah={topAyah}
                totalVerses={totalVerses}
                translationMode={translationMode}
                accentColor={activeAccent}
                isRingMatch={Boolean(ringMatch)}
                isMergedCenter={false}
                asbabText={asbabMap[String(topAyah?.numberInSurah)]}
                onOpenAsbab={handleOpenAsbab}
                roleLabel="Top verse"
                animationKey={`top-${topAyah?.numberInSurah}`}
                showSubtleBismillahHeader={showTopBismillahHeader}
              />
            </div>

            {/* Ornamental Center Horizon Divider + Optional Ring Structure Label */}
            <div className="relative z-20 shrink-0 px-6 sm:px-14">
              <OrnamentalDivider
                accentColor={activeAccent}
                opacity={ringMatch ? 0.92 : depth.dividerOpacity}
              />
              {ringMatch && (
                <div className="pointer-events-none absolute left-1/2 top-1/2 w-max max-w-[84vw] -translate-x-1/2 -translate-y-1/2">
                  <div
                    className="truncate rounded-full border bg-[#051611]/95 px-4 py-1.5 text-[11px] tracking-wide text-[#F4ECD8] shadow-[0_4px_20px_rgba(0,0,0,0.5)] sm:text-xs xl:text-[13px] 2xl:text-[14px]"
                    style={{ borderColor: `${activeAccent}80` }}
                    title={ringMatch.summary}
                  >
                    <span className="font-semibold" style={{ color: activeAccent }}>
                      {ringMatch.title}
                    </span>
                    <span className="hidden text-[#DDD3BC]/85 md:inline">
                      {' '}
                      — {ringMatch.summary}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Pane */}
            <div className="min-h-0 flex-1 overflow-hidden pb-10 pr-8 sm:pb-8 sm:pr-12">
              <VersePane
                ayah={bottomAyah}
                totalVerses={totalVerses}
                translationMode={translationMode}
                accentColor={activeAccent}
                isRingMatch={Boolean(ringMatch)}
                isMergedCenter={false}
                asbabText={asbabMap[String(bottomAyah?.numberInSurah)]}
                onOpenAsbab={handleOpenAsbab}
                roleLabel="Bottom verse"
                animationKey={`bottom-${bottomAyah?.numberInSurah}`}
                showSubtleBismillahHeader={showBottomBismillahHeader}
              />
            </div>
          </>
        )}
      </div>

      {/* Bottom-left minimal step navigation & hint */}
      <div className="fixed bottom-4 left-4 z-30 flex items-center gap-1.5 sm:bottom-5 sm:left-5">
        <button
          type="button"
          onClick={stepBackward}
          disabled={state.step === 0}
          aria-label="Previous mirror step"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A84C]/30 bg-[#051611]/80 text-[#E3C567] backdrop-blur-md transition hover:border-[#E3C567] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={stepForward}
          disabled={state.step >= totalVerses - 1}
          aria-label="Next mirror step"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A84C]/30 bg-[#051611]/80 text-[#E3C567] backdrop-blur-md transition hover:border-[#E3C567] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
        <span className="ml-1.5 hidden text-[10.5px] tracking-[0.14em] text-[#A8B5A8]/75 uppercase sm:inline">
          Step {state.step + 1} / {totalVerses}
        </span>
      </div>

      {/* Interactive Side Progress Rail */}
      <ProgressRail
        step={state.step}
        totalVerses={totalVerses}
        topVerse={state.topVerse}
        bottomVerse={state.bottomVerse}
        annotatedSteps={annotatedSteps}
        onJumpToStep={goToStep}
      />

      {/* Verified Shan-e-Nuzool / Bangla Tafsir Modal */}
      <AsbabModal
        isOpen={modalState.open}
        onClose={() => setModalState({ open: false, ayahNumber: null, text: '' })}
        surah={surahData}
        ayahNumber={modalState.ayahNumber}
        text={modalState.text}
        translationMode={translationMode}
      />
    </main>
  );
}
