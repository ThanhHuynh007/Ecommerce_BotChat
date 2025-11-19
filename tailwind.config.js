/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        tikiBlue: "#1BA8FF",
        tikiBlueDark: "#0F62FE",
        tikiOrange: "#FF424E",
        tikiGray: "#F5F5FA",
        tikiText: "#27272A",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        tiki: "0 6px 24px -4px rgba(7, 89, 183, 0.2)",
        "tiki-soft": "0 2px 12px rgba(15, 98, 254, 0.08)",
      },
    },
    screens: {
      xs: "480px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
  },
  plugins: [],
};
