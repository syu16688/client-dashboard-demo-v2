/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm editorial palette — cream paper, espresso ink, deep emerald,
        // a sparing terracotta. Committed, not timid; dominant warm neutrals
        // with one confident accent.
        paper: { DEFAULT: '#F1EADc', raised: '#FBF7EF', sunk: '#E9E0CF' },
        ink: { DEFAULT: '#211C16', muted: '#6E6556', soft: '#9A9082', inverse: '#F6F1E8' },
        line: { DEFAULT: '#DDD2BE', strong: '#C9BCA3' },
        forest: { DEFAULT: '#1C5A43', deep: '#143F2F', light: '#2E7659', wash: '#E2EBE3' },
        clay: { DEFAULT: '#B2502B', soft: '#F0DDCF' },
        gold: { DEFAULT: '#B98A2E', soft: '#F2E6C9' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"Spline Sans Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(33 28 22 / 0.04), 0 8px 24px -12px rgb(33 28 22 / 0.12)',
        lift: '0 18px 48px -20px rgb(20 63 47 / 0.30)',
      },
      maxWidth: { content: '1280px' },
    },
  },
  plugins: [],
}
