/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        ink: "#1c1915",
        paper: "#f4efe4",
        lime: "#dff25a",
        copper: "#c56a3a",
        olive: "#243129",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Outfit", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 24px 60px rgba(48, 32, 12, 0.08)",
      },
    },
  },
  plugins: [],
};
