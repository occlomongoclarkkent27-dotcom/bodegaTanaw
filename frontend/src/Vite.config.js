import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the built files work from any folder on the server.
// The proxy sends /api calls to your local PHP server while you run npm run dev.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { proxy: { '/api': 'http://localhost:8000' } }, // change port to match your PHP server
});