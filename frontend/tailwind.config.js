/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F172A', // Deep slate for SaaS look
        surface: '#1E293B',
        primary: '#3B82F6',   // Blue
        secondary: '#10B981', // Emerald
        accent: '#8B5CF6',    // Purple for jackpots
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
