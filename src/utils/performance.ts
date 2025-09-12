import { addBreadcrumb, setTag, setContext } from './sentry'

// Performance monitoring utility
export class PerformanceMonitor {
  private static instance: PerformanceMonitor
  private metrics: Map<string, number[]> = new Map()
  private observers: Map<string, PerformanceObserver> = new Map()

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor()
    }
    return PerformanceMonitor.instance
  }

  // Track custom metric
  trackMetric(name: string, value: number, category: string = 'custom') {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, [])
    }
    this.metrics.get(name)!.push(value)

    // Send to Sentry
    addBreadcrumb(category, `Metric: ${name}`, { value, timestamp: Date.now() })

    // Log in development
    if (import.meta.env.MODE === 'development') {
      // console.log(`📊 Metric: ${name} = ${value}`)
    }
  }

  // Track API call performance
  trackApiCall(url: string, method: string, duration: number, status: number) {
    const category = 'api-performance'
    const data = { url, method, duration, status, timestamp: Date.now() }

    addBreadcrumb(category, `${method} ${url}`, data)

    // Track response time buckets
    if (duration < 100) {
      this.trackMetric('api_fast', duration, category)
    } else if (duration < 500) {
      this.trackMetric('api_medium', duration, category)
    } else {
      this.trackMetric('api_slow', duration, category)
    }

    // Set tags for Sentry
    setTag('api_endpoint', url)
    setTag('api_method', method)
    setTag('api_status', status.toString())
  }

  // Track user interaction
  trackInteraction(element: string, action: string, duration?: number) {
    const category = 'user-interaction'
    const data = { element, action, duration, timestamp: Date.now() }

    addBreadcrumb(category, `${action} on ${element}`, data)

    if (duration) {
      this.trackMetric(`interaction_${action}`, duration, category)
    }
  }

  // Track page navigation
  trackNavigation(from: string, to: string, duration: number) {
    const category = 'navigation'
    const data = { from, to, duration, timestamp: Date.now() }

    addBreadcrumb(category, `Navigation: ${from} → ${to}`, data)

    this.trackMetric('navigation_duration', duration, category)

    // Set context for Sentry
    setContext('navigation', { from, to, duration })
  }

  // Track resource loading
  trackResourceLoad(url: string, type: string, duration: number, size?: number) {
    const category = 'resource-load'
    const data = { url, type, duration, size, timestamp: Date.now() }

    addBreadcrumb(category, `Resource: ${type}`, data)

    this.trackMetric(`resource_${type}`, duration, category)

    if (size) {
      this.trackMetric(`resource_${type}_size`, size, category)
    }
  }

  // Track memory usage
  trackMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      const data = {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit,
        timestamp: Date.now()
      }

      addBreadcrumb('memory', 'Memory Usage', data)

      this.trackMetric('memory_used_percent', (data.used / data.limit) * 100, 'memory')
    }
  }

  // Start performance measurement
  startMeasure(name: string): () => void {
    const startTime = performance.now()

    return () => {
      const duration = performance.now() - startTime
      this.trackMetric(name, duration, 'measurement')
    }
  }

  // Get metrics summary
  getMetricsSummary(): Record<string, { count: number; avg: number; min: number; max: number }> {
    const summary: Record<string, { count: number; avg: number; min: number; max: number }> = {}

    for (const [name, values] of this.metrics) {
      if (values.length > 0) {
        const sum = values.reduce((a, b) => a + b, 0)
        summary[name] = {
          count: values.length,
          avg: sum / values.length,
          min: Math.min(...values),
          max: Math.max(...values)
        }
      }
    }

    return summary
  }

  // Clear metrics
  clearMetrics() {
    this.metrics.clear()
  }

  // Start automatic monitoring
  startAutoMonitoring() {
    // Monitor memory usage every 30 seconds
    setInterval(() => {
      this.trackMemoryUsage()
    }, 30000)

    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      try {
        const longTaskObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          entries.forEach((entry: any) => {
            if (entry.duration > 50) { // Tasks longer than 50ms
              addBreadcrumb('performance', 'Long Task Detected', {
                duration: entry.duration,
                startTime: entry.startTime,
                name: entry.name
              })
            }
          })
        })
        longTaskObserver.observe({ entryTypes: ['longtask'] })
        this.observers.set('longtask', longTaskObserver)
      } catch (error) {
        // console.warn('Failed to observe long tasks:', error)
      }
    }
  }

  // Stop monitoring
  stopMonitoring() {
    for (const [, observer] of this.observers) {
      observer.disconnect()
    }
    this.observers.clear()
  }
}

// Export singleton instance
export const performanceMonitor = PerformanceMonitor.getInstance()

// Convenience functions
export const trackMetric = (name: string, value: number, category?: string) =>
  performanceMonitor.trackMetric(name, value, category)

export const trackApiCall = (url: string, method: string, duration: number, status: number) =>
  performanceMonitor.trackApiCall(url, method, duration, status)

export const trackInteraction = (element: string, action: string, duration?: number) =>
  performanceMonitor.trackInteraction(element, action, duration)

export const trackNavigation = (from: string, to: string, duration: number) =>
  performanceMonitor.trackNavigation(from, to, duration)

export const startMeasure = (name: string) =>
  performanceMonitor.startMeasure(name) 