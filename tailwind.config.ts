import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#D32F2F'
      },
      fontSize: {
        a11y: '18px'
      }
    }
  },
  darkMode: ['class', '[data-high-contrast="true"]']
} satisfies Config;

