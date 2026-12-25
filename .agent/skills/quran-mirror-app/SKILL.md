---
name: quran-mirror-app
description: Guardrails for building the mirrored split-screen Quran web app — enforces authentic Quran/translation/Asbab al-Nuzul data, Bismillah edge cases, RTL Arabic & Bangla typography, ancient emerald manuscript design, and four-Surah QA verification.
---

# Quran Mirror App — Build & Quality Rules

## 1. Data Authenticity (Zero Fabrication)
- **Never hardcode, paraphrase, or invent** Quran verses, translations, ring-structure claims, or Shan-e-Nuzool (Asbab al-Nuzul) notes.
- Fetch verified text in one call per Surah and cache in `localStorage`:
  - `https://api.alquran.cloud/v1/surah` (metadata for all 114 Surahs)
  - `https://api.alquran.cloud/v1/surah/{number}/editions/quran-uthmani,en.sahih,bn.bengali`
- Fetch **Shan-e-Nuzool** strictly from verified static JSON (`spa5k/tafsir_api` → `en-asbab-al-nuzul-by-al-wahidi`). Treat HTTP `404` or empty entries as normal (no badge shown; never generate fallback text).
- Store **ring-structure** annotations in `src/data/ringStructures.json`. Include only well-established scholarly pairings with brief neutral summaries; leave unverified pairs unlabeled.

## 2. Bismillah Edge Cases
Handle all three authentic cases explicitly:
1. **Surah 1 (Al-Fatiha):** Bismillah *is* Ayah 1. Show the Bismillah loading curtain, and keep it as Verse 1 in the split view.
2. **Surah 9 (At-Tawbah):** No Bismillah at all. Replace the loading curtain text with the Surah header (`سُورَةُ التَّوْبَةِ — At-Tawbah`).
3. **Surahs 2–8 & 10–114:** Show the Bismillah loading curtain while fetching, then strip the leading Bismillah prefix returned inside Ayah 1 by `quran-uthmani` so it is not duplicated or misaligned with the verse.

## 3. Symmetric Split-Screen Logic
For a Surah with $N$ verses (`step` from `0` to `N - 1`):
- `topVerse = step + 1`, `bottomVerse = N - step`.
- **Odd $N$:** At the exact center (`topVerse === bottomVerse`), merge smoothly into one unified full-screen focal view.
- **Even $N$:** Never collapse to one pane; keep both middle verses displayed together.
- **Past center:** Continue outward symmetrically (`top` keeps ascending to $N$, `bottom` keeps descending to `1`).
- Compute `progressToCenter` (`0` at start/end → `1` at exact middle) to drive background depth, vignette richness, and gold halo glow symmetrically.

## 4. RTL Arabic & Bangla Typography
- Arabic containers: set `dir="rtl"` and `lang="ar"`. Use `Amiri` or `Scheherazade New` with `line-height: 2.0–2.3` so diacritics (*harakat*) never clip top or bottom.
- Bangla translations: set `lang="bn"` and use `Noto Serif Bengali` or `Hind Siliguri` with comfortable line-height (`1.7+`).
- Allow internal scrolling inside a pane when a single long ayah (e.g., 2:282) exceeds half the viewport height, without hijacking step navigation.
- Persist the bottom-right translation toggle (`en` / `bn` / `none`) in `localStorage`.

## 5. Ancient Emerald UI & Motion
- Palette: calm olive/sage emerald at edges → deep abyssal forest green at the center climax, warm parchment text (`#F4ECD8`), muted antique gold accents (`#C9A84C` / `#E3C567`).
- Decoration: subtle SVG Islamic geometric lattice and fine corner flourishes only—keep verse readability supreme.
- Motion: use smooth 60fps transforms/opacity (`framer-motion` or CSS transitions). Wait ~0.8–1.2s on the Bismillah curtain before splitting top up / bottom down.
- Support wheel/trackpad step-throttling, mobile touch-swipe, arrow keys, jump-to-center (`c`), and a side verse scrubber.

## 6. Four-Surah QA Checklist (Run Before Finishing)
Verify both desktop and mobile viewports (plus clean production build with zero console errors):
- [ ] **Surah 1 (Al-Fatiha, odd, 7 verses):** Bismillah is Ayah 1; Step 0 is `1 / 7`; Step 3 merges into single full-screen Verse 4; Step 4 reverses to `5 / 3`; background peaks at Verse 4.
- [ ] **Surah 9 (At-Tawbah):** No Bismillah shown on the loading curtain or inside Ayah 1.
- [ ] **Surah 108 (Al-Kawthar) or 114 (An-Nas):** Short Surah edge case transitions cleanly with correct Arabic/Bangla/English toggle and proper `1..N` mirroring.
- [ ] **Surah 2 (Al-Baqarah, 286 verses):** Scrubber jumps smoothly without lag; Ayah 2:282 fits cleanly via internal pane scroll without clipping; jump-to-center works.
- [ ] **Even-verse check (e.g., Surah 114, 6 verses):** Center remains a two-pane split showing verses `3 / 4` and `4 / 3` without collapsing.
- [ ] **GitHub readiness:** `.gitignore`, `README.md`, and static build `base` path configured for GitHub Pages / Vercel.