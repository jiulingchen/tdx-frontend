/**
 * Toolbox API 适配器
 * 将 toolboxApi 适配为 IToolboxApi 接口
 */

import { toolboxApi } from '../toolboxApi'
import type { IToolboxApi } from '../types/toolboxApi.interface'

/**
 * 创建工具箱API适配器
 * 将实际的toolboxApi适配为IToolboxApi接口
 */
export function createToolboxApiAdapter(): IToolboxApi {
  return {
    async getDataQuality(params?: { symbol?: string; market?: string; category?: string; limit?: number }, config?: { timeout?: number }) {
      return await toolboxApi.getDataQuality(params, config)
    },
    
    async getLogs(params?: { level?: string; limit?: number }) {
      return await toolboxApi.getLogs(params)
    },
    
    async getSystemMetrics() {
      return await toolboxApi.getSystemMetrics()
    },
    
    async getTradingCalendar(params?: { year?: number }) {
      return await toolboxApi.getTradingCalendar(params)
    },
    
    async getMarketStatus() {
      return await toolboxApi.getMarketStatus()
    },
    
    async getDataStatistics(params?: { symbol?: string; market?: string; category?: string; limit?: number }) {
      return await toolboxApi.getDataStatistics(params)
    },
    
    async searchSymbols(params: { keyword?: string; market?: string; limit?: number }) {
      return await toolboxApi.searchSymbols(params)
    },
    
    async getMarketHours() {
      return await toolboxApi.getMarketHours()
    },
    
    async getMarketActivity() {
      return await toolboxApi.getMarketActivity()
    }
  }
}

