/**
 * 共享服务统一导出入口
 * 避免模块间直接导入服务，实现解耦
 */
export { default as http } from '@/api/http';
export { requestManager } from '@/utils/requestManager';
export { SimpleCache } from '@/utils/cache';
export { PerformanceMonitor } from '@/utils/performance';
export * from '@/utils/errorCodes';
export * from '@/utils/sentry';
export * from '@/utils/security';
