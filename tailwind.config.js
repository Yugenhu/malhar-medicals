/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F6F1',
        cream: '#F1EDE4',
        paper: '#FFFFFF',
        stone: {
          line: '#E3DDD1',
          soft: '#ECE7DC',
        },
        charcoal: {
          DEFAULT: '#1A211E',
          soft: '#3B4440',
          muted: '#5D6661',
        },
        emerald: {
          ink: '#0C3E38',
          deep: '#0F4C45',
          mid: '#19665C',
          mist: '#E6EFEA',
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
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(26, 33, 30, 0.04), 0 8px 24px -12px rgba(26, 33, 30, 0.09)',
        elevated: '0 2px 6px rgba(26, 33, 30, 0.05), 0 22px 48px -20px rgba(15, 76, 69, 0.16)',
      },
      letterSpacing: {
        editorial: '-0.025em',
        ledger: '0.12em',
      },
    },
  },
  plugins: [],
};
