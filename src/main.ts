import {createApp} from 'vue'
import {createPinia} from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import App from './App.vue'
import {router} from './router'
import {i18n, initLocale} from './i18n'
import {performanceMonitor} from './utils/performance'
import {
  initializeWebSocketServices,
  initializeApiServices,
  initializeStoreServices,
  initializeRealtimeServices,
  initializeQuoteApiServices,
  initializeWsApiServices,
  initializeCbApiService,
  initializeBatchQuotesWsApiServices
} from './core/services/ServiceInitializer'


const app = createApp(App)

// Initialize Pinia
const pinia = createPinia()
app.use(pinia)

// Initialize Element Plus
app.use(ElementPlus)

// Initialize i18n
app.use(i18n)

// Initialize router
app.use(router)

// Initialize Sentry with enhanced configuration (only in production)
if (import.meta.env.PROD) {
  // Dynamic import to avoid bundling Sentry in dev
  import('./utils/sentry').then(({ initSentry }) => {
    initSentry(app, {
      environment: import.meta.env.MODE,
      release: import.meta.env.VITE_APP_VERSION || '1.0.0',
      enablePerformanceMonitoring: true,
      enableWebVitals: true,
      tracesSampleRate: import.meta.env.MODE === 'production' ? 0.1 : 1.0
    })
  }).catch(() => {
    // noop
  })
}

// Initialize performance monitoring
performanceMonitor.startAutoMonitoring()

// Initialize locale and mount app
async function initializeApp() {
  try {
    // 初始化服务注册表（依赖注入）
    await initializeWebSocketServices()
    await initializeApiServices()
    await initializeStoreServices()
    await initializeRealtimeServices()
    await initializeQuoteApiServices()
    await initializeWsApiServices()
    await initializeCbApiService()
    await initializeBatchQuotesWsApiServices()

    // 等待i18n初始化完成
    await initLocale()

    // Mount the app
    app.mount('#app')
  } catch (error) {
  }
}

// Start the app
initializeApp()
