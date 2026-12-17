import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build` makes the normal deployable site in dist/.
// `vite build --mode preview` makes one self-contained HTML file in dist-preview/.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'preview' ? [viteSingleFile()] : [])],
  base: './',
  build: mode === 'preview' ? { outDir: 'dist-preview' } : { outDir: 'dist' },
}));
