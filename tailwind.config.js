/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        emeraldDeep: '#04120E',
        emeraldAbyss: '#071F18',
        emeraldSage: '#1A3A2F',
        emeraldMoss: '#122921',
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E3C567',
          muted: '#9D823A',
          dim: 'rgba(201, 168, 76, 0.22)',
        },
        parchment: {
          DEFAULT: '#F4ECD8',
          soft: '#DDD3BC',
          muted: '#A8B5A8',
        },
      },
      fontFamily: {
        arabic: ['"Scheherazade New"', '"Amiri"', 'serif'],
        arabicDisplay: ['"Amiri"', '"Scheherazade New"', 'serif'],
        bangla: ['"Noto Serif Bengali"', '"Hind Siliguri"', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        goldGlow: '0 0 28px rgba(201, 168, 76, 0.22)',
        medallion: '0 8px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(227, 197, 103, 0.22)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '0.9' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        fadeDown: 'fadeDown 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        pulseSlow: 'pulseSlow 3.4s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
