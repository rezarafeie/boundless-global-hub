import type { Config } from "tailwindcss";

// Tailwind config for the standalone redesign preview only (src/v2).
export default {
  content: ["./v2/index.html", "./src/v2/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
} satisfies Config;
