/**
 * 服务注册表
 * 实现依赖注入机制，解耦服务依赖
 */

/**
 * 服务标识符类型
 */
export type ServiceIdentifier<T = any> = string | symbol | (new (...args: any[]) => T)

/**
 * 服务工厂函数类型
 * 支持同步和异步工厂函数
 */
export type ServiceFactory<T = any> = (() => T) | (() => Promise<T>)

/**
 * 服务注册表类
 */
class ServiceRegistry {
  private services = new Map<ServiceIdentifier, any>()
  private factories = new Map<ServiceIdentifier, ServiceFactory>()

  /**
   * 注册服务实例
   */
  register<T>(identifier: ServiceIdentifier<T>, instance: T): void {
    this.services.set(identifier, instance)
  }

  /**
   * 注册服务工厂
   */
  registerFactory<T>(identifier: ServiceIdentifier<T>, factory: ServiceFactory<T>): void {
    this.factories.set(identifier, factory)
  }

  /**
   * 获取服务实例（同步）
   */
  get<T>(identifier: ServiceIdentifier<T>): T | undefined {
    // 先检查已注册的实例
    if (this.services.has(identifier)) {
      return this.services.get(identifier) as T
    }

    // 再检查工厂函数（同步工厂）
    if (this.factories.has(identifier)) {
      const factory = this.factories.get(identifier)!
      try {
        const result = factory()
        // 如果返回Promise，不能直接使用
        if (result instanceof Promise) {
          console.warn(`Service ${String(identifier)} factory returns Promise, use getAsync() instead`)
          return undefined
        }
        // 缓存实例
        this.services.set(identifier, result)
        return result as T
      } catch (error) {
        console.error(`Error creating service instance for ${String(identifier)}:`, error)
        return undefined
      }
    }

    return undefined
  }

  /**
   * 获取服务实例（异步）
   */
  async getAsync<T>(identifier: ServiceIdentifier<T>): Promise<T | undefined> {
    // 先检查已注册的实例
    if (this.services.has(identifier)) {
      return this.services.get(identifier) as T
    }

    // 再检查工厂函数
    if (this.factories.has(identifier)) {
      const factory = this.factories.get(identifier)!
      try {
        const result = factory()
        // 如果是Promise，等待结果
        if (result instanceof Promise) {
          const instance = await result
          // 缓存实例
          this.services.set(identifier, instance)
          return instance as T
        } else {
          // 同步返回结果
          this.services.set(identifier, result)
          return result as T
        }
      } catch (error) {
        console.error(`Error creating service instance for ${String(identifier)}:`, error)
        return undefined
      }
    }

    return undefined
  }

  /**
   * 检查服务是否已注册
   */
  has(identifier: ServiceIdentifier): boolean {
    return this.services.has(identifier) || this.factories.has(identifier)
  }

  /**
   * 移除服务注册
   */
  unregister(identifier: ServiceIdentifier): void {
    this.services.delete(identifier)
    this.factories.delete(identifier)
  }

  /**
   * 清空所有注册
   */
  clear(): void {
    this.services.clear()
    this.factories.clear()
  }
}

// 导出单例实例
export const serviceRegistry = new ServiceRegistry()

// 导出类型
export type { ServiceRegistry }

