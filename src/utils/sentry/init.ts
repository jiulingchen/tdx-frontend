// Sentry初始化
import * as Sentry from '@sentry/vue'
import { BrowserTracing } from '@sentry/tracing'
import type { App } from 'vue'
import type { SentryConfig } from './types'

// 默认Sentry配置
const defaultSentryConfig: SentryConfig = {
  dsn: import.meta.env.VITE_SENTRY_DSN || '',
  environment: import.meta.env.MODE || 'development',
  release: import.meta.env.VITE_APP_VERSION || '1.0.0',
  debug: import.meta.env.MODE === 'development',
  tracesSampleRate: import.meta.env.MODE === 'production' ? 0.1 : 1.0,
  enablePerformanceMonitoring: true,
  enableWebVitals: true,
  integrations: [new BrowserTracing({ tracingOrigins: ['localhost', '127.0.0.1', /^\//] })]
}

// 初始化Sentry
export const initSentry = (app: App, config: Partial<SentryConfig> = {}) => {
  const finalConfig = { ...defaultSentryConfig, ...config }

  // 仅在提供DSN时初始化
  if (!finalConfig.dsn) {
    console.warn('Sentry DSN not provided, skipping initialization')
    return
  }

  try {
    Sentry.init({
      app,
      dsn: finalConfig.dsn,
      environment: finalConfig.environment,
      release: finalConfig.release,
      debug: finalConfig.debug,
      tracesSampleRate: finalConfig.tracesSampleRate,
      integrations: finalConfig.integrations,

      // 自定义错误报告
      beforeSend: (event, hint) => {
        // 过滤某些错误
        if (shouldFilterError(event, hint)) {
          return null
        }

        // 添加环境上下文
        event.tags = {
          ...event.tags,
          environment: finalConfig.environment,
          version: finalConfig.release
        }

        return event
      },

      // 自定义面包屑
      beforeBreadcrumb: (breadcrumb) => {
        // 过滤敏感信息
        if (breadcrumb.category === 'http') {
          // 移除敏感头
          if (breadcrumb.data?.request_headers) {
            const headers = breadcrumb.data.request_headers
            delete headers.authorization
            delete headers['x-api-key']
            delete headers.cookie
          }
        }

        return breadcrumb
      }
    })

    // 初始化性能监控
    if (finalConfig.enablePerformanceMonitoring) {
      initPerformanceMonitoring()
    }

    // 初始化Web Vitals跟踪
    if (finalConfig.enableWebVitals) {
      initWebVitalsTracking()
    }

    console.log('✅ Sentry initialized successfully')
  } catch (error) {
    console.error('❌ Failed to initialize Sentry:', error)
  }
}

// 初始化性能监控
export const initPerformanceMonitoring = () => {
  // 跟踪页面加载性能
  if ('performance' in window) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        if (navigation) {
          Sentry.addBreadcrumb({
            category: 'performance',
            message: 'Page Load Performance',
            data: {
              dns: navigation.domainLookupEnd - navigation.domainLookupStart,
              tcp: navigation.connectEnd - navigation.connectStart,
              ttfb: navigation.responseStart - navigation.requestStart,
              domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
              load: navigation.loadEventEnd - navigation.loadEventStart,
              total: navigation.loadEventEnd - navigation.fetchStart
            },
            level: 'info'
          })
        }
      }, 0)
    })
  }
}

// 初始化Web Vitals跟踪
export const initWebVitalsTracking = () => {
  // 跟踪核心Web Vitals
  if ('PerformanceObserver' in window) {
    try {
      // 最大内容绘制(LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1] as PerformanceEntry
        if (lastEntry) {
          Sentry.addBreadcrumb({
            category: 'web-vitals',
            message: 'LCP',
            data: { value: lastEntry.startTime },
            level: 'info'
          })
        }
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })

      // 首次输入延迟(FID)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach((entry: any) => {
          if (entry.processingStart) {
            Sentry.addBreadcrumb({
              category: 'web-vitals',
              message: 'FID',
              data: { value: entry.processingStart - entry.startTime },
              level: 'info'
            })
          }
        })
      })
      fidObserver.observe({ entryTypes: ['first-input'] })

      // 累积布局偏移(CLS)
      const clsObserver = new PerformanceObserver((list) => {
        let clsValue = 0
        const entries = list.getEntries()
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value
          }
        })
        Sentry.addBreadcrumb({
          category: 'web-vitals',
          message: 'CLS',
          data: { value: clsValue },
          level: 'info'
        })
      })
      clsObserver.observe({ entryTypes: ['layout-shift'] })
    } catch (error) {
      console.warn('Failed to initialize Web Vitals tracking:', error)
    }
  }
}

// 检查是否应过滤错误
const shouldFilterError = (event: any, hint: any): boolean => {
  // 在开发中过滤网络错误
  if (import.meta.env.MODE === 'development') {
    const error = hint.originalException
    if (error && error.message) {
      // 过滤常见的开发错误
      const filteredMessages = ['Network Error', 'Failed to fetch', 'ERR_NETWORK', 'ERR_INTERNET_DISCONNECTED']

      if (filteredMessages.some((msg) => error.message.includes(msg))) {
        return true
      }
    }
  }

  // 过滤某些错误类型
  if (event.exception && event.exception.values) {
    for (const exception of event.exception.values) {
      // 过滤验证错误（通常不关键）
      if (exception.type === 'ValidationError') {
        return true
      }

      // 过滤用户取消错误
      if (exception.value && exception.value.includes('canceled')) {
        return true
      }
    }
  }

  return false
}

// 检查Sentry是否已初始化
export const isSentryInitialized = (): boolean => {
  try {
    return typeof Sentry.captureException === 'function'
  } catch {
    return false
  }
}