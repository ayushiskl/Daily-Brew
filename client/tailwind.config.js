/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        espresso: {
          950: "#120A07",
          900: "#1E120C",
          800: "#2E1C13",
          700: "#4A2F20",
          muted: "#6E5544",
        },
        caramel: {
          600: "#A96A2E",
          500: "#C88A4B",
          200: "#ECD3B5",
        },
        beige: {
          300: "#D7C4AE",
          200: "#E6D8C7",
        },
        cream: {
          100: "#F3E9DC",
          50: "#FAF5EE",
        },
        alabaster: "#FBF8F4",
        status: {
          success: "#1E6B45",
          successBg: "#EAF6EF",
          warning: "#9A5512",
          warningBg: "#FDF3E3",
          danger: "#A62626",
          dangerBg: "#FDECEC",
          info: "#24557A",
          infoBg: "#EBF3FA",
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 8px 28px rgba(30, 18, 12, 0.06)",
        "card-hover": "0 16px 36px rgba(30, 18, 12, 0.12)",
        modal: "0 24px 64px rgba(18, 10, 7, 0.28)",
      },
      borderRadius: {
        card: "18px",
        panel: "14px",
      },
    },
  },
  plugins: [],
};
