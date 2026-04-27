import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1a1a1a", subtle: "#3d3d3d", muted: "#767676" },
        surface: { DEFAULT: "#faf9f7", raised: "#f2f0ec", overlay: "#ffffff" },
        accent: { DEFAULT: "#1a1a1a", hover: "#3d3d3d" },
        border: "#e5e2dc",
        danger: "#dc2626",
      },
      maxWidth: {
        layout: "1200px",
      },
    },
  },
  plugins: [],
};

export default config;
