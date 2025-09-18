import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const plugins = [vue()]
  if (process.env.ANALYZE === 'true' || mode === 'analyze') {
    plugins.push(
      visualizer({
        filename: 'stats.html',
        template: 'treemap',
        gzipSize: true,
        brotliSize: true,
        open: false,
      }) as any,
    )
  }

  const isDev = mode === 'development'

  const alias = [
    { find: '@', replacement: resolve(__dirname, 'src') },
  ] as { find: string | RegExp; replacement: string }[]

  if (isDev) {
    alias.push({ find: /^@sentry(.*)$/, replacement: resolve(__dirname, 'src/utils/sentry/empty.ts') })
  }

  return {
    plugins,
    resolve: {
      alias,
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          secure: false,
          // 修复路径重写规则，确保正确转发请求
          rewrite: (path) => {
            console.log('Proxy rewrite:', path)
            // 不要移除/api前缀，让后端处理完整的路径
            return path
          }
        },
        '/health': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    build: {
      sourcemap: true,
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            element: ['element-plus'],
            echarts: ['echarts'],
            network: ['axios'],
          },
        },
      },
      chunkSizeWarningLimit: 900,
    },
  }
})