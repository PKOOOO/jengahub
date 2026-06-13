import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["'Clash Display'", "sans-serif"],
        body:    ["'Satoshi'", "sans-serif"],
      },
      colors: {
        bg:       "#060608",
        surface:  "#0e0e14",
        surface2: "#16161f",
        surface3: "#1e1e2a",
        purple:   "#8875ff",
        teal:     "#00cba9",
        coral:    "#ff7060",
        amber:    "#ffb84d",
        pink:     "#ff6eb0",
        muted:    "#6e6a8a",
        muted2:   "#9b97b8",
      },
      keyframes: {
        fadeUp:    { from:{ opacity:"0", transform:"translateY(14px)" }, to:{ opacity:"1", transform:"translateY(0)" } },
        pulseDot:  { "0%,100%":{ opacity:"0.3", transform:"scale(0.7)" }, "50%":{ opacity:"1", transform:"scale(1)" } },
        glowPulse: { "0%,100%":{ boxShadow:"0 0 16px rgba(136,117,255,0.25)" }, "50%":{ boxShadow:"0 0 40px rgba(136,117,255,0.55)" } },
        holoScan:  { "0%":{ transform:"translateY(-100%)" }, "100%":{ transform:"translateY(500%)" } },
      },
      animation: {
        "fade-up":   "fadeUp .35s ease both",
        "fade-up-1": "fadeUp .35s  .07s ease both",
        "fade-up-2": "fadeUp .35s  .14s ease both",
        "fade-up-3": "fadeUp .35s  .21s ease both",
        "fade-up-4": "fadeUp .35s  .28s ease both",
        "glow":      "glowPulse 3s ease infinite",
        "pulse-dot": "pulseDot 1.2s ease infinite",
      },
    },
  },
  plugins: [],
};

export default config;
