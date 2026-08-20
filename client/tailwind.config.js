/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        razor: {
          blue: '#0c2340',
          accent: '#3395ff',
          dark: '#07162c',
          light: '#f2f8fe',
          glow: '#00d2ff',
          emerald: '#10b981',
        },
      },
      boxShadow: {
        'glow-blue': '0 0 25px -5px rgba(51, 149, 255, 0.3)',
        'glow-emerald': '0 0 25px -5px rgba(16, 185, 129, 0.3)',
      },
    },
  },
  plugins: [],
}
