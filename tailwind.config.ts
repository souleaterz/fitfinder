import type { Config } from "tailwindcss";

/**
 * FitFinder design tokens.
 *
 * The palette is deliberately calm and "comparison-first": a deep slate ink for
 * text, a single trustworthy teal accent for primary actions, and warm neutral
 * surfaces. No gradients, no neon — the goal is to read like a reference site,
 * not a marketing funnel.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Primary accent — used sparingly for CTAs, links and active states.
        brand: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
        },
        // Neutral surfaces / text. Slightly warmer than pure Tailwind slate.
        ink: {
          DEFAULT: "#0f172a",
          muted: "#475569",
          subtle: "#64748b",
        },
      },
      fontFamily: {
        // System font stack: zero web-font requests keeps comparison pages fast.
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      maxWidth: {
        content: "72rem",
      },
    },
  },
  plugins: [],
};

export default config;
