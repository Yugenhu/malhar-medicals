/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F5EF',
        cream: '#EFEAE0',
        beige: '#E8E0D2',
        paper: '#FFFFFF',
        stone: {
          line: '#DDD4C4',
          soft: '#ECE6DA',
        },
        charcoal: {
          DEFAULT: '#182421',
          soft: '#35433F',
          muted: '#5A6763',
        },
        emerald: {
          ink: '#0B3B36',
          deep: '#104F49',
          mid: '#196961',
          mist: '#E5EFEA',
        },
        brass: {
          DEFAULT: '#9E6D3B',
          deep: '#7D5328',
          soft: '#F5EDE2',
          line: '#DFC7AB',
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(24, 36, 33, 0.04), 0 8px 24px -12px rgba(24, 36, 33, 0.09)',
        elevated: '0 2px 6px rgba(24, 36, 33, 0.05), 0 22px 48px -20px rgba(16, 79, 73, 0.16)',
      },
      letterSpacing: {
        editorial: '-0.025em',
        ledger: '0.12em',
      },
    },
  },
  plugins: [],
};
