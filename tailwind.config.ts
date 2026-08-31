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
        risk: {
          low: "#10B981",       // 1 - 4
          medium: "#F59E0B",    // 5 - 9
          high: "#F97316",      // 10 - 15
          extreme: "#EF4444",   // 16 - 25
        }
      },
    },
  },
  plugins: [],
};
export default config;
