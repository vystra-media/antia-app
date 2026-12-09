/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: '#910008', // Naya Main Color
        brandDark: '#6a0006', // Hover state ke liye
        brandLight: '#fdf3f3', // Halka background color
        navy: '#14213D',
      }
    },
  },
  plugins: [],
}