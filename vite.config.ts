import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Voice/sfx clips are imported as files, never inlined as base64.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1600,
  },
});
