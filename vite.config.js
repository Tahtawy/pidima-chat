import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: './',
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './js'),
      '@css': path.resolve(__dirname, './css'),
      '@core': path.resolve(__dirname, './js/core'),
      '@state': path.resolve(__dirname, './js/state'),
      '@services': path.resolve(__dirname, './js/services'),
      '@components': path.resolve(__dirname, './js/components'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    open: true,
  },
});
