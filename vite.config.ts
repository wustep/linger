import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // three.js ships as its own lazy chunk (~145 KB gzipped), loaded on the first deal
  build: { chunkSizeWarningLimit: 700 },
});
