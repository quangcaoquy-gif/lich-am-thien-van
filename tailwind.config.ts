import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Nunito"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        serif: ['"Lora"', 'Georgia', 'serif'],
      },
      colors: {
        canvas: {
          light: '#F8F2E6',
          dark: '#141B29',
        },
        card: {
          light: '#FFFDF8',
          dark: '#222E45',
        },
        ink: {
          primary: {
            light: '#2D1E17',
            dark: '#F7EFE2',
          },
          secondary: {
            light: '#7A6356',
            dark: '#A8B3C7',
          },
        },
        terracotta: {
          DEFAULT: '#D95338',
          dark: '#B83B24',
          light: '#F27D63',
        },
        leaf: {
          DEFAULT: '#3B8754',
          light: '#6BBF59',
          dark: '#235937',
        },
        amberwarm: '#F2A93B',
        element: {
          metal: '#8F9AA6',
          wood: '#3B8754',
          water: '#3F7EB3',
          fire: '#D95338',
          earth: '#D98E2B',
        },
      },
      maxWidth: {
        mobile: '430px',
      },
    },
  },
  plugins: [],
} satisfies Config;
