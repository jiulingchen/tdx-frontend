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
    
    // 预加载常用路由的翻译
    const { preloadCommonRoutes } = await import('./router/guards')
    await preloadCommonRoutes()
    // console.log('✅ Common routes preloaded successfully')
    
    // 挂载应用
    app.mount('#app')
    // console.log('✅ App mounted successfully')
    
  } catch (error) {
    // console.error('❌ Failed to initialize app:', error)
    // 即使初始化失败也要挂载应用
    app.mount('#app')
  }
}

// Set up global error handler
app.config.errorHandler = (error: any, instance: any, info: any) => {
  // console.error('Global error:', error, info)
  
  // Send to Sentry
  if (import.meta.env.PROD) {
    import('./utils/sentry').then(({ captureError }) => {
      captureError(error as Error, {
        component: instance?.$options?.name || 'Unknown',
        info,
        url: window.location.href
      })
    })
  }
}

// Set up unhandled rejection handler
window.addEventListener('unhandledrejection', (event) => {
  // console.error('Unhandled promise rejection:', event.reason)
  
  // Send to Sentry
  if (import.meta.env.PROD) {
    import('./utils/sentry').then(({ captureError }) => {
      captureError(new Error(event.reason), {
        type: 'unhandledrejection',
        url: window.location.href
      })
    })
  }
  
  // Prevent default browser behavior
  event.preventDefault()
})

// 启动应用
initializeApp()
