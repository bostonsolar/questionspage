import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "var(--brand-orange)",
          navy: "var(--brand-navy)",
        },
        surface: {
          DEFAULT: "var(--surface)",
          soft: "var(--surface-soft)",
        },
        border: "var(--border)",
        foreground: "var(--foreground)",
        muted: "var(--muted)",
      },
      boxShadow: {
        soft: "0 8px 32px rgba(2, 8, 23, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
