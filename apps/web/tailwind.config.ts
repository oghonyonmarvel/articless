import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Display/heading — swap in your chosen serif
        display: ["var(--font-display)", "Georgia", "serif"],
        // Body — warm legible sans-serif or transitional serif
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      colors: {
        // Design tokens — populated after Figma palette is confirmed
        ink: {
          DEFAULT: "var(--color-ink)",
          subtle: "var(--color-ink-subtle)",
          muted: "var(--color-ink-muted)",
        },
        surface: {
          DEFAULT: "var(--color-surface)",
          raised: "var(--color-surface-raised)",
          overlay: "var(--color-surface-overlay)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
        },
        border: "var(--color-border)",
      },
      maxWidth: {
        prose: "68ch",
        layout: "1200px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      keyframes: {
        "marquee-left": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "marquee-left": "marquee-left 30s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
