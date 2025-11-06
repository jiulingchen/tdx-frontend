/**
 * 模块注册表
 * 统一管理模块导出，避免直接导入模块内部实现
 */

import { serviceRegistry } from '../services/ServiceRegistry'

/**
 * 模块标识符
 */
export const MODULE_KEYS = {
  MARKET: Symbol('MarketModule'),
  CB: Symbol('CbModule'),
  ETF: Symbol('EtfModule'),
  FACTOR: Symbol('FactorModule'),
  STRATEGY: Symbol('StrategyModule'),
  TOOLBOX: Symbol('ToolboxModule'),
  PORTFOLIO: Symbol('PortfolioModule'),
} as const

/**
 * 模块工厂函数类型
 */
export type ModuleFactory<T = any> = () => Promise<T> | T

/**
 * 模块注册表类
 */
class ModuleRegistry {
  private modules = new Map<symbol, any>()
  private factories = new Map<symbol, ModuleFactory>()

  /**
   * 注册模块
   */
  register<T>(key: symbol, module: T): void {
    this.modules.set(key, module)
  }

  /**
   * 注册模块工厂
   */
  registerFactory<T>(key: symbol, factory: ModuleFactory<T>): void {
    this.factories.set(key, factory)
  }

  /**
   * 获取模块（同步）
   */
  get<T>(key: symbol): T | undefined {
    if (this.modules.has(key)) {
      return this.modules.get(key) as T
    }

    if (this.factories.has(key)) {
      const factory = this.factories.get(key)!
      const result = factory()
      if (result instanceof Promise) {
        console.warn(`Module ${String(key)} factory returns Promise, use getAsync() instead`)
        return undefined
      }
      this.modules.set(key, result)
      return result as T
    }

    return undefined
  }

  /**
   * 获取模块（异步）
   */
  async getAsync<T>(key: symbol): Promise<T | undefined> {
    if (this.modules.has(key)) {
      return this.modules.get(key) as T
    }

    if (this.factories.has(key)) {
      const factory = this.factories.get(key)!
      const result = factory()
      if (result instanceof Promise) {
        const module = await result
        this.modules.set(key, module)
        return module as T
      } else {
        this.modules.set(key, result)
        return result as T
      }
    }

    return undefined
  }

  /**
   * 检查模块是否已注册
   */
  has(key: symbol): boolean {
    return this.modules.has(key) || this.factories.has(key)
  }

  /**
   * 移除模块注册
   */
  unregister(key: symbol): void {
    this.modules.delete(key)
    this.factories.delete(key)
  }

  /**
   * 清空所有注册
   */
  clear(): void {
    this.modules.clear()
    this.factories.clear()
  }
}

// 导出单例实例
export const moduleRegistry = new ModuleRegistry()

// 导出类型
export type { ModuleRegistry }

