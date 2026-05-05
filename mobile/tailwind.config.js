/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2E6F40',
          dark: '#1B3A26',
          light: '#4A9D5E',
        },
        secondary: {
          DEFAULT: '#34C759',
          dark: '#248A3D',
          light: '#6DD58C',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#1C1C1E',
        },
        background: {
          light: '#FCF8F8',
          dark: '#000000',
        },
      },
    },
  },
  plugins: [],
};
