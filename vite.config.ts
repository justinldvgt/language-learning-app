import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vite configuration: React support + Tailwind CSS.
// `base: "./"` makes all asset paths relative, so the built app works
// on GitHub Pages under /language-learning-app/ without extra setup.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
