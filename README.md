# Mirat — Mirrored Split-Screen Quran Reader

A lightweight, GitHub-ready web application for exploring the **Noble Quran** in a symmetric, mirrored split-screen (**Ring Composition**) reading experience. Crafted in an ancient emerald-and-gold Islamic manuscript aesthetic with authentic Uthmani Arabic, English & Bangla translations, and verified *Asbab al-Nuzul* (*Shan-e-Nuzool*) context notes.

## Features

- **114-Surah Medallion Catalog** — Tactile circular icons arranged in a responsive grid with instant search by name, meaning, or number, plus subtle Makki/Madani indicators.
- **Ornate Bismillah Curtain Transition** — Displays a geometric manuscript overlay while loading, then splits smoothly from the horizontal center (top up, bottom down). Authentically omits Bismillah for **Surah At-Tawbah (9)** and displays its Surah header instead.
- **Symmetric Split-Screen Reader** — For a Surah with `N` verses (`step` `0` to `N - 1`):
  - **Top Pane:** Verse `step + 1`
  - **Bottom Pane:** Verse `N - step`
  - **Odd verse counts** merge seamlessly into one unified full-screen focal view at the exact center (e.g., Verse 4 of Surah Al-Fatiha).
  - **Even verse counts** stay dual-pane at the center (never collapsing).
- **Climax-Driven Background Depth** — Interpolates smoothly from calm sage-emerald at the edges to deep abyssal forest green with heightened gold luminescence at the center, then eases back out symmetrically.
- **Authentic Data & Caching** — Single API call per Surah via [`api.alquran.cloud`](https://alquran.cloud/api) (`quran-uthmani`, `en.sahih`, `bn.bengali`), cached in memory and `localStorage`.
  - Properly strips the leading Bismillah prefix from Ayah 1 for Surahs 2–8 and 10–114 while preserving it as Ayah 1 in Al-Fatiha (1) and omitting it in At-Tawbah (9).
- **Floating Translation Toggle** — Switch instantly between **English**, **Bangla (বাংলা)**, and **Arabic only** (persisted in `localStorage`).
- **Ring Structure Highlights** — Subtle matching color glows and single-line labels for verified scholarly ring-structure pairings in `src/data/ringStructures.json`.
- **Verified Shan-e-Nuzool (*Asbab al-Nuzul*)** — Loaded from Al-Wahidi's *Asbab al-Nuzul* via `spa5k/tafsir_api` (static CDN). Badges only appear on ayahs with authentic entries; HTTP 404/empty records are ignored gracefully with zero fabricated text.
- **Smooth Navigation & Long-Verse Support** — Throttled wheel/trackpad scrolling, mobile vertical touch-swipe, keyboard shortcuts (`ArrowUp`/`ArrowDown`, `PageUp`/`PageDown`, `Home`/`End`, `C` for Center, `Escape` to close/return), an interactive side progress rail, and internal pane scrolling for long ayahs like `2:282`.

## Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS 3**
- **Lucide React** (minimal icons)
- Google Fonts: `Scheherazade New`, `Amiri`, `Noto Serif Bengali`, `Cormorant Garamond`, `Inter`

## Local Development

```bash
npm install
npm run dev
```

To create and preview a production build locally:

```bash
npm run build
npm run preview
```

## Deployment

`vite.config.js` is configured with `base: './'` so static assets work cleanly on both root domains and subpath project pages.

### Deploy to GitHub Pages (with Automatic Workflow)

This repo already includes `.github/workflows/deploy.yml` and full **PWA support** (`manifest.webmanifest`, `icon.svg`, and `sw.js`).

1. Push this repository to GitHub (`main` branch).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **GitHub Actions**.
4. Your live site will publish automatically to `https://<your-username>.github.io/<repo-name>/`.

### Install on Mobile & Tablet (No APK Needed)

Once deployed to GitHub Pages (or Vercel):
- **Android (Chrome / Brave):** Open the live link → tap the menu (`⋮`) → **Add to Home screen / Install app**.
- **iPad / iPhone (Safari):** Open the live link → tap **Share** → **Add to Home Screen**.

It launches full-screen with its own emerald-and-gold icon, adapts fonts smoothly across phones, portrait/landscape tablets, and large screens, and caches opened Surahs for offline reading.

### Deploy to Vercel

1. Import the GitHub repository in Vercel.
2. Framework Preset: **Vite**
3. Build Command: `npm run build`
4. Output Directory: `dist`

## Adding Verified Ring-Structure Entries

Edit `src/data/ringStructures.json` to add new well-documented scholarly pairings. Only include correspondences supported by published Quranic scholarship; leave unverified pairs unlabeled.

```json
{
  "108": {
    "source": "Classical 3-verse symmetry of Surah Al-Kawthar",
    "pairs": [
      {
        "verses": [1, 3],
        "title": "Abundance vs. Cut Off",
        "colorTheme": "#E3C567",
        "summary": "Brief neutral explanation of the documented mirror correspondence."
      }
    ]
  }
}
```

For an odd-verse Surah center pivot, list the middle verse twice (e.g., `"verses": [2, 2]`).

## Data Attribution

- **Quran text & translations:** [Al Quran Cloud API](https://alquran.cloud/api) — `quran-uthmani`, `en.sahih` (Sahih International), `bn.bengali` (Muhiuddin Khan)
- **Asbab al-Nuzul:** *Asbab al-Nuzul* by Ali ibn Ahmad al-Wahidi (d. 468 AH), translated by Mokrane Guezzou, via [`spa5k/tafsir_api`](https://github.com/spa5k/tafsir_api)
