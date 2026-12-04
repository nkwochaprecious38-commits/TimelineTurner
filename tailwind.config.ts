import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#6878ff', dark: '#4256ff', soft: '#eceffe', mid: '#8a97ff' },
        ink: { DEFAULT: '#0a1623', 2: '#112237', 3: '#3a4a5e', mute: '#6b7a8d' },
        paper: { DEFAULT: '#f5f8fb', 2: '#eef1f8' },
      },
      fontFamily: { sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 10px 40px -12px rgba(17,34,55,.18)',
        soft: '0 4px 24px rgba(17,34,55,.08)',
      },
      maxWidth: { page: '1240px' },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        fadeup: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { marquee: 'marquee 40s linear infinite', floaty: 'floaty 5s ease-in-out infinite', fadeup: 'fadeup .7s ease both' },
    },
  },
  plugins: [],
} satisfies Config;
