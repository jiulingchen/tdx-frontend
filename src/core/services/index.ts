/**
 * 共享服务统一导出入口
 * 避免模块间直接导入服务，实现解耦
 */

// HTTP服务
export { default as http } from '@/api/http'

// 工具服务
export { requestManager } from '@/utils/requestManager'
export { SimpleCache } from '@/utils/cache'
export { PerformanceMonitor } from '@/utils/performance'

// 错误处理
export * from '@/utils/errorCodes'
export * from '@/utils/sentry'
export * from '@/utils/security'

