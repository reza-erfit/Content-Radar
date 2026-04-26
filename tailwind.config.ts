import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        radar: {
          bg: "#050816",
          card: "#0b1020",
          line: "#1f2a44",
          cyan: "#67e8f9",
          blue: "#60a5fa",
          violet: "#a78bfa",
          pink: "#f472b6",
          green: "#86efac",
          amber: "#fbbf24"
        }
      },
      boxShadow: {
        glow: "0 0 48px rgba(96,165,250,.18)"
      }
    }
  },
  plugins: []
};

export default config;
