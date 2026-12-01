import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import tailwind from "tailwindcss";
import autoprefixer from "autoprefixer";

// Standalone build of the redesigned academy preview (src/v2).
// It does not touch the main app entry (index.html / src/main.tsx).
export default defineConfig({
  root: path.resolve(__dirname, "v2"),
  publicDir: path.resolve(__dirname, "public"),
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  css: {
    postcss: {
      plugins: [tailwind({ config: path.resolve(__dirname, "tailwind.v2.config.ts") }), autoprefixer()],
    },
  },
  server: { host: "::", port: 8081 },
  build: {
    outDir: path.resolve(__dirname, "dist-v2"),
    emptyOutDir: true,
    target: "es2019",
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: { react: ["react", "react-dom", "react-router-dom"] },
      },
    },
  },
});
