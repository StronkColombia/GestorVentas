import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1', port: 5185, strictPort: true,
    proxy: { '^/registro/pruebas$': 'http://127.0.0.1:5204' },
    fs: {deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/Registro/**']},
  },
});
