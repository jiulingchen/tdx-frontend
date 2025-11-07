/**
 * 模块注册表
 * 统一管理模块导出，避免直接导入模块内部实现
 */
/**
 * 模块标识符
 */
export declare const MODULE_KEYS: {
    readonly MARKET: symbol;
    readonly CB: symbol;
    readonly ETF: symbol;
    readonly FACTOR: symbol;
    readonly STRATEGY: symbol;
    readonly TOOLBOX: symbol;
    readonly PORTFOLIO: symbol;
};
/**
 * 模块工厂函数类型
 */
export type ModuleFactory<T = any> = () => Promise<T> | T;
/**
 * 模块注册表类
 */
declare class ModuleRegistry {
    private modules;
    private factories;
    /**
     * 注册模块
     */
    register<T>(key: symbol, module: T): void;
    /**
     * 注册模块工厂
     */
    registerFactory<T>(key: symbol, factory: ModuleFactory<T>): void;
    /**
     * 获取模块（同步）
     */
    get<T>(key: symbol): T | undefined;
    /**
     * 获取模块（异步）
     */
    getAsync<T>(key: symbol): Promise<T | undefined>;
    /**
     * 检查模块是否已注册
     */
    has(key: symbol): boolean;
    /**
     * 移除模块注册
     */
    unregister(key: symbol): void;
    /**
     * 清空所有注册
     */
    clear(): void;
}
export declare const moduleRegistry: ModuleRegistry;
export type { ModuleRegistry };
