/**
 * Subtle SVG Islamic geometric lattice background, arabesque corner flourishes,
 * and thin ornamental manuscript dividers.
 * Designed strictly for low-noise manuscript elegance so Quranic text stays supreme.
 */

export function GeometricLattice({ opacity = 0.07, className = '' }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ opacity, transition: 'opacity 600ms ease' }}
      aria-hidden="true"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="emerald-eight-star"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="#C9A84C"
              strokeWidth="0.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Classic 8-point Rub el Hizb geometric lattice */}
              <rect x="24" y="24" width="48" height="48" />
              <rect
                x="24"
                y="24"
                width="48"
                height="48"
                transform="rotate(45 48 48)"
              />
              <circle cx="48" cy="48" r="10" strokeOpacity="0.65" />
              <circle cx="48" cy="48" r="3" fill="#C9A84C" fillOpacity="0.35" stroke="none" />
              {/* Connecting corner diagonals */}
              <path d="M0 0 L24 24 M96 0 L72 24 M0 96 L24 72 M96 96 L72 72" strokeOpacity="0.5" />
              <path d="M48 0 L48 14 M48 82 L48 96 M0 48 L14 48 M82 48 L96 48" strokeOpacity="0.45" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#emerald-eight-star)" />
      </svg>
    </div>
  );
}

export function CornerFlourish({ position = 'tl', color = '#C9A84C', className = '' }) {
  const transforms = {
    tl: '',
    tr: 'scale(-1, 1)',
    bl: 'scale(1, -1)',
    br: 'scale(-1, -1)',
  };

  const positions = {
    tl: 'top-3 left-3',
    tr: 'top-3 right-3',
    bl: 'bottom-3 left-3',
    br: 'bottom-3 right-3',
  };

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${positions[position]} ${className}`}
      style={{ transform: transforms[position], transition: 'opacity 500ms ease' }}
    >
      <path
        d="M3 45V13C3 7.477 7.477 3 13 3H45"
        stroke={color}
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <path
        d="M8 38V16C8 11.582 11.582 8 16 8H38"
        stroke={color}
        strokeWidth="0.7"
        strokeOpacity="0.35"
      />
      <path
        d="M3 13C7 13 13 7 13 3"
        stroke={color}
        strokeWidth="0.8"
        strokeOpacity="0.65"
      />
      <circle cx="8" cy="8" r="1.8" fill={color} fillOpacity="0.65" />
    </svg>
  );
}

export function OrnamentalDivider({
  accentColor = '#C9A84C',
  opacity = 0.55,
  className = '',
  compact = false,
}) {
  return (
    <div
      className={`pointer-events-none flex w-full items-center justify-center ${className}`}
      style={{ opacity, transition: 'opacity 500ms ease' }}
      aria-hidden="true"
    >
      <div
        className="h-px flex-1"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accentColor}88 70%, ${accentColor} 100%)`,
        }}
      />
      <svg
        width={compact ? 22 : 34}
        height={compact ? 14 : 18}
        viewBox="0 0 34 18"
        fill="none"
        className="mx-2.5 shrink-0"
      >
        <path
          d="M17 1L23 9L17 17L11 9L17 1Z"
          stroke={accentColor}
          strokeWidth="1"
          fill={accentColor}
          fillOpacity="0.16"
        />
        <circle cx="17" cy="9" r="2.2" fill={accentColor} />
        <circle cx="4" cy="9" r="1.2" fill={accentColor} fillOpacity="0.7" />
        <circle cx="30" cy="9" r="1.2" fill={accentColor} fillOpacity="0.7" />
      </svg>
      <div
        className="h-px flex-1"
        style={{
          background: `linear-gradient(90deg, ${accentColor} 0%, ${accentColor}88 30%, transparent 100%)`,
        }}
      />
    </div>
  );
}

/**
 * Eight-pointed ornamental medallion frame for the verse number badge.
 */
export function VerseBadge({ ayahNumber, totalVerses, accentColor = '#C9A84C', isCenter = false }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium tracking-[0.14em] uppercase"
      style={{
        borderColor: `${accentColor}${isCenter ? '99' : '55'}`,
        background: isCenter
          ? `linear-gradient(135deg, rgba(201,168,76,0.22), rgba(7,31,24,0.75))`
          : 'rgba(7, 31, 24, 0.65)',
        color: isCenter ? '#F4ECD8' : '#E3C567',
        boxShadow: isCenter ? `0 0 18px ${accentColor}38` : 'none',
        transition: 'border-color 400ms ease, box-shadow 400ms ease',
      }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rotate-45"
        style={{ backgroundColor: accentColor }}
      />
      <span>
        {ayahNumber} / {totalVerses}
      </span>
      {isCenter && (
        <span className="ml-0.5 text-[10px] tracking-[0.18em] text-[#E3C567]">
          · Center
        </span>
      )}
    </span>
  );
}
