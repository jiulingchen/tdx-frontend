/**
 * 行业分析数据缓存工具
 */

interface CacheItem<T> {
  data: T
  timestamp: number
  expiresIn: number
}

class IndustryAnalysisCache {
  private cache = new Map<string, CacheItem<any>>()
  private readonly DEFAULT_EXPIRES_IN = 5 * 60 * 1000 // 5分钟

  /**
   * 设置缓存
   */
  set<T>(key: string, data: T, expiresIn: number = this.DEFAULT_EXPIRES_IN): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresIn
    })
  }

  /**
   * 获取缓存
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key)
    if (!item) {
      return null
    }

    // 检查是否过期
    if (Date.now() - item.timestamp > item.expiresIn) {
      this.cache.delete(key)
      return null
    }

    return item.data as T
  }

  /**
   * 删除缓存
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * 生成缓存键
   */
  generateKey(symbol: string, market: string, type: string): string {
    return `${type}:${symbol}:${market}`
  }

  /**
   * 获取缓存统计信息
   */
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    }
  }
}

// 创建全局缓存实例
export const industryAnalysisCache = new IndustryAnalysisCache()

// 缓存键常量
export const CACHE_KEYS = {
  INDUSTRY_ANALYSIS: 'industry_analysis',
  INDUSTRY_POSITION: 'industry_position',
  BELONGING_INDUSTRY: 'belonging_industry',
  INDUSTRY_TRENDS: 'industry_trends'
} as const
