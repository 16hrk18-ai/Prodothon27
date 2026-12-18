import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="graphite"], [data-theme="flame"]'],
  theme: {
    extend: {
      colors: {
        navy: "#101827",
        powder: "#A9D6E5",
        bg: "var(--bg)",
        fg: "var(--fg)",
        surface: "var(--surface)",
        line: "var(--line)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        "on-accent": "var(--on-accent)",
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans Variable'", "'Inter Variable'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
        sans: ["'Inter Variable'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
