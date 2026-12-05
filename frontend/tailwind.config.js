/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vanilla: '#F6EEE1',
        pear: '#E1EDD8',
        pistachio: '#CFE3B8',
        mint: '#C4E8D8',
        seaglass: '#BFE4E1',
        powder: '#C4DDF2',
        cloud: '#D2DDF5',
        ink: { DEFAULT: '#3B2F2A', soft: '#6F625B', faint: '#9A8E86' },
        line: '#E8DFD0',
        deep: '#3F6B63', // darker sea-glass for text/buttons with enough contrast on pastels
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 14px rgba(63, 47, 42, 0.07)',
        lift: '0 10px 30px rgba(63, 47, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
