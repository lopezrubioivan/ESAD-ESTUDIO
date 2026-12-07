/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        reading: ['"Roboto Slab"', 'Roboto', 'serif'],
      },
      colors: {
        ink: '#212121',
        muted: '#4E4B66',
        subtle: '#858585',
        surface: '#F4F4F4',
        line: '#D0D5D2',
        accent: '#0056A7',
        danger: '#CF2E2E',
        success: '#008000',
      },
    },
  },
  plugins: [],
};
