import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Requests to /api go to the Python server, so the session cookie just works.
  server: { proxy: { "/api": "http://localhost:8000" } },
});
