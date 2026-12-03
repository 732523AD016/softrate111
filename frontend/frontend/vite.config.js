import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            "/sitemap.xml": "http://localhost:5000",
            "/robots.txt": "http://localhost:5000"
        }
    },
    test: {
        environment: "jsdom",
        setupFiles: "./src/tests/setup.js",
        globals: true
    }
});
