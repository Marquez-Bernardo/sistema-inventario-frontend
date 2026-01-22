import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    allowedHosts: [
      'localhost', 
      '127.0.0.1' 
    ],
  },
  resolve: {
    alias: {
      // Define que '@/' se resuelve como la ruta absoluta de './src'
      '@': path.resolve(__dirname, './src'), 
    }
  }
})