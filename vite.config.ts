import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  resolve: {
    alias: {
      'webworker-threads': path.resolve(__dirname, 'src/mocks/webworker-threads.js'),
    },
  },
  define: {
    global: 'globalThis',
  },
});