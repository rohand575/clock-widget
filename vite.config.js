import { defineConfig } from "vite";

export default defineConfig({
  // Prevent vite from obscuring rust errors
  clearScreen: false,
  
  // Tauri expects a fixed port
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      // Tell vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
  
  // Build for production
  build: {
    // Tauri uses Chromium on Windows and WebKit on macOS
    target: process.env.TAURI_PLATFORM === "windows" ? "chrome105" : "safari15",
    // Don't minify for debug builds
    minify: !process.env.TAURI_DEBUG ? "esbuild" : false,
    // Produce sourcemaps for debug builds
    sourcemap: !!process.env.TAURI_DEBUG,
  },
});
