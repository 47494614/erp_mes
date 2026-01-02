import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  optimizeDeps: {
    include: ['vue', '@vue/compiler-sfc'] // 示例依赖项
  },
  build: {
    rollupOptions: {
      //input: 'src/main.js', // 明确指定入口文件
      input: ['src/main.js','./index.html'], // 明确指定入口文件
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:8080',
        changeOrigin: true,
        // 不重写路径，保留 /api 前缀
        rewrite: (path) => path,
        secure: false,
        ws: true
      }
    }
  }
})