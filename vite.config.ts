import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: "esbuild",
    sourcemap: false,
    target: "es2020",
  },
  server: {
    port: 5173,
    open: true,
  },
  define: {
    // Pass environment variable to application
    "import.meta.env.VITE_CLAUDE_API_KEY": JSON.stringify(
      process.env.VITE_CLAUDE_API_KEY || ""
    ),
  },
});
