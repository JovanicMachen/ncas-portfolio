import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    // Printed pages are ~710 CSS px wide, so sm/md/lg also apply in print to keep the desktop grid in the PDF.
    screens: {
      sm: { raw: "print, (min-width: 640px)" },
      md: { raw: "print, (min-width: 768px)" },
      lg: { raw: "print, (min-width: 1024px)" },
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        // theme-aware (light / dark) via CSS variables in globals.css
        paper: v("--c-paper"),
        ink: v("--c-ink"),
        cobalt: v("--c-cobalt"),
        rule: v("--c-rule"),
        mute: v("--c-mute"),
        navy: "#0B1530",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: { frame: "1200px" },
      letterSpacing: { tightest: "-0.045em" },
    },
  },
  plugins: [],
};

export default config;
