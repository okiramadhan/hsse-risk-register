import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        pertamina: {
          blue: "#005BAA",
          blueDark: "#003E75",
          red: "#ED1C24",
          redDark: "#C41219",
          green: "#94C83D",
          greenDark: "#78A62E",
          navy: "#0A192F",
          navyDark: "#050D1A",
        },
        risk: {
          low: "#10B981",           // 1 - 3 (Kategori I)
          lowModerate: "#84CC16",   // 4 (Kategori II)
          moderate: "#EAB308",      // 5 - 9 (Kategori III)
          moderateHigh: "#F59E0B",  // 10 - 12 (Kategori IV)
          high: "#EF4444",          // 15 - 25 (Kategori V)
        }
      },
    },
  },
  plugins: [],
};
export default config;
