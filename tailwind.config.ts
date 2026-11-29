import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: "#176344",
        deep: "#0b1711",
        ink: "#19241d",
        gold: "#c2a15d",
        "gold-light": "#e2ce9b",
        paper: "#f9fbf8",
        muted: "#737d76",
      },
      fontFamily: {
        body: ["DM Sans", "Arial", "sans-serif"],
        display: ["Manrope", "Arial", "sans-serif"],
        serif: ["Cormorant Garamond", "Georgia", "serif"],
      },
      boxShadow: {
        glow: "0 12px 34px -15px rgba(16, 185, 129, .65), 0 16px 45px -23px rgba(218, 190, 111, .7)",
        card: "0 18px 48px -24px rgba(11, 23, 17, .32), 0 8px 24px -16px rgba(16, 185, 129, .38)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "float-soft": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "fade-up": "fade-up .7s ease-out both",
        "float-soft": "float-soft 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
