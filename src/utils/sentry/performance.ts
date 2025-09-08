import * as Sentry from '@sentry/vue'
import { isSentryInitialized } from './init'

// 添加面包屑
export const addBreadcrumb = (category: string, message: string, data?: Record<string, any>, level: Sentry.SeverityLevel = 'info') => {
  if (!isSentryInitialized()) {
    return
  }

  try {
    Sentry.addBreadcrumb({
      category,
      message,
      data,
      level,
      timestamp: Date.now() / 1000
    })
  } catch (error) {
    console.error('Failed to add breadcrumb in Sentry:', error)
  }
}

// 设置标签
export const setTag = (key: string, value: string) => {
  if (!isSentryInitialized()) {
    return
  }

  try {
    Sentry.setTag(key, value)
  } catch (error) {
    console.error('Failed to set tag:', error)
  }
}

// 设置上下文
export const setContext = (name: string, context: Record<string, any>) => {
  if (!isSentryInitialized()) {
    return
  }

  try {
    Sentry.setContext(name, context)
  } catch (error) {
    console.error('Failed to set context:', error)
  }
}

// Initialize performance monitoring
export const initPerformanceMonitoring = () => {
  // Track page load performance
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

// Initialize Web Vitals tracking
export const initWebVitalsTracking = () => {
  // Track Core Web Vitals
  if ('PerformanceObserver' in window) {
    try {
      // Largest Contentful Paint (LCP)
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

      // First Input Delay (FID)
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

      // Cumulative Layout Shift (CLS)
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

// Performance monitoring functions

// Check if Sentry is initialized
