/**
 * 智能缓存管理器
 * 为经营分析Tab提供高级缓存策略
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  accessCount: number
  lastAccess: number
  size: number
  priority: number
}

interface CacheConfig {
  maxSize: number
  ttl: number
  maxEntries: number
  cleanupInterval: number
}

class SmartCacheManager<T = any> {
  private cache = new Map<string, CacheEntry<T>>()
  private config: CacheConfig
  private cleanupTimer: NodeJS.Timeout | null = null

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      maxSize: 50 * 1024 * 1024, // 50MB
      ttl: 10 * 60 * 1000, // 10分钟
      maxEntries: 1000,
      cleanupInterval: 5 * 60 * 1000, // 5分钟清理一次
      ...config
    }
    
    this.startCleanupTimer()
  }

  /**
   * 设置缓存项
   */
  set(key: string, data: T, priority: number = 1): void {
    const now = Date.now()
    const size = this.calculateSize(data)
    
    // 检查是否需要清理空间
    if (this.shouldCleanup(size)) {
      this.cleanup()
    }
    
    this.cache.set(key, {
      data,
      timestamp: now,
      accessCount: 0,
      lastAccess: now,
      size,
      priority
    })
  }

  /**
   * 获取缓存项
   */
  get(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) {
      return null
    }
    
    const now = Date.now()
    
    // 检查是否过期
    if (now - entry.timestamp > this.config.ttl) {
      this.cache.delete(key)
      return null
    }
    
    // 更新访问统计
    entry.accessCount++
    entry.lastAccess = now
    
    return entry.data
  }

  /**
   * 检查缓存是否存在且有效
   */
  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) {
      return false
    }
    
    const now = Date.now()
    return now - entry.timestamp <= this.config.ttl
  }

  /**
   * 删除缓存项
   */
  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * 获取缓存统计信息
   */
  getStats() {
    const entries = Array.from(this.cache.values())
    const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0)
    const totalAccess = entries.reduce((sum, entry) => sum + entry.accessCount, 0)
    const avgAccess = entries.length > 0 ? totalAccess / entries.length : 0
    
    return {
      size: this.cache.size,
      totalSize,
      totalAccess,
      avgAccess,
      hitRate: this.calculateHitRate()
    }
  }

  /**
   * 智能清理缓存
   */
  private cleanup(): void {
    const now = Date.now()
    const entries = Array.from(this.cache.entries())
    
    // 按优先级和访问频率排序
    entries.sort((a, b) => {
      const scoreA = this.calculateScore(a[1], now)
      const scoreB = this.calculateScore(b[1], now)
      return scoreA - scoreB
    })
    
    // 删除低优先级的条目
    const toDelete = entries.slice(0, Math.floor(entries.length * 0.2))
    toDelete.forEach(([key]) => this.cache.delete(key))
  }

  /**
   * 计算缓存项得分（越低越容易被删除）
   */
  private calculateScore(entry: CacheEntry<T>, now: number): number {
    const age = now - entry.timestamp
    const lastAccessAge = now - entry.lastAccess
    
    // 基础得分
    let score = 0
    
    // 访问频率权重
    score += entry.accessCount * 10
    
    // 优先级权重
    score += entry.priority * 100
    
    // 最近访问权重
    score += Math.max(0, 1000 - lastAccessAge / 1000)
    
    // 年龄惩罚
    score -= age / 10000
    
    return score
  }

  /**
   * 检查是否需要清理
   */
  private shouldCleanup(newItemSize: number): boolean {
    const currentSize = this.getCurrentSize()
    return (
      this.cache.size >= this.config.maxEntries ||
      currentSize + newItemSize > this.config.maxSize
    )
  }

  /**
   * 获取当前缓存大小
   */
  private getCurrentSize(): number {
    return Array.from(this.cache.values())
      .reduce((sum, entry) => sum + entry.size, 0)
  }

  /**
   * 计算数据大小（字节）
   */
  private calculateSize(data: any): number {
    try {
      return new Blob([JSON.stringify(data)]).size
    } catch {
      return 1024 // 默认1KB
    }
  }

  /**
   * 计算命中率
   */
  private calculateHitRate(): number {
    const entries = Array.from(this.cache.values())
    const totalAccess = entries.reduce((sum, entry) => sum + entry.accessCount, 0)
    return entries.length > 0 ? (totalAccess / entries.length) * 100 : 0
  }

  /**
   * 启动清理定时器
   */
  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanup()
    }, this.config.cleanupInterval)
  }

  /**
   * 停止清理定时器
   */
  destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
    }
    this.clear()
  }
}

// 创建专门的缓存实例
export const businessAnalysisCache = new SmartCacheManager({
  maxSize: 20 * 1024 * 1024, // 20MB
  ttl: 15 * 60 * 1000, // 15分钟
  maxEntries: 500,
  cleanupInterval: 3 * 60 * 1000 // 3分钟
})

export const tableDataCache = new SmartCacheManager({
  maxSize: 10 * 1024 * 1024, // 10MB
  ttl: 5 * 60 * 1000, // 5分钟
  maxEntries: 200,
  cleanupInterval: 2 * 60 * 1000 // 2分钟
})

// 缓存工具函数
export const cacheUtils = {
  /**
   * 生成缓存键
   */
  generateKey(prefix: string, ...params: any[]): string {
    return `${prefix}:${params.join(':')}`
  },

  /**
   * 批量获取缓存
   */
  batchGet<T>(cache: SmartCacheManager<T>, keys: string[]): Map<string, T> {
    const result = new Map<string, T>()
    keys.forEach(key => {
      const value = cache.get(key)
      if (value !== null) {
        result.set(key, value)
      }
    })
    return result
  },

  /**
   * 批量设置缓存
   */
  batchSet<T>(cache: SmartCacheManager<T>, entries: Array<{key: string, value: T, priority?: number}>): void {
    entries.forEach(({key, value, priority = 1}) => {
      cache.set(key, value, priority)
    })
  },

  /**
   * 预热缓存
   */
  async preloadCache<T>(
    cache: SmartCacheManager<T>,
    keyGenerator: () => string[],
    dataLoader: (key: string) => Promise<T>,
    priority: number = 1
  ): Promise<void> {
    const keys = keyGenerator()
    const promises = keys.map(async (key) => {
      if (!cache.has(key)) {
        try {
          const data = await dataLoader(key)
          cache.set(key, data, priority)
        } catch (error) {
          // 预加载失败不影响主功能
        }
      }
    })
    
    await Promise.allSettled(promises)
  }
}
