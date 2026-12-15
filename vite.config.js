import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()'
};

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5176,
    open: true,
    cors: false,
    headers: SECURITY_HEADERS
  },
  preview: {
    host: '127.0.0.1',
    cors: false,
    headers: SECURITY_HEADERS
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});

