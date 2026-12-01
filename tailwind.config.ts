import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "rgb(var(--c-ivory) / <alpha-value>)",
        cream: "rgb(var(--c-cream) / <alpha-value>)",
        cafe: "rgb(var(--c-cafe) / <alpha-value>)",
        champagne: "rgb(var(--c-champagne) / <alpha-value>)",
        gold: "rgb(var(--c-gold) / <alpha-value>)",
        olive: "rgb(var(--c-olive) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--f-display)", "Georgia", "serif"],
        serif: ["var(--f-serif)", "Georgia", "serif"],
        script: ["var(--f-script)", "cursive"],
        sans: ["var(--f-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: { widest2: "0.32em" },
    },
  },
  plugins: [],
};
export default config;
