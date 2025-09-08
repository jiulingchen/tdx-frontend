// Sentry错误捕获
import * as Sentry from '@sentry/vue'
import { isSentryInitialized } from './init'
import type { ErrorContext } from './types'

// 捕获错误并附加上下文
export const captureError = (error: Error, context?: ErrorContext) => {
  if (!isSentryInitialized()) {
    console.warn('Sentry not initialized, cannot capture error')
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
    console.error('Failed to capture error in Sentry:', sentryError)
  }
}

// 捕获消息
export const captureMessage = (message: string, level: Sentry.SeverityLevel = 'info', context?: Record<string, any>) => {
  if (!isSentryInitialized()) {
    console.warn('Sentry not initialized, cannot capture message')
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
    console.error('Failed to capture message in Sentry:', sentryError)
  }
}

// 设置用户上下文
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
    console.error('Failed to set user context in Sentry:', error)
  }
}

// 清除用户上下文
export const clearUserContext = () => {
  if (!isSentryInitialized()) {
    return
  }

  try {
    Sentry.setUser(null)
  } catch (error) {
    console.error('Failed to clear user context in Sentry:', error)
  }
}