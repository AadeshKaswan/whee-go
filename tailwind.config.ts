import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          obsidian: '#0B0B0E',
          base: '#111114',
          surface: '#16161B',
          elevated: '#1C1C22',
          border: '#30303A',
          rose: '#F43F70',
          pink: '#FF7996',
          porcelain: '#F7F4F5',
          muted: '#8E8E9B',
        },
        surface: {
          base: 'var(--color-surface-base)',
          card: 'var(--color-surface-card)',
          secondary: 'var(--color-surface-secondary)',
          muted: 'var(--color-surface-muted)',
        },
        ink: {
          primary: 'var(--color-ink-primary)',
          secondary: 'var(--color-ink-secondary)',
          muted: 'var(--color-ink-muted)',
        },
      },
      fontFamily: {
        heading: ['Outfit', 'system-ui', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        floating: 'var(--shadow-floating)',
        rose: '0 14px 36px -10px rgba(244, 63, 112, 0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
