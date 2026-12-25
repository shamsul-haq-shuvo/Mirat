/**
 * Core symmetric split-screen ("Ring Composition") math.
 *
 * Given a Surah with N verses (1..N), there are N steps indexed 0..N-1:
 *   topVerse    = step + 1
 *   bottomVerse = N - step
 *
 * Odd N (e.g., 7):
 *   step 0 -> (1, 7), step 1 -> (2, 6), step 2 -> (3, 5)
 *   step 3 -> (4, 4)  [EXACT CENTER — merged full-screen climax]
 *   step 4 -> (5, 3), step 5 -> (6, 2), step 6 -> (7, 1)
 *
 * Even N (e.g., 6):
 *   step 0 -> (1, 6), step 1 -> (2, 5), step 2 -> (3, 4)
 *   step 3 -> (4, 3), step 4 -> (5, 2), step 5 -> (6, 1)
 *   Never collapses into one pane.
 */

export function getStepState(step, totalVerses) {
  const N = Math.max(1, totalVerses || 1);
  const clampedStep = Math.max(0, Math.min(N - 1, step));

  const topVerse = clampedStep + 1;
  const bottomVerse = N - clampedStep;
  const isOdd = N % 2 === 1;
  const isMergedCenter = isOdd && topVerse === bottomVerse;

  // Normalized distance from edges (0) to exact middle (1)
  const centerIndex = (N - 1) / 2;
  let progressToCenter = 1;
  if (centerIndex > 0) {
    const raw = 1 - Math.abs(clampedStep - centerIndex) / centerIndex;
    progressToCenter = Math.max(0, Math.min(1, raw));
  }

  // Smooth ease-in-out curve for atmospheric depth progression
  const easedDepth = progressToCenter * progressToCenter * (3 - 2 * progressToCenter);

  return {
    step: clampedStep,
    totalVerses: N,
    topVerse,
    bottomVerse,
    isOdd,
    isMergedCenter,
    isEvenCenterPair: !isOdd && (clampedStep === N / 2 - 1 || clampedStep === N / 2),
    isPastCenter: clampedStep > centerIndex,
    progressToCenter,
    easedDepth,
    centerStep: Math.floor((N - 1) / 2),
  };
}

/**
 * Returns the CSS linear interpolation between two hex colors.
 */
function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function lerpHex(hexA, hexB, t) {
  const a = hexA.replace('#', '');
  const b = hexB.replace('#', '');
  const rA = parseInt(a.slice(0, 2), 16);
  const gA = parseInt(a.slice(2, 4), 16);
  const bA = parseInt(a.slice(4, 6), 16);
  const rB = parseInt(b.slice(0, 2), 16);
  const gB = parseInt(b.slice(2, 4), 16);
  const bB = parseInt(b.slice(4, 6), 16);
  return `rgb(${lerp(rA, rB, t)}, ${lerp(gA, gB, t)}, ${lerp(bA, bB, t)})`;
}

/**
 * Generates dynamic emerald manuscript background style values driven by
 * easedDepth (0 at start/end -> 1 at exact center climax).
 */
export function getDepthTheme(easedDepth) {
  const t = Math.max(0, Math.min(1, easedDepth));

  // Calm ancient olive/sage emerald at edges -> abyssal obsidian forest green at climax
  const centerColor = lerpHex('#153328', '#04140F', t);
  const midColor = lerpHex('#102920', '#030E0B', t);
  const edgeColor = lerpHex('#0C211A', '#020806', t);

  const patternOpacity = 0.045 + t * 0.075; // 0.045 -> 0.12
  const goldHaloOpacity = 0.06 + t * 0.22; // 0.06 -> 0.28
  const vignetteOpacity = 0.28 + t * 0.42; // 0.28 -> 0.70

  return {
    background: `radial-gradient(ellipse 85% 65% at 50% 50%, ${centerColor} 0%, ${midColor} 58%, ${edgeColor} 100%)`,
    patternOpacity,
    goldHaloOpacity,
    vignetteOpacity,
    dividerOpacity: 0.28 + t * 0.46,
    glowScale: 0.92 + t * 0.22,
  };
}
