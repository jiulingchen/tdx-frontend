/**
 * ETF API服务适配器
 * 将ETF API服务适配为IApiService接口，实现解耦
 */

import type { IApiService } from '../interfaces/IApiService'

/**
 * ETF API服务适配器
 * 将EtfInfoApiService适配为IApiService接口
 */
export class EtfApiServiceAdapter implements IApiService {
  private etfInfoApiService: any
  private etfApiService: any

  constructor(etfInfoApiService: any, etfApiService: any) {
    this.etfInfoApiService = etfInfoApiService
    this.etfApiService = etfApiService
  }

  async query<T = any>(endpoint: string, params?: Record<string, any>): Promise<T> {
    // 根据endpoint路由到不同的服务方法
    if (endpoint === '/api/etf/info') {
      return await this.etfInfoApiService.getEtfInfo(params) as T
    }
    // 其他endpoint可以在这里添加
    throw new Error(`Unsupported endpoint: ${endpoint}`)
  }

  async get<T = any>(endpoint: string, params?: Record<string, any>): Promise<T> {
    return await this.query<T>(endpoint, params)
  }

  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    throw new Error('POST method not implemented for ETF API service')
  }

  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    throw new Error('PUT method not implemented for ETF API service')
  }

  async delete<T = any>(endpoint: string, params?: Record<string, any>): Promise<T> {
    throw new Error('DELETE method not implemented for ETF API service')
  }
}

