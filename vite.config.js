import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.jsx'),
      fileName: 'index',
      cssFileName: 'style',
      formats: ['es', 'cjs']
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'lucide-react', /^@tiptap\//],
      output: {
        exports: 'named'
      }
    }
  }
});
