/**
 * API可用性测试工具
 * 用于检测后端API是否可用，避免不必要的请求
 */

import { MarketApiService } from '../marketApiService'

interface ApiAvailabilityResult {
  isAvailable: boolean
  responseTime: number
  error?: string
}

class ApiAvailabilityTester {
  private cache: Map<string, { result: ApiAvailabilityResult; timestamp: number }> = new Map()
  private readonly CACHE_TTL = 30 * 1000 // 30秒缓存

  /**
   * 测试API可用性
   */
  async testApiAvailability(endpoint: string = 'business-analysis'): Promise<ApiAvailabilityResult> {
    const cacheKey = `api_${endpoint}`
    const now = Date.now()
    
    // 检查缓存
    const cached = this.cache.get(cacheKey)
    if (cached && (now - cached.timestamp) < this.CACHE_TTL) {
      return cached.result
    }

    const startTime = performance.now()
    
    try {
      // 使用一个简单的测试请求（深圳股票）
      await MarketApiService.businessAnalysis.getBusinessAnalysis({
        symbol: '000001',
        market: 'SZ',
        limit: 1
      })
      
      const responseTime = performance.now() - startTime
      const result: ApiAvailabilityResult = {
        isAvailable: true,
        responseTime
      }
      
      // 缓存结果
      this.cache.set(cacheKey, { result, timestamp: now })
      return result
      
    } catch (error: any) {
      const responseTime = performance.now() - startTime
      const result: ApiAvailabilityResult = {
        isAvailable: false,
        responseTime,
        error: error.message || 'Unknown error'
      }
      
      // 缓存结果
      this.cache.set(cacheKey, { result, timestamp: now })
      return result
    }
  }

  /**
   * 清除缓存
   */
  clearCache() {
    this.cache.clear()
  }

  /**
   * 获取所有缓存的测试结果
   */
  getCachedResults(): Record<string, ApiAvailabilityResult> {
    const results: Record<string, ApiAvailabilityResult> = {}
    for (const [key, value] of this.cache.entries()) {
      results[key] = value.result
    }
    return results
  }
}

// 创建全局实例
export const apiAvailabilityTester = new ApiAvailabilityTester()

// 便捷函数
export const testBusinessAnalysisApi = () => apiAvailabilityTester.testApiAvailability('business-analysis')
