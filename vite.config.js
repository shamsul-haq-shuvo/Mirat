import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Using a relative base ('./') ensures static assets resolve correctly on
// GitHub Pages project sites (https://<user>.github.io/<repo>/), custom domains, and Vercel.
// To deploy under a specific subpath, replace './' with '/<repo-name>/'.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
