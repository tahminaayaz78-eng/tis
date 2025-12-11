/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#111111',
          surface: '#1E1E1E',
          text: '#FFFFFF',
          textDim: '#A0A0A0',
          accent: '#2ecc71',
          accentHover: '#27ae60',
          danger: '#e74c3c',
          warning: '#f1c40f'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}