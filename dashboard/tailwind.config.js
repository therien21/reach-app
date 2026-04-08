/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        rest:          '#5B82B0',
        exercise:      '#D49A3E',
        attitude:      '#B06BA8',
        chiropractic:  '#6A9E6E',
        diet:          '#CD6B5B',
      },
    },
  },
  plugins: [],
}
