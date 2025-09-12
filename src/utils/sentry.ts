import * as Sentry from '@sentry/vue'
import { BrowserTracing } from '@sentry/tracing'
import type { App } from 'vue'

// Sentry configuration interface
export interface SentryConfig {
  dsn: string
  environment: string
  release: string
  debug: boolean
  tracesSampleRate: number
  integrations: any[]
  beforeSend?: (event: any, hint: any) => any
  beforeBreadcrumb?: (breadcrumb: any) => any
  enablePerformanceMonitoring?: boolean
  enableWebVitals?: boolean
}

// Default Sentry configuration
const defaultSentryConfig: SentryConfig = {
  dsn: import.meta.env.VITE_SENTRY_DSN || '',
  environment: import.meta.env.MODE || 'development',
  release: import.meta.env.VITE_APP_VERSION || '1.0.0',
  debug: import.meta.env.MODE === 'development',
  tracesSampleRate: import.meta.env.MODE === 'production' ? 0.1 : 1.0,
  enablePerformanceMonitoring: true,
  enableWebVitals: true,
  integrations: [
    new BrowserTracing({
      tracingOrigins: ['localhost', '127.0.0.1', /^\//]
    })
  ]
}

// Initialize Sentry
export const initSentry = (app: App, config: Partial<SentryConfig> = {}) => {
  const finalConfig = { ...defaultSentryConfig, ...config }
  
  // Only initialize if DSN is provided
  if (!finalConfig.dsn) {
    // console.warn('Sentry DSN not provided, skipping initialization')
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
      
      // Customize error reporting
      beforeSend: (event, hint) => {
        // Filter out certain errors
        if (shouldFilterError(event, hint)) {
          return null
        }
        
        // Add environment context
        event.tags = {
          ...event.tags,
          environment: finalConfig.environment,
          version: finalConfig.release
        }
        
        return event
      },
      
      // Customize breadcrumbs
      beforeBreadcrumb: (breadcrumb) => {
        // Filter out sensitive information
        if (breadcrumb.category === 'http') {
          // Remove sensitive headers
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
    
    // Initialize performance monitoring
    if (finalConfig.enablePerformanceMonitoring) {
      initPerformanceMonitoring()
    }
    
    // Initialize Web Vitals tracking
    if (finalConfig.enableWebVitals) {
      initWebVitalsTracking()
    }
    
    // console.log('✅ Sentry initialized successfully')
  } catch (error) {
    // console.error('❌ Failed to initialize Sentry:', error)
  }
}

// Initialize performance monitoring
const initPerformanceMonitoring = () => {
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
const initWebVitalsTracking = () => {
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
      // console.warn('Failed to initialize Web Vitals tracking:', error)
    }
  }
}

// Check if error should be filtered out
const shouldFilterError = (event: any, hint: any): boolean => {
  // Filter out network errors in development
  if (import.meta.env.MODE === 'development') {
    const error = hint.originalException
    if (error && error.message) {
      // Filter out common development errors
      const filteredMessages = [
        'Network Error',
        'Failed to fetch',
        'ERR_NETWORK',
        'ERR_INTERNET_DISCONNECTED'
      ]
      
      if (filteredMessages.some(msg => error.message.includes(msg))) {
        return true
      }
    }
  }
  
  // Filter out certain error types
  if (event.exception && event.exception.values) {
    for (const exception of event.exception.values) {
      // Filter out validation errors (usually not critical)
      if (exception.type === 'ValidationError') {
        return true
      }
      
      // Filter out user cancellation errors
      if (exception.value && exception.value.includes('canceled')) {
        return true
      }
    }
  }
  
  return false
}

// Check if Sentry is initialized
const isSentryInitialized = (): boolean => {
  try {
    return typeof Sentry.captureException === 'function'
  } catch {
    return false
  }
}

// Capture error with context
export const captureError = (error: Error, context?: Record<string, any>) => {
  if (!isSentryInitialized()) {
    // console.warn('Sentry not initialized, cannot capture error')
    return
  }
  
  try {
    Sentry.captureException(error, {
      contexts: {
        error: {
          ...context,
          timestamp: new Date().toISOString(),
          url: window.location.href,
          userAgent: navigator.userAgent
        }
      },
      tags: {
        source: 'http-client',
        category: 'api-error'
      }
    })
  } catch (sentryError) {
    // console.error('Failed to capture error in Sentry:', sentryError)
  }
}

// Capture message with level
export const captureMessage = (message: string, level: Sentry.SeverityLevel = 'info', context?: Record<string, any>) => {
  if (!isSentryInitialized()) {
    // console.warn('Sentry not initialized, cannot capture message')
    return
  }
  
  try {
    Sentry.captureMessage(message, {
      level,
      contexts: {
        message: {
          ...context,
          timestamp: new Date().toISOString(),
          url: window.location.href
        }
      },
      tags: {
        source: 'http-client',
        category: 'api-message'
      }
    })
  } catch (sentryError) {
    // console.error('Failed to capture message in Sentry:', sentryError)
  }
}

// Set user context
export const setUserContext = (userId: string, username?: string, email?: string) => {
  if (!isSentryInitialized()) {
    return
  }
  
  try {
    Sentry.setUser({
      id: userId,
      username,
      email
    })
  } catch (error) {
    // console.error('Failed to set user context in Sentry:', error)
  }
}

// Clear user context
export const clearUserContext = () => {
  if (!isSentryInitialized()) {
    return
  }
  
  try {
    Sentry.setUser(null)
  } catch (error) {
    // console.error('Failed to clear user context in Sentry:', error)
  }
}

// Add breadcrumb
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
    // console.error('Failed to add breadcrumb in Sentry:', error)
  }
}

// Performance monitoring functions
export const setTag = (key: string, value: string) => {
  if (!isSentryInitialized()) {
    return
  }
  
  try {
    Sentry.setTag(key, value)
  } catch (error) {
    // console.error('Failed to set tag:', error)
  }
}

export const setContext = (name: string, context: Record<string, any>) => {
  if (!isSentryInitialized()) {
    return
  }
  
  try {
    Sentry.setContext(name, context)
  } catch (error) {
    // console.error('Failed to set context:', error)
  }
}

// Export Sentry instance for direct access
export { Sentry } 

// Sentry工具函数
// This file is deprecated. Please use the new modular Sentry utilities in src/utils/sentry/

export * from './sentry/index'
