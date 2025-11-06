import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import {resolve} from 'path'
import {visualizer} from 'rollup-plugin-visualizer'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    // 打包分析
    visualizer({
      filename: 'stats.html',
      open: true,
      gzipSize: true
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      // 解决Sentry构建问题
      '../../common/debug-build.js': resolve(__dirname, 'node_modules/@sentry-internal/tracing/esm/common/debug-build.js')
    },
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      external: [],
      output: {
        manualChunks: {
          // 分离第三方库
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'ui-vendor': ['element-plus'],
          'chart-vendor': ['echarts'],
          'http-vendor': ['axios'],
          'i18n-vendor': ['vue-i18n'],
          'sentry-vendor': ['@sentry/vue', '@sentry/tracing']
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        // 修复路径重写规则，确保正确转发请求
        rewrite: (path) => path
      },
      // SSE 代理配置 - 为 /api/market/sse/quote 端点添加 SSE 支持
      '/api/market/sse/quote': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // SSE 批量行情代理配置 - 为 /api/market/sse/quotes 端点添加 SSE 支持
      '/api/market/sse/quotes': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // 可转债 SSE 代理配置 - 为 /api/cb/sse/quote 端点添加 SSE 支持
      '/api/cb/sse/quote': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // 可转债批量 SSE 代理配置 - 为 /api/cb/sse/quotes 端点添加 SSE 支持
      '/api/cb/sse/quotes': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // 股票 K 线实时数据 SSE 代理配置
      '/api/market/sse/realtime-bars': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // 可转债 K 线实时数据 SSE 代理配置
      '/api/cb/sse/realtime-bars': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // ETF K 线实时数据 SSE 代理配置
      '/api/etf/sse/realtime-bars': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // ETF 批量行情 SSE 代理配置
      '/api/etf/sse/quotes': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      // ETF 实时报价 SSE 代理配置
      '/api/etf/sse/quote': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      }
    }
  },
  define: {
    __VUE_I18N_FULL_INSTALL__: true,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false
  }
})