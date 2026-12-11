/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        cream: '#FAF8F5',
        espresso: '#1F1916',
        terracotta: {
          50: '#FFF5F0',
          100: '#FFE8DC',
          200: '#FFCDB5',
          500: '#E85D2A',
          600: '#D14B1C',
          700: '#B03A12',
        },
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
