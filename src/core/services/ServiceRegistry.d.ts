/**
 * 服务注册表
 * 实现依赖注入机制，解耦服务依赖
 */
/**
 * 服务标识符类型
 */
export type ServiceIdentifier<T = any> = string | symbol | (new (...args: any[]) => T);
/**
 * 服务工厂函数类型
 * 支持同步和异步工厂函数
 */
export type ServiceFactory<T = any> = (() => T) | (() => Promise<T>);
/**
 * 服务注册表类
 */
declare class ServiceRegistry {
    private services;
    private factories;
    /**
     * 注册服务实例
     */
    register<T>(identifier: ServiceIdentifier<T>, instance: T): void;
    /**
     * 注册服务工厂
     */
    registerFactory<T>(identifier: ServiceIdentifier<T>, factory: ServiceFactory<T>): void;
    /**
     * 获取服务实例（同步）
     */
    get<T>(identifier: ServiceIdentifier<T>): T | undefined;
    /**
     * 获取服务实例（异步）
     */
    getAsync<T>(identifier: ServiceIdentifier<T>): Promise<T | undefined>;
    /**
     * 检查服务是否已注册
     */
    has(identifier: ServiceIdentifier): boolean;
    /**
     * 移除服务注册
     */
    unregister(identifier: ServiceIdentifier): void;
    /**
     * 清空所有注册
     */
    clear(): void;
}
export declare const serviceRegistry: ServiceRegistry;
export type { ServiceRegistry };
