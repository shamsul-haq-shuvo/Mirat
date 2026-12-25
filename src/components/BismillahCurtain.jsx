import { getCurtainMode } from '../utils/bismillah';
import { CornerFlourish, GeometricLattice, OrnamentalDivider } from './IslamicPattern';

/**
 * Full-screen ornate Bismillah curtain transition.
 * - For Surah 9 (At-Tawbah): displays the Surah header instead of Bismillah.
 * - Once data is ready and minimum dwell time (~1.0s) has elapsed,
 *   the screen smoothly splits open from the horizontal center (top up, bottom down).
 */
export default function BismillahCurtain({ surah, phase }) {
  // phase: 'idle' | 'holding' | 'splitting'
  if (phase === 'idle') return null;

  const isSplitting = phase === 'splitting';
  const mode = getCurtainMode(surah);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-live="polite"
      aria-label={mode.isTawbah ? 'Loading Surah At-Tawbah' : 'Bismillah loading transition'}
    >
      {/* TOP HALF CURTAIN */}
      <div
        className="curtain-top absolute inset-x-0 top-0 h-1/2 overflow-hidden border-b border-[#C9A84C]/35"
        style={{
          background:
            'radial-gradient(ellipse 85% 95% at 50% 100%, #103227 0%, #071F18 58%, #030D0A 100%)',
          transform: isSplitting ? 'translateY(-102%)' : 'translateY(0%)',
          opacity: isSplitting ? 0.35 : 1,
        }}
      >
        <GeometricLattice opacity={0.09} />
        <CornerFlourish position="tl" />
        <CornerFlourish position="tr" />

        {/* Subtle golden seam glow along the split edge */}
        <div
          className="absolute inset-x-0 bottom-0 h-20"
          style={{
            background:
              'radial-gradient(ellipse 60% 100% at 50% 100%, rgba(201,168,76,0.16), transparent 72%)',
          }}
        />
      </div>

      {/* BOTTOM HALF CURTAIN */}
      <div
        className="curtain-bottom absolute inset-x-0 bottom-0 h-1/2 overflow-hidden border-t border-[#C9A84C]/35"
        style={{
          background:
            'radial-gradient(ellipse 85% 95% at 50% 0%, #103227 0%, #071F18 58%, #030D0A 100%)',
          transform: isSplitting ? 'translateY(102%)' : 'translateY(0%)',
          opacity: isSplitting ? 0.35 : 1,
        }}
      >
        <GeometricLattice opacity={0.09} />
        <CornerFlourish position="bl" />
        <CornerFlourish position="br" />

        <div
          className="absolute inset-x-0 top-0 h-20"
          style={{
            background:
              'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(201,168,76,0.16), transparent 72%)',
          }}
        />
      </div>

      {/* CENTER CALLIGRAPHY LOCKUP */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-all duration-500 ease-out"
        style={{
          opacity: isSplitting ? 0 : 1,
          transform: isSplitting ? 'scale(0.95)' : 'scale(1)',
        }}
      >
        <div className="w-full max-w-2xl">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#E3C567]/85">
            {surah ? `Surah ${surah.number} · ${surah.englishName}` : 'Mirat'}
          </p>

          <OrnamentalDivider opacity={0.75} className="mb-5" />

          <h2
            dir="rtl"
            lang="ar"
            className="quran-arabic text-3xl font-normal text-[#F4ECD8] drop-shadow-[0_4px_24px_rgba(201,168,76,0.3)] sm:text-4xl md:text-5xl"
          >
            {mode.arabicTitle}
          </h2>

          <p className="mt-3 font-serif text-base italic tracking-wide text-[#DDD3BC]/85 sm:text-lg">
            {mode.subtitle}
          </p>

          <OrnamentalDivider opacity={0.75} className="mt-5" />

          <div className="mt-6 flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulseSlow rounded-full bg-[#E3C567]" />
            <span
              className="h-1.5 w-1.5 animate-pulseSlow rounded-full bg-[#E3C567]"
              style={{ animationDelay: '240ms' }}
            />
            <span
              className="h-1.5 w-1.5 animate-pulseSlow rounded-full bg-[#E3C567]"
              style={{ animationDelay: '480ms' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
