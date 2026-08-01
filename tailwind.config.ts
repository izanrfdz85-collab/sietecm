import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", md: "2rem" },
      screens: {
        "2xl": "1408px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        surface: {
          deep: "hsl(var(--background-deep))",
          raise: "hsl(var(--background-raise))",
        },
        brand: {
          nalon: "hsl(var(--brand-nalon))",
          cuenca: "hsl(var(--brand-cuenca))",
          castv: "hsl(var(--brand-castv))",
          casplay: "hsl(var(--brand-casplay))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        sm: "calc(var(--radius) - 6px)",
        md: "calc(var(--radius) - 3px)",
        lg: "var(--radius)",
        xl: "calc(var(--radius) + 4px)",
        media: "var(--radius-media)",
      },
      /* Escala tipográfica única para toda la web */
      fontSize: {
        "meta": ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.02em" }],
        "small": ["0.875rem", { lineHeight: "1.55" }],
        "body": ["1rem", { lineHeight: "1.65" }],
        "body-lg": ["1.125rem", { lineHeight: "1.7" }],
        "h4": ["1.125rem", { lineHeight: "1.3" }],
        "h3": ["1.375rem", { lineHeight: "1.25" }],
        "h2": ["1.875rem", { lineHeight: "1.15" }],
        "h2-lg": ["2.5rem", { lineHeight: "1.05" }],
        "h1": ["2.75rem", { lineHeight: "0.98" }],
        "h1-lg": ["4.5rem", { lineHeight: "0.92" }],
        "display": ["6rem", { lineHeight: "0.9" }],
      },
      spacing: {
        section: "6rem",
        "section-sm": "4rem",
      },
      fontFamily: {
        brand: ["Pais Alt", "Archivo Black", "system-ui", "sans-serif"],
        museo: ["Museo", "Mulish", "system-ui", "sans-serif"],
        /* alias heredado para no romper clases existentes */
        display: ["Pais Alt", "Archivo Black", "system-ui", "sans-serif"],
        body: ["Museo", "Mulish", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "var(--shadow-card)",
        float: "var(--shadow-float)",
        glow: "var(--shadow-glow)",
      },
      transitionTimingFunction: {
        brand: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.22,1,0.36,1) forwards",
        "fade-in": "fade-in 0.4s cubic-bezier(0.22,1,0.36,1) forwards",
        "slide-down": "slide-down 0.25s cubic-bezier(0.22,1,0.36,1) forwards",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
