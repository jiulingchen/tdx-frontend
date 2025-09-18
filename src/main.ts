import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import App from './App.vue'
import { router } from './router'
import { i18n, initLocale } from './i18n'
import { performanceMonitor } from './utils/performance'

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
    // 等待i18n初始化完成
    await initLocale()
    // console.log('✅ i18n initialized successfully')
    
    // Mount the app
    app.mount('#app')
    // console.log('✅ App mounted successfully')
  } catch (error) {
    console.error('❌ Failed to initialize app:', error)
  }
}

// Start the app
initializeApp()