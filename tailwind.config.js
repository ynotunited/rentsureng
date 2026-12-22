/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './src/**/components/**/*.{js,ts,jsx,tsx}',
    './src/**/app/**/*.{js,ts,jsx,tsx}',
    './src/**/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        rentsure: {
          blue: '#1200ff',
          deep: '#0a0596',
          soft: '#eef0ff',
          ink: '#050816',
        },
      },
    },
  },
  plugins: [],
};