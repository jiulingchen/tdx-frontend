/**
 * API服务注册表
 * 通过依赖注入避免模块间直接依赖
 */

import { serviceRegistry, SERVICE_KEYS } from '../index'
import type { IApiService } from '../interfaces/IApiService'

/**
 * 注册API服务
 */
export function registerApiService(serviceKey: symbol, service: IApiService): void {
  serviceRegistry.register(serviceKey, service)
}

/**
 * 获取API服务
 */
export function getApiService(serviceKey: symbol): IApiService | undefined {
  return serviceRegistry.get<IApiService>(serviceKey)
}

/**
 * API服务键
 */
export const API_SERVICE_KEYS = {
  MARKET: Symbol('MarketApiService'),
  GPU: Symbol('GpuMonitorApiService'),
  ETF: Symbol('EtfApiService'),
  CB: Symbol('CbApiService'),
} as const

