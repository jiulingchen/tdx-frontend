import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // 股票服务 -> tdx-stock-service (默认: 8001)
      '/api/stock': {
        target: process.env.VITE_STOCK_API_URL || 'http://127.0.0.1:8001',
        changeOrigin: true,
        secure: false,
        ws: true, // 启用WebSocket代理
      },
      // 可转债服务 -> tdx-cb-service (默认: 8002)
      '/api/cb': {
        target: process.env.VITE_CB_API_URL || 'http://127.0.0.1:8002',
        changeOrigin: true,
        secure: false,
      },
      // ETF 服务 -> tdx-etf-service (默认: 8003)
      '/api/etf': {
        target: process.env.VITE_ETF_API_URL || 'http://127.0.0.1:8003',
        changeOrigin: true,
        secure: false,
        ws: true, // 启用WebSocket代理
      },
      // 期货服务 -> tdx-futures-service (默认: 8004)
      '/api/futures': {
        target: process.env.VITE_FUTURES_API_URL || 'http://127.0.0.1:8004',
        changeOrigin: true,
        secure: false,
      },
      // 期权服务 -> tdx-options-service (默认: 8005)
      '/api/options': {
        target: process.env.VITE_OPTIONS_API_URL || 'http://127.0.0.1:8005',
        changeOrigin: true,
        secure: false,
      },
      // 其他 /api/* 路由仍然走原来的 tdx_trading_system (默认: 8000)
      '/api': {
        target: process.env.VITE_CORE_API_URL || 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: 'dist',
  },
})