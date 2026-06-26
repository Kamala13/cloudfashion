/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        gold: { DEFAULT: "#D4AF37", soft: "#E8CD7A" },
        maroon: { DEFAULT: "#6D0F1A", deep: "#4a0a12" },
        ivory: "#FAF8F3",
        ink: "#222222",
      },
      fontFamily: {
        display: ["Playfair Display", "serif"],
        accent: ["Cormorant Garamond", "serif"],
        body: ["Poppins", "sans-serif"],
      },
    },
  },
  plugins: [],
};
