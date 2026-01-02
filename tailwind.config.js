/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./contexts/**/*.{js,ts,jsx,tsx}",
    "./data/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}",
    "./*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6B4C9A', // Deep Purple
          light: '#E0BBE4',   // Pastel Purple
          dark: '#563D7C',
        },
        secondary: '#957DAD', // Muted Purple
        accent: '#FFB6D9',    // Pastel Pink
        highlight: '#A2D5F2', // Pastel Blue
        dark: {
          main: '#ffffff',     // Overridden to white/transparent for this theme
          card: 'rgba(255, 255, 255, 0.6)', // Glass
          text: '#2D2D2D',
          textSecondary: '#4A4A4A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

