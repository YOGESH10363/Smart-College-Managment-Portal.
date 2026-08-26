import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Smart College Portal Vite Configuration
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: false,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
