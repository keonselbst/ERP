/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        discord: {
          bg: "#0f1117",
          panel: "#141824",
          panel2: "#171c2a",
          border: "rgba(255,255,255,0.06)",
          accent: "#5865F2"
        }
      }
    },
  },
  plugins: [],
};

