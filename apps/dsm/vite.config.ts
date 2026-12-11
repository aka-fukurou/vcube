import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' makes the static build work from any folder or static host (entry: dist/index.html).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, open: false },
  preview: { port: 4173 },
});
