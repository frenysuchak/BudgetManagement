/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef5ff',
          100: '#dbe8ff',
          200: '#bed5ff',
          300: '#94b8ff',
          400: '#6d94ff',
          500: '#4d73ff',
          600: '#3758dd',
          700: '#2a43ab',
        },
        accent: {
          400: '#8d7cff',
          500: '#745cff',
          600: '#5b45d6',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'Segoe UI', 'sans-serif'],
        display: ['Sora', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
