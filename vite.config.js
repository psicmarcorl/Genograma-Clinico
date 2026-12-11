import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path'

// base: './' permite publicar en GitHub Pages dentro de cualquier carpeta
// (por ejemplo https://usuario.github.io/genograma-clinico/).
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
});
