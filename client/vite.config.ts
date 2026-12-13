import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
export default defineConfig({ plugins: [react(), tailwind()], envPrefix: ['VITE_', 'API_URL'], base: '/', server: { proxy: { '/api': 'http://localhost:4000' } } });
