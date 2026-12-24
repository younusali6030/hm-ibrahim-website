import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  // Phones keep :hover after a tap (a playing reel kept its play button): hover styles only where there is a pointer.
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    screens: {
      xs: "375px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1400px",
    },
    container: {
      center: true,
      padding: { DEFAULT: "1rem", sm: "1.5rem", lg: "2rem" },
      screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1280px" },
    },
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: "hsl(var(--destructive))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        nav: {
          DEFAULT: "hsl(var(--nav-hero-bg))",
          deep: "hsl(var(--nav-hero-bg-deep))",
        },
        industrial: {
          50: "#f4f4f5",
          100: "#e4e4e7",
          200: "#d4d4d8",
          300: "#a1a1aa",
          400: "#71717a",
          500: "#52525b",
          600: "#3f3f46",
          700: "#27272a",
          800: "#18181b",
          900: "#09090b",
          950: "#030304",
        },
        steel: {
          DEFAULT: "#64748b",
          light: "#94a3b8",
          dark: "#475569",
        },
        warm: {
          DEFAULT: "#dc2626",
          light: "#ef4444",
          dark: "#b91c1c",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans, 'Source Sans 3')", "var(--font-deva, 'Noto Sans Devanagari')", "system-ui", "ui-sans-serif", "sans-serif"],
        heading: ["var(--font-heading, 'Plus Jakarta Sans')", "var(--font-deva, 'Noto Sans Devanagari')", "system-ui", "ui-sans-serif", "sans-serif"],
        mono: ["ui-monospace", "monospace"],
        display: ["var(--font-display, 'Big Shoulders Display')", "var(--font-deva, 'Noto Sans Devanagari')", "Impact", "Arial Narrow", "sans-serif"],
        "mono-brand": ["var(--font-mono-brand, 'IBM Plex Mono')", "var(--font-deva, 'Noto Sans Devanagari')", "ui-monospace", "monospace"],
      },
      fontSize: {
        "page-title": ["2rem", { lineHeight: "1.2", fontWeight: "700" }],
        "section-title": ["1.875rem", { lineHeight: "1.25", fontWeight: "700" }],
        "card-title": ["1.125rem", { lineHeight: "1.3", fontWeight: "600" }],
        "h1": ["var(--text-h1)", { lineHeight: "var(--leading-tight)", letterSpacing: "var(--tracking-tight)" }],
        "h2": ["var(--text-h2)", { lineHeight: "var(--leading-tight)", letterSpacing: "var(--tracking-tight)" }],
        "h3": ["var(--text-h3)", { lineHeight: "var(--leading-snug)", letterSpacing: "var(--tracking-tight)" }],
        "h4": ["var(--text-h4)", { lineHeight: "var(--leading-snug)", letterSpacing: "var(--tracking-normal)" }],
        "body": ["var(--text-body)", { lineHeight: "var(--leading-relaxed)" }],
        "small": ["var(--text-small)", { lineHeight: "var(--leading-normal)" }],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
