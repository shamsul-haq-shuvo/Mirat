import { useCallback, useRef } from 'react';

/**
 * Slim interactive vertical verse scrubber rail on the right edge.
 * Ideal for long Surahs (e.g., Al-Baqarah with 286 verses):
 * - Marks the exact center climax point.
 * - Marks documented ring-structure positions.
 * - Supports click and pointer-drag scrubbing with live Top/Bottom tooltip.
 */
export default function ProgressRail({
  step,
  totalVerses,
  topVerse,
  bottomVerse,
  annotatedSteps,
  onJumpToStep,
}) {
  const trackRef = useRef(null);

  const ratio = totalVerses > 1 ? step / (totalVerses - 1) : 0.5;
  const centerRatio = 0.5;

  const jumpFromClientY = useCallback(
    (clientY) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.height <= 0 || totalVerses <= 1) return;
      const clamped = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const targetStep = Math.round(clamped * (totalVerses - 1));
      onJumpToStep(targetStep);
    },
    [onJumpToStep, totalVerses]
  );

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    jumpFromClientY(e.clientY);
  };

  const handlePointerMove = (e) => {
    if (e.buttons !== 1) return;
    jumpFromClientY(e.clientY);
  };

  if (totalVerses <= 1) return null;

  return (
    <div
      className="fixed right-2.5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center sm:right-4"
      aria-label="Verse progress scrubber"
    >
      {/* Compact step pair readout */}
      <div className="mb-2 hidden rounded-full border border-[#C9A84C]/25 bg-[#051611]/75 px-2 py-0.5 text-[10px] font-medium tracking-wider text-[#E3C567]/90 backdrop-blur-sm sm:block">
        {topVerse === bottomVerse ? `${topVerse}` : `${topVerse}/${bottomVerse}`}
      </div>

      {/* Scrubbable track */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Scroll position through Surah mirror"
        aria-valuemin={1}
        aria-valuemax={totalVerses}
        aria-valuenow={step + 1}
        aria-valuetext={
          topVerse === bottomVerse
            ? `Center verse ${topVerse} of ${totalVerses}`
            : `Top verse ${topVerse}, bottom verse ${bottomVerse}`
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            onJumpToStep(Math.min(totalVerses - 1, step + 1));
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            onJumpToStep(Math.max(0, step - 1));
          }
        }}
        className="relative flex h-44 w-7 cursor-pointer touch-none items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E3C567] sm:h-56"
      >
        {/* Rail line */}
        <div className="relative h-full w-[2px] rounded-full bg-[#C9A84C]/25">
          {/* Active progress fill from top to current */}
          <div
            className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-[#C9A84C]/70 to-[#E3C567]"
            style={{ height: `${ratio * 100}%`, transition: 'height 180ms ease-out' }}
          />

          {/* Center diamond marker */}
          <span
            aria-hidden="true"
            title="Center climax"
            className="absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[#E3C567] bg-[#071F18]"
            style={{ top: `${centerRatio * 100}%` }}
          />

          {/* Verified ring-structure step dots */}
          {annotatedSteps.map((s) => {
            const topPct = totalVerses > 1 ? (s / (totalVerses - 1)) * 100 : 50;
            return (
              <span
                key={s}
                aria-hidden="true"
                className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6EE7B7]/85"
                style={{ top: `${topPct}%` }}
              />
            );
          })}

          {/* Draggable thumb */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#071F18] bg-[#E3C567] shadow-[0_0_12px_rgba(227,197,103,0.65)]"
            style={{ top: `${ratio * 100}%`, transition: 'top 180ms ease-out' }}
          />
        </div>
      </div>

      {/* Total verses indicator */}
      <div className="mt-2 hidden text-[9.5px] tracking-[0.14em] text-[#A8B5A8]/70 sm:block">
        {totalVerses}v
      </div>
    </div>
  );
}
