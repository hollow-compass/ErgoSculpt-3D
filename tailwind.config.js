/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,html}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f4f7f5',
          100: '#e3ebe6',
          200: '#c7d8ce',
          300: '#9fbbae',
          400: '#729988',
          500: '#517c6a',
          600: '#3e6253',
          700: '#334f44',
          800: '#2b4038',
          900: '#24352f',
        },
        clay: {
          400: '#e07a5f',
          500: '#d16042',
          600: '#b84a2d',
        },
      },
    },
  },
  plugins: [],
};
