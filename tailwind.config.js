/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#003049',
          light: '#0a4668',
          dark: '#002235',
        },
        crimson: {
          DEFAULT: '#d62828',
          light: '#e04848',
          dark: '#b31e1e',
        },
        burnt: {
          DEFAULT: '#f77f00',
          light: '#ff9626',
          dark: '#d96e00',
        },
        golden: {
          DEFAULT: '#fcbf49',
          light: '#fdd074',
          dark: '#e5a82e',
        },
        beige: {
          DEFAULT: '#eae2b7',
          light: '#f5f0d9',
          dark: '#dcd198',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
